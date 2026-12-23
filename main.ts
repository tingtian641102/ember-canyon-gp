// Ember Canyon GP hand-in: copy the game and its captures to the output
// folder, then build the dossier the judge reads.
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const shots = readdirSync(join(root, 'screenshots'));
if (shots.length < 3 || shots.length > 4) throw new Error('need 3 or 4 screenshots');
for (const shot of shots) {
  const info = statSync(join(root, 'screenshots', shot));
  if (!info.isFile() || info.size > 256 * 1024) throw new Error('bad screenshot ' + shot);
}
if (statSync(join(root, 'game', 'index.html')).size > 1024 * 1024) {
  throw new Error('game/index.html over one MiB');
}
mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_bytes: 50331648,
  game_max_files: 993,
  game_path_max_bytes: 1000
});
if (dossier.byteLength > 1572864) throw new Error('dossier over contest limit');
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('Ember Canyon GP dossier written:', dossier.byteLength, 'bytes');
