// The Miniature Atlas — hand-in program (Node 22, standard library only).
//
// The game is the game/ folder beside this file: plain static files a desktop
// browser loads offline. This program copies game/ and screenshots/ into the
// output directory and writes dossier.json there with the vendored make.fun
// library, so the judge reads the same summary the gate checks.
//
//   node main.ts [--input <dir>] [--output <dir>]
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Copies are sorted and byte-for-byte: two runs produce identical output.
// The output directory is created if needed and never deleted.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));

function parseArgs(argv: string[]): { input: string; output: string } {
  let input = here;
  let output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--input' && argv[i + 1]) input = argv[++i];
    else if (argv[i] === '--output' && argv[i + 1]) output = argv[++i];
    else if (argv[i].startsWith('--input=')) input = argv[i].slice('--input='.length);
    else if (argv[i].startsWith('--output=')) output = argv[i].slice('--output='.length);
  }
  return { input, output };
}

/** Every file under dir, as sorted relative paths (deterministic order). */
function listFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (current: string) => {
    const entries = readdirSync(current, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.push(relative(dir, full));
    }
  };
  walk(dir);
  return out.sort();
}

function copyTree(from: string, to: string): number {
  let count = 0;
  for (const rel of listFiles(from)) {
    const dest = join(to, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(from, rel), dest);
    count++;
  }
  return count;
}

const { input, output } = parseArgs(process.argv.slice(2));

mkdirSync(output, { recursive: true });
const gameFiles = copyTree(join(input, 'game'), join(output, 'game'));
let shots = 0;
if (existsSync(join(input, 'screenshots'))) {
  shots = copyTree(join(input, 'screenshots'), join(output, 'screenshots'));
}

// The scorer's caps: dossier text cap, at most 4 screenshots of 256 KiB,
// and the game/ file-count and byte ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(output, caps);
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(
  `The Miniature Atlas: copied ${gameFiles} game files and ${shots} screenshots, ` +
  `dossier.json ${dossier.length} bytes -> ${output}`,
);
