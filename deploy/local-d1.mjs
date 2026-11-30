import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';

export class LocalD1 {
  constructor(filename = ':memory:') {
    this.db = new DatabaseSync(filename);
    this.db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
    const migrations = new URL('../drizzle/', import.meta.url);
    for (const name of readdirSync(migrations).filter(item => item.endsWith('.sql')).sort()) {
      if (this.db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name)) continue;
      const sql = readFileSync(new URL(name, migrations), 'utf8');
      this.db.exec('BEGIN');
      try {
        this.db.exec(sql);
        this.db.prepare('INSERT INTO local_migrations VALUES (?)').run(name);
        this.db.exec('COMMIT');
      } catch (error) { this.db.exec('ROLLBACK'); throw error; }
    }
  }
  prepare(sql) {
    const db = this.db;
    return {
      bind(...values) {
        const statement = db.prepare(sql);
        return {
          sql, values,
          first: async () => statement.get(...values) || null,
          all: async () => ({results: statement.all(...values)}),
          run: async () => ({meta: statement.run(...values)})
        };
      }
    };
  }
  async batch(statements) {
    this.db.exec('BEGIN');
    try {
      const results = [];
      for (const statement of statements) results.push(await statement.run());
      this.db.exec('COMMIT');
      return results;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
}
