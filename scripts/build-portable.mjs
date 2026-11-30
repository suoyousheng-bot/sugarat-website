import { build } from 'esbuild';
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
await import('./build-hardware.mjs');
await import('./build-community.mjs');
const storefront = await readFile(path.join(root, 'public/index.html'), 'utf8');
await writeFile(path.join(root, 'storefront.html'), storefront);
await build({
  entryPoints: [path.join(root, 'deploy/worker.mjs')],
  outfile: path.join(root, 'runtime/worker.mjs'),
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  loader: { '.html': 'text' },
  legalComments: 'linked',
});
await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'server'), { recursive: true });
await cp(path.join(root, 'runtime'), path.join(dist, 'server'), { recursive: true });
await cp(path.join(root, 'runtime/worker.mjs'), path.join(dist, 'server/index.js'));
await rm(path.join(dist, 'server/worker.mjs'));
await cp(path.join(root, 'public'), path.join(dist, 'client'), { recursive: true });
await cp(path.join(root, 'drizzle'), path.join(dist, 'migrations'), { recursive: true });
const config = JSON.parse(await readFile(path.join(root, 'wrangler.json'), 'utf8'));
config.main = 'index.js';
config.base_dir = '.';
config.assets.directory = '../client';
config.d1_databases = config.d1_databases.map(binding => ({ ...binding, migrations_dir: '../migrations' }));
await writeFile(path.join(dist, 'server/wrangler.json'), JSON.stringify(config, null, 2) + '\n');
const { default: worker } = await import(new URL('../dist/server/index.js', import.meta.url));
if (typeof worker?.fetch !== 'function') throw new Error('Worker fetch export missing');
const response = await worker.fetch(new Request('https://deployment-check.invalid/'), {});
if (response.status !== 200 || await response.text() !== storefront) throw new Error('Built homepage differs from source');
console.log('Portable build ready: dist/client, dist/server, dist/migrations.');
