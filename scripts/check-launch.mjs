import { access } from 'node:fs/promises';
import { vercelD1 } from '../deploy/vercel-d1.mjs';

const required = ['CF_D1_ACCOUNT_ID', 'CF_D1_DATABASE_ID', 'CF_D1_API_TOKEN', 'RESEND_API_KEY', 'EMAIL_FROM',
  'TAWK_TICKET_EMAIL', 'SHOPIFY_STORE_DOMAIN', 'SHOPIFY_STOREFRONT_PUBLIC_TOKEN', 'SUGARAT_SESSION_SECRET'];
const missing = required.filter(name => !process.env[name]);
if (missing.length) throw new Error('Missing deployment settings: ' + missing.join(', '));
const database = vercelD1(process.env);
if (!database) throw new Error('Invalid D1 settings.');
await database.prepare('SELECT ticket_sent_at FROM sugarat_correspondence LIMIT 0').bind().all();
await access(new URL('../dist/vercel-public/redesign-preview.js', import.meta.url));
console.log('Redesigned build, server settings and migrated ticket database checked. No email sent.');
