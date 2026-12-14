import { resolveModels, type AppConfig } from '../config.ts';
import type { RateLimiter } from './rateLimiter.ts';
import { withRateLimiter, type AiClient, type AiClientFactory, type AiMediaPart } from './client.ts';

export type CopilotDeps = {
  getConfig: () => AppConfig;
  ai: AiClientFactory;
  getLimiter: () => RateLimiter;
};

export type RewriteMode =
  | 'correcao_simples'
  | 'melhoria_objetiva'
  | 'reformulacao_tecnica'
  | 'solicitar_dados'
  | 'encerramento'
  | 'resumo_atendimento';

export type RewriteInput = {
  text?: string;
  conversationContext?: string;
  ticketId?: number | null;
  contactName?: string | null;
  contactPhone?: string | null;
  municipality?: string | null;
  detectedSystem?: string | null;
  mode: RewriteMode;
};

export type DossierInput = {
  conversationText: string;
  ticketId?: number | null;
  contactName?: string | null;
  contactPhone?: string | null;
  municipality?: string | null;
  detectedSystem?: string | null;
  media?: AiMediaPart[];
};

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

function badRequest(message: string): Error {
  return Object.assign(new Error(message), { statusCode: 400 });
}

function getClient(deps: CopilotDeps): { client: AiClient; model: string } {
  const cfg = deps.getConfig();
  if (!cfg.geminiApiKey) {
    throw badRequest('Chave da API Gemini não configurada em config.json');
  }
  const models = resolveModels(cfg.models);
  return {
    client: withRateLimiter(deps.ai(cfg.geminiApiKey), deps.getLimiter),
    model: models.analysis,
  };
}

const MODE_INSTRUCTIONS: Record<RewriteMode, string> = {
  correcao_simples:
    'Corrija apenas ortografia, acentuação, pontuação e concordância, preservando ao máximo as palavras originais.',
  melhoria_objetiva:
    'Melhore a clareza e a fluidez mantendo a mensagem curta, natural, direta e pronta para WhatsApp, sem acrescentar informações novas.',
  reformulacao_tecnica:
    'Reescreva com precisão técnica clara e natural para comunicação de suporte, sem jargão desnecessário.',
  solicitar_dados:
    'Formule uma solicitação objetiva e educada pedindo apenas os dados que faltam para avançar no suporte.',
  encerramento:
    'Elabore um encerramento curto, natural e profissional confirmando a conclusão do atendimento.',
  resumo_atendimento:
    'Analise o contexto da conversa e os metadados fornecidos e gere um resumo limpo em TEXTO PURO (NUNCA use asteriscos **, # ou Markdown). Use rótulos diretos seguidos de dois pontos e uma linha em branco entre blocos (ex.: Solicitante:, Município:, Sistema:, Problema:, O que foi feito:, Situação atual:).',
};

export async function rewriteReply(deps: CopilotDeps, input: RewriteInput): Promise<{ result: string; mode: RewriteMode }> {
  const text = (input.text ?? '').trim();
  const context = (input.conversationContext ?? '').trim();
  if (input.mode === 'resumo_atendimento') {
    if (!text && !context) {
      throw badRequest('Capture ou cole a conversa para gerar o resumo do atendimento');
    }
  } else if (!text) {
    throw badRequest('Informe o texto para reformulação');
  }

  const metaLines = [
    input.ticketId ? `Ticket: #${input.ticketId}` : '',
    input.contactName ? `Solicitante: ${input.contactName}` : '',
    input.contactPhone ? `Telefone: ${input.contactPhone}` : '',
    input.municipality ? `Município: ${input.municipality}` : '',
    input.detectedSystem ? `Sistema: ${input.detectedSystem}` : '',
  ].filter(Boolean);

  const { client, model } = getClient(deps);
  const result = await client.generateText({
    model,
    systemInstruction: [
      'Você é um especialista em comunicação de suporte técnico.',
      'REGRAS INVIOLÁVEIS:',
      '1. Escreva em português brasileiro natural, direto e profissional.',
      '2. NÃO encha linguiça: proibido saudações robóticas, desculpas excessivas, elogios artificiais ou frases genéricas de IA.',
      '3. Preserve integralmente o sentido e a intenção da mensagem original. Nunca invente informações, nomes de empresas, procedimentos ou justificativas.',
      '4. Retorne APENAS o texto final pronto para copiar e enviar.',
    ].join('\n'),
    prompt: [
      `Modo: ${MODE_INSTRUCTIONS[input.mode]}`,
      metaLines.length > 0 ? `\nMetadados do chamado:\n${metaLines.join(' | ')}` : '',
      context ? `\nContexto da conversa:\n${context.slice(0, 4500)}` : '',
      text ? `\nTexto original:\n${text}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  });

  const cleanResult =
    input.mode === 'resumo_atendimento'
      ? result.replace(/\*\*/g, '').replace(/^\s*[-*]\s+/gm, '• ')
      : result;

  return { result: cleanResult, mode: input.mode };
}

type RawDossierJson = Omit<DossierReport, 'markdownText'>;

const DOSSIER_SCHEMA: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: [
    'title',
    'context',
    'reportedProblem',
    'investigations',
    'confirmedFacts',
    'hypothesesAndUnknowns',
    'proceduresProvided',
    'outcome',
    'pendencies',
  ],
  properties: {
    title: { type: 'string' },
    context: { type: 'string' },
    reportedProblem: { type: 'string' },
    investigations: { type: 'array', items: { type: 'string' } },
    confirmedFacts: { type: 'array', items: { type: 'string' } },
    hypothesesAndUnknowns: { type: 'array', items: { type: 'string' } },
    proceduresProvided: { type: 'array', items: { type: 'string' } },
    outcome: { type: 'string' },
    pendencies: { type: 'array', items: { type: 'string' } },
  },
};

function formatDossierMarkdown(d: RawDossierJson): string {
  const list = (items: string[], emptyText: string) =>
    items.length > 0 ? items.map((i) => `- ${i}`).join('\n') : `- ${emptyText}`;

  const sections = [
    `# ${d.title}`,
    '',
    '## Contexto e Motivo',
    d.context,
    '',
    '## Problema Relatado',
    d.reportedProblem,
    '',
    '## Investigações e Testes Realizados',
    list(d.investigations, 'Nenhum teste registrado na conversa.'),
    '',
    '## Diagnóstico e Hipóteses',
    '### Fatos Confirmados',
    list(d.confirmedFacts, 'Nenhum fato técnico confirmado explicitamente.'),
    '',
    '### Hipóteses / Não Identificados',
    list(d.hypothesesAndUnknowns, 'Nenhuma hipótese pendente.'),
    '',
    '## Procedimentos e Orientações Fornecidos',
    list(d.proceduresProvided, 'Nenhum procedimento informado na conversa.'),
    '',
    '## Resultados e Desfecho',
    d.outcome,
  ];

  if (d.pendencies.length > 0) {
    sections.push('', '## Pendências', list(d.pendencies, ''));
  }

  return sections.join('\n');
}

export async function generateDossier(deps: CopilotDeps, input: DossierInput): Promise<DossierReport> {
  const conv = input.conversationText.trim();
  const media = input.media ?? [];
  if (!conv && media.length === 0) {
    throw badRequest('Informe a conversa ou cole um print para gerar o dossiê');
  }

  const metaLines = [
    input.ticketId ? `Ticket: #${input.ticketId}` : '',
    input.contactName ? `Solicitante: ${input.contactName}` : '',
    input.contactPhone ? `Telefone: ${input.contactPhone}` : '',
    input.municipality ? `Município: ${input.municipality}` : '',
    input.detectedSystem ? `Sistema: ${input.detectedSystem}` : '',
  ].filter(Boolean);

  const { client, model } = getClient(deps);
  const raw = await client.generateJson<RawDossierJson>({
    model,
    media,
    systemInstruction: [
      'Você elabora Dossiês Técnicos de Atendimento exclusivamente para análise e documentação interna do analista.',
      'REGRAS INVIOLÁVEIS:',
      '1. NÃO mencione encaminhamento, transferência ou envio de chamado para terceiros.',
      '2. Seja 100% fiel ao histórico e às mídias anexadas. Nunca invente informações, códigos de erro ou procedimentos.',
      '3. No campo context ("Contexto e motivo"), cite explicitamente quem entrou em contato (nome/telefone se disponível), o município e o sistema envolvido quando identificados.',
      '4. Diferencie claramente fatos confirmados (confirmedFacts) de hipóteses ou pontos não identificados (hypothesesAndUnknowns).',
      '5. Use parágrafos curtos, linguagem técnica objetiva e itens de lista claros e escaneáveis.',
      '6. Em pendencies, retorne array vazio [] caso não existam pendências.',
    ].join('\n'),
    prompt: [
      'Analise toda a conversa e eventuais prints/áudios anexados e gere o relatório técnico estruturado:',
      metaLines.length > 0 ? `\nMetadados identificados no atendimento:\n${metaLines.join(' | ')}` : '',
      '',
      conv || '(Atendimento baseado apenas nas mídias anexadas)',
    ].join('\n'),
    schema: DOSSIER_SCHEMA,
  });

  const ticketPrefix = input.ticketId ? `#${input.ticketId} — ` : '';
  const finalRaw: RawDossierJson = {
    ...raw,
    title: raw.title.includes('#') || !ticketPrefix ? raw.title : `${ticketPrefix}${raw.title}`,
  };

  return {
    ...finalRaw,
    markdownText: formatDossierMarkdown(finalRaw),
  };
}
