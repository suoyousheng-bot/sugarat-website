import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = fileURLToPath(new URL('../wrangler.json', import.meta.url));
const cli = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const settings = JSON.parse(readFileSync(config, 'utf8'));
const db = settings.d1_databases.find(binding => binding.binding === 'DB');

function wrangler(args, capture = false) {
  const result = spawnSync(process.execPath, [cli, ...args, '--config', config], {
    cwd: root, encoding: 'utf8', stdio: capture ? ['inherit', 'pipe', 'inherit'] : 'inherit'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Wrangler failed: ' + args.join(' '));
  return result.stdout;
}

function existingDatabase() {
  const databases = JSON.parse(wrangler(['d1', 'list', '--json'], true));
  return databases.find(database => database.name === db.database_name);
}

try {
  if (db.database_id === 'REPLACE_WITH_YOUR_D1_DATABASE_ID') {
    let database = existingDatabase();
    if (!database) {
      try {
        wrangler(['d1', 'create', db.database_name, '--update-config=false']);
      } catch (error) {
        // A retry or a concurrent first deploy can find the database already created.
        if (!existingDatabase()) throw error;
      }
      database = existingDatabase();
    }
    if (!database?.uuid) throw new Error('D1 database ID unavailable. Retry npm run deploy.');
    db.database_id = database.uuid;
    const temp = config + '.' + process.pid + '.tmp';
    writeFileSync(temp, JSON.stringify(settings, null, 2) + '\n');
    renameSync(temp, config);
  }
  wrangler(['d1', 'migrations', 'apply', 'DB', '--remote']);
  wrangler(['deploy']);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
