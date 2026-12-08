// Checks that the game-logic files (sim) do not touch graphics, sound or the page.
// Run as part of npm run lint. Add a file to SIM once its subsystem has been separated.
import {readFileSync} from 'node:fs';
const SIM=['core/events.js','combat/projectiles.js'];
const BAD=[/\bscene\./,/\bworld\.(add|remove)\b/,/\bsfx\./,/\$\(/,/\bdocument\./,/\btoast\(/,/\bemit\(/,/\bexplode\(/,/\bscorch\(/,
 /new THREE\.(Mesh|Group|\w*Geometry|\w*Material)\b/,/\.material\b/,/\.visible\b/,/\buserData\b/];
let bad=0;
for(const f of SIM){readFileSync(new URL('../src/game/'+f,import.meta.url),'utf8').split('\n').forEach((l,i)=>{const c=l.replace(/\/\/.*$/,'');
 for(const r of BAD)if(r.test(c)){console.error(`${f}:${i+1}: logic file uses ${r} (graphics belong in view/)`);bad++}})}
if(bad)process.exit(1);
console.log(`check-sim: ${SIM.length} logic files clean`);
