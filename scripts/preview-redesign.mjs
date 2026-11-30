import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { prepareRedesign } from './prepare-redesign.mjs';

const archive = process.argv[2];
if (!archive) throw new Error('Pass the Sugar At website design ZIP as the first argument.');
if (!process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN) throw new Error('Load the existing local Shopify configuration before starting this preview.');

const assets = await mkdtemp(join(tmpdir(), 'sugarat-redesign-'));
const root = await prepareRedesign(archive, assets);
process.env.SUGARAT_REDESIGN_ROOT = root;
process.env.SUGARAT_STATE_DIR ||= join(assets, 'state');
await import('../deploy/local-preview.mjs');
