import { loadConfig } from './config.ts';
import { ensureLocalToken } from './security.ts';
import { createGeminiClient } from './ai/client.ts';
import { buildApp } from './app.ts';

async function main() {
  const cfg = loadConfig();
  const token = ensureLocalToken(cfg.dataDir);
  const app = buildApp({
    getConfig: () => loadConfig(),
    token,
    ai: createGeminiClient,
  });

  await app.listen({ port: cfg.port, host: cfg.host });
  console.log('====================================================');
  console.log(' Fiorilli Copilot — Servidor Local');
  console.log('====================================================');
  console.log(` Endereço local : http://${cfg.host}:${cfg.port}`);
  console.log(` Pasta de dados : ${cfg.dataDir}`);
  console.log(` Chave Gemini   : ${cfg.geminiApiKey ? 'Configurada' : 'Não configurada'}`);
  console.log('----------------------------------------------------');
  console.log(' Pressione Ctrl+C para encerrar.');
  console.log('====================================================');
}

main().catch((err) => {
  console.error('Erro ao iniciar servidor enxuto:', err);
  process.exit(1);
});
