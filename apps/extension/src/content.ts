import { extractSnapshotFromDocument, parseSpokenSnapshot, type ExtractedSpokenTicket } from './spokenAdapter.ts';

declare global {
  interface Window {
    __fiorilliCopilotEnxutoLoaded?: boolean;
  }
}

export type CapturedMediaPart = {
  kind: 'image' | 'audio';
  name: string;
  mimeType: string;
  dataBase64: string;
};

const MAX_IMAGES = 4;
const MAX_AUDIOS = 3;
const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_DIM = 1600;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result ?? '');
      resolve(s.includes(',') ? s.split(',').pop()! : s);
    };
    reader.onerror = () => reject(new Error('Falha ao converter mídia'));
    reader.readAsDataURL(blob);
  });
}

async function fetchMediaBlob(src: string): Promise<Blob> {
  const res = await fetch(src, { credentials: 'include', signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.blob();
}

function normalizeMediaMimeType(rawMime: string, fallback: 'image/png' | 'audio/ogg'): string {
  const base = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!base) return fallback;
  if (base === 'application/ogg' || base === 'audio/opus' || base === 'audio/x-ogg') return 'audio/ogg';
  if (base === 'audio/x-wav') return 'audio/wav';
  if (base === 'audio/x-m4a') return 'audio/mp4';
  if (base === 'image/jpg') return 'image/jpeg';
  return base;
}

async function shrinkImageIfLarge(blob: Blob): Promise<{ mimeType: string; dataBase64: string }> {
  const cleanMime = normalizeMediaMimeType(blob.type, 'image/png');
  const bitmap = await createImageBitmap(blob);
  try {
    const maxSide = Math.max(bitmap.width, bitmap.height);
    if (maxSide <= MAX_IMAGE_DIM && blob.size <= 1.5 * 1024 * 1024) {
      return { mimeType: cleanMime, dataBase64: await blobToBase64(blob) };
    }
    const scale = maxSide > MAX_IMAGE_DIM ? MAX_IMAGE_DIM / maxSide : 1;
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { mimeType: cleanMime, dataBase64: await blobToBase64(blob) };
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    return { mimeType: 'image/jpeg', dataBase64: dataUrl.split(',').pop()! };
  } finally {
    bitmap.close();
  }
}

async function captureMedia(extracted: ExtractedSpokenTicket): Promise<{ media: CapturedMediaPart[]; warnings: string[] }> {
  const images = extracted.mediaCandidates.filter((m) => m.kind === 'image').slice(0, MAX_IMAGES);
  const audios = extracted.mediaCandidates.filter((m) => m.kind === 'audio').slice(0, MAX_AUDIOS);

  const imgTasks = images.map(async (item, i): Promise<{ part?: CapturedMediaPart; warning?: string }> => {
    const idx = i + 1;
    try {
      const blob = await fetchMediaBlob(item.src);
      const processed = await shrinkImageIfLarge(blob);
      return {
        part: {
          kind: 'image',
          name: `print-${idx}.${processed.mimeType.includes('jpeg') ? 'jpg' : 'png'}`,
          mimeType: processed.mimeType,
          dataBase64: processed.dataBase64,
        },
      };
    } catch (err) {
      return { warning: `Print ${idx}: não capturado (${(err as Error).message})` };
    }
  });

  const audTasks = audios.map(async (item, i): Promise<{ part?: CapturedMediaPart; warning?: string }> => {
    const idx = i + 1;
    try {
      const blob = await fetchMediaBlob(item.src);
      if (blob.size > MAX_AUDIO_BYTES) {
        return { warning: `Áudio ${idx}: acima de 8 MB` };
      }
      return {
        part: {
          kind: 'audio',
          name: `audio-${idx}.ogg`,
          mimeType: normalizeMediaMimeType(blob.type, 'audio/ogg'),
          dataBase64: await blobToBase64(blob),
        },
      };
    } catch (err) {
      return { warning: `Áudio ${idx}: não capturado (${(err as Error).message})` };
    }
  });

  const settled = await Promise.all([...imgTasks, ...audTasks]);
  const media: CapturedMediaPart[] = [];
  const warnings: string[] = [];
  for (const r of settled) {
    if (r.part) media.push(r.part);
    if (r.warning) warnings.push(r.warning);
  }
  return { media, warnings };
}

if (!window.__fiorilliCopilotEnxutoLoaded) {
  window.__fiorilliCopilotEnxutoLoaded = true;

  chrome.runtime.onMessage.addListener((msg: { type?: string }, _sender, sendResponse) => {
    if (msg?.type === 'CAPTURE_SPOKEN') {
      const snap = extractSnapshotFromDocument(document, window.location.href);
      const extracted = parseSpokenSnapshot(snap);
      void captureMedia(extracted).then(({ media, warnings }) => {
        sendResponse({ ok: true, extracted, media, warnings });
      });
      return true;
    }
    return false;
  });
}
