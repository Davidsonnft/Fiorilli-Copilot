import Fastify, { type FastifyInstance } from 'fastify';
import type { AppConfig } from './config.ts';
import type { AiClientFactory } from './ai/client.ts';
import { createRateLimiter, type RateLimiter } from './ai/rateLimiter.ts';
import { registerSecurity } from './security.ts';
import { registerCopilotRoutes } from './routes/copilot.ts';

export const VERSION = '1.0.0-enxuto';

export type AppDeps = {
  getConfig: () => AppConfig;
  token: string;
  ai: AiClientFactory;
  getLimiter: () => RateLimiter;
};

export type BuildAppInput = Omit<AppDeps, 'getLimiter'> & {
  rateLimiter?: RateLimiter;
};

export function buildApp(input: BuildAppInput): FastifyInstance {
  let cachedKey = '';
  let cachedLimiter: RateLimiter | null = input.rateLimiter ?? null;
  const getLimiter = () => {
    if (input.rateLimiter) return input.rateLimiter;
    const { rpm, rpd } = input.getConfig().rateLimits;
    const key = `${rpm}:${rpd}`;
    if (!cachedLimiter || cachedKey !== key) {
      cachedKey = key;
      cachedLimiter = createRateLimiter({ rpm, rpd });
    }
    return cachedLimiter;
  };

  const deps: AppDeps = { ...input, getLimiter };
  const app = Fastify({ logger: false, bodyLimit: 25 * 1024 * 1024 });

  app.setErrorHandler((err: { statusCode?: number; validation?: unknown; message: string }, _req, reply) => {
    if (err.validation) return reply.code(400).send({ error: `Dados inválidos: ${err.message}` });
    const code = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
    return reply.code(code).send({ error: code === 500 ? `Erro interno: ${err.message}` : err.message });
  });

  registerSecurity(app, deps.token);
  app.get('/health', async () => ({ status: 'ok', version: VERSION }));
  app.get('/', async (_req, reply) => {
    return reply
      .type('text/html; charset=utf-8')
      .send(
        `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/><meta name="copilot-token" content="${deps.token}"/><title>Fiorilli Copilot</title></head><body style="font-family:sans-serif;padding:24px;"><h2>Fiorilli Copilot</h2><p>Servidor local ativo na porta ${deps.getConfig().port}. Use o Painel Lateral da extensão Chrome.</p></body></html>`,
      );
  });

  registerCopilotRoutes(app, deps);
  return app;
}
