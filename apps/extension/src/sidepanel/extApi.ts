import type { ExtractedSpokenTicket } from '../spokenAdapter.ts';
import type { CapturedMediaPart } from '../content.ts';

export const SERVER_URL = 'http://127.0.0.1:4518';
const STORAGE_KEY = 'fiorilli_copilot_enxuto_token';

export type RewriteMode =
  | 'correcao_simples'
  | 'melhoria_objetiva'
  | 'reformulacao_tecnica'
  | 'solicitar_dados'
  | 'encerramento'
  | 'resumo_atendimento';

export type DossierReport = {
  title: string;
  context: string;
  reportedProblem: string;
  investigations: string[];
  confirmedFacts: string[];
  hypothesesAndUnknowns: string[];
  proceduresProvided: string[];
  outcome: string;
  pendencies: string[];
  markdownText: string;
};

let memoryToken = '';

export async function getStoredToken(): Promise<string> {
  if (memoryToken) return memoryToken;
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    const res = await chrome.storage.local.get(STORAGE_KEY);
    const val = typeof res[STORAGE_KEY] === 'string' ? res[STORAGE_KEY].trim() : '';
    if (val) {
      memoryToken = val;
      return val;
    }
  }
  const fromLocal = localStorage.getItem(STORAGE_KEY)?.trim() ?? '';
  if (fromLocal) memoryToken = fromLocal;
  return fromLocal;
}

export async function saveToken(token: string): Promise<void> {
  const clean = token.trim();
  memoryToken = clean;
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    await chrome.storage.local.set({ [STORAGE_KEY]: clean });
  }
  localStorage.setItem(STORAGE_KEY, clean);
}

export async function autoPairToken(): Promise<string | null> {
  try {
    const res = await fetch(`${SERVER_URL}/`, { cache: 'no-store' });
    if (!res.ok) return null;
    const html = await res.text();
    const match = /<meta\s+name=["']copilot-token["']\s+content=["']([0-9a-f]{64})["']/i.exec(html);
    if (!match?.[1]) return null;
    await saveToken(match[1]);
    return match[1];
  } catch {
    return null;
  }
}

export async function checkServerHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${SERVER_URL}/health`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}, retriedAuth = false): Promise<T> {
  let token = await getStoredToken();
  if (!token) token = (await autoPairToken()) ?? '';

  const headers = new Headers(init.headers);
  if (token) headers.set('X-Copilot-Token', token);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${SERVER_URL}${path}`, { ...init, headers });
  if (res.status === 401 && !retriedAuth) {
    const paired = await autoPairToken();
    if (paired) return apiFetch<T>(path, init, true);
  }

  const text = await res.text();
  let data: unknown = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const msg =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Erro HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

export const extApi = {
  rewrite(payload: {
    text?: string;
    conversationContext?: string;
    contactName?: string | null;
    contactPhone?: string | null;
    municipality?: string | null;
    detectedSystem?: string | null;
    mode: RewriteMode;
  }) {
    return apiFetch<{ result: string; mode: RewriteMode }>('/api/copilot/rewrite', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  dossier(payload: {
    conversationText: string;
    ticketId?: number | null;
    contactName?: string | null;
    contactPhone?: string | null;
    municipality?: string | null;
    detectedSystem?: string | null;
    media?: { mimeType: string; dataBase64: string }[];
  }) {
    return apiFetch<DossierReport>('/api/copilot/dossier', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export function hasChromeRuntime(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.runtime?.id);
}

export type SpokenCaptureResponse = {
  ok: true;
  extracted: ExtractedSpokenTicket;
  media: CapturedMediaPart[];
  warnings: string[];
};

export async function captureSpokenConversation(): Promise<SpokenCaptureResponse> {
  if (!hasChromeRuntime()) {
    throw new Error('Abra pelo Painel Lateral da Extensão no Chrome para capturar do Spoken.');
  }
  return new Promise<SpokenCaptureResponse>((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'CAPTURE_SPOKEN' }, (resp: SpokenCaptureResponse & { ok?: boolean; error?: string }) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (!resp) {
        reject(new Error('Sem resposta da extensão'));
        return;
      }
      if ((resp as { ok?: boolean }).ok === false) {
        reject(new Error(resp.error ?? 'Falha na leitura do Spoken'));
        return;
      }
      resolve(resp);
    });
  });
}
