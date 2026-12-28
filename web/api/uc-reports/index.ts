import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  hasSiteAccessPasswords,
  isAuthorized,
  resolveSiteSession,
  unauthorizedBody,
} from '../_lib/auth.js';
import {
  clampPct,
  ensureSchema,
  getDb,
  newFixedPointId,
  newUcReportId,
  rowToDto,
  ucReportRowToDto,
  type UcDocumentReportRow,
} from '../_lib/db.js';
import {
  DEFAULT_ROUTE_ENVIRONMENT,
  normalizeRouteEnvironment,
} from '../_lib/environment.js';
import { applyCors, handleOptions, readJsonBody, serverError } from '../_lib/http.js';
import { normalizeImageUrl } from '../_lib/image.js';
import { isValidMapKey } from '../_lib/maps.js';
import { normalizeMarkerType } from '../_lib/markers.js';

interface CreateBody {
  token?: string;
  mapKey?: string;
  environment?: string | null;
  left?: number;
  top?: number;
  label?: string | null;
  description?: string | null;
  imageUrl?: string | null;
}

interface ReviewBody {
  id?: string;
  action?: string;
  left?: number;
  top?: number;
  /** Tipo de marcador a crear al aceptar (por defecto `uc-document`). */
  markerType?: string | null;
}

const UC_FIXED_COLOR = '#2f9bff';

async function handleReview(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!isAuthorized(req)) {
    applyCors(res);
    res.status(401).json(unauthorizedBody());
    return;
  }

  const db = getDb();
  const body = readJsonBody<ReviewBody>(req);
  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const action = typeof body.action === 'string' ? body.action.trim() : '';
  if (!id) {
    applyCors(res);
    res.status(400).json({ error: 'Missing report id' });
    return;
  }
  if (action !== 'accept' && action !== 'reject' && action !== 'update') {
    applyCors(res);
    res.status(400).json({ error: 'action must be accept, reject or update' });
    return;
  }

  const existing = await db.execute({
    sql: `SELECT id, map_key, environment, left_pct, top_pct, label, description, image_url,
                 status, submitted_by, created_at, updated_at, reviewed_at, fixed_point_id
          FROM uc_document_reports
          WHERE id = ?
          LIMIT 1`,
    args: [id],
  });
  const row = existing.rows[0] as unknown as UcDocumentReportRow | undefined;
  if (!row) {
    applyCors(res);
    res.status(404).json({ error: 'Report not found' });
    return;
  }
  if (row.status !== 'pending') {
    applyCors(res);
    res.status(409).json({ error: 'Report already reviewed' });
    return;
  }

  const now = new Date().toISOString();

  if (action === 'update') {
    const left = typeof body.left === 'number' ? body.left : Number.NaN;
    const top = typeof body.top === 'number' ? body.top : Number.NaN;
    if (!Number.isFinite(left) || !Number.isFinite(top)) {
      applyCors(res);
      res.status(400).json({ error: 'left and top must be numbers' });
      return;
    }
    const leftPct = clampPct(left);
    const topPct = clampPct(top);
    await db.execute({
      sql: `UPDATE uc_document_reports
            SET left_pct = ?, top_pct = ?, updated_at = ?
            WHERE id = ?`,
      args: [leftPct, topPct, now, id],
    });
    applyCors(res);
    res.status(200).json({
      report: ucReportRowToDto({
        ...row,
        left_pct: leftPct,
        top_pct: topPct,
        updated_at: now,
      }),
    });
    return;
  }

  if (action === 'reject') {
    await db.execute({
      sql: `UPDATE uc_document_reports
            SET status = 'rejected', updated_at = ?, reviewed_at = ?
            WHERE id = ?`,
      args: [now, now, id],
    });
    applyCors(res);
    res.status(200).json({
      report: ucReportRowToDto({
        ...row,
        status: 'rejected',
        updated_at: now,
        reviewed_at: now,
      }),
    });
    return;
  }

  let acceptedMarkerType = 'uc-document';
  if (body.markerType !== undefined) {
    const markerParsed = normalizeMarkerType(body.markerType);
    if (markerParsed.ok === false) {
      applyCors(res);
      res.status(400).json({ error: markerParsed.error });
      return;
    }
    acceptedMarkerType = markerParsed.value ?? 'uc-document';
  }
  if (acceptedMarkerType === 'default') acceptedMarkerType = 'uc-document';

  const fixedId = newFixedPointId();
  await db.batch(
    [
      {
        sql: `INSERT INTO fixed_route_points
          (id, map_key, environment, left_pct, top_pct, color, label, description, image_url, marker_type, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          fixedId,
          row.map_key,
          row.environment,
          row.left_pct,
          row.top_pct,
          UC_FIXED_COLOR,
          row.label,
          row.description,
          row.image_url,
          acceptedMarkerType,
          now,
          now,
        ],
      },
      {
        sql: `UPDATE uc_document_reports
              SET status = 'accepted', updated_at = ?, reviewed_at = ?, fixed_point_id = ?
              WHERE id = ?`,
        args: [now, now, fixedId, id],
      },
    ],
    'write',
  );

  applyCors(res);
  res.status(200).json({
    report: ucReportRowToDto({
      ...row,
      status: 'accepted',
      updated_at: now,
      reviewed_at: now,
      fixed_point_id: fixedId,
    }),
    point: rowToDto({
      id: fixedId,
      map_key: row.map_key,
      environment: row.environment,
      left_pct: row.left_pct,
      top_pct: row.top_pct,
      color: UC_FIXED_COLOR,
      label: row.label,
      description: row.description,
      image_url: row.image_url,
      marker_type: acceptedMarkerType,
      created_at: now,
      updated_at: now,
    }),
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleOptions(req, res)) return;

  try {
    await ensureSchema();
    const db = getDb();

    if (req.method === 'GET') {
      if (!isAuthorized(req)) {
        applyCors(res);
        res.status(401).json(unauthorizedBody());
        return;
      }

      const rawStatus = Array.isArray(req.query.status)
        ? req.query.status[0]
        : req.query.status;
      const status =
        rawStatus === 'accepted' || rawStatus === 'rejected' || rawStatus === 'pending'
          ? rawStatus
          : 'pending';

      const result = await db.execute({
        sql: `SELECT id, map_key, environment, left_pct, top_pct, label, description, image_url,
                     status, submitted_by, created_at, updated_at, reviewed_at, fixed_point_id
              FROM uc_document_reports
              WHERE status = ?
              ORDER BY created_at DESC
              LIMIT 200`,
        args: [status],
      });
      const reports = result.rows.map((row) =>
        ucReportRowToDto(row as unknown as UcDocumentReportRow),
      );
      applyCors(res);
      res.status(200).json({ reports, status });
      return;
    }

    if (req.method === 'PATCH') {
      await handleReview(req, res);
      return;
    }

    if (req.method === 'POST') {
      if (!hasSiteAccessPasswords()) {
        applyCors(res);
        res.status(503).json({ error: 'Site access is not configured' });
        return;
      }

      const body = readJsonBody<CreateBody>(req);
      const token = typeof body.token === 'string' ? body.token : '';
      const session = resolveSiteSession(token);
      if (!session.ok) {
        applyCors(res);
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const mapKey = typeof body.mapKey === 'string' ? body.mapKey.trim() : '';
      const left = typeof body.left === 'number' ? body.left : Number.NaN;
      const top = typeof body.top === 'number' ? body.top : Number.NaN;
      const envParsed = normalizeRouteEnvironment(body.environment ?? DEFAULT_ROUTE_ENVIRONMENT);
      if (envParsed.ok === false) {
        applyCors(res);
        res.status(400).json({ error: envParsed.error });
        return;
      }
      const label =
        typeof body.label === 'string' && body.label.trim()
          ? body.label.trim().slice(0, 80)
          : null;
      const description =
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim().slice(0, 2000)
          : null;
      const imageParsed = normalizeImageUrl(body.imageUrl);
      if (imageParsed.ok === false) {
        applyCors(res);
        res.status(400).json({ error: imageParsed.error });
        return;
      }
      if (!imageParsed.value) {
        applyCors(res);
        res.status(400).json({ error: 'imageUrl is required' });
        return;
      }
      if (!isValidMapKey(mapKey)) {
        applyCors(res);
        res.status(400).json({ error: 'Invalid mapKey' });
        return;
      }
      if (!Number.isFinite(left) || !Number.isFinite(top)) {
        applyCors(res);
        res.status(400).json({ error: 'left and top must be numbers' });
        return;
      }

      const id = newUcReportId();
      const now = new Date().toISOString();
      const leftPct = clampPct(left);
      const topPct = clampPct(top);
      const environment = envParsed.value;

      await db.execute({
        sql: `INSERT INTO uc_document_reports
          (id, map_key, environment, left_pct, top_pct, label, description, image_url, status,
           submitted_by, created_at, updated_at, reviewed_at, fixed_point_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, NULL, NULL)`,
        args: [
          id,
          mapKey,
          environment,
          leftPct,
          topPct,
          label,
          description,
          imageParsed.value,
          session.kind,
          now,
          now,
        ],
      });

      applyCors(res);
      res.status(201).json({
        report: ucReportRowToDto({
          id,
          map_key: mapKey,
          environment,
          left_pct: leftPct,
          top_pct: topPct,
          label,
          description,
          image_url: imageParsed.value,
          status: 'pending',
          submitted_by: session.kind,
          created_at: now,
          updated_at: now,
          reviewed_at: null,
          fixed_point_id: null,
        }),
      });
      return;
    }

    applyCors(res);
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    serverError(res, err);
  }
}
