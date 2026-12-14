export type SystemCode = 'SIS' | 'SIE' | 'FLOWDOCS' | 'SAS' | 'SSE';

export type SpokenMessage = {
  senderRole: 'bot' | 'client' | 'agent';
  senderName: string | null;
  text: string;
  time: string | null;
};

export type SpokenMediaItem = {
  kind: 'image' | 'audio';
  src: string;
  width: number | null;
  height: number | null;
};

export type SpokenRawSnapshot = {
  url: string;
  headerText: string;
  headerPills: string[];
  contactNameHint: string | null;
  contactText: string;
  contactTags: string[];
  messages: SpokenMessage[];
  mediaItems: SpokenMediaItem[];
  isClosedView?: boolean;
};

export type ExtractedSpokenTicket = {
  ticketId: number | null;
  spokenUrl: string;
  spokenStatus: string | null;
  assignedAgent: string | null;
  isMine: boolean;
  spokenQueue: string | null;
  detectedSystem: SystemCode | null;
  contactName: string | null;
  contactPhone: string | null;
  spokenMunicipality: string | null;
  hasSpokenMunicipalityTag: boolean;
  mentionedMunicipality: string | null;
  startedAtTime: string | null;
  durationSeconds: number | null;
  lastMsgTimestamp: string | null;
  subjectHint: string | null;
  conversationText: string;
  agentRepliesText: string;
  mediaCandidates: { kind: 'image' | 'audio'; src: string }[];
  unloadedAudioCount: number;
};

export type SpokenPageDiagnostics = {
  url: string;
  isAtendimentoUrl: boolean;
  ticketId: number | null;
  spokenStatus: string | null;
  detectedSystem: SystemCode | null;
  headerPillsCount: number;
  messagesCount: number;
  imagesCount: number;
  audiosLoadedCount: number;
  audiosUnloadedCount: number;
  hasPhone: boolean;
  hasMunicipalityTag: boolean;
  spokenMunicipality: string | null;
  detectedTags: string[];
  sampleMessages?: string[];
};

export type SpokenSidebarTab = 'todos' | 'encerrados' | 'em_andamento' | 'aguardando';

export type SpokenSidebarCard = {
  ticketId: number;
  cardDateIso: string | null;
  lastMsgTime: string | null;
  lastMsgPreview: string;
  contactName: string | null;
  contactPhone: string | null;
  queueText: string | null;
  detectedSystem: SystemCode | null;
  municipalityHint: string | null;
  assignedAgent: string | null;
  isMine: boolean;
  tabStatus: string;
  fingerprint: string;
};

const CANONICAL_MUNICIPALITIES = [
  'Angra dos Reis',
  'Aperibé',
  'Araruama',
  'Areal',
  'Armação dos Búzios',
  'Arraial do Cabo',
  'Barra do Piraí',
  'Barra Mansa',
  'Belford Roxo',
  'Bom Jardim',
  'Bom Jesus do Itabapoana',
  'Cabo Frio',
  'Cachoeiras de Macacu',
  'Cambuci',
  'Campos dos Goytacazes',
  'Cantagalo',
  'Carapebus',
  'Cardoso Moreira',
  'Carmo',
  'Casimiro de Abreu',
  'Comendador Levy Gasparian',
  'Conceição de Macabu',
  'Cordeiro',
  'Duas Barras',
  'Duque de Caxias',
  'Engenheiro Paulo de Frontin',
  'Guapimirim',
  'Iguaba Grande',
  'Itaboraí',
  'Itaguaí',
  'Italva',
  'Itaocara',
  'Itaperuna',
  'Itatiaia',
  'Japeri',
  'Laje do Muriaé',
  'Macaé',
  'Macuco',
  'Magé',
  'Mangaratiba',
  'Maricá',
  'Mendes',
  'Mesquita',
  'Miguel Pereira',
  'Miracema',
  'Natividade',
  'Nilópolis',
  'Niterói',
  'Nova Friburgo',
  'Nova Iguaçu',
  'Paracambi',
  'Paraíba do Sul',
  'Paraty',
  'Paty do Alferes',
  'Petrópolis',
  'Pinheiral',
  'Piraí',
  'Porciúncula',
  'Porto Real',
  'Quatis',
  'Queimados',
  'Quissamã',
  'Resende',
  'Rio Bonito',
  'Rio Claro',
  'Rio das Flores',
  'Rio das Ostras',
  'Rio de Janeiro',
  'Santa Maria Madalena',
  'Santo Antônio de Pádua',
  'São Fidélis',
  'São Francisco de Itabapoana',
  'São Gonçalo',
  'São João da Barra',
  'São João de Meriti',
  'São José de Ubá',
  'São José do Vale do Rio Preto',
  'São Pedro da Aldeia',
  'São Sebastião do Alto',
  'Sapucaia',
  'Saquarema',
  'Seropédica',
  'Silva Jardim',
  'Sumidouro',
  'Tanguá',
  'Teresópolis',
  'Trajano de Moraes',
  'Três Rios',
  'Valença',
  'Varre-Sai',
  'Vassouras',
  'Volta Redonda',
] as const;

const MUNICIPALITY_ALIASES: { alias: string; canonical: string; tagOnly?: boolean }[] = [
  ...CANONICAL_MUNICIPALITIES.map((c) => ({ alias: c, canonical: c })),
  { alias: 'Parati', canonical: 'Paraty' },
  { alias: 'Búzios', canonical: 'Armação dos Búzios' },
  { alias: 'Levy Gasparian', canonical: 'Comendador Levy Gasparian' },
  { alias: 'Paulo de Frontin', canonical: 'Engenheiro Paulo de Frontin' },
  { alias: 'Trajano de Morais', canonical: 'Trajano de Moraes' },
  { alias: 'Casimiro', canonical: 'Casimiro de Abreu', tagOnly: true },
  { alias: 'C. de Abreu', canonical: 'Casimiro de Abreu', tagOnly: true },
  { alias: 'C de Abreu', canonical: 'Casimiro de Abreu', tagOnly: true },
  { alias: 'Friburgo', canonical: 'Nova Friburgo', tagOnly: true },
  { alias: 'Angra', canonical: 'Angra dos Reis', tagOnly: true },
  { alias: 'Cachoeiras', canonical: 'Cachoeiras de Macacu', tagOnly: true },
  { alias: 'Arraial', canonical: 'Arraial do Cabo', tagOnly: true },
  { alias: 'Pádua', canonical: 'Santo Antônio de Pádua', tagOnly: true },
  { alias: 'Madalena', canonical: 'Santa Maria Madalena', tagOnly: true },
  { alias: 'São Pedro', canonical: 'São Pedro da Aldeia', tagOnly: true },
];

const PHONE_RE = /(?:\+?55\s*)?\(?\d{2}\)?\s*9?\d{4}[-\s]?\d{4}/;
const TICKET_URL_RE = /\/atendimento\/(\d+)/i;
const TICKET_HASH_RE = /#(\d{3,8})\b/;
const DURATION_RE = /Dura[çc][ãa]o:\s*(\d{2}):(\d{2}):(\d{2})/i;
const START_RE = /In[íi]cio:\s*(\d{2}:\d{2}:\d{2})/i;
const STATUS_WORD_RE =
  /^(atendendo|em atendimento|aguardando|aguardando retorno|encerrado|finalizado|conclu[íi]do|concluido|fechado|resolvido|pendente|transferido|aberto)$/i;
const ACTION_OR_CHROME_RE =
  /^(em andamento|aguardando|todos|todas|encerrados|finalizados|n[ãa]o lidas|nao lidas|lidas|mais recentes|mais antigos|filtros|limpar|pesquisar|data inicial|data final|n[ºo°]\s*ticket|ticket|tickets|filas|usu[áa]rio|usuario|nome|contato|transferir|encerrar|reabrir|escuro|claro|nova mensagem|sugest[õo]es|sugestoes|anydesk|bom dia|boa tarde|boa noite)$/i;
const SYSTEM_TOKEN_RE = /\b(flow\s*docs|sis(?:\s*web)?|sie|sas(?:\s*web)?|sse)\b/i;
const NON_MUNICIPALITY_TAG_RE =
  /^(vip|urgente|prioridade|recorrente|retorno|servidor|cidad[ãa]o|cidadao|setor|secretaria|sa[úu]de|saude|educa[çc][ãa]o|educacao|assist[êe]ncia|assistencia|social|administra[çc][ãa]o|administracao|fazenda|tributos|rh|recursos humanos|ti|inform[áa]tica|informatica|jur[íi]dico|juridico|compras|licita[çc][ãa]o|licitacao|gabinete|teste)$/i;
const MUNICIPAL_PREFIX_RE =
  /^(?:pm|pref\.?|prefeitura(?:\s+(?:municipal\s+)?d[aeo])?|c[âa]mara(?:\s+(?:municipal\s+)?d[aeo])?|munic[íi]pio(?:\s+d[aeo])?:?)\s+(.+)$/i;
const CITY_UF_RE = /^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s]{2,35})\s*[-/]\s*(?:RJ|MG|SP|ES|BA|PR|RS|SC)$/i;

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const MUNICIPALITY_MATCHERS = [...MUNICIPALITY_ALIASES]
  .map((entry) => ({
    canonical: entry.canonical,
    tagOnly: Boolean(entry.tagOnly),
    n: norm(entry.alias),
  }))
  .sort((a, b) => b.n.length - a.n.length)
  .map((entry) => ({
    canonical: entry.canonical,
    tagOnly: entry.tagOnly,
    regex: new RegExp(`(?:^|[^a-z0-9])${escapeRegex(entry.n)}(?:$|[^a-z0-9])`),
  }));

function matchKnownMunicipality(text: string, allowTagOnlyAliases = true): string | null {
  const n = norm(text);
  if (!n) return null;
  for (const m of MUNICIPALITY_MATCHERS) {
    if (!allowTagOnlyAliases && m.tagOnly) continue;
    if (m.regex.test(n)) return m.canonical;
  }
  return null;
}

function isStructuralBadge(text: string): boolean {
  const clean = text.trim();
  if (!clean || clean.length < 2) return true;
  if (/^#?\d{3,8}$/.test(clean) || /^#\d+$/.test(clean)) return true;
  if (/^\+\d+$/.test(clean)) return true;
  if (STATUS_WORD_RE.test(clean) || STATUS_WORD_RE.test(norm(clean))) return true;
  if (ACTION_OR_CHROME_RE.test(clean) || ACTION_OR_CHROME_RE.test(norm(clean))) return true;
  if (/^(inicio|espera|duracao|fim|encerrado em|finalizado em):/i.test(norm(clean))) return true;
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(clean)) return true;
  if (/^\d{2}\/\d{2}\/\d{2,4}(?:\s+\d{2}:\d{2})?$/.test(clean)) return true;
  if (PHONE_RE.test(clean)) return true;
  return false;
}

function isBotBoilerplate(text: string): boolean {
  const n = norm(text);
  return (
    n.includes('seu protocolo de atendimento e #') ||
    n.includes('iniciaremos seu atendimento agora') ||
    n.includes('logo iremos lhe atender')
  );
}

function mapStatusText(textNorm: string): string | null {
  if (/\b(encerrado|finalizado|concluido|fechado|resolvido)\b/.test(textNorm)) return 'encerrado';
  if (/\b(atendendo|em atendimento)\b/.test(textNorm)) return 'em_andamento';
  if (/\baguardando(?:\s+retorno)?\b/.test(textNorm)) return 'aguardando_retorno';
  if (/\bpendente\b/.test(textNorm)) return 'pendente';
  if (/\btransferido\b/.test(textNorm)) return 'transferido';
  if (/\baberto\b/.test(textNorm)) return 'em_andamento';
  return null;
}

function detectStatusFromText(pills: string[], headerText: string, isClosedView = false): string | null {
  for (const p of pills) {
    const clean = norm(p);
    if (!clean || clean === 'em andamento' || clean === 'encerrados' || clean === 'aguardando') {
      // "Encerrados" plural pertence às abas laterais, enquanto "Encerrado" / "Finalizado" pertence à pílula do chamado.
      if (clean === 'em andamento' || clean === 'encerrados' || clean === 'finalizados') continue;
    }
    const status = mapStatusText(clean);
    if (status) return status;
  }
  const hNorm = norm(headerText);
  const fromHeader = mapStatusText(hNorm);
  if (fromHeader) return fromHeader;
  return isClosedView ? 'encerrado' : null;
}

function detectQueueAndSystem(
  pills: string[],
  headerText: string,
  convLower: string,
): { queue: string | null; system: SystemCode | null } {
  const queuePill =
    pills.find((p) => SYSTEM_TOKEN_RE.test(p)) ??
    (SYSTEM_TOKEN_RE.test(headerText) ? headerText : null);

  const qNorm = norm(queuePill ?? '');
  if (!qNorm) return { queue: null, system: null };

  if (qNorm.includes('flowdocs') || qNorm.includes('flow docs')) {
    if (/\bsse\b/.test(qNorm)) {
      const mentionsSse = /\b(sse|oficio|gabinete|protocolo geral|numeracao)\b/.test(convLower);
      const mentionsFlow = /\b(flowdocs|tramit|movimenta|processo|assinatura|icp)\b/.test(convLower);
      if (mentionsSse && !mentionsFlow) return { queue: queuePill, system: 'SSE' };
    }
    return { queue: queuePill, system: 'FLOWDOCS' };
  }

  if (/\bsis\b/.test(qNorm)) return { queue: queuePill, system: 'SIS' };
  if (/\bsie\b/.test(qNorm)) return { queue: queuePill, system: 'SIE' };
  if (/\bsas\b/.test(qNorm)) return { queue: queuePill, system: 'SAS' };
  if (/\bsse\b/.test(qNorm)) return { queue: queuePill, system: 'SSE' };
  return { queue: queuePill, system: null };
}

function detectAttendantInfo(
  pills: string[],
  messages: SpokenMessage[],
): { assignedAgent: string | null; excludedAgentNorms: Set<string> } {
  const excludedAgentNorms = new Set<string>();
  let assignedAgent: string | null = null;

  const statusIdx = pills.findIndex((p) => Boolean(mapStatusText(norm(p))));
  const queueIdx = pills.findIndex((p) => SYSTEM_TOKEN_RE.test(p));

  pills.forEach((p, idx) => {
    const clean = p.trim();
    if (!clean) return;
    if (isStructuralBadge(clean)) return;
    if (SYSTEM_TOKEN_RE.test(clean) || /\bprotocolo\b/i.test(clean)) return;
    if (matchKnownMunicipality(clean) || MUNICIPAL_PREFIX_RE.test(clean) || CITY_UF_RE.test(clean)) return;

    const betweenStatusAndQueue =
      statusIdx >= 0 && idx > statusIdx && (queueIdx > statusIdx ? idx < queueIdx : idx === statusIdx + 1);
    const mentionsDavidson = /\bdavidson\b/i.test(clean);

    if (mentionsDavidson || betweenStatusAndQueue) {
      excludedAgentNorms.add(norm(clean));
      if (!assignedAgent) assignedAgent = clean;
      return;
    }

    if (!NON_MUNICIPALITY_TAG_RE.test(clean) && clean.length >= 3 && clean.length <= 45) {
      if (!assignedAgent) assignedAgent = clean;
    }
  });

  for (const m of messages) {
    if (m.senderRole === 'agent' && m.senderName?.trim()) {
      excludedAgentNorms.add(norm(m.senderName));
      if (!assignedAgent) assignedAgent = m.senderName.trim();
    }
  }

  if (assignedAgent) {
    excludedAgentNorms.add(norm(assignedAgent));
  }

  return { assignedAgent, excludedAgentNorms };
}

export function parseSpokenSnapshot(snap: SpokenRawSnapshot): ExtractedSpokenTicket {
  const urlMatch = TICKET_URL_RE.exec(snap.url);
  const hashMatch = TICKET_HASH_RE.exec([...snap.headerPills, snap.headerText].join(' '));
  const rawTicketId = urlMatch?.[1] ?? hashMatch?.[1] ?? null;
  const ticketId = rawTicketId ? Number(rawTicketId) : null;
  const spokenUrl = ticketId
    ? `https://opportunity.spoken.app.br/chat/0/atendimento/${ticketId}`
    : snap.url;

  const spokenStatus = detectStatusFromText(snap.headerPills, snap.headerText, Boolean(snap.isClosedView));
  const { assignedAgent, excludedAgentNorms } = detectAttendantInfo(snap.headerPills, snap.messages);
  const isMine = /davidson/i.test(assignedAgent ?? '');

  const cleanMessages = snap.messages
    .map((m) => ({ ...m, text: m.text.trim() }))
    .filter((m) => m.text.length > 0 && !(m.senderRole === 'bot' && isBotBoilerplate(m.text)));

  const conversationLines = cleanMessages.map((m) => {
    const who =
      m.senderRole === 'agent'
        ? m.senderName ?? assignedAgent ?? 'Analista'
        : m.senderRole === 'bot'
          ? 'Bot'
          : m.senderName ?? 'Solicitante';
    return m.time ? `[${m.time}] ${who}: ${m.text}` : `${who}: ${m.text}`;
  });
  const conversationText = conversationLines.join('\n');

  const agentRepliesText = cleanMessages
    .filter((m) => m.senderRole === 'agent')
    .map((m) => m.text)
    .join('\n\n');

  const { queue: spokenQueue, system: detectedSystem } = detectQueueAndSystem(
    [...snap.headerPills, ...snap.contactTags],
    snap.headerText,
    norm(conversationText),
  );

  const phoneMatch = PHONE_RE.exec(snap.contactText) ?? PHONE_RE.exec(snap.headerText);
  const contactPhone = phoneMatch ? phoneMatch[0].trim() : null;

  let contactName = snap.contactNameHint?.trim() || null;
  if (contactName && contactPhone) {
    contactName = contactName.replace(contactPhone, '').trim() || null;
  }

  // Classificação por eliminação estrutural: descarta protocolo, status, atendente, sistema/fila e solicitante
  const seenCandidate = new Set<string>();
  const allCandidates: string[] = [];
  const normContact = contactName ? norm(contactName) : '';

  for (const raw of [...snap.contactTags, ...snap.headerPills]) {
    const cleanTag = raw.trim();
    if (!cleanTag || isStructuralBadge(cleanTag)) continue;
    const key = norm(cleanTag);
    if (!key || seenCandidate.has(key)) continue;
    if (excludedAgentNorms.has(key)) continue;
    seenCandidate.add(key);
    allCandidates.push(cleanTag);
  }

  let spokenMunicipality: string | null = null;

  // Passagem 1: lista canônica dos 92 municípios RJ + aliases (exclui atendente antes de comparar!)
  for (const candidate of allCandidates) {
    if (normContact && norm(candidate) === normContact) continue;
    const known = matchKnownMunicipality(candidate, true);
    if (known) {
      spokenMunicipality = known;
      break;
    }
  }
  if (!spokenMunicipality && snap.contactNameHint) {
    const inName = matchKnownMunicipality(snap.contactNameHint, false);
    if (inName) spokenMunicipality = inName;
  }

  // Passagem 2: prefixos/sufixos municipais explícitos ("PM X", "Prefeitura de X", "X - RJ")
  if (!spokenMunicipality) {
    for (const candidate of allCandidates) {
      const pmMatch = MUNICIPAL_PREFIX_RE.exec(candidate);
      if (pmMatch?.[1]) {
        spokenMunicipality = pmMatch[1].trim();
        break;
      }
      const ufMatch = CITY_UF_RE.exec(candidate);
      if (ufMatch?.[1]) {
        spokenMunicipality = ufMatch[1].trim();
        break;
      }
    }
  }

  // Passagem 3: etiqueta customizada sobrevivente após eliminar sistema/fila, atendente, solicitante e rótulos genéricos
  if (!spokenMunicipality) {
    for (const candidate of allCandidates) {
      const nTag = norm(candidate);
      if (!nTag || excludedAgentNorms.has(nTag) || nTag === normContact) continue;
      if (SYSTEM_TOKEN_RE.test(candidate) || /\bprotocolo\b/i.test(candidate)) continue;
      if (NON_MUNICIPALITY_TAG_RE.test(candidate) || NON_MUNICIPALITY_TAG_RE.test(nTag)) continue;
      if (candidate.length >= 3 && candidate.length <= 45) {
        spokenMunicipality = candidate;
        break;
      }
    }
  }

  const hasSpokenMunicipalityTag = Boolean(spokenMunicipality);

  // Dica secundária apenas se o município foi citado no texto da conversa (não conta como etiqueta!)
  const mentionedMunicipality = hasSpokenMunicipalityTag ? null : matchKnownMunicipality(conversationText, false);

  const startMatch = START_RE.exec(snap.headerText);
  const startedAtTime = startMatch?.[1] ?? null;

  let durationSeconds: number | null = null;
  const durMatch = DURATION_RE.exec(snap.headerText);
  if (durMatch) {
    durationSeconds = Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3]);
  }

  const lastMsgTimestamp = [...cleanMessages].reverse().find((m) => m.time)?.time ?? null;
  const firstClientMsg = cleanMessages.find((m) => m.senderRole === 'client')?.text ?? null;
  const subjectHint = firstClientMsg
    ? firstClientMsg.replace(/\s+/g, ' ').slice(0, 110)
    : null;

  const mediaCandidates: { kind: 'image' | 'audio'; src: string }[] = [];
  let unloadedAudioCount = 0;
  const seenSrc = new Set<string>();

  for (const item of snap.mediaItems) {
    const src = item.src.trim();
    if (item.kind === 'audio') {
      if (!src) {
        unloadedAudioCount++;
        continue;
      }
      if (!seenSrc.has(src)) {
        seenSrc.add(src);
        mediaCandidates.push({ kind: 'audio', src });
      }
      continue;
    }
    if (!src) continue;
    if (/\.svg(\?|$)/i.test(src) || src.startsWith('data:image/svg')) continue;
    if ((item.width !== null && item.width <= 64) || (item.height !== null && item.height <= 64)) continue;
    if (!seenSrc.has(src)) {
      seenSrc.add(src);
      mediaCandidates.push({ kind: 'image', src });
    }
  }

  return {
    ticketId,
    spokenUrl,
    spokenStatus,
    assignedAgent,
    isMine,
    spokenQueue,
    detectedSystem,
    contactName,
    contactPhone,
    spokenMunicipality,
    hasSpokenMunicipalityTag,
    mentionedMunicipality,
    startedAtTime,
    durationSeconds,
    lastMsgTimestamp,
    subjectHint,
    conversationText,
    agentRepliesText,
    mediaCandidates,
    unloadedAudioCount,
  };
}

function isComposerInputControl(el: Element): boolean {
  const tag = el.tagName.toUpperCase();
  if (tag === 'TEXTAREA') return true;
  if ((el as HTMLElement).getAttribute?.('contenteditable') === 'true') return true;
  if (tag === 'INPUT') {
    const t = ((el as HTMLInputElement).getAttribute('type') ?? 'text').toLowerCase();
    return t === 'text' || t === 'search';
  }
  return false;
}

function isElementInsideMessageList(el: Element): boolean {
  if (el.closest('[class*="message" i], [class*="bubble" i], [data-message-id]')) return true;
  const ctrl = el.closest('textarea, [contenteditable="true"], input');
  return Boolean(ctrl && isComposerInputControl(ctrl));
}

function cleanChipText(el: Element): string {
  const parts: string[] = [];
  function walk(node: Node): void {
    if (node.nodeType === 3) {
      const txt = node.textContent ?? '';
      if (txt.trim()) parts.push(txt);
      return;
    }
    if (node.nodeType !== 1) return;
    const elem = node as Element;
    const tag = elem.tagName.toUpperCase();
    if (tag === 'SVG' || tag === 'STYLE' || tag === 'SCRIPT' || tag === 'NOSCRIPT') return;
    if (tag === 'BUTTON') {
      const rawBtn = (elem.textContent ?? '').trim();
      if (/^[×✕✖x]$/i.test(rawBtn)) return;
    }
    for (const child of Array.from(elem.childNodes)) {
      walk(child);
    }
  }
  walk(el);
  return parts
    .join(' ')
    .replace(/\s+/g, ' ')
    .replace(/[\s\u00A0]*[×✕✖]\s*$/, '')
    .trim();
}

function containsLeftTicketList(el: HTMLElement, doc: Document): boolean {
  const winW = doc.defaultView?.innerWidth ?? 0;
  const rect = el.getBoundingClientRect?.();
  if (rect && rect.width > 0 && winW >= 700 && rect.left < 160 && rect.width > winW * 0.78) {
    return true;
  }
  const txt = el.textContent ?? '';
  if (/\bFILTROS\b/i.test(txt)) return true;
  if (/\bMais recentes\b/i.test(txt) && /\bMais antigos\b/i.test(txt)) return true;
  if (/\bEm andamento\b/i.test(txt) && /\bEncerrados\b/i.test(txt)) return true;
  const filterInput = Array.from(el.querySelectorAll('input')).some((inp) =>
    /ticket|filas|pesquisar|data inicial/i.test(inp.getAttribute('placeholder') ?? ''),
  );
  if (filterInput) return true;
  return false;
}

function hasSingularStatusPill(el: Element): boolean {
  return Array.from(el.querySelectorAll('span, div')).some((node) => {
    if (node.children.length > 0) return false;
    const t = norm(node.textContent ?? '');
    return t === 'atendendo' || t === 'finalizado' || t === 'encerrado' || t === 'em atendimento';
  });
}

function hasChatPaneOnlyMarkers(el: HTMLElement, prevChild: HTMLElement | null): boolean {
  if (el.querySelector('textarea, [contenteditable="true"]')) return true;
  if (prevChild) {
    for (const sib of Array.from(el.children)) {
      if (sib === prevChild) continue;
      if (sib.tagName.toUpperCase() === 'MAIN' || sib.querySelector('main, textarea, [contenteditable="true"]')) {
        return true;
      }
      const sTxt = sib.textContent ?? '';
      if (/\b(In[íi]cio|Dura[çc][ãa]o):\s*\d{2}:\d{2}/i.test(sTxt)) return true;
      if (/\bTransferir\b/i.test(sTxt) || sTxt.includes('Seu protocolo de atendimento')) return true;
      if (sib.querySelectorAll('[class*="message" i], [class*="bubble" i], [data-message-id]').length >= 1) return true;
      if (hasSingularStatusPill(sib) && /\b\d{2}:\d{2}\b/.test(sTxt)) return true;
    }
    return false;
  }
  const txt = el.textContent ?? '';
  if (/\b(In[íi]cio|Dura[çc][ãa]o):\s*\d{2}:\d{2}/i.test(txt)) return true;
  if (/\bTransferir\b/i.test(txt) || txt.includes('Seu protocolo de atendimento')) return true;
  if (el.querySelectorAll('[class*="message" i], [class*="bubble" i], [data-message-id]').length >= 1) return true;
  return false;
}

/** Localiza todos os containers da coluna esquerda (filtros, abas e lista de cards) para exclusão física. */
function findLeftSidebarRoots(doc: Document): Set<HTMLElement> {
  const roots = new Set<HTMLElement>();
  const winW = doc.defaultView?.innerWidth ?? 0;

  const tabAnchors = Array.from(doc.querySelectorAll('div, aside, section')).filter((el) => {
    const txt = el.textContent ?? '';
    return (
      (/\bEm andamento\b/i.test(txt) && /\bEncerrados\b/i.test(txt) && !txt.includes('Duração:')) ||
      /\bMais recentes\b/i.test(txt) && /\bMais antigos\b/i.test(txt) && !txt.includes('Duração:')
    );
  });
  const labelAnchors = Array.from(doc.querySelectorAll('div, span, button')).filter(
    (el) => cleanChipText(el).toUpperCase() === 'FILTROS',
  );
  const inputAnchors = Array.from(doc.querySelectorAll('input')).filter((inp) =>
    /n[ºo°]\s*ticket|data inicial|filas/i.test(inp.getAttribute('placeholder') ?? ''),
  );

  const anchors: HTMLElement[] = [
    ...tabAnchors.sort((a, b) => (a.textContent?.length ?? 0) - (b.textContent?.length ?? 0)).slice(0, 2),
    ...labelAnchors,
    ...inputAnchors,
  ] as HTMLElement[];

  for (const anchor of anchors) {
    let cur: HTMLElement = anchor;
    if (hasChatPaneOnlyMarkers(cur, null)) continue;
    while (cur.parentElement && cur.parentElement !== doc.body) {
      const parent: HTMLElement = cur.parentElement;
      const rect = parent.getBoundingClientRect?.();
      if (winW >= 700 && rect && rect.width > 0 && rect.width > winW * 0.62) break;
      if (hasChatPaneOnlyMarkers(parent, cur)) break;
      cur = parent;
    }
    roots.add(cur);
  }

  return roots;
}

function isInsideExcludedUi(el: Element, leftRoots: Set<HTMLElement>, doc: Document): boolean {
  for (const lr of leftRoots) {
    if (lr === el || lr.contains(el)) return true;
  }
  const winW = doc.defaultView?.innerWidth ?? 0;
  const rect = (el as HTMLElement).getBoundingClientRect?.();
  if (winW >= 700 && rect && rect.width > 0) {
    if (rect.right <= winW * 0.36) return true;
    if (rect.bottom > 0 && rect.bottom <= 56) return true;
  }
  const nav = el.closest('nav');
  if (nav) return true;
  return false;
}

function isValidChatCandidate(el: HTMLElement, leftRoots: Set<HTMLElement>, doc: Document): boolean {
  if (el === doc.body || el === doc.documentElement) return false;
  for (const lr of leftRoots) {
    if (el === lr || el.contains(lr) || lr.contains(el)) return false;
  }
  if (containsLeftTicketList(el, doc)) return false;
  const txt = el.textContent ?? '';
  if (/\bNova mensagem\b/i.test(txt) && /\bEscuro\b/i.test(txt)) return false;
  return true;
}

/** Localiza o painel direito da conversa ativa (aberta ou encerrada) sem nunca vazar para a lista esquerda. */
function findActiveChatRoot(doc: Document, leftRoots: Set<HTMLElement>, urlTicketId: number): HTMLElement {
  const candidates = Array.from(doc.querySelectorAll('span, div, p, a, strong, button, textarea, [contenteditable="true"]'))
    .filter((el) => !isInsideExcludedUi(el, leftRoots, doc));

  const urlToken = urlTicketId > 0 ? `#${urlTicketId}` : null;
  const byUrlHash = urlToken
    ? candidates.find(
        (el) =>
          !isElementInsideMessageList(el) &&
          cleanChipText(el) === urlToken &&
          !(el.textContent ?? '').includes('Seu protocolo'),
      )
    : undefined;

  const byAnyHash = candidates.find(
    (el) =>
      !isElementInsideMessageList(el) &&
      /^#\d{3,8}$/.test(cleanChipText(el)) &&
      !(el.textContent ?? '').includes('Seu protocolo'),
  );

  const byTimer = candidates.find((el) => {
    if (isElementInsideMessageList(el)) return false;
    const t = cleanChipText(el);
    return t.length <= 120 && /\b(?:In[íi]cio|Dura[çc][ãa]o|Espera):\s*\d{2}:\d{2}/i.test(t);
  });

  const byStatusPill = candidates.find((el) => {
    if (isElementInsideMessageList(el)) return false;
    const t = cleanChipText(el);
    const n = norm(t);
    if (n === 'em andamento' || n === 'encerrados' || n === 'aguardando') {
      return STATUS_WORD_RE.test(t) && t.toUpperCase() === t && t.length <= 25;
    }
    return STATUS_WORD_RE.test(t) && t.length <= 30;
  });

  const byAction = candidates.find(
    (el) =>
      (el.tagName === 'BUTTON' || el.tagName === 'A') &&
      /\b(transferir|encerrar|reabrir)\b/i.test(cleanChipText(el)),
  );

  const byComposer = candidates.find((el) => el.matches('textarea, [contenteditable="true"]'));

  const byPhone = candidates.find((el) => {
    if (isElementInsideMessageList(el)) return false;
    const t = cleanChipText(el);
    return PHONE_RE.test(t) && t.length <= 100;
  });

  const anchor = (byUrlHash ?? byAnyHash ?? byTimer ?? byStatusPill ?? byAction ?? byComposer ?? byPhone) as
    | HTMLElement
    | undefined;

  if (anchor) {
    let best: HTMLElement = isValidChatCandidate(anchor, leftRoots, doc)
      ? anchor
      : ((doc.querySelector('main') as HTMLElement | null) ?? anchor);
    let cur: HTMLElement | null = anchor.parentElement;
    while (cur && isValidChatCandidate(cur, leftRoots, doc)) {
      best = cur;
      cur = cur.parentElement;
    }
    return best;
  }

  const mainEl = doc.querySelector('main') as HTMLElement | null;
  if (mainEl && isValidChatCandidate(mainEl, leftRoots, doc)) return mainEl;
  return doc.body;
}

function isSafeHeaderContainer(el: HTMLElement): boolean {
  if (el.querySelector('textarea, [contenteditable="true"]')) return false;
  const rect = el.getBoundingClientRect?.();
  if (rect && rect.height > 260) return false;
  const txt = el.textContent ?? '';
  if (txt.includes('Seu protocolo de atendimento')) return false;
  const txtWithoutTimers = txt.replace(/(?:Espera|In[íi]cio|Dura[çc][ãa]o|Fim):\s*[\d:]+/gi, '');
  const bareTimes = (txtWithoutTimers.match(/(?:^|\s)\d{2}:\d{2}(?!\d|:)/g) ?? []).length;
  if (bareTimes >= 2) return false;
  if (el.querySelectorAll('[class*="message" i], [class*="bubble" i], [data-message-id]').length >= 2) return false;
  return true;
}

function findLowestCommonAncestor(nodes: Element[], boundary: HTMLElement): HTMLElement {
  if (nodes.length === 0) return boundary;
  let cur: HTMLElement | null = nodes[0] as HTMLElement;
  while (cur && cur !== boundary) {
    if (nodes.every((n) => cur === n || cur!.contains(n))) return cur;
    cur = cur.parentElement;
  }
  return boundary;
}

/** Isola apenas a barra superior (cabeçalho) do chat ativo via LCA dos marcos, antes das mensagens. */
function findActiveHeaderRoot(chatRoot: HTMLElement): HTMLElement {
  const explicitHeader = chatRoot.querySelector('header') as HTMLElement | null;
  if (explicitHeader && !explicitHeader.querySelector('textarea, [contenteditable="true"]') && isSafeHeaderContainer(explicitHeader)) {
    return explicitHeader;
  }

  const allNodes = Array.from(chatRoot.querySelectorAll('span, div, p, a, strong, button'));
  const innermost = (list: Element[]): Element | undefined =>
    list.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length)[0];

  const hashEl = innermost(
    allNodes.filter((el) => !isElementInsideMessageList(el) && /^#\d{3,8}$/.test(cleanChipText(el))),
  );
  const statusEl = innermost(
    allNodes.filter((el) => {
      if (isElementInsideMessageList(el)) return false;
      const t = cleanChipText(el);
      return STATUS_WORD_RE.test(t) && t.length <= 30;
    }),
  );
  const actionBtn = allNodes.find(
    (el) => (el.tagName === 'BUTTON' || el.tagName === 'A') && /\b(transferir|encerrar|reabrir|ticket)\b/i.test(cleanChipText(el)),
  );
  const timerEl = innermost(
    allNodes.filter((el) => {
      if (isElementInsideMessageList(el)) return false;
      const t = cleanChipText(el);
      return t.length <= 120 && /\b(?:In[íi]cio|Dura[çc][ãa]o|Espera|Encerrado em|Finalizado em):/i.test(t);
    }),
  );
  const phoneEl = innermost(
    allNodes.filter((el) => {
      if (isElementInsideMessageList(el)) return false;
      const t = cleanChipText(el);
      return PHONE_RE.test(t) && t.length <= 100;
    }),
  );

  const coreLandmarks = [hashEl, statusEl, actionBtn, timerEl].filter((x): x is Element => Boolean(x));
  let best = chatRoot;

  if (coreLandmarks.length > 0) {
    const lca = findLowestCommonAncestor(coreLandmarks, chatRoot);
    if (lca !== chatRoot && isSafeHeaderContainer(lca)) {
      best = lca;
    }
  }

  if (phoneEl) {
    const targetLandmarks = coreLandmarks.length > 0 ? [...coreLandmarks, phoneEl] : [phoneEl];
    const withPhone = findLowestCommonAncestor(targetLandmarks, chatRoot);
    if (withPhone !== chatRoot && isSafeHeaderContainer(withPhone)) {
      best = withPhone;
    } else if (best === chatRoot && phoneEl.parentElement && isSafeHeaderContainer(phoneEl.parentElement)) {
      best = phoneEl.parentElement;
    }
  }

  if (best === chatRoot && coreLandmarks.length > 0) {
    const firstParent = coreLandmarks[0]!.parentElement;
    if (firstParent && firstParent !== chatRoot && isSafeHeaderContainer(firstParent)) {
      best = firstParent;
    }
  }

  while (best.parentElement && best.parentElement !== chatRoot && isSafeHeaderContainer(best.parentElement)) {
    best = best.parentElement;
  }

  return best;
}

function pushUniqueTag(target: string[], seen: Set<string>, raw: string): void {
  const clean = raw.replace(/\s+/g, ' ').replace(/[\s\u00A0]*[×✕✖]\s*$/, '').trim();
  if (!clean || clean.length < 2 || clean.length > 58) return;
  const key = norm(clean);
  if (!key || seen.has(key)) return;
  seen.add(key);
  target.push(clean);
}

function collectChipsFromRoot(root: HTMLElement): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const nodes = Array.from(root.querySelectorAll('span, div, a, label, p, li, strong, small, button'));

  for (const el of nodes) {
    if (isElementInsideMessageList(el)) continue;

    // Captura tooltips com listas de etiquetas agrupadas (ex: badge "+2" com title="Saúde, Teresópolis")
    const elClean = cleanChipText(el);
    const isActionBtn = el.tagName.toUpperCase() === 'BUTTON' && ACTION_OR_CHROME_RE.test(elClean);
    if (!isActionBtn) {
      for (const attr of ['title', 'aria-label', 'data-tooltip', 'data-original-title']) {
        const val = (el.getAttribute(attr) ?? '').trim();
        if (val && val.length <= 180 && !/transferir|encerrar|copiar|fechar|editar|remover/i.test(val)) {
          for (const part of val.split(/[,;|\n]+/)) {
            pushUniqueTag(out, seen, part);
          }
        }
      }
    }

    // Captura nós de texto diretos (útil quando a etiqueta mistura <i>ícone</i><span>×</span> e texto solto)
    for (const childNode of Array.from(el.childNodes)) {
      if (childNode.nodeType === 3) {
        const rawTxt = (childNode.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (rawTxt.length >= 2 && rawTxt.length <= 58 && !/In[íi]cio:.*Dura[çc][ãa]o:/i.test(rawTxt)) {
          if (rawTxt.includes(',') || rawTxt.includes(';')) {
            for (const part of rawTxt.split(/[,;]+/)) {
              pushUniqueTag(out, seen, part);
            }
          }
          pushUniqueTag(out, seen, rawTxt);
        }
      }
    }

    // Evita concatenar várias pílulas irmãs num único texto, mas aceita <div><svg/>Teresópolis</div>
    let textChildren = 0;
    for (const child of Array.from(el.children)) {
      if (cleanChipText(child).length > 0) textChildren++;
    }
    if (textChildren > 1) continue;

    if (!elClean || elClean.length < 2 || elClean.length > 58) continue;
    if (/In[íi]cio:.*Dura[çc][ãa]o:/i.test(elClean)) continue;

    if (elClean.includes(',') || elClean.includes(';')) {
      for (const part of elClean.split(/[,;]+/)) {
        pushUniqueTag(out, seen, part);
      }
    }
    pushUniqueTag(out, seen, elClean);
  }

  return out;
}

/** Procura APENAS etiquetas de município no card exato do mesmo ticket na lista lateral como apoio secundário. */
function collectSameTicketCardTags(doc: Document, ticketId: number): string[] {
  const idToken = `#${ticketId}`;
  const cards = Array.from(doc.querySelectorAll('a, li, div')).filter((el) => {
    const txt = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!txt.includes(idToken) || txt.length > 350) return false;
    if (/FILTROS/i.test(txt) || /\bTransferir\b/i.test(txt)) return false;
    const hashes = new Set((txt.match(/#\d{3,8}\b/g) ?? []).map((h) => h));
    return hashes.size === 1 && hashes.has(idToken);
  });

  if (cards.length === 0) return [];
  const targetCard = cards.sort((a, b) => (b.textContent?.length ?? 0) - (a.textContent?.length ?? 0))[0] as HTMLElement;
  return collectChipsFromRoot(targetCard).filter((chip) => {
    if (isStructuralBadge(chip) || SYSTEM_TOKEN_RE.test(chip)) return false;
    return Boolean(matchKnownMunicipality(chip, true) || MUNICIPAL_PREFIX_RE.test(chip) || CITY_UF_RE.test(chip));
  });
}

export function extractSnapshotFromDocument(doc: Document, url: string): SpokenRawSnapshot {
  const urlMatch = TICKET_URL_RE.exec(url);
  const urlTicketId = urlMatch?.[1] ? Number(urlMatch[1]) : 0;

  const leftRoots = findLeftSidebarRoots(doc);
  const chatRoot = findActiveChatRoot(doc, leftRoots, urlTicketId);
  const headerRoot = findActiveHeaderRoot(chatRoot);
  const fullHeaderText = (headerRoot.textContent ?? '').replace(/\s+/g, ' ').trim();

  const headerChips = collectChipsFromRoot(headerRoot);
  const hashMatch = TICKET_HASH_RE.exec(fullHeaderText) ?? TICKET_HASH_RE.exec(headerChips.join(' '));
  const currentTicketId = urlTicketId || Number(hashMatch?.[1] ?? 0);

  // Nunca exclui headerChips de contactTags: a etiqueta de município pode estar na própria barra do cabeçalho!
  const headerPills: string[] = [];
  const pillSeen = new Set<string>();
  const contactTags: string[] = [];
  const tagSeen = new Set<string>();

  for (const chip of headerChips) {
    if (
      /^#\d{3,8}$/.test(chip) ||
      STATUS_WORD_RE.test(chip) ||
      SYSTEM_TOKEN_RE.test(chip) ||
      chip.length <= 45
    ) {
      pushUniqueTag(headerPills, pillSeen, chip);
    }
    if (!isStructuralBadge(chip)) {
      pushUniqueTag(contactTags, tagSeen, chip);
    }
  }

  if (currentTicketId > 0) {
    for (const cardChip of collectSameTicketCardTags(doc, currentTicketId)) {
      pushUniqueTag(contactTags, tagSeen, cardChip);
    }
  }

  // Contato e telefone dentro do cabeçalho ativo (aceita elemento com <svg> de lápis ou filhos internos)
  let contactText = '';
  let contactNameHint: string | null = null;
  const headerElements = Array.from(headerRoot.querySelectorAll('span, div, p, a, strong'));
  const phoneCandidates = headerElements.filter((el) => {
    if (isElementInsideMessageList(el)) return false;
    const t = cleanChipText(el);
    return PHONE_RE.test(t) && t.length <= 100;
  });
  const phoneEl = phoneCandidates.sort(
    (a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length,
  )[0];

  if (phoneEl) {
    let row = (phoneEl.closest('div') ?? phoneEl.parentElement) as HTMLElement | null;
    const selfWithoutPhone = cleanChipText(row ?? phoneEl)
      .replace(PHONE_RE, '')
      .replace(/^#\d+\s*/, '')
      .trim();
    if (!selfWithoutPhone && row?.parentElement) {
      const parentText = cleanChipText(row.parentElement);
      if (parentText.length <= 120 && !/Dura[çc][ãa]o:|Transferir|Encerrar/i.test(parentText)) {
        row = row.parentElement;
      }
    }
    contactText = cleanChipText(row ?? phoneEl);
    const rawName = contactText.replace(PHONE_RE, '').replace(/^#\d+\s*/, '').trim();
    if (rawName && rawName.length <= 60) {
      contactNameHint = rawName;
    }
  }

  // Mensagens da conversa (extrator hierárquico imune à profundidade de divs e a timers de áudio)
  const knownHeaderAgent = detectAttendantInfo(headerPills, []).assignedAgent;
  const messages = extractMessagesFromChatRoot(chatRoot, headerRoot, knownHeaderAgent);

  // Mídias (prints e áudios) dentro do chat ativo
  const mediaItems: SpokenMediaItem[] = [];
  for (const img of Array.from(chatRoot.querySelectorAll('img'))) {
    const src = img.currentSrc || img.getAttribute('src') || '';
    const rect = img.getBoundingClientRect?.();
    const w = img.naturalWidth || Math.round(rect?.width ?? 0) || null;
    const h = img.naturalHeight || Math.round(rect?.height ?? 0) || null;
    mediaItems.push({ kind: 'image', src, width: w, height: h });
  }
  for (const aud of Array.from(chatRoot.querySelectorAll('audio'))) {
    const sourceTag = aud.querySelector('source');
    const src = aud.currentSrc || aud.getAttribute('src') || sourceTag?.getAttribute('src') || '';
    mediaItems.push({ kind: 'audio', src, width: null, height: null });
  }

  const hasComposer = Array.from(chatRoot.querySelectorAll('textarea, [contenteditable="true"], input')).some(
    isComposerInputControl,
  );
  const hasLiveActionButtons = Array.from(headerRoot.querySelectorAll('button, a')).some((el) =>
    /\b(transferir|encerrar)\b/i.test(cleanChipText(el)),
  );
  const isClosedView =
    !hasComposer &&
    !hasLiveActionButtons &&
    (messages.length > 0 || mediaItems.length > 0 || currentTicketId > 0 || Boolean(contactText));

  return {
    url,
    headerText: fullHeaderText.slice(0, 600),
    headerPills,
    contactNameHint,
    contactText,
    contactTags,
    messages,
    mediaItems,
    isClosedView,
  };
}

const AUDIO_SPEED_TOKEN_RE = /^(?:0[.,]5|1(?:[.,]25|[.,]5|,[25]5?)?|2)x$/i;
const PURE_TIMER_OR_NOISE_RE =
  /^(?:0?0:\d{2}|\d{1,2}:\d{2}\s*[/|•·\-–]\s*\d{1,2}:\d{2}|(?:0[.,]5|1(?:[.,]25|[.,]5)?|2)x|[/|•·\-–✓✔⋮⋯\s])+$/i;
const DATE_SEPARATOR_ONLY_RE =
  /^(?:hoje|ontem|anteontem|(?:segunda|ter[çc]a|quarta|quinta|sexta)(?:-feira)?|s[áa]bado|domingo|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}\s+de\s+[a-zç]+\s*(?:de\s+\d{4})?)$/i;
const TRAILING_BUBBLE_TIME_RE =
  /(?:(?:\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?[\s,•·-]*)?\b([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?)\s*[✓✔⋮⋯]*\s*$/;

function hasMeaningfulWordsOutsidePlayer(raw: string): boolean {
  const stripped = raw
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ')
    .replace(/\b(?:0[.,]5|1(?:[.,]25|[.,]5)?|2)x\b/gi, ' ')
    .trim();
  return /[A-Za-zÀ-ÿ]{2,}/.test(stripped);
}

function collectAudioWidgetRoots(chatRoot: HTMLElement): Set<Element> {
  const roots = new Set<Element>();
  for (const aud of Array.from(chatRoot.querySelectorAll('audio'))) {
    roots.add(aud);
    let cur: HTMLElement | null = aud.parentElement;
    while (cur && cur !== chatRoot) {
      if (hasMeaningfulWordsOutsidePlayer(cur.textContent ?? '')) break;
      roots.add(cur);
      cur = cur.parentElement;
    }
  }
  return roots;
}

function isAudioPlayerSubtree(elem: Element, audioWidgetRoots: Set<Element>): boolean {
  if (audioWidgetRoots.has(elem)) return true;
  const raw = (elem.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (!raw) return false;
  if (AUDIO_SPEED_TOKEN_RE.test(raw)) return true;

  // Qualquer sub-bloco sem palavras que contenha controles de player ou dois cronômetros mm:ss (ex: "00:00 00:35")
  if (!hasMeaningfulWordsOutsidePlayer(raw)) {
    const timers = raw.match(/\b\d{1,2}:\d{2}\b/g) ?? [];
    if (timers.length >= 2) return true;
    if (
      timers.length === 1 &&
      (/^0?0:\d{2}$/.test(timers[0]!) ||
        Boolean(
          elem.querySelector('audio, input[type="range"], progress') ||
            elem.closest('[class*="audio" i], [class*="player" i], [class*="waveform" i]'),
        ))
    ) {
      return true;
    }
  }
  return false;
}

function extractCleanBubbleText(el: Element, audioWidgetRoots: Set<Element>): string {
  const parts: string[] = [];
  function walk(node: Node): void {
    if (node.nodeType === 3) {
      const txt = node.textContent ?? '';
      if (txt.trim()) parts.push(txt);
      return;
    }
    if (node.nodeType !== 1) return;
    const elem = node as Element;
    const tag = elem.tagName.toUpperCase();
    if (
      tag === 'SVG' ||
      tag === 'STYLE' ||
      tag === 'SCRIPT' ||
      tag === 'NOSCRIPT' ||
      tag === 'AUDIO' ||
      tag === 'VIDEO' ||
      tag === 'CANVAS' ||
      tag === 'TEXTAREA' ||
      tag === 'INPUT'
    ) {
      return;
    }
    if (isAudioPlayerSubtree(elem, audioWidgetRoots)) return;
    if (tag === 'BUTTON') {
      const btnTxt = (elem.textContent ?? '').trim();
      if (/^[×✕✖x⋮⋯...]$/i.test(btnTxt) || AUDIO_SPEED_TOKEN_RE.test(btnTxt)) return;
    }
    for (const child of Array.from(elem.childNodes)) {
      walk(child);
    }
  }
  walk(el);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function findQuickSuggestionsBars(chatRoot: HTMLElement): Set<HTMLElement> {
  const bars = new Set<HTMLElement>();
  for (const el of Array.from(chatRoot.querySelectorAll('div, section, footer'))) {
    const txt = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (
      txt.length > 0 &&
      txt.length <= 180 &&
      /^Sugest[õo]es\b/i.test(txt) &&
      !/\b\d{2}:\d{2}\b/.test(txt)
    ) {
      bars.add(el as HTMLElement);
    }
  }
  return bars;
}

type BubbleCandidate = {
  el: HTMLElement;
  raw: string;
  time: string;
  body: string;
};

function extractMessagesFromChatRoot(
  chatRoot: HTMLElement,
  headerRoot: HTMLElement,
  knownHeaderAgent: string | null,
): SpokenMessage[] {
  const hasDistinctHeader = headerRoot !== chatRoot;
  const audioWidgetRoots = collectAudioWidgetRoots(chatRoot);
  const suggestionBars = findQuickSuggestionsBars(chatRoot);
  const composerControls = Array.from(
    chatRoot.querySelectorAll('textarea, [contenteditable="true"], input'),
  ).filter(isComposerInputControl);

  const allEls = Array.from(
    chatRoot.querySelectorAll('div, li, article, [class*="message" i], [class*="bubble" i], [data-message-id]'),
  ) as HTMLElement[];

  const uniqueEls: HTMLElement[] = [];
  const seenEl = new Set<HTMLElement>();
  for (const el of allEls) {
    if (!seenEl.has(el)) {
      seenEl.add(el);
      uniqueEls.push(el);
    }
  }

  const validCandidates: BubbleCandidate[] = [];

  for (const el of uniqueEls) {
    if (el === chatRoot) continue;
    if (el.closest('header')) continue;
    if (hasDistinctHeader && (el === headerRoot || headerRoot.contains(el) || el.contains(headerRoot))) continue;
    if (composerControls.some((ctrl) => el === ctrl || el.contains(ctrl) || ctrl.contains(el))) continue;
    if (Array.from(suggestionBars).some((bar) => el === bar || bar.contains(el) || el.contains(bar))) continue;
    if (audioWidgetRoots.has(el)) continue;

    const raw = extractCleanBubbleText(el, audioWidgetRoots);
    if (!raw || raw.length < 2 || raw.length > 4500) continue;
    if (raw.includes('Duração:') && raw.includes('Início:')) continue;
    if (/^Sugest[õo]es\b/i.test(raw)) continue;

    const timeMatch = TRAILING_BUBBLE_TIME_RE.exec(raw);
    if (!timeMatch) continue;

    const hh = timeMatch[1]!.padStart(2, '0');
    const mm = timeMatch[2]!;
    const time = `${hh}:${mm}`;
    const body = raw
      .slice(0, timeMatch.index)
      .replace(/\b0?0:00(?:\s*[/|•·\-–]?\s*\d{1,2}:\d{2})?\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!body) continue;
    if (PURE_TIMER_OR_NOISE_RE.test(body)) continue;
    if (DATE_SEPARATOR_ONLY_RE.test(body)) continue;

    validCandidates.push({ el, raw, time, body });
  }

  // Resolução hierárquica: descarta containers de lista (2+ filhos) e wrappers externos com mesmo horário,
  // sem jamais limitar a quantidade de <div>s internas de um balão real.
  const absorbedQuoteEls = new Set<HTMLElement>();
  const selectedCandidates: BubbleCandidate[] = [];

  for (const cand of validCandidates) {
    if (absorbedQuoteEls.has(cand.el)) continue;
    const desc = validCandidates.filter((other) => other !== cand && cand.el.contains(other.el));
    if (desc.length === 0) {
      selectedCandidates.push(cand);
      continue;
    }

    const topDesc = desc.filter((d) => !desc.some((other) => other !== d && other.el.contains(d.el)));
    if (topDesc.length >= 2) {
      // Container agrupando múltiplos balões (ex: scroller da conversa) -> descarta o container
      continue;
    }

    const onlyChild = topDesc[0]!;
    if (cand.time === onlyChild.time) {
      // Wrapper externo da mesma mensagem (ex: linha com avatar envolvendo o card do balão) -> prefere o filho interno
      continue;
    }

    // Balão de resposta contendo citação com horário antigo + texto novo e horário próprio
    const childWords = norm(onlyChild.body);
    const parentWords = norm(cand.body);
    if (parentWords.length > childWords.length + 2) {
      selectedCandidates.push(cand);
      for (const d of desc) absorbedQuoteEls.add(d.el);
    }
  }

  const messages: SpokenMessage[] = [];
  const seenMsgKey = new Set<string>();
  const rootRect = chatRoot.getBoundingClientRect?.();
  const normHeaderAgent = knownHeaderAgent ? norm(knownHeaderAgent) : '';

  for (const cand of selectedCandidates) {
    let text = cand.body;
    let senderRole: SpokenMessage['senderRole'] = 'client';
    let senderName: string | null = null;

    if (isBotBoilerplate(text)) {
      senderRole = 'bot';
    } else {
      let isRightAligned = false;
      if (rootRect && cand.el.getBoundingClientRect) {
        const r = cand.el.getBoundingClientRect();
        if (r.width > 0 && rootRect.width > 0) {
          const centerRel = (r.left + r.width / 2 - rootRect.left) / rootRect.width;
          if (centerRel > 0.51) isRightAligned = true;
        }
      }

      // Verifica rótulo de remetente no topo do balão (ex: <strong>Davidson Pinheiro</strong>)
      const headerLabelEls = Array.from(cand.el.querySelectorAll('strong, b, h6, h5, span, div'));
      let matchedLabel = '';
      for (const lblEl of headerLabelEls.slice(0, 6)) {
        const lbl = cleanChipText(lblEl);
        if (
          lbl &&
          lbl.length >= 3 &&
          lbl.length <= 45 &&
          !lbl.includes(':') &&
          !/\d{2}:\d{2}/.test(lbl) &&
          (text === lbl || text.startsWith(`${lbl} `))
        ) {
          const nLbl = norm(lbl);
          if (isRightAligned || (normHeaderAgent && nLbl === normHeaderAgent) || /\bdavidson\b/i.test(lbl)) {
            matchedLabel = lbl;
            break;
          }
        }
      }

      if (isRightAligned || matchedLabel) {
        senderRole = 'agent';
        if (matchedLabel) {
          senderName = matchedLabel;
          text = text.slice(matchedLabel.length).replace(/^[\s:–-]+/, '').trim();
        }
      }
    }

    if (!text || PURE_TIMER_OR_NOISE_RE.test(text)) continue;

    const dedupeKey = `${cand.time}|${senderRole}|${text}`;
    if (seenMsgKey.has(dedupeKey)) continue;
    seenMsgKey.add(dedupeKey);

    messages.push({ senderRole, senderName, text, time: cand.time });
  }

  return messages;
}

export function buildPageDiagnostics(doc: Document, url: string): SpokenPageDiagnostics {
  const snap = extractSnapshotFromDocument(doc, url);
  const parsed = parseSpokenSnapshot(snap);
  const loadedAudios = parsed.mediaCandidates.filter((m) => m.kind === 'audio').length;
  const images = parsed.mediaCandidates.filter((m) => m.kind === 'image').length;
  return {
    url,
    isAtendimentoUrl: TICKET_URL_RE.test(url),
    ticketId: parsed.ticketId,
    spokenStatus: parsed.spokenStatus,
    detectedSystem: parsed.detectedSystem,
    headerPillsCount: snap.headerPills.length,
    messagesCount: snap.messages.length,
    imagesCount: images,
    audiosLoadedCount: loadedAudios,
    audiosUnloadedCount: parsed.unloadedAudioCount,
    hasPhone: Boolean(parsed.contactPhone),
    hasMunicipalityTag: parsed.hasSpokenMunicipalityTag,
    spokenMunicipality: parsed.spokenMunicipality,
    detectedTags: snap.contactTags.slice(0, 8),
    sampleMessages: snap.messages.slice(0, 3).map((m) => `${m.time ?? '--:--'} ${m.senderRole}: ${m.text.slice(0, 60)}`),
  };
}

export function formatLocalDateIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Hash determinístico FNV-1a 32-bit para detectar alteração real no card antes de abrir o atendimento. */
export function computeSyncFingerprint(parts: {
  ticketId: number;
  cardDateIso: string | null;
  lastMsgTime: string | null;
  lastMsgPreview: string;
  tabStatus: string;
  detectedSystem: SystemCode | null;
}): string {
  const payload = [
    String(parts.ticketId),
    parts.cardDateIso ?? '',
    parts.lastMsgTime ?? '',
    norm(parts.lastMsgPreview).slice(0, 140),
    norm(parts.tabStatus),
    parts.detectedSystem ?? '',
  ].join('|');

  let h = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `fp_${(h >>> 0).toString(16).padStart(8, '0')}`;
}

export function parseSpokenCardDate(
  rawText: string,
  refNow: Date = new Date(),
): { dateIso: string | null; time: string | null } {
  // Remove durações HH:MM:SS e prefixos de timers antes de procurar o horário da última mensagem.
  const clean = rawText
    .replace(/\b(?:In[íi]cio|Dura[çc][ãa]o|Espera):\s*\d{2}:\d{2}:\d{2}\b/gi, ' ')
    .replace(/\b\d{1,2}:\d{2}:\d{2}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const dmyMatch = /\b(\d{2})\/(\d{2})\/(\d{2,4})(?:\s*(?:às|-)?\s*(\d{2}):(\d{2}))?\b/i.exec(clean);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const rawYear = dmyMatch[3]!;
    const year = rawYear.length === 2 ? 2000 + Number(rawYear) : Number(rawYear);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 2020 && year <= 2099) {
      const dateIso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const time = dmyMatch[4] && dmyMatch[5] ? `${dmyMatch[4]}:${dmyMatch[5]}` : null;
      return { dateIso, time };
    }
  }

  const relMatch = /\b(hoje|ontem)\b(?:\s*(?:às|,|-)?\s*(\d{2}):(\d{2}))?/i.exec(clean);
  if (relMatch) {
    const base = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate());
    if (norm(relMatch[1]!) === 'ontem') {
      base.setDate(base.getDate() - 1);
    }
    const time = relMatch[2] && relMatch[3] ? `${relMatch[2]}:${relMatch[3]}` : null;
    return { dateIso: formatLocalDateIso(base), time };
  }

  const standaloneTime = /\b([01]\d|2[0-3]):([0-5]\d)\b/.exec(clean);
  if (standaloneTime) {
    return {
      dateIso: formatLocalDateIso(refNow),
      time: `${standaloneTime[1]}:${standaloneTime[2]}`,
    };
  }

  return { dateIso: null, time: null };
}

const SIDEBAR_TAB_LABELS: { tab: SpokenSidebarTab; re: RegExp }[] = [
  { tab: 'em_andamento', re: /^em\s+andamento$/i },
  { tab: 'aguardando', re: /^aguardando$/i },
  { tab: 'todos', re: /^todos$/i },
  { tab: 'encerrados', re: /^encerrados$/i },
];

function stripTabCount(text: string): string {
  return text
    .replace(/\b\d+\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSidebarSearchScopes(doc: Document): HTMLElement[] {
  const leftRoots = findLeftSidebarRoots(doc);
  if (leftRoots.size > 0) return Array.from(leftRoots);
  return doc.body ? [doc.body] : [];
}

function isTabElementActive(el: HTMLElement): boolean {
  if (el.getAttribute('aria-selected') === 'true') return true;
  if (el.getAttribute('aria-current')) return true;
  const dataActive = el.getAttribute('data-active') ?? el.getAttribute('data-selected');
  if (dataActive === 'true') return true;
  const cls = el.className ?? '';
  if (typeof cls === 'string' && /\b(active|selected|is-active|tab-active)\b/i.test(cls)) return true;
  const parent = el.parentElement;
  if (parent) {
    if (parent.getAttribute('aria-selected') === 'true') return true;
    const pCls = parent.className ?? '';
    if (typeof pCls === 'string' && /\b(active|selected|is-active|tab-active)\b/i.test(pCls)) return true;
  }
  return false;
}

export function findSidebarTabButton(doc: Document, tab: SpokenSidebarTab): HTMLElement | null {
  const target = SIDEBAR_TAB_LABELS.find((entry) => entry.tab === tab);
  if (!target) return null;

  for (const scope of getSidebarSearchScopes(doc)) {
    const matches = Array.from(scope.querySelectorAll('button, [role="tab"], a, div, span')).filter((el) => {
      const cleaned = stripTabCount(cleanChipText(el));
      if (!target.re.test(cleaned)) return false;
      const fullLen = (el.textContent ?? '').replace(/\s+/g, ' ').trim().length;
      return fullLen <= 32;
    });

    if (matches.length > 0) {
      // Prefere o container da aba clicável com eventual <svg>/contador, ou o elemento mais específico.
      const clickable = matches.find(
        (m) => m.tagName === 'BUTTON' || m.tagName === 'A' || m.getAttribute('role') === 'tab',
      );
      if (clickable) return clickable as HTMLElement;
      matches.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length);
      return matches[0] as HTMLElement;
    }
  }
  return null;
}

export function detectActiveSidebarTab(doc: Document): SpokenSidebarTab | null {
  for (const { tab } of SIDEBAR_TAB_LABELS) {
    const btn = findSidebarTabButton(doc, tab);
    if (btn && isTabElementActive(btn)) return tab;
  }
  return null;
}

function collectSidebarCardContainers(doc: Document): { ticketId: number; el: HTMLElement }[] {
  const scopes = getSidebarSearchScopes(doc);
  const leftRoots = findLeftSidebarRoots(doc);
  const rawCandidates: { ticketId: number; el: HTMLElement }[] = [];
  const seenEl = new Set<HTMLElement>();

  for (const scope of scopes) {
    const els = Array.from(scope.querySelectorAll('a, li, article, div')) as HTMLElement[];
    for (const el of els) {
      if (seenEl.has(el)) continue;
      if (leftRoots.size === 0) {
        // Fallback em DOM enxuto sem sidebar detectada: nunca vaza para o painel direito do chat
        if (el.closest('main')) continue;
      }
      if (el.querySelector('input, textarea, [contenteditable="true"]')) continue;

      const txt = cleanChipText(el);
      if (txt.length < 8 || txt.length > 460) continue;
      if (/\bFILTROS\b/i.test(txt) || /\bTransferir\b/i.test(txt) || /\bEncerrar\b/i.test(txt)) continue;
      if (/\bMais recentes\b/i.test(txt) && /\bMais antigos\b/i.test(txt)) continue;
      if (/\bEm andamento\b/i.test(txt) && /\bEncerrados\b/i.test(txt)) continue;
      if (/\b(?:In[íi]cio|Dura[çc][ãa]o):\s*\d{2}:\d{2}/i.test(txt)) continue;

      const hashes = Array.from(new Set(txt.match(/#\d{3,8}\b/g) ?? []));
      if (hashes.length !== 1) continue;
      const ticketId = Number(hashes[0]!.slice(1));
      if (!Number.isInteger(ticketId) || ticketId <= 0) continue;

      seenEl.add(el);
      rawCandidates.push({ ticketId, el });
    }
  }

  // Escolhe o wrapper mais externo que contém apenas 1 único protocolo (engloba todas as linhas do card)
  const selectedByTicket = new Map<number, HTMLElement>();
  for (const cand of rawCandidates) {
    const hasOuterSameTicket = rawCandidates.some(
      (other) => other.el !== cand.el && other.ticketId === cand.ticketId && other.el.contains(cand.el),
    );
    if (!hasOuterSameTicket && !selectedByTicket.has(cand.ticketId)) {
      selectedByTicket.set(cand.ticketId, cand.el);
    }
  }

  return Array.from(selectedByTicket.entries()).map(([ticketId, el]) => ({ ticketId, el }));
}

function tabToStatus(tab: SpokenSidebarTab | null, forced?: string): string {
  if (forced) return forced;
  if (tab === 'encerrados') return 'encerrado';
  if (tab === 'aguardando') return 'aguardando_retorno';
  return 'em_andamento';
}

function extractLeafTextChunks(cardEl: HTMLElement): string[] {
  const chunks: string[] = [];
  const seen = new Set<string>();
  const walker = cardEl.querySelectorAll('span, p, strong, small, div, b, a');
  for (const node of Array.from(walker)) {
    let hasTextChild = false;
    for (const ch of Array.from(node.children)) {
      if (cleanChipText(ch).length > 0) {
        hasTextChild = true;
        break;
      }
    }
    if (hasTextChild) continue;
    const t = cleanChipText(node);
    if (!t || seen.has(t)) continue;
    seen.add(t);
    chunks.push(t);
  }
  return chunks;
}

export function extractSidebarTicketCards(
  doc: Document,
  opts: { refNow?: Date; forcedTabStatus?: string } = {},
): SpokenSidebarCard[] {
  const refNow = opts.refNow ?? new Date();
  const activeTab = detectActiveSidebarTab(doc);
  const tabStatus = tabToStatus(activeTab, opts.forcedTabStatus);
  const cardEntries = collectSidebarCardContainers(doc);
  const out: SpokenSidebarCard[] = [];

  for (const { ticketId, el } of cardEntries) {
    const rawText = cleanChipText(el);
    const { dateIso: cardDateIso, time: lastMsgTime } = parseSpokenCardDate(rawText, refNow);

    const phoneMatch = PHONE_RE.exec(rawText);
    const contactPhone = phoneMatch ? phoneMatch[0].trim() : null;

    const leafChunks = extractLeafTextChunks(el);
    const detectedQ = detectQueueAndSystem(leafChunks, rawText, norm(rawText));
    const queueText = detectedQ.queue
      ? detectedQ.queue.replace(/\s*[•·\-–]?\s*#\d{3,8}\b/g, '').replace(/\s+/g, ' ').trim() || null
      : null;
    const detectedSystem = detectedQ.system;

    let assignedAgent: string | null = null;
    if (/\bdavidson(?:\s+pinheiro)?\b/i.test(rawText)) {
      assignedAgent = 'DAVIDSON PINHEIRO';
    }
    const isMine = Boolean(assignedAgent);

    // Identifica possível nome do contato: primeiro pedaço de texto que acompanha o telefone ou aparece antes da prévia
    let contactName: string | null = null;
    const phoneChunk = leafChunks.find((c) => PHONE_RE.test(c));
    if (phoneChunk) {
      const stripped = phoneChunk.replace(PHONE_RE, '').trim();
      if (stripped.length >= 2 && stripped.length <= 50) contactName = stripped;
    }
    if (!contactName) {
      const firstCand = leafChunks.find(
        (c) =>
          c.length >= 2 &&
          c.length <= 45 &&
          !PHONE_RE.test(c) &&
          !SYSTEM_TOKEN_RE.test(c) &&
          !/^#\d+/.test(c) &&
          !/\d{2}\/\d{2}\/\d{2,4}/.test(c) &&
          !/^\d{2}:\d{2}(:\d{2})?$/.test(c) &&
          !/davidson/i.test(c),
      );
      if (firstCand) contactName = firstCand;
    }

    let municipalityHint: string | null = null;
    for (const chunk of leafChunks) {
      if (isStructuralBadge(chunk) || SYSTEM_TOKEN_RE.test(chunk) || /\bdavidson\b/i.test(chunk)) continue;
      if (contactName && norm(chunk) === norm(contactName)) continue;
      const found = matchKnownMunicipality(chunk, true);
      if (found) {
        municipalityHint = found;
        break;
      }
    }

    // Extrai a prévia limpa da última mensagem no card
    const previewChunks: string[] = [];
    for (const c of leafChunks) {
      if (c.length < 2) continue;
      if (contactName && norm(c) === norm(contactName)) continue;
      if (contactPhone && c.includes(contactPhone)) continue;
      if (PHONE_RE.test(c)) continue;
      if (c.includes(`#${ticketId}`) || /^#\d{3,8}$/.test(c)) continue;
      if (SYSTEM_TOKEN_RE.test(c)) continue;
      if (/^(?:\d{2}\/\d{2}\/\d{2,4}(?:\s+\d{2}:\d{2})?|\d{2}:\d{2}(?::\d{2})?|hoje(?:\s+\d{2}:\d{2})?|ontem(?:\s+\d{2}:\d{2})?)$/i.test(c)) continue;
      if (/\bdavidson\b/i.test(c)) continue;
      if (municipalityHint && norm(c) === norm(municipalityHint)) continue;
      if (isStructuralBadge(c)) continue;
      previewChunks.push(c);
    }

    const lastMsgPreview = previewChunks.join(' • ').replace(/\s+/g, ' ').trim().slice(0, 180);

    const fingerprint = computeSyncFingerprint({
      ticketId,
      cardDateIso,
      lastMsgTime,
      lastMsgPreview,
      tabStatus,
      detectedSystem,
    });

    out.push({
      ticketId,
      cardDateIso,
      lastMsgTime,
      lastMsgPreview,
      contactName,
      contactPhone,
      queueText,
      detectedSystem,
      municipalityHint,
      assignedAgent,
      isMine,
      tabStatus,
      fingerprint,
    });
  }

  return out;
}

export function findSidebarCardElement(doc: Document, ticketId: number): HTMLElement | null {
  const match = collectSidebarCardContainers(doc).find((c) => c.ticketId === ticketId);
  return match?.el ?? null;
}

export function findSidebarScrollContainer(doc: Document): HTMLElement | null {
  const cards = collectSidebarCardContainers(doc);
  if (cards.length === 0) return null;
  const leftRoots = findLeftSidebarRoots(doc);
  let cur: HTMLElement | null = cards[0]!.el.parentElement;
  const win = doc.defaultView;

  while (cur && cur !== doc.body) {
    if (cur.scrollHeight > cur.clientHeight + 20) {
      return cur;
    }
    const inlineStyle = cur.getAttribute?.('style') ?? '';
    const cls = typeof cur.className === 'string' ? cur.className : '';
    if (/overflow(?:-y)?\s*:\s*(?:auto|scroll)/i.test(inlineStyle) || /\boverflow-y-(?:auto|scroll)\b/i.test(cls)) {
      return cur;
    }
    if (win?.getComputedStyle) {
      const oy = win.getComputedStyle(cur).overflowY;
      if (oy === 'auto' || oy === 'scroll') {
        return cur;
      }
    }
    if (leftRoots.has(cur)) return cur;
    cur = cur.parentElement;
  }

  return cards[0]!.el.parentElement;
}
