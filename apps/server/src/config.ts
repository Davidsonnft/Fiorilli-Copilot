import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type ModelConfig = {
  analysis: string | null;
  sync: string | null;
  embedding: string | null;
};

export type RateLimits = { rpm: number; rpd: number };

export type AppConfig = {
  host: string;
  port: number;
  dataDir: string;
  geminiApiKey: string | null;
  models: ModelConfig;
  rateLimits: RateLimits;
};

export const DEFAULT_PORT = 4518;
export const CONFIG_FILE = 'config.json';

export const DEFAULT_MODELS = {
  analysis: 'gemini-3.5-flash-lite',
  sync: 'gemini-3.5-flash-lite',
  embedding: 'gemini-embedding-001',
} as const;

export function resolveModels(m: ModelConfig) {
  return {
    analysis: nonBlank(m.analysis) ?? DEFAULT_MODELS.analysis,
    sync: nonBlank(m.sync) ?? DEFAULT_MODELS.sync,
    embedding: nonBlank(m.embedding) ?? DEFAULT_MODELS.embedding,
  };
}

function defaultDataDir(env: NodeJS.ProcessEnv): string {
  const base = env.LOCALAPPDATA ?? join(env.USERPROFILE ?? '.', 'AppData', 'Local');
  return join(base, 'FiorilliCopilot');
}

function nonBlank(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const dataDir = env.COPILOT_DATA_DIR ?? defaultDataDir(env);
  mkdirSync(dataDir, { recursive: true });

  const filePath = join(dataDir, CONFIG_FILE);
  let file: Partial<AppConfig> = {};
  if (existsSync(filePath)) {
    file = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<AppConfig>;
  }

  const rawPort = env.PORT ?? env.COPILOT_PORT;
  const port = rawPort ? Number(rawPort) : DEFAULT_PORT;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Porta inválida: ${rawPort}`);
  }
  const host = env.HOST ?? (env.PORT ? '0.0.0.0' : '127.0.0.1');

  return {
    host,
    port,
    dataDir,
    geminiApiKey: nonBlank(env.GEMINI_API_KEY) ?? nonBlank(file.geminiApiKey),
    models: {
      analysis: file.models?.analysis ?? null,
      sync: file.models?.sync ?? null,
      embedding: file.models?.embedding ?? null,
    },
    rateLimits: {
      rpm: file.rateLimits?.rpm ?? 30,
      rpd: file.rateLimits?.rpd ?? 1000,
    },
  };
}
