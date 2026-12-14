import { useEffect, useState, type ClipboardEvent, type ReactNode } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileText,
  MessageSquareText,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  autoPairToken,
  captureSpokenConversation,
  checkServerHealth,
  extApi,
  getStoredToken,
  hasChromeRuntime,
  type DossierReport,
  type RewriteMode,
} from './extApi.ts';

type SideTab = 'summary' | 'reply' | 'dossier';

const REWRITE_MODES: { value: RewriteMode; label: string }[] = [
  { value: 'melhoria_objetiva', label: 'Melhoria objetiva (WhatsApp)' },
  { value: 'correcao_simples', label: 'Correção ortográfica simples' },
  { value: 'reformulacao_tecnica', label: 'Reformulação técnica' },
  { value: 'solicitar_dados', label: 'Solicitar dados' },
  { value: 'encerramento', label: 'Encerramento' },
];

type MediaItem = {
  id: string;
  name: string;
  mimeType: string;
  dataBase64: string;
};

function AccordionSection({
  title,
  defaultOpen = true,
  accent,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  accent?: 'emerald' | 'amber' | 'rose';
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const borderCls =
    accent === 'emerald'
      ? 'border-l-2 border-l-emerald-500'
      : accent === 'amber'
        ? 'border-l-2 border-l-amber-500'
        : accent === 'rose'
          ? 'border-l-2 border-l-rose-500'
          : '';

  return (
    <div
      className={`overflow-hidden rounded-lg border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${borderCls}`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold tracking-tight text-zinc-800 transition-colors duration-150 hover:bg-zinc-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 dark:text-zinc-100 dark:hover:bg-zinc-800/40"
      >
        <span className="truncate">{title}</span>
        <ChevronRight
          size={14}
          strokeWidth={1.75}
          className={`shrink-0 text-zinc-400 transition-transform duration-150 ${open ? 'rotate-90 text-[#7449cc] dark:text-[#9b75e8]' : ''}`}
        />
      </button>
      {open && (
        <div className="break-words border-t border-zinc-100 px-3.5 py-3 text-xs leading-relaxed text-zinc-700 dark:border-zinc-800/70 dark:text-zinc-300">
          {children}
        </div>
      )}
    </div>
  );
}

export function SidePanelApp() {
  const [dark, setDark] = useState(() => localStorage.getItem('copilot-enxuto-theme') === 'dark');
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [tab, setTab] = useState<SideTab>('summary');

  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Contexto de conversa compartilhado (capturado do Spoken ou colado)
  const [conversationText, setConversationText] = useState('');
  const [media, setMedia] = useState<MediaItem[]>([]);

  // Resumo do atendimento
  const [summaryText, setSummaryText] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Copiloto de Respostas
  const [replyText, setReplyText] = useState('');
  const [rewriteMode, setRewriteMode] = useState<RewriteMode>('melhoria_objetiva');
  const [copiedReply, setCopiedReply] = useState(false);

  // Dossiê Técnico
  const [dossier, setDossier] = useState<DossierReport | null>(null);
  const [copiedDossier, setCopiedDossier] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('copilot-enxuto-theme', dark ? 'dark' : 'light');
  }, [dark]);

  async function refreshConnection() {
    const ok = await checkServerHealth();
    setServerOnline(ok);
    if (ok) {
      const tok = await getStoredToken();
      if (!tok) await autoPairToken();
    }
  }

  useEffect(() => {
    void refreshConnection();
  }, []);

  async function handleGenerateSummary() {
    setBusyMsg('Capturando atendimento e gerando resumo...');
    setErrorMsg(null);
    setSummaryText('');
    try {
      let context = conversationText;
      let contactName: string | null = null;
      let contactPhone: string | null = null;
      let municipality: string | null = null;
      let detectedSystem: string | null = null;

      if (hasChromeRuntime()) {
        try {
          const cap = await captureSpokenConversation();
          if (cap.extracted.conversationText.trim()) {
            context = cap.extracted.conversationText;
            setConversationText(context);
          }
          contactName = cap.extracted.contactName;
          contactPhone = cap.extracted.contactPhone;
          municipality = cap.extracted.spokenMunicipality ?? cap.extracted.mentionedMunicipality;
          detectedSystem = cap.extracted.detectedSystem;
        } catch {
          // Usa o texto já disponível se não estiver numa aba do Spoken
        }
      }
      const res = await extApi.rewrite({
        text: '',
        conversationContext: context || undefined,
        contactName,
        contactPhone,
        municipality,
        detectedSystem,
        mode: 'resumo_atendimento',
      });
      setSummaryText(res.result);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMsg(null);
    }
  }

  async function handleRewrite() {
    if (!replyText.trim()) return;
    setBusyMsg('Reformulando resposta...');
    setErrorMsg(null);
    try {
      const res = await extApi.rewrite({
        text: replyText,
        conversationContext: conversationText || undefined,
        mode: rewriteMode,
      });
      setReplyText(res.result);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMsg(null);
    }
  }

  async function handleGenerateDossier() {
    setBusyMsg('Capturando atendimento e gerando dossiê...');
    setErrorMsg(null);
    setDossier(null);
    try {
      let conv = conversationText;
      let currentMedia = media;
      let ticketId: number | null = null;
      let contactName: string | null = null;
      let contactPhone: string | null = null;
      let municipality: string | null = null;
      let detectedSystem: string | null = null;

      if (hasChromeRuntime()) {
        try {
          const cap = await captureSpokenConversation();
          conv = cap.extracted.conversationText;
          currentMedia = cap.media.map((m, i) => ({
            id: `cap-${i}-${Date.now()}`,
            name: m.name,
            mimeType: m.mimeType,
            dataBase64: m.dataBase64,
          }));
          ticketId = cap.extracted.ticketId;
          contactName = cap.extracted.contactName;
          contactPhone = cap.extracted.contactPhone;
          municipality = cap.extracted.spokenMunicipality ?? cap.extracted.mentionedMunicipality;
          detectedSystem = cap.extracted.detectedSystem;
          setConversationText(conv);
          setMedia(currentMedia);
        } catch {
          // Fallback para o texto/print colado manualmente se não estiver numa aba do Spoken
        }
      }

      const report = await extApi.dossier({
        conversationText: conv,
        ticketId,
        contactName,
        contactPhone,
        municipality,
        detectedSystem,
        media: currentMedia.map((m) => ({ mimeType: m.mimeType, dataBase64: m.dataBase64 })),
      });
      setDossier(report);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMsg(null);
    }
  }

  function handlePasteMedia(e: ClipboardEvent<HTMLTextAreaElement>) {
    for (const item of e.clipboardData.items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (!file) continue;
        e.preventDefault();
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result ?? '');
          setMedia((prev) => [
            ...prev,
            {
              id: `paste-${Date.now()}`,
              name: `print-${prev.length + 1}.png`,
              mimeType: file.type || 'image/png',
              dataBase64: dataUrl.split(',').pop()!,
            },
          ]);
        };
        reader.readAsDataURL(file);
        return;
      }
    }
  }

  async function copyText(text: string, which: 'summary' | 'reply' | 'dossier') {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    if (which === 'summary') {
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } else if (which === 'reply') {
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 1800);
    } else {
      setCopiedDossier(true);
      setTimeout(() => setCopiedDossier(false), 1800);
    }
  }

  function escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function handleExportDossierPdf(includeOriginalConversation: boolean) {
    if (!dossier) return;
    const renderList = (items: string[], empty: string) =>
      items.length > 0
        ? `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`
        : `<p class="muted">${escapeHtml(empty)}</p>`;

    const originalChatSection =
      includeOriginalConversation && conversationText.trim()
        ? `<div class="section"><h2>Conversa original (consulta)</h2><pre class="chat-raw">${escapeHtml(conversationText.trim())}</pre></div>`
        : '';

    const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(dossier.title)}</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #18181b; line-height: 1.55; font-size: 11pt; margin: 0; }
  h1 { font-size: 16pt; margin: 0 0 4px 0; color: #111827; }
  .meta { font-size: 9pt; color: #71717a; margin-bottom: 18px; border-bottom: 1px solid #e4e4e7; padding-bottom: 10px; }
  .section { margin-bottom: 14px; page-break-inside: avoid; }
  h2 { font-size: 11.5pt; margin: 0 0 6px 0; color: #312e81; }
  p { margin: 0 0 6px 0; }
  ul { margin: 4px 0 6px 18px; padding: 0; }
  li { margin-bottom: 3px; }
  .box { padding: 8px 12px; border-radius: 6px; margin-bottom: 8px; }
  .facts { background: #ecfdf5; border-left: 3px solid #10b981; }
  .hyp { background: #fffbeb; border-left: 3px solid #f59e0b; }
  .pend { background: #fff1f2; border-left: 3px solid #f43f5e; }
  .box-title { font-weight: 600; font-size: 10pt; margin-bottom: 4px; }
  .muted { color: #71717a; font-style: italic; }
  .chat-raw { white-space: pre-wrap; font-family: inherit; font-size: 9.5pt; background: #f4f4f5; padding: 10px 12px; border-radius: 6px; border: 1px solid #e4e4e7; }
</style>
</head>
<body>
  <h1>${escapeHtml(dossier.title)}</h1>
  <div class="meta">Dossiê Técnico de Atendimento · Gerado em ${new Date().toLocaleString('pt-BR')}</div>
  <div class="section"><h2>Contexto e motivo</h2><p>${escapeHtml(dossier.context)}</p></div>
  <div class="section"><h2>Problema relatado</h2><p>${escapeHtml(dossier.reportedProblem)}</p></div>
  <div class="section"><h2>Investigações e testes realizados</h2>${renderList(dossier.investigations, 'Nenhum teste registrado na conversa.')}</div>
  <div class="section">
    <h2>Diagnóstico e hipóteses</h2>
    <div class="box facts"><div class="box-title">Fatos confirmados</div>${renderList(dossier.confirmedFacts, 'Nenhum fato técnico confirmado explicitamente.')}</div>
    <div class="box hyp"><div class="box-title">Hipóteses / Não identificados</div>${renderList(dossier.hypothesesAndUnknowns, 'Nenhuma hipótese pendente.')}</div>
  </div>
  <div class="section"><h2>Procedimentos e orientações fornecidos</h2>${renderList(dossier.proceduresProvided, 'Nenhum procedimento registrado na conversa.')}</div>
  <div class="section"><h2>Resultados e desfecho</h2><p>${escapeHtml(dossier.outcome)}</p></div>
  ${dossier.pendencies.length > 0 ? `<div class="section"><div class="box pend"><div class="box-title">Pendências</div>${renderList(dossier.pendencies, '')}</div></div>` : ''}
  ${originalChatSection}
</body>
</html>`;

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      setErrorMsg('Permita pop-ups para exportar o Dossiê em PDF.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-zinc-50 text-xs text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      {/* Cabeçalho minimalista */}
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white px-3.5 pt-2.5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <img src="/icons/logo-mark.png" alt="Copiloto" className="h-6 w-6 shrink-0 object-contain" />
            <span className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Fiorilli Copilot
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshConnection()}
              title={serverOnline ? 'Servidor local conectado' : 'Servidor local desconectado'}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${serverOnline ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <span>{serverOnline ? 'Online' : 'Offline'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title="Alternar tema"
            >
              {dark ? <Sun size={14} strokeWidth={1.75} /> : <Moon size={14} strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {/* Abas minimalistas com linha inferior */}
        <Tabs.Root value={tab} onValueChange={(v) => setTab(v as SideTab)}>
          <Tabs.List
            aria-label="Funcionalidades do Copiloto"
            className="grid grid-cols-3 gap-2"
          >
            <Tabs.Trigger
              value="summary"
              className="inline-flex min-w-0 items-center justify-center gap-1.5 border-b-2 border-transparent py-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 focus:outline-none data-[state=active]:border-[#7449cc] data-[state=active]:text-[#7449cc] dark:text-zinc-400 dark:hover:text-zinc-200 dark:data-[state=active]:border-[#7449cc] dark:data-[state=active]:text-[#9b75e8]"
            >
              <Sparkles size={13} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">Resumo</span>
            </Tabs.Trigger>
            <Tabs.Trigger
              value="reply"
              className="inline-flex min-w-0 items-center justify-center gap-1.5 border-b-2 border-transparent py-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 focus:outline-none data-[state=active]:border-[#7449cc] data-[state=active]:text-[#7449cc] dark:text-zinc-400 dark:hover:text-zinc-200 dark:data-[state=active]:border-[#7449cc] dark:data-[state=active]:text-[#9b75e8]"
            >
              <MessageSquareText size={13} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">Respostas</span>
            </Tabs.Trigger>
            <Tabs.Trigger
              value="dossier"
              className="inline-flex min-w-0 items-center justify-center gap-1.5 border-b-2 border-transparent py-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 focus:outline-none data-[state=active]:border-[#7449cc] data-[state=active]:text-[#7449cc] dark:text-zinc-400 dark:hover:text-zinc-200 dark:data-[state=active]:border-[#7449cc] dark:data-[state=active]:text-[#9b75e8]"
            >
              <FileText size={13} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">Dossiê</span>
            </Tabs.Trigger>
          </Tabs.List>
        </Tabs.Root>
      </header>

      {/* Conteúdo rolável */}
      <main className="flex-1 space-y-3.5 overflow-x-hidden overflow-y-auto p-3.5">
        {serverOnline === false && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            Servidor local offline (porta 4518). Abra <strong>iniciar-copiloto.cmd</strong> e clique em Offline acima.
          </div>
        )}

        {busyMsg && (
          <div className="flex items-center gap-2.5 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3.5 py-2.5 text-xs font-medium text-violet-800 shadow-xs dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-200">
            <RefreshCw size={14} strokeWidth={1.75} className="shrink-0 animate-spin text-[#7449cc] dark:text-[#9b75e8]" />
            <span className="truncate">{busyMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        {/* ABA 1: Resumo do Atendimento */}
        {tab === 'summary' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(busyMsg) || !serverOnline}
                onClick={() => void handleGenerateSummary()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#7449cc] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-all duration-150 hover:bg-[#653bb8] active:scale-[0.98] disabled:opacity-50"
              >
                <Sparkles size={14} strokeWidth={1.5} />
                <span>Gerar resumo</span>
              </button>
              {summaryText && (
                <button
                  type="button"
                  onClick={() => void copyText(summaryText, 'summary')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  {copiedSummary ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                  <span>{copiedSummary ? 'Copiado' : 'Copiar'}</span>
                </button>
              )}
            </div>

            <textarea
              rows={13}
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              placeholder="Clique em Gerar resumo com a aba do Spoken aberta para resumir o atendimento..."
              className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
        )}

        {/* ABA 2: Copiloto de Respostas */}
        {tab === 'reply' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap">
              <select
                value={rewriteMode}
                onChange={(e) => setRewriteMode(e.target.value as RewriteMode)}
                className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              >
                {REWRITE_MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={Boolean(busyMsg) || !replyText.trim() || !serverOnline}
                onClick={() => void handleRewrite()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#7449cc] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-all duration-150 hover:bg-[#653bb8] active:scale-[0.98] disabled:opacity-50"
              >
                <Sparkles size={13} strokeWidth={1.5} />
                <span>Reformular</span>
              </button>
            </div>

            <textarea
              rows={13}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Digite ou cole sua resposta aqui para corrigir, deixar mais clara ou adaptar o tom..."
              className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed dark:border-zinc-700 dark:bg-zinc-900"
            />

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-500">
                {conversationText.trim() ? 'Com contexto do chat capturado' : 'Sem contexto extra'}
              </span>
              <button
                type="button"
                disabled={!replyText.trim()}
                onClick={() => void copyText(replyText, 'reply')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {copiedReply ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                <span>{copiedReply ? 'Copiado' : 'Copiar resposta'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ABA 3: Dossiê Técnico */}
        {tab === 'dossier' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={Boolean(busyMsg) || !serverOnline}
                onClick={() => void handleGenerateDossier()}
                className="inline-flex min-w-[130px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#7449cc] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-all duration-150 hover:bg-[#653bb8] active:scale-[0.98] disabled:opacity-50"
              >
                <Sparkles size={14} strokeWidth={1.5} className="shrink-0" />
                <span>Gerar Dossiê</span>
              </button>
              {dossier && (
                <>
                  <button
                    type="button"
                    onClick={() => void copyText(dossier.markdownText, 'dossier')}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {copiedDossier ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                    <span>{copiedDossier ? 'Copiado' : 'Copiar'}</span>
                  </button>
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <button
                        type="button"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                      >
                        <FileText size={14} strokeWidth={1.5} />
                        <span>PDF</span>
                        <ChevronDown size={12} strokeWidth={1.5} />
                      </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        align="end"
                        sideOffset={4}
                        className="z-30 w-48 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        <DropdownMenu.Item
                          onSelect={() => handleExportDossierPdf(false)}
                          className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs text-zinc-700 outline-none hover:bg-zinc-100 focus:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
                        >
                          Somente Dossiê
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          onSelect={() => handleExportDossierPdf(true)}
                          className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs text-zinc-700 outline-none hover:bg-zinc-100 focus:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
                        >
                          Dossiê + Conversa original
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </>
              )}
            </div>

            {media.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {media.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <span>{m.name}</span>
                    <button
                      type="button"
                      onClick={() => setMedia((prev) => prev.filter((x) => x.id !== m.id))}
                      className="text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 size={11} strokeWidth={1.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {dossier ? (
              <div className="space-y-2.5">
                <div className="px-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{dossier.title}</div>

                <AccordionSection title="Contexto e motivo">
                  <p>{dossier.context}</p>
                </AccordionSection>

                <AccordionSection title="Problema relatado">
                  <p>{dossier.reportedProblem}</p>
                </AccordionSection>

                <AccordionSection title="Investigações e testes realizados">
                  {dossier.investigations.length > 0 ? (
                    <ul className="list-disc space-y-1 pl-4">
                      {dossier.investigations.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-zinc-500">Nenhum teste registrado na conversa.</p>
                  )}
                </AccordionSection>

                <AccordionSection title="Diagnóstico e hipóteses">
                  <div className="space-y-3">
                    <div className="border-l-2 border-emerald-500 pl-2.5">
                      <div className="mb-1 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                        Fatos confirmados
                      </div>
                      {dossier.confirmedFacts.length > 0 ? (
                        <ul className="list-disc space-y-0.5 pl-4">
                          {dossier.confirmedFacts.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-zinc-500">Nenhum fato técnico confirmado explicitamente.</p>
                      )}
                    </div>

                    <div className="border-l-2 border-amber-500 pl-2.5">
                      <div className="mb-1 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                        Hipóteses / Não identificados
                      </div>
                      {dossier.hypothesesAndUnknowns.length > 0 ? (
                        <ul className="list-disc space-y-0.5 pl-4">
                          {dossier.hypothesesAndUnknowns.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-zinc-500">Nenhuma hipótese pendente.</p>
                      )}
                    </div>
                  </div>
                </AccordionSection>

                <AccordionSection title="Procedimentos e orientações fornecidos">
                  {dossier.proceduresProvided.length > 0 ? (
                    <ul className="list-disc space-y-1 pl-4">
                      {dossier.proceduresProvided.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-zinc-500">Nenhum procedimento registrado na conversa.</p>
                  )}
                </AccordionSection>

                <AccordionSection title="Resultados e desfecho">
                  <p>{dossier.outcome}</p>
                </AccordionSection>

                {dossier.pendencies.length > 0 && (
                  <AccordionSection title="Pendências" accent="rose">
                    <ul className="list-disc space-y-1 pl-4">
                      {dossier.pendencies.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </AccordionSection>
                )}

                <AccordionSection title="Conversa original (consulta)" defaultOpen={false}>
                  <textarea
                    rows={6}
                    value={conversationText}
                    onChange={(e) => setConversationText(e.target.value)}
                    onPaste={handlePasteMedia}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-[11px] leading-relaxed dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </AccordionSection>
              </div>
            ) : (
              <label className="block">
                <span className="mb-1 block text-[11px] text-zinc-500">
                  Conversa para análise (ou clique em Capturar / cole texto / Ctrl+V de print)
                </span>
                <textarea
                  rows={12}
                  value={conversationText}
                  onChange={(e) => setConversationText(e.target.value)}
                  onPaste={handlePasteMedia}
                  placeholder="Cole a conversa aqui ou clique em Gerar Dossiê com a aba do Spoken aberta..."
                  className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed dark:border-zinc-700 dark:bg-zinc-900"
                />
              </label>
            )}
          </div>
        )}
      </main>

      <footer className="shrink-0 px-3.5 py-1.5 text-right text-[10px] italic text-zinc-400 dark:text-zinc-500">
        by Davidson
      </footer>
    </div>
  );
}
