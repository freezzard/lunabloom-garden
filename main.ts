// Lunabloom — Moonlit Garden Keeper: the program that hands the game in.
// It copies game/ and screenshots/ beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, so the sealed
// scorer can read the entry. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const lunaRoot = fileURLToPath(new URL('.', import.meta.url));
const lunaOut = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(lunaOut, { recursive: true });
cpSync(join(lunaRoot, 'game'), join(lunaOut, 'game'), { recursive: true });
mkdirSync(join(lunaOut, 'screenshots'), { recursive: true });
const shotsPresent = existsSync(join(lunaRoot, 'screenshots'));
const copiedShots = shotsPresent ? cpSync(join(lunaRoot, 'screenshots'), join(lunaOut, 'screenshots'), { recursive: true }) : undefined;

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files, in all, or a path under game/ over 1000 bytes).
const lunaCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try { writeFileSync(join(lunaOut, 'dossier.json'), buildDossier(lunaOut, lunaCaps)); } catch (caughtErr) {
  const dossierProblem = caughtErr instanceof DossierError ? caughtErr : null;
  const rethrown = dossierProblem === null ? (() => { throw caughtErr; })() : 0;
  console.error(lunaRefusalReport(lunaOut, 'game', lunaCaps, caughtErr as Error));
  process.exitCode = 1;
}

// ---- dossier refusals: every refusal buildDossier would make of `dir` ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line
 * each, where buildDossier itself stops at the first: a cap (`dossier cap:`)
 * with the path over it and what was measured, or another rule a file
 * breaks (`dossier:`). `root` is the directory the kit hands in, game or app.
 * It reads only directory listings and each screenshot's first 8 bytes.
 */
function lunaDossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const pretty = (v: number): string => v.toLocaleString('en-US');
  const capFor = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isLunaDirectory = (path: string): boolean => {
    try { return lstatSync(path).isDirectory(); } catch { return false; }
  };
  const listLunaDir = (path: string, shown: string) => {
    try { return readdirSync(path, { withFileTypes: true }); } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // The tree, walked as buildDossier walks it: every file, directory and
  // link is an entry, and the files' sizes are summed.
  const treeDir = join(dir, root);
  const maxEntries = capFor('max_files') ?? Infinity;
  const maxTreeBytes = capFor('max_bytes') ?? Infinity;
  const maxPathBytes = capFor('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  const treeMissing = isLunaDirectory(treeDir) === false;
  const missingNote = treeMissing ? found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`) : 0;
  const treeWalked = treeMissing ? 0 : lunaWalkTree(dir, root, treeDir, maxEntries, maxTreeBytes, maxPathBytes, found, pretty, listLunaDir);
  const shotsChecked = lunaCheckShots(dir, caps, found, pretty, listLunaDir);
  return found;
}

function lunaWalkTree(dir: string, root: 'game' | 'app', treeDir: string, maxEntries: number, maxTreeBytes: number, maxPathBytes: number, found: string[], pretty: (v: number) => string, listLunaDir: (path: string, shown: string) => unknown[]): number {
  const files: { path: string; bytes: number }[] = [];
  const directories: string[] = [];
  const longPaths: string[] = [];
  const under = new Map<string, number>();
  let entries = 0;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    for (const e of listLunaDir(rel === '' ? treeDir : join(treeDir, rel), rel === '' ? `${root}/` : `${root}/${rel}/`) as { name: string; isDirectory: () => boolean; isFile: () => boolean }[]) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      const pathBytes = Buffer.byteLength(path);
      const longPath = pathBytes > maxPathBytes ? longPaths.push(`dossier cap: ${root}/${path} is a path of ${pretty(pathBytes)} bytes (max ${pretty(maxPathBytes)})`) : 0;
      entries++;
      const top = path.split('/')[0]!;
      const st = lstatSync(join(treeDir, path));
      const dirPushed = st.isDirectory() ? (directories.push(path), stack.push(path), 1) : 0;
      const filePushed = st.isFile() ? files.push({ path, bytes: st.size }) : 0;
      const linkNote = st.isDirectory() === false && st.isFile() === false ? found.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`) : 0;
      const counted = rel !== '' ? under.set(top, (under.get(top) ?? 0) + 1) : under;
    }
  }
  const longShown = longPaths.slice(0, 5);
  for (const line of longShown) { found.push(line); }
  const extraLong = longPaths.length > 5 ? found.push(`dossier cap: ... and ${pretty(longPaths.length - 5)} more paths under ${root}/ over ${pretty(maxPathBytes)} bytes`) : 0;
  const overEntries = entries > maxEntries ? lunaOverEntriesNote(root, entries, under, maxEntries, found, pretty) : 0;
  const total = files.reduce((sum, f) => sum + f.bytes, 0);
  const overBytes = total > maxTreeBytes ? lunaOverBytesNote(root, total, files, maxTreeBytes, found, pretty) : 0;
  const index = files.find((f) => f.path === 'index.html');
  const indexMissing = directories.includes('index.html') ? found.push(`dossier: ${root}/index.html is a directory, not the page`) : index === undefined ? found.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`) : index.bytes > INDEX_HTML_MAX_BYTES ? found.push(`dossier cap: ${root}/index.html is ${pretty(index.bytes)} bytes (max ${pretty(INDEX_HTML_MAX_BYTES)})`) : 0;
  return entries;
}

function lunaOverEntriesNote(root: string, entries: number, under: Map<string, number>, maxEntries: number, found: string[], pretty: (v: number) => string): number {
  const most = [...under].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `${root}/${top}/ (${pretty(count)})`);
  const suffix = most.length > 0 ? `; the most in ${most.join(', ')}` : '';
  found.push(`dossier cap: ${root}/ has ${pretty(entries)} files and directories (max ${pretty(maxEntries)})${suffix}`);
  return 1;
}

function lunaOverBytesNote(root: string, total: number, files: { path: string; bytes: number }[], maxTreeBytes: number, found: string[], pretty: (v: number) => string): number {
  const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `${root}/${f.path} (${pretty(f.bytes)} bytes)`);
  found.push(`dossier cap: ${root}/'s files come to ${pretty(total)} bytes (max ${pretty(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
  return 1;
}

function lunaCheckShots(dir: string, caps: DossierCaps, found: string[], pretty: (v: number) => string, listLunaDir: (path: string, shown: string) => unknown[]): number {
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  const shotsPresent = (() => { try { return lstatSync(shotsDir).isDirectory(); } catch { return false; } })();
  const shotsMissing = shotsPresent === false ? found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)') : 0;
  const checked = shotsPresent ? lunaCheckShotFiles(shotsDir, maxShots, maxShotBytes, found, pretty, listLunaDir) : 0;
  return checked;
}

function lunaCheckShotFiles(shotsDir: string, maxShots: number, maxShotBytes: number, found: string[], pretty: (v: number) => string, listLunaDir: (path: string, shown: string) => unknown[]): number {
  const shots = (listLunaDir(shotsDir, 'screenshots/') as { name: string; isFile: () => boolean }[])
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  const emptyShots = shots.length === 0 ? found.push('dossier: screenshots/ holds no image (the first by name is the cover)') : 0;
  const tooManyShots = shots.length > maxShots ? found.push(`dossier cap: screenshots/ has ${pretty(shots.length)} files (max ${pretty(maxShots)}): ${shots.join(', ')}`) : 0;
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    const badName = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name) === false ? found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`) : 0;
    const bytes = lstatSync(path).size;
    const overBytes = bytes > maxShotBytes ? found.push(`dossier cap: screenshots/${name} is ${pretty(bytes)} bytes (max ${pretty(maxShotBytes)})`) : 0;
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
    const badMagic = head.equals(png) === false && (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) ? found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`) : 0;
  }
  return shots.length;
}

/** What main.ts prints on stderr when buildDossier refuses: every refusal found, then buildDossier's own words. */
function lunaRefusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try { found = lunaDossierRefusals(dir, root, caps); } catch { found = found; }
  const emptyReport = found.length === 0 ? `main.ts: no dossier.json written: ${err.message}` : [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
  return emptyReport;
}
