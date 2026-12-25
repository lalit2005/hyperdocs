// Restores the sites saved from the old admin dashboard's cached pages.
//   npm run db:import -- <folder containing sites.json and users.json>
// Rows that already exist are left alone. GitHub tokens are not restored: they
// were publicly readable, so their owners need to create new ones.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { db, url } from './db.mjs';

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: npm run db:import -- <folder>');
  process.exit(1);
}
const read = (name) => JSON.parse(readFileSync(join(folder, name), 'utf8'));
const { users } = read('users.json');
const { sites } = read('sites.json');

const date = (value) => new Date(value).toISOString();
const insert = (table, row) => ({
  sql: `INSERT OR IGNORE INTO "${table}" (${Object.keys(row)
    .map((key) => `"${key}"`)
    .join(', ')}) VALUES (${Object.keys(row)
    .map(() => '?')
    .join(', ')})`,
  args: Object.values(row).map((value) => value ?? null),
});

// Only people who own a restored site are needed; the rest can sign up again.
const owners = new Set(sites.map((site) => site.createdBy));
const statements = [
  ...users
    .filter((user) => owners.has(user.id))
    .map(({ id, name, email, image, gh_username }) =>
      insert('User', { id, name, email, image, gh_username }),
    ),
  ...sites.flatMap((site) => [
    insert('Site', {
      ...site,
      gitHubAccessToken: null,
      createdAt: date(site.createdAt),
      updatedAt: date(site.updatedAt),
    }),
    // Navbar links were not in the saved data, so give each site its default.
    insert('NavbarLink', {
      id: `restored-${site.id}`,
      siteId: site.id,
      link: `/${site.siteSlug}/docs`,
      linkText: 'Docs',
    }),
  ]),
];

const results = await db.batch(statements, 'write');
const added = results.reduce((total, r) => total + r.rowsAffected, 0);
console.log(`Added ${added} of ${statements.length} rows to ${url}`);
