import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';

export const TOKEN_HEADER = 'x-copilot-token';
const TOKEN_FILE = 'token.txt';

export function ensureLocalToken(dataDir: string): string {
  const file = join(dataDir, TOKEN_FILE);
  if (existsSync(file)) {
    const existing = readFileSync(file, 'utf8').trim();
    if (/^[0-9a-f]{64}$/.test(existing)) return existing;
  }
  const token = randomBytes(32).toString('hex');
  writeFileSync(file, token, 'utf8');
  return token;
}

const LOCAL_WEB_ORIGINS = new Set(['http://127.0.0.1:5173', 'http://localhost:5173']);

export function isAllowedOrigin(origin: string): boolean {
  return LOCAL_WEB_ORIGINS.has(origin) || /^chrome-extension:\/\/[a-z]{16,64}$/.test(origin);
}

function tokensMatch(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function registerSecurity(app: FastifyInstance, token: string): void {
  app.register(cors, {
    origin: (origin, cb) => cb(null, origin !== undefined && isAllowedOrigin(origin)),
    allowedHeaders: ['content-type', TOKEN_HEADER],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  app.addHook('onRequest', async (req, reply) => {
    if (req.method === 'OPTIONS' || !req.url.startsWith('/api/')) return;
    const given = req.headers[TOKEN_HEADER];
    if (typeof given !== 'string' || !tokensMatch(given, token)) {
      return reply.code(401).send({ error: 'Token local inválido ou ausente' });
    }
  });

  app.get('/api/ping', async () => ({ ok: true }));
}
