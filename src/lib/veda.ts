/* Typed access to the complete Rig Veda corpus (10 mandalas, 1028 suktas, 10552 verses). */

export interface Verse {
  n: number;
  sa: string;
  saClean: string;
  tr: string;
  trClean: string;
  en: string;
}

export interface Sukta {
  n: number;
  rishi: string;
  devata: string;
  chandas: string;
  verses: Verse[];
}

export interface MandalaData {
  mandala: number;
  suktas: Sukta[];
}

export interface MandalaStat {
  n: number;
  suktas: number;
  verses: number;
}

export interface Manifest {
  totalSuktas: number;
  totalVerses: number;
  mandalas: MandalaStat[];
}

let manifestCache: Manifest | null = null;
const mandalaCache = new Map<number, MandalaData>();

export async function getManifest(): Promise<Manifest> {
  if (!manifestCache) {
    const r = await fetch("data/mandalas.json");
    if (!r.ok) throw new Error("Could not load Rig Veda index");
    manifestCache = (await r.json()) as Manifest;
  }
  return manifestCache;
}

export async function getMandala(n: number): Promise<MandalaData> {
  const hit = mandalaCache.get(n);
  if (hit) return hit;
  const r = await fetch(`data/rv${String(n).padStart(2, "0")}.json`);
  if (!r.ok) throw new Error(`Could not load Mandala ${n}`);
  const data = (await r.json()) as MandalaData;
  mandalaCache.set(n, data);
  return data;
}

export async function getSukta(m: number, s: number): Promise<Sukta> {
  const md = await getMandala(m);
  const sk = md.suktas[s - 1];
  if (!sk) throw new Error(`Sukta ${m}.${s} not found`);
  return sk;
}

export function verseId(m: number, s: number, v: number): string {
  return `${m}.${s}.${v}`;
}

/** Authentic Vedic recitation (per sukta) hosted for the open-source RV-audio project. */
export function recitationUrl(m: number, s: number): string {
  return `https://github.com/aasi-archive/rv-audio/raw/main/data/${m}/${s}.mp3`;
}

export interface MandalaInfo {
  n: number;
  suktas: number;
  rishi: string;
  devata: string;
  note: string;
}

export const MANDALA_INFO: MandalaInfo[] = [
  { n: 1, suktas: 191, rishi: "Various — Madhucchandas, Medhatithi, Dirghatamas", devata: "Agni, Indra, Varuna & others", note: "The opening book. Begins with the Agni Sukta and holds the charter verse of tolerance, Ekam Sat (1.164.46)." },
  { n: 2, suktas: 43, rishi: "Gritsamada Shaunaka", devata: "Agni & Indra", note: "The compact family book of Gritsamada — fire, thunder and the famous 'He, O men, is Indra' hymn." },
  { n: 3, suktas: 62, rishi: "Vishvamitra Gathina", devata: "Agni, Indra, Savitar", note: "Vishvamitra's book — home of the Gayatri Mantra (3.62.10)." },
  { n: 4, suktas: 58, rishi: "Vamadeva Gautama", devata: "Agni, Indra, Ushas", note: "Vamadeva's mystical hymns and riddles of the sacrifice." },
  { n: 5, suktas: 87, rishi: "The Atri family", devata: "Agni, Indra, Maruts", note: "Dawn, fire and storm — the Atri poets' book of light." },
  { n: 6, suktas: 75, rishi: "Bharadvaja Barhaspatya", devata: "Agni, Indra, Soma", note: "Prayers for strength and victory, and hymns to river Sarasvati." },
  { n: 7, suktas: 104, rishi: "Vasishtha Maitravaruni", devata: "Varuna, Indra, Ushas", note: "Vasishtha's sublime Varuna hymns of conscience, order and repentance." },
  { n: 8, suktas: 103, rishi: "Kanva & Angiras poets", devata: "Indra, Ashvins, Maruts", note: "Joyful hymns to Indra and the twin Ashvins — and the Soma ecstasy of 8.48." },
  { n: 9, suktas: 114, rishi: "Various", devata: "Soma Pavamana", note: "An entire book for Soma — the sacred juice, purified and flowing." },
  { n: 10, suktas: 191, rishi: "Various later poets", devata: "Purusha, Creation, Devi & many", note: "The philosophical crown — Purusha (10.90), Nasadiya (10.129), Devi (10.125) and the closing call to unity." },
];

export interface Lang {
  tts: string;
  label: string;
  trans: string;
}

export const LANGS: Lang[] = [
  { tts: "sa-IN", label: "Sanskrit", trans: "sa" },
  { tts: "hi-IN", label: "Hindi", trans: "hi" },
  { tts: "en-IN", label: "English", trans: "en" },
  { tts: "bn-IN", label: "Bengali", trans: "bn" },
  { tts: "ta-IN", label: "Tamil", trans: "ta" },
  { tts: "te-IN", label: "Telugu", trans: "te" },
  { tts: "mr-IN", label: "Marathi", trans: "mr" },
  { tts: "gu-IN", label: "Gujarati", trans: "gu" },
  { tts: "kn-IN", label: "Kannada", trans: "kn" },
  { tts: "ml-IN", label: "Malayalam", trans: "ml" },
  { tts: "pa-IN", label: "Punjabi", trans: "pa" },
  { tts: "or-IN", label: "Odia", trans: "or" },
  { tts: "as-IN", label: "Assamese", trans: "as" },
  { tts: "ur-IN", label: "Urdu", trans: "ur" },
];

export interface FamousRef {
  m: number;
  s: number;
  v: number;
  label: string;
}

/** Curated doorways into the text — also powers the Verse of the Day. */
export const FAMOUS: FamousRef[] = [
  { m: 1, s: 1, v: 1, label: "Agni Sukta — the opening verse" },
  { m: 1, s: 164, v: 46, label: "Ekam Sat — Truth is One" },
  { m: 1, s: 164, v: 20, label: "Two birds on a tree" },
  { m: 1, s: 89, v: 1, label: "Let noble thoughts come" },
  { m: 2, s: 12, v: 1, label: "He, O men, is Indra" },
  { m: 3, s: 62, v: 10, label: "The Gayatri Mantra" },
  { m: 7, s: 86, v: 6, label: "Vasishtha's confession" },
  { m: 8, s: 48, v: 3, label: "We have drunk the Soma" },
  { m: 10, s: 90, v: 1, label: "Purusha Sukta opens" },
  { m: 10, s: 90, v: 12, label: "The four orders" },
  { m: 10, s: 129, v: 1, label: "Nasadiya — before existence" },
  { m: 10, s: 129, v: 7, label: "Who truly knows?" },
  { m: 10, s: 125, v: 1, label: "Devi Sukta — I move with gods" },
  { m: 10, s: 191, v: 2, label: "Walk together — the finale" },
];

export function verseOfDay(): FamousRef {
  const day = Math.floor(Date.now() / 86400000);
  return FAMOUS[day % FAMOUS.length];
}
