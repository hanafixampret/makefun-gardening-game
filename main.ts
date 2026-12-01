// main.ts — program penyerahan Kebun Ceria (Node 22, stdlib saja).
// Menyalin game/ dan screenshots/ dari repo ke direktori output lalu
// menulis /output/dossier.json lewat buildDossier dari vendor/makefun-game.ts.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error('missing directory in repo: ' + name);
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
if (!existsSync(join(outDir, 'dossier.json'))) throw new Error('dossier.json was not written');
if (!existsSync(join(outDir, 'game', 'index.html'))) throw new Error('game/index.html missing from output');
console.log('Kebun Ceria dossier written: ' + dossier.length + ' bytes');
