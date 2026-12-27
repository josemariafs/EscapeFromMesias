import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  canRevealWeeklyAudience,
  getRevealableWeeklyCode,
  getSpanishAuthWeekKey,
  hasSiteAccessPasswords,
  isWeeklyAudience,
  resolveSiteSession,
  type WeeklyAudience,
} from '../_lib/auth.js';
import { applyCors, handleOptions, readJsonBody } from '../_lib/http.js';

interface DailyCodeBody {
  token?: string;
  audience?: string;
}

/** Solo sesiones permanentes `public` y `mv` revelan el código de su audiencia. */
export default function handler(req: VercelRequest, res: VercelResponse) {
  if (handleOptions(req, res)) return;

  if (req.method !== 'POST') {
    applyCors(res);
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!hasSiteAccessPasswords()) {
    applyCors(res);
    res.status(503).json({ error: 'Site access is not configured' });
    return;
  }

  const body = readJsonBody<DailyCodeBody>(req);
  const token = typeof body.token === 'string' ? body.token : '';
  const now = new Date();
  const session = resolveSiteSession(token, now);

  if (!session.ok) {
    applyCors(res);
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const rawAudience = typeof body.audience === 'string' ? body.audience.trim().toLowerCase() : '';
  const audience: WeeklyAudience = isWeeklyAudience(rawAudience)
    ? rawAudience
    : (session.kind === 'mv' ? 'mv' : 'public');

  if (!canRevealWeeklyAudience(session.kind, audience)) {
    applyCors(res);
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  const code = getRevealableWeeklyCode(session.kind, now, audience);
  if (!code) {
    applyCors(res);
    res.status(503).json({ error: 'Weekly code is not configured' });
    return;
  }

  const weekKey = getSpanishAuthWeekKey(now);
  applyCors(res);
  res.status(200).json({
    ok: true,
    code,
    audience,
    dayKey: weekKey,
    weekKey,
    rotatesAtHour: 5,
    rotatesOn: 'monday',
    timeZone: 'Europe/Madrid',
  });
}
