// Builds the site into the repo root, which is what GitHub Pages serves.
//   npm run build   type-check, then write every page, style.css and script.js
//   npm run dev     the same without the type-check, then serve it and rebuild on save

import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { build, context } from 'esbuild';
import { site } from './src/page.ts';

const PORT = 4173;

async function bundle(entry: string, out: string): Promise<string> {
  const result = await build({
    entryPoints: [entry],
    outfile: out,
    bundle: true,
    minify: true,
    target: ['es2022', 'safari17', 'chrome120', 'firefox125'],
    external: ['fonts/*'],
    write: false,
  });
  const file = result.outputFiles[0];
  if (!file) throw new Error(`esbuild wrote nothing for ${entry}`);
  writeFileSync(out, file.contents);
  return createHash('sha256').update(file.contents).digest('hex').slice(0, 8);
}

const [css, js] = await Promise.all([bundle('src/style.css', 'style.css'), bundle('src/client.ts', 'script.js')]);
const pages = site({ css, js });
for (const [file, contents] of Object.entries(pages)) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
}
console.log(`built ${Object.keys(pages).join(', ')}, style.css (${css}), script.js (${js})`);

if (process.argv.includes('--serve')) {
  const server = await context({});
  await server.serve({ servedir: '.', host: '127.0.0.1', port: PORT });
  console.log(`http://localhost:${PORT}`);

  // node --watch restarts this process on save; free the port before it does
  process.once('SIGTERM', () => {
    void server.dispose().then(() => process.exit());
  });
}
