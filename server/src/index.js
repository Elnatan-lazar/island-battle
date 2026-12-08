// Island Battle online server.
//
//   wss://<host>/play?mode=random          find a random opponent
//   wss://<host>/play?mode=create          open a private match; the reply carries an invite code
//   wss://<host>/play?mode=join&code=ABCDE join a friend's match
//
// Each match is one Room (a Durable Object named by its code). The Lobby (a single Durable
// Object) only remembers which random-match room is waiting for a second player.
// Messages the server sends:  {t:'wait', code}  {t:'start', side:'A'|'B', r}  {t:'left'}  {t:'err', m}
// Everything else a player sends is relayed as-is to the other player.
import { DurableObject } from 'cloudflare:workers';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I look-alikes
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => ALPHA[b % ALPHA.length]).join('');
const WAIT_MS = 120_000; // a random-match room older than this is not offered any more
const IDLE_MS = 15 * 60_000; // a room still waiting for its second player after this is closed
const MATCH_MS = 2 * 3600_000; // a match still open after this is closed

// Browser pages may connect only from the game's own website and apps (ALLOWED_ORIGINS in wrangler.toml),
// or from this computer while developing. Other websites can't use the server as a free relay.
// (A non-browser client can send any Origin it likes: this check is only against other web pages.)
function originOk(req, env) {
  const o = req.headers.get('Origin');
  if (!o) return true;
  if ((env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean).includes(o)) return true;
  try { return /^(localhost|127\.0\.0\.1)$/.test(new URL(o).hostname); } catch { return false; }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/') return new Response('island-battle server: ok');
    if (url.pathname !== '/play') return new Response('not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected a websocket', { status: 426 });
    if (!originOk(req, env)) return new Response('origin not allowed', { status: 403 });
    const mode = url.searchParams.get('mode');
    let code;
    if (mode === 'random') {
      const lobby = env.LOBBY.get(env.LOBBY.idFromName('main'));
      ({ code } = await (await lobby.fetch('https://lobby/next')).json());
    } else if (mode === 'create') code = newCode();
    else if (mode === 'join') code = (url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    else return new Response('bad mode', { status: 400 });
    if (!code || code.length !== 5) return new Response('bad code', { status: 400 });
    const room = env.ROOM.get(env.ROOM.idFromName(code));
    return room.fetch(`https://room/ws?mode=${mode}&code=${code}`, { headers: req.headers });
  },
};

export class Lobby extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url), now = Date.now();
    let w = (await this.ctx.storage.get('waiting')) || null;
    if (url.pathname === '/next') { // join the waiting room, or open a new one
      if (w && now - w.t < WAIT_MS) { await this.ctx.storage.delete('waiting'); return Response.json({ code: w.code }); }
      const code = newCode(); await this.ctx.storage.put('waiting', { code, t: now });
      return Response.json({ code });
    }
    const code = url.searchParams.get('code');
    if (url.pathname === '/wait') await this.ctx.storage.put('waiting', { code, t: now });
    if (url.pathname === '/cancel' && w && w.code === code) await this.ctx.storage.delete('waiting');
    return new Response('ok');
  }
}

export class Room extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url), mode = url.searchParams.get('mode'), code = url.searchParams.get('code');
    const socks = this.ctx.getWebSockets(), started = await this.ctx.storage.get('started');
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const fail = (m) => { this.ctx.acceptWebSocket(server, ['x']); server.send(JSON.stringify({ t: 'err', m })); server.close(4000, m); return new Response(null, { status: 101, webSocket: client }); };
    if (mode === 'join' && socks.length === 0) return fail('nogame');
    if (socks.length >= 2 || started) return fail('full');
    if (mode === 'create' && socks.length) return fail('busy');
    if (socks.length === 0) { // first player waits
      await this.ctx.storage.put('meta', { mode, code });
      this.ctx.acceptWebSocket(server, ['A']);
      server.send(JSON.stringify({ t: 'wait', code }));
      await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
      // a random room re-offered after its first player left: tell the lobby it is waiting again
      if (mode === 'random') await this.lobby().fetch(`https://lobby/wait?code=${code}`);
    } else { // second player: the match starts
      this.ctx.acceptWebSocket(server, ['B']);
      await this.ctx.storage.put('started', true);
      await this.ctx.storage.setAlarm(Date.now() + MATCH_MS);
      // a random room that starts is never offered again (the lobby may still hold its code if
      // this player arrived before the one the lobby first gave it to)
      if (mode === 'random') await this.lobby().fetch(`https://lobby/cancel?code=${code}`);
      const r = crypto.getRandomValues(new Uint32Array(1))[0];
      for (const ws of this.ctx.getWebSockets()) {
        const side = this.ctx.getTags(ws)[0];
        if (side === 'A' || side === 'B') ws.send(JSON.stringify({ t: 'start', side, r }));
      }
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  // too long waiting for a second player, or a match left open: close it
  async alarm() {
    const meta = await this.ctx.storage.get('meta');
    for (const ws of this.ctx.getWebSockets()) { try { ws.send(JSON.stringify({ t: 'err', m: 'timeout' })); ws.close(4001, 'timeout'); } catch { /* gone */ } }
    if (meta && meta.mode === 'random' && !(await this.ctx.storage.get('started'))) await this.lobby().fetch(`https://lobby/cancel?code=${meta.code}`);
    await this.ctx.storage.deleteAll();
  }
  lobby() { return this.env.LOBBY.get(this.env.LOBBY.idFromName('main')); }
  others(ws) { return this.ctx.getWebSockets().filter((o) => o !== ws && this.ctx.getTags(o)[0] !== 'x'); }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 4096) return;
    // a player sends about 20 messages a second; more than 80 in a second is dropped, so one
    // client can't flood the other or run up the server's usage
    const now = Date.now(), b = (this.rate ||= new Map()), r = b.get(ws) || { t: now, n: 0 };
    if (now - r.t >= 1000) { r.t = now; r.n = 0; }
    if (++r.n > 80) return;
    b.set(ws, r);
    for (const o of this.others(ws)) { try { o.send(msg); } catch { /* gone */ } }
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    this.rate?.delete(ws);
    if (this.ctx.getTags(ws)[0] === 'x') return;
    const rest = this.others(ws);
    for (const o of rest) { try { o.send(JSON.stringify({ t: 'left' })); o.close(1000, 'left'); } catch { /* gone */ } }
    const meta = await this.ctx.storage.get('meta');
    if (meta && meta.mode === 'random' && !(await this.ctx.storage.get('started'))) await this.lobby().fetch(`https://lobby/cancel?code=${meta.code}`);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll(); // the room is finished; a new match never reuses it
  }
}
