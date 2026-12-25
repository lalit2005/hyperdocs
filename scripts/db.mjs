import { existsSync } from 'node:fs';
import { createClient } from '@libsql/client';

for (const file of ['.env.local', '.env']) {
  if (existsSync(file)) process.loadEnvFile(file);
}

export const url = process.env.TURSO_DATABASE_URL || 'file:./prisma/dev.db';
export const db = createClient({
  url,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
