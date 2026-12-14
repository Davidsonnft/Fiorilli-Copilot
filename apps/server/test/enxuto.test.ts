import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import type { AiClientFactory } from '../src/ai/client.ts';

const TEST_TOKEN = 'a'.repeat(64);
const auth = { 'x-copilot-token': TEST_TOKEN };

const mockAi: AiClientFactory = () => ({
  async listModels() {
    return [];
  },
  async embedTexts(texts) {
    return texts.map(() => new Float32Array([0.1, 0.2]));
  },
  async generateText(opts) {
    return `Texto revisado: ${opts.prompt.slice(0, 30)}`;
  },
  async generateJson<T>() {
    return {
      title: 'Relatório — Erro ao salvar frequência no SIE',
      context: 'Servidor solicitou apoio após falha ao gravar lançamento no diário.',
      reportedProblem: 'Botão de salvar não conclui o registro de frequência.',
      investigations: ['Verificado período letivo da escola no SIE'],
      confirmedFacts: ['Período letivo do 2º bimestre estava fechado'],
      hypothesesAndUnknowns: ['Não informado se ocorre em outras turmas'],
      proceduresProvided: ['Liberado período letivo e orientado novo teste'],
      outcome: 'Servidor testou e confirmou gravação normal.',
      pendencies: [],
    } as T;
  },
});

test('GET /health responde ok e rotas /api exigem token', async () => {
  const cfg = loadConfig({ ...process.env, GEMINI_API_KEY: 'k', COPILOT_PORT: '4518' });
  const app = buildApp({ getConfig: () => cfg, token: TEST_TOKEN, ai: mockAi });

  const health = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(health.statusCode, 200);
  assert.equal(health.json().status, 'ok');

  const unauth = await app.inject({
    method: 'POST',
    url: '/api/copilot/rewrite',
    payload: { text: 'oi', mode: 'correcao_simples' },
  });
  assert.equal(unauth.statusCode, 401);
  await app.close();
});

test('POST /api/copilot/rewrite e POST /api/copilot/dossier funcionam com formato estruturado', async () => {
  const cfg = loadConfig({ ...process.env, GEMINI_API_KEY: 'k', COPILOT_PORT: '4518' });
  const app = buildApp({ getConfig: () => cfg, token: TEST_TOKEN, ai: mockAi });

  const rw = await app.inject({
    method: 'POST',
    url: '/api/copilot/rewrite',
    headers: auth,
    payload: { text: 'pode testa agora', mode: 'correcao_simples' },
  });
  assert.equal(rw.statusCode, 200);
  assert.equal(rw.json().mode, 'correcao_simples');
  assert.match(rw.json().result, /Texto revisado/);

  const ds = await app.inject({
    method: 'POST',
    url: '/api/copilot/dossier',
    headers: auth,
    payload: { conversationText: '[10:15] Solicitante: Não consigo salvar frequência no SIE.' },
  });
  assert.equal(ds.statusCode, 200);
  const body = ds.json();
  assert.equal(body.title, 'Relatório — Erro ao salvar frequência no SIE');
  assert.equal(body.confirmedFacts.length, 1);
  assert.equal(body.hypothesesAndUnknowns.length, 1);
  assert.match(body.markdownText, /## Contexto e Motivo/);
  assert.match(body.markdownText, /### Fatos Confirmados/);
  await app.close();
});
