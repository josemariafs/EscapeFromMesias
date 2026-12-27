import type { IncomingMessage, ServerResponse } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import {
  canRevealWeeklyAudience,
  getRevealableWeeklyCode,
  getSpanishAuthWeekKey,
  hasSiteAccessPasswords,
  isWeeklyAudience,
  resolveSiteLogin,
  resolveSiteSession,
} from './api/_lib/siteAccess';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8')) as { version: string };

function resolveAppVersion(): string {
  try {
    const generated = JSON.parse(
      readFileSync('./src/generated/app-version.json', 'utf-8'),
    ) as { version?: string };
    if (typeof generated.version === 'string' && generated.version.trim()) {
      return generated.version.trim();
    }
  } catch {
    // local / first run: package.json
  }
  return pkg.version;
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw) as Record<string, unknown>);
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.end(JSON.stringify(body));
}

interface MockVercelResponse extends ServerResponse {
  status: (code: number) => MockVercelResponse;
  json: (body: unknown) => MockVercelResponse;
  send: (body: unknown) => MockVercelResponse;
}

function enhanceVercelResponse(res: ServerResponse): MockVercelResponse {
  const out = res as MockVercelResponse;
  if (typeof out.status !== 'function') {
    out.status = (code: number) => {
      out.statusCode = code;
      return out;
    };
  }
  if (typeof out.json !== 'function') {
    out.json = (body: unknown) => {
      if (!out.getHeader('Content-Type')) {
        out.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      out.end(JSON.stringify(body));
      return out;
    };
  }
  if (typeof out.send !== 'function') {
    out.send = (body: unknown) => {
      if (body == null) {
        out.end();
      } else if (Buffer.isBuffer(body) || typeof body === 'string') {
        out.end(body);
      } else {
        if (!out.getHeader('Content-Type')) {
          out.setHeader('Content-Type', 'application/json; charset=utf-8');
        }
        out.end(JSON.stringify(body));
      }
      return out;
    };
  }
  return out;
}

function parseBody(raw: string): unknown {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

function resolveApiHandlerPath(
  apiRoot: string,
  segments: string[],
): { file: string; params: Record<string, string> } | null {
  const joined = segments.join('/');
  const directFile = `${apiRoot}/${joined}.ts`;
  if (existsSync(directFile) && statSync(directFile).isFile()) {
    return { file: directFile, params: {} };
  }
  const indexPath = `${apiRoot}/${joined}/index.ts`;
  if (existsSync(indexPath) && statSync(indexPath).isFile()) {
    return { file: indexPath, params: {} };
  }
  if (segments.length === 0) return null;
  const parentDir = segments.length > 1
    ? `${apiRoot}/${segments.slice(0, -1).join('/')}`
    : apiRoot;
  if (!existsSync(parentDir) || !statSync(parentDir).isDirectory()) return null;
  const paramFile = readdirSync(parentDir).find((name) => /^\[[^\]]+\]\.ts$/.test(name));
  if (!paramFile) return null;
  const key = paramFile.slice(1, -4);
  return {
    file: `${parentDir}/${paramFile}`,
    params: { [key]: segments[segments.length - 1] },
  };
}

/** Ejecuta los handlers de web/api en `vite` (sin depender de `vercel dev`). */
function devApiPlugin(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server: ViteDevServer) {
      const apiRoot = resolve(server.config.root, 'api');
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url ?? '';
        const pathname = rawUrl.split('?')[0] ?? '';
        if (!pathname.startsWith('/api/') || pathname.startsWith('/api/auth/')) {
          next();
          return;
        }
        if (!req.method || req.method === 'OPTIONS') {
          next();
          return;
        }

        const segments = pathname
          .replace(/^\/api\/?/, '')
          .split('/')
          .filter(Boolean)
          .map((part) => decodeURIComponent(part));
        const match = resolveApiHandlerPath(apiRoot, segments);
        if (!match) {
          next();
          return;
        }

        void (async () => {
          try {
            const parsed = new URL(rawUrl, 'http://localhost');
            const query: Record<string, string | string[]> = {};
            for (const key of new Set(parsed.searchParams.keys())) {
              const values = parsed.searchParams.getAll(key);
              query[key] = values.length > 1 ? values : values[0];
            }
            Object.assign(query, match.params);

            const mutableReq = req as IncomingMessage & {
              query?: Record<string, string | string[]>;
              body?: unknown;
            };
            mutableReq.query = query;

            if (mutableReq.method && mutableReq.method !== 'GET' && mutableReq.method !== 'HEAD') {
              const chunks: Buffer[] = [];
              await new Promise<void>((resolve, reject) => {
                req.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
                req.on('end', () => resolve());
                req.on('error', reject);
              });
              mutableReq.body = parseBody(Buffer.concat(chunks).toString('utf8'));
            }

            const mod = await server.ssrLoadModule(match.file) as {
              default?: (request: IncomingMessage, response: MockVercelResponse) => unknown;
            };
            if (typeof mod.default !== 'function') {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: `API handler not found: ${pathname}` }));
              return;
            }
            await mod.default(mutableReq, enhanceVercelResponse(res));
          } catch (err) {
            console.error('[dev-api]', pathname, err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
            if (!res.writableEnded) {
              res.end(JSON.stringify({
                error: err instanceof Error ? err.message : String(err),
              }));
            }
          }
        })();
      });
    },
  };
}

/** Emula /api/auth/* en `vite` con la misma lógica que las funciones Vercel. */
function siteAuthDevPlugin(): Plugin {
  return {
    name: 'site-auth-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        if (
          path !== '/api/auth/login'
          && path !== '/api/auth/session'
          && path !== '/api/auth/daily-code'
        ) {
          next();
          return;
        }

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return;
        }

        if (!hasSiteAccessPasswords()) {
          sendJson(res, 503, {
            error: 'PERMANENT_TOKEN_PUBLIC / PERMANENT_TOKEN_PRIVATE are not configured',
          });
          return;
        }

        const body = await readJsonBody(req);

        if (path === '/api/auth/login') {
          const password = typeof body.password === 'string' ? body.password : '';
          const result = resolveSiteLogin(password);
          if (!result.ok) {
            sendJson(res, 401, { error: 'Invalid password' });
            return;
          }
          sendJson(res, 200, {
            ok: true,
            token: result.token,
            kind: result.kind,
          });
          return;
        }

        if (path === '/api/auth/session') {
          const token = typeof body.token === 'string' ? body.token : '';
          const result = resolveSiteSession(token);
          if (!result.ok) {
            sendJson(res, 401, { ok: false });
            return;
          }
          sendJson(res, 200, { ok: true, kind: result.kind });
          return;
        }

        const token = typeof body.token === 'string' ? body.token : '';
        const now = new Date();
        const session = resolveSiteSession(token, now);
        if (!session.ok) {
          sendJson(res, 401, { error: 'Unauthorized' });
          return;
        }
        const rawAudience = typeof body.audience === 'string' ? body.audience.trim().toLowerCase() : '';
        const audience = isWeeklyAudience(rawAudience)
          ? rawAudience
          : (session.kind === 'mv' ? 'mv' : 'public');
        if (!canRevealWeeklyAudience(session.kind, audience)) {
          sendJson(res, 403, { error: 'Forbidden' });
          return;
        }

        const code = getRevealableWeeklyCode(session.kind, now, audience);
        if (!code) {
          sendJson(res, 503, { error: 'Weekly code is not configured' });
          return;
        }

        const weekKey = getSpanishAuthWeekKey(now);
        sendJson(res, 200, {
          ok: true,
          code,
          audience,
          dayKey: weekKey,
          weekKey,
          rotatesAtHour: 5,
          rotatesOn: 'monday',
          timeZone: 'Europe/Madrid',
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Carga .env / .env.local para process.env usado por siteAccess.
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }

  const appVersion = resolveAppVersion();

  return {
    plugins: [react(), siteAuthDevPlugin(), devApiPlugin()],
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
  };
});
