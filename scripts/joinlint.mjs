// Joins the game parts the same way the build does, so ESLint can check the shared scope.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const order = JSON.parse(readFileSync('src/game/order.json', 'utf8'));
mkdirSync('.lint', { recursive: true });
writeFileSync('.lint/game.js', [readFileSync('src/game/_prelude.js', 'utf8'), ...order.map(f => readFileSync('src/game/' + f, 'utf8'))].join('\n'));
