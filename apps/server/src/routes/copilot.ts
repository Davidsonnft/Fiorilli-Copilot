import type { FastifyInstance } from 'fastify';
import type { AppDeps } from '../app.ts';
import { generateDossier, rewriteReply, type DossierInput, type RewriteInput } from '../ai/copilot.ts';

const REWRITE_MODES = [
  'correcao_simples',
  'melhoria_objetiva',
  'reformulacao_tecnica',
  'solicitar_dados',
  'encerramento',
  'resumo_atendimento',
] as const;

const mediaSchema = {
  type: 'array',
  maxItems: 6,
  items: {
    type: 'object',
    additionalProperties: false,
    required: ['mimeType', 'dataBase64'],
    properties: {
      mimeType: { type: 'string', minLength: 3 },
      dataBase64: { type: 'string', minLength: 1 },
    },
  },
} as const;

export function registerCopilotRoutes(app: FastifyInstance, deps: AppDeps): void {
  const copilotDeps = {
    getConfig: deps.getConfig,
    ai: deps.ai,
    getLimiter: deps.getLimiter,
  };

  app.post<{ Body: RewriteInput }>(
    '/api/copilot/rewrite',
    {
      schema: {
        body: {
          type: 'object',
          additionalProperties: false,
          required: ['mode'],
          properties: {
            text: { type: 'string' },
            conversationContext: { type: 'string' },
            contactName: { type: ['string', 'null'] },
            contactPhone: { type: ['string', 'null'] },
            municipality: { type: ['string', 'null'] },
            detectedSystem: { type: ['string', 'null'] },
            mode: { type: 'string', enum: [...REWRITE_MODES] },
          },
        },
      },
    },
    async (req) => rewriteReply(copilotDeps, req.body),
  );

  app.post<{ Body: DossierInput }>(
    '/api/copilot/dossier',
    {
      schema: {
        body: {
          type: 'object',
          additionalProperties: false,
          required: ['conversationText'],
          properties: {
            conversationText: { type: 'string' },
            ticketId: { type: ['integer', 'null'] },
            contactName: { type: ['string', 'null'] },
            contactPhone: { type: ['string', 'null'] },
            municipality: { type: ['string', 'null'] },
            detectedSystem: { type: ['string', 'null'] },
            media: mediaSchema,
          },
        },
      },
    },
    async (req) => generateDossier(copilotDeps, req.body),
  );
}
