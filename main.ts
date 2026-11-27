// Japan in Numbers: build entrypoint (Node 22 or later, standard library only).
//
// This entry is an independent, offline statistics portal for Japan. The site lives in app/ as plain static files
// (index.html, style.css, data.js, charts.js, views.js, main.js): eight hash-routed sections, hand-built SVG charts,
// and every figure held in app/data.js, so nothing it runs, styles or shows is fetched over the network.
//
// This program packages the entry for submission. It copies app/ and screenshots/ from beside this file into the
// output directory, checks that the files the page needs actually arrived, prints a short build summary, and writes
// dossier.json (the summary the judge reads) with the vendored make.fun library. vendor/makefun-frontend.ts is left
// untouched because the scorer expects dossier.json to match its own copy byte for byte.
//
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.
// Build the submission output (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader's container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Files the site cannot run without, relative to the app folder.
const REQUIRED_APP_FILES = ['index.html', 'style.css', 'data.js', 'charts.js', 'views.js', 'main.js'];

// Count files and total bytes under a directory (used for the build summary).
function measure(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      const sub = measure(p);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files += 1;
      bytes += st.size;
    }
  }
  return { files, bytes };
}

// After copying, confirm every required file reached the output and log a one-line summary of what was built.
function verifyBuild(outDir: string): void {
  const missing = REQUIRED_APP_FILES.filter((f) => !existsSync(join(outDir, 'app', f)));
  if (missing.length > 0) {
    console.error(`Japan in Numbers build is incomplete, missing from ${join(outDir, 'app')}: ${missing.join(', ')}`);
    process.exitCode = 1;
    return;
  }
  const app = measure(join(outDir, 'app'));
  const shots = existsSync(join(outDir, 'screenshots')) ? measure(join(outDir, 'screenshots')) : { files: 0, bytes: 0 };
  console.log(
    `Japan in Numbers: ${app.files} app files (${(app.bytes / 1024).toFixed(1)} KiB), ${shots.files} screenshots, written to ${outDir}`,
  );
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

verifyBuild(out);
