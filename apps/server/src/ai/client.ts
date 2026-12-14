import { createPartFromBase64, createPartFromText, GoogleGenAI, type Part } from '@google/genai';
import { DEFAULT_MODELS } from '../config.ts';
const EMBEDDING_DIM = 768;
import type { RateLimiter } from './rateLimiter.ts';

export const EMBED_BATCH_SIZE = 100;
export const MAX_EMBED_BATCH_CHARS = 65_000;

export type ModelInfo = { name: string; supportsGenerate: boolean; supportsEmbed: boolean };

export type AiMediaPart = { mimeType: string; dataBase64: string };

export type GenerateTextOpts = {
  prompt: string;
  systemInstruction?: string;
  media?: AiMediaPart[];
  model?: string;
  temperature?: number;
};

export type GenerateJsonOpts = GenerateTextOpts & {
  schema: Record<string, unknown>;
};

export type AiClient = {
  listModels(): Promise<ModelInfo[]>;
  embedTexts(texts: string[], model?: string): Promise<Float32Array[]>;
  generateText(opts: GenerateTextOpts): Promise<string>;
  generateJson<T>(opts: GenerateJsonOpts): Promise<T>;
};

export type AiClientFactory = (apiKey: string) => AiClient;

export function splitEmbedBatches(
  texts: string[],
  maxItems = EMBED_BATCH_SIZE,
  maxChars = MAX_EMBED_BATCH_CHARS,
): string[][] {
  if (texts.length === 0) return [];
  const out: string[][] = [];
  let current: string[] = [];
  let currentChars = 0;

  for (const t of texts) {
    if (current.length > 0 && (current.length >= maxItems || currentChars + t.length > maxChars)) {
      out.push(current);
      current = [];
      currentChars = 0;
    }
    current.push(t);
    currentChars += t.length;
  }
  if (current.length > 0) out.push(current);
  return out;
}

export function parseRetryDelayMs(err: unknown): number | null {
  const msg = err instanceof Error ? err.message : typeof err === 'string' ? err : JSON.stringify(err ?? '');
  if (!/429|RESOURCE_EXHAUSTED/i.test(msg)) return null;
  if (/PerDay/i.test(msg)) return null;
  if (!/PerMinute|TokensPerMinute|RequestsPerMinute/i.test(msg)) return null;

  const m = /retry in\s+(\d+(?:\.\d+)?)s|"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i.exec(msg);
  const rawSeconds = m ? Number(m[1] ?? m[2]) : 25;
  const delayMs = Math.ceil(rawSeconds * 1000) + 1_500;
  return Math.min(Math.max(delayMs, 1_500), 65_000);
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function retryOnMinuteQuota<T>(
  fn: () => Promise<T>,
  sleep: (ms: number) => Promise<void> = defaultSleep,
  maxRetries = 3,
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (err) {
      const waitMs = parseRetryDelayMs(err);
      if (waitMs === null || attempt >= maxRetries) throw err;
      attempt++;
      await sleep(waitMs);
    }
  }
}

export function normalizeGeminiMimeType(rawMime: string): string {
  const base = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!base) return 'application/octet-stream';
  if (base === 'application/ogg' || base === 'audio/opus' || base === 'audio/x-ogg') return 'audio/ogg';
  if (base === 'audio/x-wav') return 'audio/wav';
  if (base === 'audio/x-m4a') return 'audio/mp4';
  if (base === 'image/jpg') return 'image/jpeg';
  return base;
}

function buildParts(opts: GenerateTextOpts): Part[] {
  const parts: Part[] = [];
  for (const m of opts.media ?? []) {
    const cleanB64 = m.dataBase64.includes(',') ? m.dataBase64.split(',').pop()! : m.dataBase64;
    parts.push(createPartFromBase64(cleanB64, normalizeGeminiMimeType(m.mimeType)));
  }
  parts.push(createPartFromText(opts.prompt));
  return parts;
}

export const createGeminiClient: AiClientFactory = (apiKey) => {
  const ai = new GoogleGenAI({ apiKey });
  return {
    async listModels() {
      const out: ModelInfo[] = [];
      const pager = await ai.models.list({ config: { pageSize: 100 } });
      for await (const m of pager) {
        const actions = m.supportedActions ?? [];
        out.push({
          name: m.name ?? '',
          supportsGenerate: actions.includes('generateContent'),
          supportsEmbed: actions.includes('embedContent'),
        });
      }
      return out.filter((m) => m.name);
    },
    async embedTexts(texts, model = DEFAULT_MODELS.embedding) {
      if (texts.length === 0) return [];
      const vectors: Float32Array[] = [];
      for (const batch of splitEmbedBatches(texts)) {
        const res = await retryOnMinuteQuota(() =>
          ai.models.embedContent({
            model,
            contents: batch,
            config: { outputDimensionality: EMBEDDING_DIM },
          }),
        );
        const embs = res.embeddings ?? [];
        if (embs.length !== batch.length) {
          throw new Error(`Resposta inesperada de embedding: esperado ${batch.length}, recebido ${embs.length}`);
        }
        for (const item of embs) {
          vectors.push(Float32Array.from(item.values ?? []));
        }
      }
      return vectors;
    },
    async generateText(opts) {
      const res = await retryOnMinuteQuota(() =>
        ai.models.generateContent({
          model: opts.model ?? DEFAULT_MODELS.analysis,
          contents: buildParts(opts),
          config: {
            systemInstruction: opts.systemInstruction,
            temperature: opts.temperature ?? 0.2,
          },
        }),
      );
      return (res.text ?? '').trim();
    },
    async generateJson<T>(opts: GenerateJsonOpts): Promise<T> {
      const res = await retryOnMinuteQuota(() =>
        ai.models.generateContent({
          model: opts.model ?? DEFAULT_MODELS.analysis,
          contents: buildParts(opts),
          config: {
            systemInstruction: opts.systemInstruction,
            temperature: opts.temperature ?? 0.1,
            responseMimeType: 'application/json',
            responseJsonSchema: opts.schema,
          },
        }),
      );
      const raw = (res.text ?? '').trim();
      try {
        return JSON.parse(raw) as T;
      } catch {
        throw new Error(`Resposta JSON inválida da IA: ${raw.slice(0, 120)}`);
      }
    },
  };
};

/** Envolve um AiClient aplicando o limitador de RPM/RPD antes de cada chamada remota (1 lote = 1 cota). */
export function withRateLimiter(client: AiClient, getLimiter: () => RateLimiter): AiClient {
  return {
    async listModels() {
      await getLimiter().acquire();
      return client.listModels();
    },
    async embedTexts(texts, model) {
      if (texts.length === 0) return [];
      const out: Float32Array[] = [];
      for (const batch of splitEmbedBatches(texts)) {
        await getLimiter().acquire();
        const part = await client.embedTexts(batch, model);
        out.push(...part);
      }
      return out;
    },
    async generateText(opts) {
      await getLimiter().acquire();
      return client.generateText(opts);
    },
    async generateJson<T>(opts: GenerateJsonOpts): Promise<T> {
      await getLimiter().acquire();
      return client.generateJson<T>(opts);
    },
  };
}
