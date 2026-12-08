// Island Battle online server.
//
//   wss://<host>/play?mode=random          find a random opponent
//   wss://<host>/play?mode=create          open a private match; the reply carries an invite code
//   wss://<host>/play?mode=join&code=ABCDE join a friend's match
//
// Each match is one Room (a Durable Object named by its code). The Lobby (a single Durable
// Object) only remembers which random-match room is waiting for a second player.
//   &app=<x.y.z> the game's version: below MIN_APP the server answers {t:'err', m:'old'} (update needed).
//   &v=<n> on any of these: the game's network protocol version (NET_PROTO in src/game/net/online.js).
//   Players are matched only with the same version; below PROTO_MIN the server asks for an update.
// Messages the server sends:  {t:'wait', code}  {t:'start', side:'A'|'B', r}  {t:'left'}  {t:'err', m}
// {"t":"ping"} (exactly that text) is answered with {"t":"pong"} and never relayed.
// Everything else a player sends is relayed as-is to the other player.
import { DurableObject } from 'cloudflare:workers';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I look-alikes
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => ALPHA[b % ALPHA.length]).join('');
const PROTO_MIN = 0; // oldest protocol still allowed (0 = builds from before versions were sent)
// online play needs the latest game: MIN_APP (set to package.json's version when the server is deployed,
// see .github/workflows/server.yml) is the oldest version allowed. Without it (local wrangler dev) any version plays.
const verNum = (s) => { const p = String(s || '').split('.'); return [0, 1, 2].reduce((n, i) => n * 1000 + Math.min(999, parseInt(p[i], 10) || 0), 0); };
// a websocket that only carries the error, then closes (the browser cannot read an HTTP error status)
const refuse = (m) => { const [client, server] = Object.values(new WebSocketPair()); server.accept(); server.send(JSON.stringify({ t: 'err', m })); server.close(4000, m); return new Response(null, { status: 101, webSocket: client }); };
const appOk = (app, env) => !env.MIN_APP || verNum(app) >= verNum(env.MIN_APP);
const WAIT_MS = 120_000; // a random-match room older than this is not offered any more
// messages players may send each other, how many a second, and who may send them
// (the game sends its state 15 times a second; see src/game/net/online.js)
const MSG = { s: { per: 20 }, shot: { per: 30 }, sd: { per: 5 }, sr: { per: 5 }, cfg: { side: 'A', once: true }, end: { once: true } };
const BAD_MAX = 200; // broken rules before a player is disconnected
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
    // new connections per address and minute (CONNECT_LIMIT in wrangler.toml), before any room is touched
    if (env.CONNECT_LIMIT) {
      const { success } = await env.CONNECT_LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return new Response('too many connections, try again in a minute', { status: 429 });
    }
    const mode = url.searchParams.get('mode');
    const v = Math.max(0, Math.min(999, parseInt(url.searchParams.get('v'), 10) || 0));
    if (!appOk(url.searchParams.get('app'), env)) return refuse('old'); // before any room or the lobby is touched
    let code;
    if (mode === 'random') {
      const lobby = env.LOBBY.get(env.LOBBY.idFromName('main'));
      ({ code } = await (await lobby.fetch(`https://lobby/next?v=${v}`)).json());
    } else if (mode === 'create') code = newCode();
    else if (mode === 'join') code = (url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    else return new Response('bad mode', { status: 400 });
    if (!code || code.length !== 5) return new Response('bad code', { status: 400 });
    const room = env.ROOM.get(env.ROOM.idFromName(code));
    return room.fetch(`https://room/ws?mode=${mode}&code=${code}&v=${v}`, { headers: req.headers });
  },
};

export class Lobby extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url), now = Date.now();
    const v = parseInt(url.searchParams.get('v'), 10) || 0, key = v ? 'waiting' + v : 'waiting'; // one waiting room per version
    let w = (await this.ctx.storage.get(key)) || null;
    if (url.pathname === '/next') { // join the waiting room, or open a new one
      if (w && now - w.t < WAIT_MS) { await this.ctx.storage.delete(key); return Response.json({ code: w.code }); }
      const code = newCode(); await this.ctx.storage.put(key, { code, t: now });
      return Response.json({ code });
    }
    const code = url.searchParams.get('code');
    if (url.pathname === '/wait') await this.ctx.storage.put(key, { code, t: now });
    if (url.pathname === '/cancel' && w && w.code === code) await this.ctx.storage.delete(key);
    return new Response('ok');
  }
}

export class Room extends DurableObject {
  // a player's connection check: the platform answers this exact message itself, without waking the room
  // (so it costs nothing). A client that hears no answer knows its own connection is down; see PING in online.js.
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}')); }
  async fetch(req) {
    const url = new URL(req.url), mode = url.searchParams.get('mode'), code = url.searchParams.get('code'), v = parseInt(url.searchParams.get('v'), 10) || 0;
    const socks = this.ctx.getWebSockets().filter((w) => this.ctx.getTags(w)[0] !== 'x'), started = await this.ctx.storage.get('started');
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const fail = (m) => { this.ctx.acceptWebSocket(server, ['x']); server.send(JSON.stringify({ t: 'err', m })); server.close(4000, m); return new Response(null, { status: 101, webSocket: client }); };
    if (v < PROTO_MIN) return fail('old');
    if (mode === 'join' && socks.length === 0) return fail('nogame');
    if (socks.length >= 2 || started) return fail('full');
    if (mode === 'create' && socks.length) return fail('busy');
    if (socks.length === 0) { // first player waits
      await this.ctx.storage.put('meta', { mode, code, v });
      this.ctx.acceptWebSocket(server, ['A']);
      server.send(JSON.stringify({ t: 'wait', code }));
      await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
      // a random room re-offered after its first player left: tell the lobby it is waiting again
      if (mode === 'random') await this.lobby().fetch(`https://lobby/wait?code=${code}&v=${v}`);
    } else { // second player: the match starts, if both run the same protocol
      const meta = (await this.ctx.storage.get('meta')) || {};
      if ((meta.v || 0) !== v) return fail('version');
      this.ctx.acceptWebSocket(server, ['B']);
      await this.ctx.storage.put('started', true);
      await this.ctx.storage.setAlarm(Date.now() + MATCH_MS);
      // a random room that starts is never offered again (the lobby may still hold its code if
      // this player arrived before the one the lobby first gave it to)
      if (mode === 'random') await this.lobby().fetch(`https://lobby/cancel?code=${code}&v=${v}`);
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
    if (meta && meta.mode === 'random' && !(await this.ctx.storage.get('started'))) await this.lobby().fetch(`https://lobby/cancel?code=${meta.code}&v=${meta.v || 0}`);
    await this.ctx.storage.deleteAll();
  }
  lobby() { return this.env.LOBBY.get(this.env.LOBBY.idFromName('main')); }
  others(ws) { return this.ctx.getWebSockets().filter((o) => o !== ws && this.ctx.getTags(o)[0] !== 'x'); }
  // The server does not run the game, but it checks the envelope of every message before relaying it:
  // a known type, sent by a player allowed to send it, no faster than the game ever sends it.
  // A client that keeps breaking these rules is disconnected.
  async webSocketMessage(ws, msg) {
    const side = this.ctx.getTags(ws)[0];
    if (side !== 'A' && side !== 'B') return;
    const bad = () => {
      const a = ws.deserializeAttachment() || {};
      a.bad = (a.bad || 0) + 1; ws.serializeAttachment(a);
      if (a.bad > BAD_MAX) { try { ws.close(4002, 'rules'); } catch { /* gone */ } }
    };
    if (typeof msg !== 'string' || msg.length > 4096) return bad();
    let m;
    try { m = JSON.parse(msg); } catch { return bad(); }
    const rule = m && typeof m === 'object' && !Array.isArray(m) && typeof m.t === 'string' && Object.hasOwn(MSG, m.t) ? MSG[m.t] : null;
    if (!rule || (rule.side && rule.side !== side)) return bad();
    if (rule.once) { // kept on the socket, so it survives the room going to sleep
      const a = ws.deserializeAttachment() || {};
      if (a[m.t]) return bad();
      a[m.t] = 1; ws.serializeAttachment(a);
    }
    // per type and in all, per second
    const now = Date.now(), b = (this.rate ||= new Map()), r = b.get(ws) || { t: now, all: 0 };
    if (now - r.t >= 1000) { for (const k in r) r[k] = 0; r.t = now; }
    r[m.t] = (r[m.t] || 0) + 1; r.all++;
    b.set(ws, r);
    if (r.all > 80 || (rule.per && r[m.t] > rule.per)) return bad();
    for (const o of this.others(ws)) { try { o.send(msg); } catch { /* gone */ } }
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    this.rate?.delete(ws);
    try { ws.close(1000, 'bye'); } catch { /* already closed */ } // completes the close, so the player's game hears it at once
    if (this.ctx.getTags(ws)[0] === 'x') return;
    const rest = this.others(ws);
    for (const o of rest) { try { o.send(JSON.stringify({ t: 'left' })); o.close(1000, 'left'); } catch { /* gone */ } }
    const meta = await this.ctx.storage.get('meta');
    if (meta && meta.mode === 'random' && !(await this.ctx.storage.get('started'))) await this.lobby().fetch(`https://lobby/cancel?code=${meta.code}&v=${meta.v || 0}`);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll(); // the room is finished; a new match never reuses it
  }
}
