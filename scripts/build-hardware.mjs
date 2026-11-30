import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { copyFile } from 'node:fs/promises';
const root = fileURLToPath(new URL('../', import.meta.url));
await build({ entryPoints:[root+'src/hardware-viewer.js'], outfile:root+'public/assets/hardware/viewer.js', bundle:true, minify:true, format:'esm', target:['es2022'], legalComments:'linked' });
await copyFile(root+'node_modules/three/LICENSE',root+'public/assets/hardware/three-LICENSE.txt');
console.log('Interactive hardware bundle prepared.');
