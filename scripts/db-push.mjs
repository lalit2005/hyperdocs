// Creates the tables in Turso, or in ./prisma/dev.db when Turso is not set up.
// Safe to run again: existing tables and their rows are left alone.
import { readFileSync } from 'node:fs';
import { db, url } from './db.mjs';

const sql = readFileSync(
  new URL('../prisma/schema.sql', import.meta.url),
  'utf8',
)
  .replace(/CREATE TABLE "/g, 'CREATE TABLE IF NOT EXISTS "')
  .replace(/CREATE UNIQUE INDEX "/g, 'CREATE UNIQUE INDEX IF NOT EXISTS "')
  .replace(/CREATE INDEX "/g, 'CREATE INDEX IF NOT EXISTS "');

await db.executeMultiple(sql);
console.log(`Tables are ready in ${url}`);
