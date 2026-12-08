// Game events. The rules (the "sim" files, see docs/ARCHITECTURE.md, stage A) announce what happened;
// the view, the sound, the HUD and the network listen. A sim file never draws, plays a sound or touches
// the page itself, so the rules can later run without any of those (in a Web Worker or on a server).
//   EV.on(type, fn)     listen
//   EV.fire(type, data) announce
// Events so far: shot (a new projectile), projEnd {p, water, quiet} (one is gone), mortar {pos} (a mortar fired),
// flare (a new decoy flare), flareEnd (it burned out).
const EV={L:{},on(t,f){(this.L[t]||(this.L[t]=[])).push(f)},fire(t,d){const l=this.L[t];if(l)for(const f of l)f(d)}};
// randomness for looks and sound only. The rules use the seeded rnd() (core/utils.js); effects never touch it,
// so how a battle looks can never change how it plays.
const frnd=Math.random;
