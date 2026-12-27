import fs from 'node:fs';
import { createClient } from '@libsql/client';

const env = {};
for (const file of ['web/.env', 'web/.env.local', '.env', '.env.local']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)=(.*)$/);
    if (match) env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
}

const url = env.TURSO_DATABASE_URL?.trim();
if (!url) {
  console.error('TURSO_DATABASE_URL is not configured');
  process.exit(1);
}

const dataFile = new URL('./data/tarkovdocs-season2-points.json', import.meta.url);
const points = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const db = createClient({ url, authToken: env.TURSO_AUTH_TOKEN?.trim() || undefined });

await db.execute(`CREATE TABLE IF NOT EXISTS fixed_route_points (
  id TEXT PRIMARY KEY,
  map_key TEXT NOT NULL,
  left_pct REAL NOT NULL,
  top_pct REAL NOT NULL,
  color TEXT NOT NULL,
  label TEXT,
  image_url TEXT,
  marker_type TEXT NOT NULL DEFAULT 'default',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);
const info = await db.execute('PRAGMA table_info(fixed_route_points)');
const columns = new Set(info.rows.map((row) => String(row.name)));
for (const [name, ddl] of [
  ['description', 'ALTER TABLE fixed_route_points ADD COLUMN description TEXT'],
  ['image_url', 'ALTER TABLE fixed_route_points ADD COLUMN image_url TEXT'],
  ['marker_type', 'ALTER TABLE fixed_route_points ADD COLUMN marker_type TEXT'],
  ['environment', 'ALTER TABLE fixed_route_points ADD COLUMN environment TEXT'],
]) {
  if (!columns.has(name)) await db.execute(ddl);
}

const now = new Date().toISOString();
const statements = points.map((p) => ({
  sql: `INSERT INTO fixed_route_points
    (id, map_key, environment, left_pct, top_pct, color, label, description, image_url, marker_type, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      map_key = excluded.map_key,
      environment = excluded.environment,
      left_pct = excluded.left_pct,
      top_pct = excluded.top_pct,
      color = excluded.color,
      label = excluded.label,
      description = excluded.description,
      image_url = excluded.image_url,
      marker_type = excluded.marker_type,
      updated_at = excluded.updated_at`,
  args: [
    p.id,
    p.mapKey,
    p.environment,
    p.left,
    p.top,
    p.color,
    p.label,
    p.description,
    p.imageUrl,
    p.markerType,
    now,
    now,
  ],
}));

for (let i = 0; i < statements.length; i += 40) {
  await db.batch(statements.slice(i, i + 40), 'write');
}
console.log(`Imported ${points.length} document markers.`);
