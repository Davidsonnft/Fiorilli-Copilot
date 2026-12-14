const SPOKEN_PREFIX = 'https://opportunity.spoken.app.br/';

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(() => {});

async function findActiveSpokenTab(): Promise<chrome.tabs.Tab | null> {
  const [active] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (active?.id && active.url?.startsWith(SPOKEN_PREFIX)) {
    return active;
  }
  const spokenTabs = await chrome.tabs.query({ url: `${SPOKEN_PREFIX}*` });
  return spokenTabs[0] ?? null;
}

async function sendCaptureToSpokenTab() {
  const tab = await findActiveSpokenTab();
  if (!tab?.id) {
    return { ok: false, error: 'Abra a página do Spoken (opportunity.spoken.app.br) para capturar a conversa.' };
  }
  try {
    return await chrome.tabs.sendMessage(tab.id, { type: 'CAPTURE_SPOKEN' });
  } catch {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js'],
      });
      return await chrome.tabs.sendMessage(tab.id, { type: 'CAPTURE_SPOKEN' });
    } catch (err) {
      return {
        ok: false,
        error: `Não foi possível ler a aba do Spoken (${(err as Error).message}). Recarregue a aba e tente novamente.`,
      };
    }
  }
}

chrome.runtime.onMessage.addListener((msg: { type?: string }, _sender, sendResponse) => {
  if (msg?.type === 'CAPTURE_SPOKEN') {
    void sendCaptureToSpokenTab().then(sendResponse);
    return true;
  }
  return false;
});
