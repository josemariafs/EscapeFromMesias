import { getDb } from './db.js';
import tarkovdocsConfig from './tarkovdocsConfig.js';

const MAP_DATA_URL = 'https://tarkovdocsmap.com/map-data.js';

interface SiteMarker {
  markerId: string;
  title: string;
  category?: string;
  description?: string;
  requires?: string;
  image?: string;
  x: number;
  y: number;
}

interface SiteMap {
  id: string;
  name: string;
  markers?: SiteMarker[];
  alternateViews?: Array<{ id: string; markers?: SiteMarker[] }>;
}

interface EccMapConfig {
  siteId: string;
  mapKey: string;
  method: 'ecc';
  markerSet?: string;
  orientation?: string;
  sourceFile: string;
  siteWidth: number;
  siteHeight: number;
  ourWidth: number;
  ourHeight: number;
  crop: [number, number, number, number];
  warp: [[number, number, number], [number, number, number]];
}

interface HomographyMapConfig {
  siteId: string;
  mapKey: string;
  method: 'homography';
  markerSet?: string;
  sourceFile: string;
  siteWidth: number;
  siteHeight: number;
  ourWidth: number;
  ourHeight: number;
  H: number[][];
}

interface LabMapConfig {
  siteId: string;
  mapKey: string;
  method: 'lab-level';
  markerSet?: string;
  sourceFile: string;
  siteWidth: number;
  siteHeight: number;
  ourWidth: number;
  ourHeight: number;
  crop: [number, number, number, number];
  view: string;
  warp: [[number, number, number], [number, number, number]];
}

type MapConfig = EccMapConfig | HomographyMapConfig | LabMapConfig;

interface TarkovDocsConfig {
  source: string;
  maps: Record<string, MapConfig>;
  overrides: Record<string, [number, number]>;
}

const config = tarkovdocsConfig as unknown as TarkovDocsConfig;

function extractSeason2Maps(source: string): SiteMap[] {
  const key = 'const SEASON_2_MAPS=';
  const keyIndex = source.indexOf(key);
  if (keyIndex < 0) throw new Error('SEASON_2_MAPS not found in tarkovdocsmap data');
  let start = keyIndex + key.length;
  while (start < source.length && /\s/.test(source[start])) start += 1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        return JSON.parse(source.slice(start, i + 1)) as SiteMap[];
      }
    }
  }
  throw new Error('Invalid SEASON_2_MAPS array');
}

function rotateVariant(u: number, v: number, view: string): [number, number] {
  const match = view.match(/^rot(\d+)/);
  const turns = Math.round(Number(match?.[1] ?? 0) / 90) % 4;
  let x = u;
  let y = v;
  for (let i = 0; i < turns; i += 1) {
    [x, y] = [y, 1 - x];
  }
  if (view.endsWith('_flip')) x = 1 - x;
  return [x, y];
}

function invert3x3(m: number[][]): number[][] {
  const [a, b, c] = m[0];
  const [d, e, f] = m[1];
  const [g, h, i] = m[2];
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) throw new Error('Singular transform');
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

function eccPoint(x: number, y: number, mapCfg: EccMapConfig): [number, number] {
  const [x0, y0, x1, y1] = mapCfg.crop;
  const u = (x / mapCfg.siteWidth - x0) / (x1 - x0);
  const v = (y / mapCfg.siteHeight - y0) / (y1 - y0);
  const [ur, vr] = rotateVariant(u, v, mapCfg.orientation ?? 'rot0');
  const ix = ur * mapCfg.ourWidth;
  const iy = vr * mapCfg.ourHeight;
  const inv = invert3x3([
    [mapCfg.warp[0][0], mapCfg.warp[0][1], mapCfg.warp[0][2]],
    [mapCfg.warp[1][0], mapCfg.warp[1][1], mapCfg.warp[1][2]],
    [0, 0, 1],
  ]);
  const ox = inv[0][0] * ix + inv[0][1] * iy + inv[0][2];
  const oy = inv[1][0] * ix + inv[1][1] * iy + inv[1][2];
  return [(ox / mapCfg.ourWidth) * 100, (oy / mapCfg.ourHeight) * 100];
}

function transformMarker(marker: SiteMarker, mapCfg: MapConfig): [number, number] {
  const override = config.overrides[marker.markerId];
  if (override) return override;
  if (mapCfg.method === 'ecc') {
    return eccPoint(marker.x, marker.y, mapCfg);
  }
  if (mapCfg.method === 'homography') {
    const [x, y] = [marker.x, marker.y];
    const H = mapCfg.H;
    const w = H[2][0] * x + H[2][1] * y + H[2][2];
    const ox = (H[0][0] * x + H[0][1] * y + H[0][2]) / w;
    const oy = (H[1][0] * x + H[1][1] * y + H[1][2]) / w;
    return [(ox / mapCfg.ourWidth) * 100, (oy / mapCfg.ourHeight) * 100];
  }
  const relU = ((marker.x / mapCfg.siteWidth) - 0.66) / (0.94 - 0.66);
  const relV = ((marker.y / mapCfg.siteHeight) - 0.22) / (0.76 - 0.22);
  const sx = (0.30 + relU * (0.62 - 0.30)) * mapCfg.siteWidth;
  const sy = (0.22 + relV * (0.76 - 0.22)) * mapCfg.siteHeight;
  return eccPoint(sx, sy, {
    ...mapCfg,
    method: 'ecc',
    orientation: mapCfg.view,
  });
}

function clampPct(value: number): number {
  return Math.min(99, Math.max(1, value));
}

function encodeImageUrl(image: string): string {
  return `https://tarkovdocsmap.com/${image
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')}`;
}

export async function importTarkovDocsMarkers(): Promise<{
  count: number;
  added: number;
  importedAt: string;
}> {
  const sourceRes = await fetch(`${MAP_DATA_URL}?ts=${Date.now()}`, {
    cache: 'no-store',
    headers: { 'User-Agent': 'EscapeFromGorditos/1.0 (+marker-import)' },
  });
  if (!sourceRes.ok) {
    throw new Error(`tarkovdocsmap responded ${sourceRes.status}`);
  }
  const maps = extractSeason2Maps(await sourceRes.text());
  const byId = new Map(maps.map((map) => [map.id, map]));

  const rows: Array<{
    id: string;
    mapKey: string;
    left: number;
    top: number;
    label: string;
    description: string;
    imageUrl: string;
  }> = [];

  for (const mapCfg of Object.values(config.maps)) {
    const siteMap = byId.get(mapCfg.siteId);
    if (!siteMap) continue;
    let markers = siteMap.markers ?? [];
    if (mapCfg.markerSet === 'minified' || mapCfg.markerSet === 'full-normal') {
      const alt = (siteMap.alternateViews ?? []).find((view) => view.id === mapCfg.markerSet);
      if (alt?.markers?.length) markers = alt.markers;
    }
    for (const marker of markers) {
      if (!marker || marker.category === '__tip__') continue;
      if (typeof marker.x !== 'number' || typeof marker.y !== 'number') continue;
      const [rawLeft, rawTop] = transformMarker(marker, mapCfg);
      const left = clampPct(rawLeft);
      const top = clampPct(rawTop);
      const description = [
        (marker.description ?? '').trim(),
        marker.requires?.trim() ? `Requiere: ${marker.requires.trim()}` : '',
      ].filter(Boolean).join('\n');
      rows.push({
        id: `fp_td_${marker.markerId}`,
        mapKey: mapCfg.mapKey,
        left: Math.round(left * 1000) / 1000,
        top: Math.round(top * 1000) / 1000,
        label: (marker.title ?? '').trim().slice(0, 80),
        description,
        imageUrl: marker.image ? encodeImageUrl(marker.image) : 'https://tarkovdocsmap.com/',
      });
    }
  }

  const db = getDb();
  const now = new Date().toISOString();
  // Los documentos de tarkovdocsmap nunca se insertan directamente en el mapa:
  // se reciben como propuestas pendientes para que admin las valide y reubique.
  await db.execute("DELETE FROM fixed_route_points WHERE id LIKE 'fp_td_%'");
  const existing = await db.execute('SELECT id FROM uc_document_reports');
  const existingIds = new Set(existing.rows.map((row) => String((row as { id?: unknown }).id ?? '')));
  const pendingRows = rows
    .map((row) => ({ ...row, id: `ucr_td_${row.id.replace(/^fp_td_/, '')}` }))
    .filter((row) => !existingIds.has(row.id));
  const statements = pendingRows.map((row) => ({
    sql: `INSERT OR IGNORE INTO uc_document_reports
      (id, map_key, environment, left_pct, top_pct, label, description, image_url, status,
       submitted_by, created_at, updated_at, reviewed_at, fixed_point_id)
      VALUES (?, ?, 'seasonal', ?, ?, ?, ?, ?, 'pending', 'tarkovdocsmap', ?, ?, NULL, NULL)`,
    args: [
      row.id,
      row.mapKey,
      row.left,
      row.top,
      row.label,
      row.description,
      row.imageUrl,
      now,
      now,
    ],
  }));
  for (let i = 0; i < statements.length; i += 40) {
    await db.batch(statements.slice(i, i + 40), 'write');
  }
  return { count: rows.length, added: pendingRows.length, importedAt: now };
}
