import { mkdtemp, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareRedesign } from './prepare-redesign.mjs';

const archive = process.argv[2];
if (!archive) throw new Error('Pass the site design ZIP as the first argument.');
const prepared = await prepareRedesign(archive, await mkdtemp(join(tmpdir(), 'sugarat-stage-')));
const destination = fileURLToPath(new URL('../redesign-input', import.meta.url));
await cp(prepared, destination, { recursive: true });
console.log('Prepared redesign-input for a Vercel build. No deployment was made.');
