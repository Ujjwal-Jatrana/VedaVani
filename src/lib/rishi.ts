/* Rishi — Vedic guide. Offline wisdom brain + optional Gemini online mode. */
import type { Verse } from "./veda";

export interface RishiVerseCtx {
  id: string;
  sanskrit: string;
  english: string;
  rishi: string;
  devata: string;
}

export interface VerseRef {
  m: number;
  s: number;
  v?: number;
}

/** Find references like 3.62.10, 10.90 or "mandala 3 sukta 62" inside a question. */
export function detectVerseRef(q: string): VerseRef | null {
  const dotted = q.match(/(\d{1,2})\.(\d{1,3})(?:\.(\d{1,3}))?/);
  if (dotted) {
    const m = Number(dotted[1]);
    if (m >= 1 && m <= 10) {
      return { m, s: Number(dotted[2]), v: dotted[3] ? Number(dotted[3]) : undefined };
    }
  }
  const words = q.toLowerCase().match(/mandala\s*(\d{1,2})[^0-9]{1,12}sukta?\s*(\d{1,3})/);
  if (words) {
    const m = Number(words[1]);
    if (m >= 1 && m <= 10) return { m, s: Number(words[2]) };
  }
  return null;
}

export function isSatisfiedMsg(q: string): boolean {
  const t = q.toLowerCase();
  return ["satisfied", "yes", "understood", "thank", "clear now", "got it", "samajh", "dhanyavad", "shukriya"].some(
    (w) => t.includes(w),
  );
}

/** Rich notes for the most-asked verses. Key: "m.s.v". */
const FAMOUS_NOTES: Record<string, string> = {
  "3.62.10":
    "Word by word — Tat: That Supreme; Savitur: of Savitar, the Sun as inspirer; Varenyam: most excellent, worthy of choice; Bhargo: divine radiance; Devasya: of the god; Dhimahi: we meditate; Dhiyo: our thoughts and intellect; Yo: who; Nah: our; Pracodayat: may he inspire and urge on. So the prayer is: 'We meditate on the excellent radiance of Savitar — may he inspire our minds.' It is chanted at dawn, noon and dusk, and is called the essence of the Vedas.",
  "10.90.1":
    "The Purusha Sukta sees the whole universe as one Cosmic Person — a thousand heads, eyes and feet. He fills earth and sky yet stands beyond by ten fingers' breadth: immanent and transcendent at once. From his sacrifice come the moon, the sun, the Vedas and all creatures. It is the seed of Vedanta's one Brahman appearing as many.",
  "10.129.1":
    "The Hymn of Creation opens in radical mystery: neither existence (sat) nor non-existence (asat) existed; no air, no sky. The seer asks — what covered all? Where was shelter? Few passages in world literature match this trembling honesty before the beginning.",
  "10.129.7":
    "The famous agnostic climax: the overseer in highest heaven knows whence creation came — 'or perhaps he knows not.' The Veda ends its boldest hymn in humility, leaving the mystery open rather than forcing an answer.",
  "1.1.1":
    "The Veda's first words honour Agni — fire as purohita (family priest placed in front), minister of the sacrifice, Hotar who calls the gods, and lavish giver of wealth. Every Vedic rite begins with him, and inwardly he is will, digestion and the witness of oaths.",
  "1.164.46":
    "'Ekam sat vipra bahudha vadanti' — That which is One, the wise call by many names: Indra, Mitra, Varuna, Agni. This single line is the charter of Hindu pluralism and the bridge from many gods to one Brahman.",
  "1.164.20":
    "Two beautiful birds, inseparable friends, cling to the same tree. One eats the sweet fruit; the other looks on without eating. The Mundaka Upanishad quotes this to teach the two selves: the jivatma that tastes the fruits of action, and the paramatma that silently witnesses.",
  "10.125.1":
    "Here the Goddess Vak (Speech) speaks as the Supreme herself: 'I move with the Rudras and Vasus, with Adityas and All-Gods.' She carries every god within her — the Vedic root of Shaktism and of the Devi Mahatmya.",
  "10.191.2":
    "The Rig Veda's closing call: 'Come together, speak together, let your minds be of one accord — as the ancient gods shared their portion in harmony.' Unity of path, speech and mind is the Veda's last word.",
  "7.86.6":
    "Vasishtha confesses to Varuna, guardian of Rita (cosmic order): it was seduction, wine, dice, anger — not his true will. The elder's fault lies on the younger, he pleads. Among humanity's earliest prayers of repentance — personal, humble, and deeply moving.",
  "8.48.3":
    "'We have drunk Soma and become immortal; we have attained the light.' The ecstatic cry of the ritual — fearlessness, radiance, nearness to the gods. Soma is both the pressed plant and the god of inner bliss.",
  "1.89.1":
    "'Aano bhadra kratavo yantu vishvatah' — let noble thoughts come to us from every side. The Rig Veda's open-minded motto, adopted by institutions across India to this day.",
};

export function famousNote(id: string): string | null {
  return FAMOUS_NOTES[id] ?? null;
}

/** Structured explanation of one real verse from the corpus. */
export function explainVerse(m: number, s: number, verse: Verse): string {
  const id = `${m}.${s}.${verse.n}`;
  const note = famousNote(id);
  let out =
    `Rig Veda ${id}:\n${verse.saClean}\n\n` +
    `In English (Griffith): "${verse.en}"\n\n` +
    `In simple words: this verse belongs to Sukta ${m}.${s}. Read it slowly — the Sanskrit first for sound, then the translation for sense. The Vedic way is three layers: nature around us, the divine behind it, and the same truth within ourselves.`;
  if (note) out += `\n\nDeeper meaning: ${note}`;
  else
    out += `\n\nReflect on it this way: who is addressed, what is offered or asked, and what does it awaken in you? Tell me which line feels unclear and I will unfold it further.`;
  return out;
}

export function explainSukta(m: number, s: number, rishi: string, devata: string, count: number): string {
  return (
    `Sukta ${m}.${s} has ${count} verses` +
    (devata ? `, addressed to ${devata}` : "") +
    (rishi ? `, seen by Rishi ${rishi}` : "") +
    `. Open it in the Reader to walk through verse by verse — bring me any single verse (for example "${m}.${s}.1") and I will explain it word by word until it is clear.`
  );
}

const BRAIN: Array<{ keys: string[]; craft: (ctx: RishiVerseCtx | null) => string }> = [
  {
    keys: ["gayatri", "3.62"],
    craft: () =>
      "The Gayatri (RV 3.62.10) is the essence of the Vedas — a dawn prayer to Savitar, the Sun as inspirer of thought. " +
      (FAMOUS_NOTES["3.62.10"] ?? ""),
  },
  {
    keys: ["purusha", "10.90"],
    craft: () => FAMOUS_NOTES["10.90.1"] + " Verse 12 describes the four social orders as limbs of one body — ask me about its symbolic and historical readings.",
  },
  {
    keys: ["nasadiya", "creation", "10.129", "beginning", "big bang"],
    craft: () =>
      "The Nasadiya (RV 10.129) is the Hymn of Creation. " +
      FAMOUS_NOTES["10.129.1"] +
      " And it closes: " +
      FAMOUS_NOTES["10.129.7"],
  },
  {
    keys: ["agni", "1.1", "fire"],
    craft: () => FAMOUS_NOTES["1.1.1"] ?? "",
  },
  {
    keys: ["indra", "vritra", "2.12", "thunder"],
    craft: () =>
      "Indra is the thunder-wielder who slew Vritra, the serpent damming the waters — rain released, courage triumphant. Hymn 2.12 ends every verse like a drumbeat: 'He, O men, is Indra.' Later he becomes king of the devas.",
  },
  {
    keys: ["varuna", "rita", "7.86", "sin", "forgive", "repent"],
    craft: () =>
      "Varuna guards Rita — cosmic order and truth. " + (FAMOUS_NOTES["7.86.6"] ?? "") + " He binds with nooses yet frees the repentant: the Vedic root of conscience and mercy.",
  },
  {
    keys: ["soma", "drink", "moon", "9."],
    craft: () =>
      "Soma is both the pressed plant-juice and a god — golden, purifying, flowing through the filter (all of Mandala 9). " +
      (FAMOUS_NOTES["8.48.3"] ?? "") +
      " Later tradition sees Soma in the Moon and in inner bliss itself.",
  },
  {
    keys: ["devi", "vak", "goddess", "10.125", "shakti", "durga", "speech"],
    craft: () => FAMOUS_NOTES["10.125.1"] ?? "",
  },
  {
    keys: ["two birds", "1.164.20", "soul", "atman", "upani"],
    craft: () => FAMOUS_NOTES["1.164.20"] ?? "",
  },
  {
    keys: ["ekam sat", "1.164.46", "one truth", "many gods", "tolerance"],
    craft: () => FAMOUS_NOTES["1.164.46"] ?? "",
  },
  {
    keys: ["unity", "10.191", "together", "harmony"],
    craft: () => FAMOUS_NOTES["10.191.2"] ?? "",
  },
  {
    keys: ["sarasvati", "river", "6.61"],
    craft: () =>
      "Sarasvati is the mighty river of the Vedic heartland and goddess of wisdom (6.61) — she purifies, nourishes and inspires thought. Later she becomes the goddess of learning and music with the veena.",
  },
  {
    keys: ["marriage", "wedding", "10.85", "bride", "wife"],
    craft: () =>
      "The wedding hymn (10.85) blesses the bride as Samrajni — a sovereign queen of her new home. Its verses are still chanted at Hindu weddings, linking today's couples to 3,000-year-old vows.",
  },
  {
    keys: ["how many", "structure", "organised", "organized", "mandala", "sukta"],
    craft: () =>
      "The Rig Veda Samhita has 10 Mandalas, 1,028 Suktas and 10,552 mantras — and this website holds every one of them. Mandalas 2–7 are family books (Gritsamada, Vishvamitra, Vamadeva, Atri, Bharadvaja, Vasishtha); Mandala 9 is all Soma; Mandala 10 crowns it with philosophy.",
  },
  {
    keys: ["who wrote", "author", "composed", "rishi", "seer"],
    craft: () =>
      "Tradition says the hymns were 'seen', not invented, by Rishis — Vishvamitra (Gayatri), Vasishtha (the Varuna hymns), Gritsamada, Vamadeva, Bharadvaja, Dirghatamas, and women seers like Vak Ambhrini and Surya Savitri. They are called mantra-drashtas: seers of sound.",
  },
  {
    keys: ["yajna", "sacrifice", "ritual", "havan", "offering"],
    craft: () =>
      "Yajna is the Vedic offering into fire with mantra — food for the gods, order for the cosmos, discipline for the giver. The outer fire mirrors the inner one: later texts say the true sacrifice is offering the ego into the fire of knowledge.",
  },
  {
    keys: ["dharma", "karma", "moksha", "afterlife", "heaven", "rebirth"],
    craft: () =>
      "In the Rig Veda, Rita — the true course of sun, seasons and conduct — is the ancestor of Dharma. Good deeds lead to the bright world of the fathers; evil to darkness. Rebirth and moksha flower fully in the Upanishads, but their seeds are here.",
  },
  {
    keys: ["hello", "namaste", "pranam", "hey", "hi"],
    craft: () =>
      "Namaste. I am Rishi, your guide to the Rig Veda. Name any verse — '3.62.10', 'Purusha Sukta', 'who is Varuna?' — or press 'Ask Rishi' on any verse in the Reader. I will explain until you are satisfied.",
  },
];

export function offlineAnswer(q: string, ctx: RishiVerseCtx | null): string {
  const t = q.toLowerCase();
  const has = (...ws: string[]) => ws.some((w) => t.includes(w));
  for (const item of BRAIN) {
    if (has(...item.keys)) {
      const ctxLine = ctx
        ? `\n\n(We are also looking at RV ${ctx.id}: "${ctx.english.slice(0, 120)}…")`
        : "";
      return item.craft(ctx) + ctxLine + SAT_CHECK;
    }
  }
  if (ctx) {
    return (
      `On RV ${ctx.id} — "${ctx.english}" In the Vedic way, read every hymn on three levels: ` +
      `nature around us, the divine behind it, and the same truth within. Which line shall I unfold next — the Sanskrit words, the story, or what it means for your life?` +
      SAT_CHECK
    );
  }
  return (
    `A beautiful question. Tell me a little more — which verse or idea is on your mind? ` +
    `Give me a verse number like 3.62.10 or 10.129.1, or a name like Agni, Soma or Vak, and I will unfold it word by word, with story and meaning, until it is clear.` +
    SAT_CHECK
  );
}

const SAT_CHECK =
  "\n\nAre you satisfied with this, or shall I explain it more simply, more deeply, or with a story?";

export async function geminiAnswer(key: string, q: string, ctx: RishiVerseCtx | null): Promise<string> {
  const sys =
    "You are Rishi, a warm, learned Vedic scholar guiding a devotee through the complete Rig Veda. " +
    "Explain clearly with Sanskrit, translation and life meaning. Simple English, short paragraphs. " +
    "Always end by asking if the user is satisfied and offering simpler / deeper / story explanations. " +
    "Current verse under discussion: " +
    (ctx ? `RV ${ctx.id}: ${ctx.sanskrit} | ${ctx.english} (rishi ${ctx.rishi}, devata ${ctx.devata})` : "none");
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
      encodeURIComponent(key),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: sys }] },
        contents: [{ parts: [{ text: q }] }],
      }),
    },
  );
  if (!r.ok) throw new Error("AI error " + r.status);
  const j = await r.json();
  const parts = j?.candidates?.[0]?.content?.parts as Array<{ text?: string }> | undefined;
  const text = parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("Empty AI reply");
  return text;
}
