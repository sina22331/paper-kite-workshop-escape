// main.ts — hand-in program for the Paper Kite Workshop entry.
// Copies game/ and screenshots/ to the output directory and writes the
// dossier with the kit library. Deterministic: same input, same bytes.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyEntryTree(name: string): void {
  const target = join(outputDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(here, name), target, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyEntryTree('game');
copyEntryTree('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('paper-kite-workshop: wrote game/, screenshots/ and dossier.json to ' + outputDir);
