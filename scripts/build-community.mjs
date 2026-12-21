import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
await build({ entryPoints: [new URL('src/web/saycraft-pair.js', root).pathname],
  outfile: new URL('public/assets/saycraft/pair.js', root).pathname, bundle: true, format: 'esm', loader: { '.html': 'text' }, platform: 'browser', target: ['es2022'], minify: true });
await build({ entryPoints: [new URL('src/web/community-entry.js', root).pathname], outfile: new URL('public/assets/developers/community-app.js', root).pathname,
  bundle: true, format: 'iife', platform: 'browser', target: ['es2022'], minify: true, legalComments: 'linked' });
for (const [from, to] of [['marked/LICENSE', 'marked-LICENSE'], ['dompurify/LICENSE', 'dompurify-LICENSE']]) await copyFile(new URL('node_modules/' + from, root), new URL('public/assets/developers/' + to, root));
console.log('Developer community and Web Serial installer bundle prepared.');
