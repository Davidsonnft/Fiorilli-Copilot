export type RateLimiter = {
  acquire(): Promise<void>;
  usage(): { minute: number; day: number };
};

type Options = {
  rpm: number;
  rpd: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Chave AAAA-MM-DD no fuso do Pacífico — é quando a cota diária do Gemini reinicia. */
export function pacificDayKey(ms: number): string {
  return dayFormatter.format(new Date(ms));
}

const WINDOW_MS = 60_000;

export function createRateLimiter(opts: Options): RateLimiter {
  const now = opts.now ?? Date.now;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  let recent: number[] = [];
  let dayKey = pacificDayKey(now());
  let dayCount = 0;
  let queue: Promise<void> = Promise.resolve();

  function prune(t: number) {
    recent = recent.filter((x) => t - x < WINDOW_MS);
    const key = pacificDayKey(t);
    if (key !== dayKey) {
      dayKey = key;
      dayCount = 0;
    }
  }

  async function take(): Promise<void> {
    for (;;) {
      const t = now();
      prune(t);
      if (dayCount >= opts.rpd) throw new Error('Cota diária da IA atingida');
      if (recent.length < opts.rpm) {
        recent.push(t);
        dayCount++;
        return;
      }
      await sleep(WINDOW_MS - (t - recent[0]!) + 1);
    }
  }

  return {
    acquire() {
      // Serializa as chamadas para que a ordem de chegada seja respeitada.
      const next = queue.then(take);
      queue = next.catch(() => {});
      return next;
    },
    usage() {
      prune(now());
      return { minute: recent.length, day: dayCount };
    },
  };
}
