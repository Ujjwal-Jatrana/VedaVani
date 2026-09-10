/* Free translation via MyMemory (no key needed).
   translateCached adds a persistent LRU cache + a 3-lane request queue
   so whole suktas can be read in any language without hammering the API. */

export async function translateText(text: string, target: string): Promise<string> {
  const url =
    "https://api.mymemory.translated.net/get?q=" +
    encodeURIComponent(text) +
    "&langpair=en|" +
    encodeURIComponent(target);
  const r = await fetch(url);
  if (!r.ok) throw new Error("Translation service busy");
  const j = await r.json();
  const out = j?.responseData?.translatedText as string | undefined;
  if (!out) throw new Error("Empty translation");
  return out;
}

const mem = new Map<string, string>();
const order: string[] = [];
const CAP = 300;
let loaded = false;

const cacheKey = (text: string, target: string) => `${target}||${text}`;

function loadPersisted(): void {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem("vv_tcache");
    if (!raw) return;
    const arr = JSON.parse(raw) as Array<[string, string]>;
    for (const [k, v] of arr) {
      if (mem.size >= CAP) break;
      mem.set(k, v);
      order.push(k);
    }
  } catch {
    /* corrupted cache — start fresh */
  }
}

function persist(): void {
  try {
    const arr = order.slice(-CAP).map((k) => [k, mem.get(k) ?? ""]);
    localStorage.setItem("vv_tcache", JSON.stringify(arr));
  } catch {
    /* storage full — memory cache still works */
  }
}

// --- tiny 3-lane queue ---
let active = 0;
const waiting: Array<() => void> = [];

function pump(): void {
  while (active < 3 && waiting.length > 0) {
    const task = waiting.shift();
    if (!task) break;
    active++;
    task();
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    waiting.push(() => {
      task().then(
        (v) => {
          active--;
          pump();
          resolve(v);
        },
        (e) => {
          active--;
          pump();
          reject(e);
        },
      );
    });
    pump();
  });
}

/** Synchronous peek — returns undefined on cache miss. */
export function peekTranslation(text: string, target: string): string | undefined {
  loadPersisted();
  return mem.get(cacheKey(text, target));
}

/** Translate with cache + queue. Source language is always English. */
export async function translateCached(text: string, target: string): Promise<string> {
  loadPersisted();
  const k = cacheKey(text, target);
  const hit = mem.get(k);
  if (hit !== undefined) return hit;
  const out = await enqueue(() => translateText(text, target));
  mem.set(k, out);
  order.push(k);
  while (order.length > CAP) {
    const old = order.shift();
    if (old !== undefined) mem.delete(old);
  }
  persist();
  return out;
}
