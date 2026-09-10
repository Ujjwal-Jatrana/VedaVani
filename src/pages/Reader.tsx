import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bookmark, Check, ChevronLeft, ChevronRight, Copy, ListMusic, Search } from "lucide-react";
import {
  LANGS,
  MANDALA_INFO,
  getMandala,
  getManifest,
  getSukta,
  recitationUrl,
  verseId,
  verseOfDay,
  type MandalaData,
  type Manifest,
  type Verse,
} from "@/lib/veda";
import { speak, stopSpeaking, ttsForTrans } from "@/lib/speech";
import { translateCached } from "@/lib/translate";
import { askRishi } from "@/lib/rishiBus";

const SUKTA_COUNTS = [191, 43, 62, 58, 87, 75, 104, 103, 114, 191];

function useLocal<T>(key: string, initial: T): [T, (v: T) => void] {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const set = (v: T) => {
    setVal(v);
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* private mode */
    }
  };
  return [val, set];
}

/** Verse meaning in the reader's chosen language (cached, queued). */
function VerseTranslation({ english, lang }: { english: string; lang: string }) {
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (lang === "en") return;
    let live = true;
    setText(null);
    setFailed(false);
    translateCached(english, lang)
      .then((r) => {
        if (live) setText(r);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [english, lang]);

  if (lang === "en") return <p className="text-[15px] leading-relaxed mt-2">{english}</p>;
  if (text) return <p className="text-[15px] leading-relaxed mt-2">{text}</p>;
  if (failed) {
    return (
      <>
        <p className="text-[15px] leading-relaxed mt-2">{english}</p>
        <p className="text-[11px] text-stone-400 mt-1">Translation service busy — showing English.</p>
      </>
    );
  }
  return <p className="text-[15px] leading-relaxed mt-2 text-stone-300 animate-pulse">Translating…</p>;
}

interface VerseItemProps {
  id: string;
  v: Verse;
  readLang: string;
  voice: string;
  showTr: boolean;
  saved: boolean;
  onToggleBm: (id: string) => void;
  onRead: (id: string) => void;
  spotlit: boolean;
}

function VerseItem({ id, v, readLang, voice, showTr, saved, onToggleBm, onRead, spotlit }: VerseItemProps) {
  const [busy, setBusy] = useState(false);
  const langLabel = LANGS.find((l) => l.trans === readLang)?.label ?? "English";

  const listen = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const t = readLang === "en" ? v.en : await translateCached(v.en, readLang);
      speak(`${t} ${v.saClean}`, { lang: voice, rate: 0.9, onend: () => onRead(id) });
    } catch {
      speak(`${v.en} ${v.saClean}`, { lang: voice, rate: 0.9, onend: () => onRead(id) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <article
      id={`rv-verse-${v.n}`}
      className={
        "bg-white border border-stone-200 rounded-2xl p-5 scroll-mt-24 transition-shadow " +
        (spotlit ? "ring-2 ring-amber-500 shadow-[0_0_35px_rgba(217,119,6,0.3)]" : "")
      }
    >
      <p className="verse-num text-[11px] font-semibold tracking-widest text-amber-800">RV {id}</p>
      <p className="font-deva text-[1.35rem] leading-[2.1] mt-1">{v.sa}</p>
      {showTr && <p className="text-[13px] italic text-stone-400 mt-1">{v.trClean}</p>}
      <VerseTranslation english={v.en} lang={readLang} />
      {readLang !== "en" && (
        <details className="mt-1.5">
          <summary className="text-[11px] font-semibold text-stone-400 cursor-pointer hover:text-amber-800">
            English original
          </summary>
          <p className="text-[13px] text-stone-500 mt-1 leading-relaxed">{v.en}</p>
        </details>
      )}
      <div className="flex flex-wrap gap-1.5 mt-3">
        <button
          onClick={listen}
          title={`Listen in ${langLabel}`}
          className="text-xs font-semibold bg-[#b45309] text-white rounded-lg px-3 py-1.5 hover:bg-[#92400e] disabled:opacity-60"
          disabled={busy}
        >
          {busy ? "…" : "Listen"}
        </button>
        <button
          onClick={() => askRishi(`Please explain Rig Veda ${id}:\n${v.saClean}`)}
          className="text-xs font-semibold border border-stone-200 rounded-lg px-3 py-1.5 hover:border-amber-500"
        >
          Ask Rishi
        </button>
        <Link
          to={`/translator?text=${encodeURIComponent(v.saClean + "\n" + v.en)}`}
          className="text-xs font-semibold border border-stone-200 rounded-lg px-3 py-1.5 hover:border-amber-500"
        >
          Translate
        </Link>
        <button
          onClick={() => onToggleBm(id)}
          title={saved ? "Remove bookmark" : "Save verse"}
          className={
            "text-xs font-semibold border rounded-lg px-2.5 py-1.5 flex items-center gap-1 " +
            (saved ? "border-amber-500 text-amber-700" : "border-stone-200 hover:border-amber-500")
          }
        >
          {saved ? <Check size={13} /> : <Bookmark size={13} />}
          {saved ? "Saved" : "Save"}
        </button>
        <button
          onClick={() =>
            navigator.clipboard.writeText(`Rig Veda ${id}\n${v.saClean}\n${v.en}`).then(() => onRead(id))
          }
          title="Copy verse"
          className="text-xs border border-stone-200 rounded-lg px-2.5 py-1.5 hover:border-amber-500 flex items-center gap-1"
        >
          <Copy size={13} /> Copy
        </button>
      </div>
    </article>
  );
}

export default function Reader() {
  const [params, setParams] = useSearchParams();
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [m, setM] = useState<number>(Number(params.get("m")) || 1);
  const [s, setS] = useState<number>(Number(params.get("s")) || 1);
  const [data, setData] = useState<MandalaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<Array<{ m: number; s: number; v: Verse }>>([]);
  const [showTr, setShowTr] = useState(true);
  const [readLang, setReadLang] = useLocal("vv_readlang", "en");
  const [bookmarks, setBookmarks] = useLocal<string[]>("vv_bookmarks", []);
  const [read, setRead] = useLocal<string[]>("vv_read", []);
  const [bmOnly, setBmOnly] = useState(false);
  const [spotlight, setSpotlight] = useState<number | null>(null);
  const [dailyBusy, setDailyBusy] = useState(false);
  const [daily, setDaily] = useState<{ label: string; sa: string; en: string; m: number; s: number; v: number } | null>(null);

  const voice = ttsForTrans(readLang);
  const readLabel = LANGS.find((l) => l.trans === readLang)?.label ?? "English";

  // manifest once
  useEffect(() => {
    getManifest().then(setManifest).catch(() => undefined);
  }, []);

  // verse of the day
  useEffect(() => {
    const f = verseOfDay();
    getSukta(f.m, f.s)
      .then((sk) => {
        const v = sk.verses[f.v - 1];
        if (v) setDaily({ label: f.label, sa: v.saClean, en: v.en, m: f.m, s: f.s, v: v.n });
      })
      .catch(() => undefined);
  }, []);

  // load mandala data; the visible sukta is derived from (data, s),
  // so jumping between verses can never show a stale sukta.
  useEffect(() => {
    let live = true;
    setLoading(true);
    getMandala(m)
      .then((d) => {
        if (!live) return;
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [m]);

  const sukta = data ? (data.suktas[s - 1] ?? null) : null;

  // after navigation, scroll to + spotlight the exact verse (verse of the day, search hits)
  useEffect(() => {
    if (loading || !sukta || spotlight == null) return;
    const el = document.getElementById(`rv-verse-${spotlight}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = setTimeout(() => setSpotlight(null), 4000);
    return () => clearTimeout(t);
  }, [loading, sukta, spotlight]);

  const gotoSukta = (nm: number, ns: number, nv?: number) => {
    stopSpeaking();
    setResults([]);
    setQuery("");
    setSpotlight(nv ?? null);
    setM(nm);
    setS(ns);
    setParams(nv ? { m: String(nm), s: String(ns), v: String(nv) } : { m: String(nm), s: String(ns) });
    if (nv == null) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const markRead = useCallback(
    (id: string) => {
      if (!read.includes(id)) setRead([...read, id]);
    },
    [read, setRead],
  );

  const listenDaily = async () => {
    if (!daily || dailyBusy) return;
    setDailyBusy(true);
    try {
      const t = readLang === "en" ? daily.en : await translateCached(daily.en, readLang);
      speak(`${t} ${daily.sa}`, { lang: voice, rate: 0.9 });
    } catch {
      speak(`${daily.en} ${daily.sa}`, { lang: voice, rate: 0.9 });
    } finally {
      setDailyBusy(false);
    }
  };

  const runSearch = async () => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return;
    setSearching(true);
    setResults([]);
    const hits: Array<{ m: number; s: number; v: Verse }> = [];
    for (let n = 1; n <= 10; n++) {
      setProgress(`Searching Mandala ${n} of 10…`);
      const md = await getMandala(n);
      for (const sk of md.suktas) {
        for (const v of sk.verses) {
          if (
            v.saClean.toLowerCase().includes(q) ||
            v.trClean.toLowerCase().includes(q) ||
            v.en.toLowerCase().includes(q)
          ) {
            hits.push({ m: n, s: sk.n, v });
            if (hits.length >= 100) break;
          }
        }
        if (hits.length >= 100) break;
      }
      if (hits.length >= 100) break;
    }
    setResults(hits);
    setProgress("");
    setSearching(false);
  };

  const info = MANDALA_INFO[m - 1];
  const visibleVerses = useMemo(() => {
    if (!sukta) return [];
    if (!bmOnly) return sukta.verses;
    return sukta.verses.filter((v) => bookmarks.includes(verseId(m, sukta.n, v.n)));
  }, [sukta, bmOnly, bookmarks, m]);

  const toggleBm = (id: string) => {
    setBookmarks(bookmarks.includes(id) ? bookmarks.filter((b) => b !== id) : [...bookmarks, id]);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      {/* verse of the day */}
      {daily && (
        <div className="bg-white border border-amber-200 rounded-2xl p-5 mb-6 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="flex-1">
            <p className="text-[11px] tracking-[0.25em] uppercase text-amber-700">Verse of the day · {daily.label}</p>
            <p className="font-deva text-xl mt-2 leading-relaxed">{daily.sa}</p>
            <p className="text-sm text-stone-500 mt-1 line-clamp-2">{daily.en}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={listenDaily}
              disabled={dailyBusy}
              title={`Listen in ${readLabel}`}
              className="text-sm font-semibold bg-[#b45309] text-white rounded-xl px-4 py-2 hover:bg-[#92400e] disabled:opacity-60"
            >
              {dailyBusy ? "…" : "Listen"}
            </button>
            <button
              onClick={() => gotoSukta(daily.m, daily.s, daily.v)}
              className="text-sm font-semibold border border-stone-300 rounded-xl px-4 py-2 hover:border-amber-500"
            >
              Open
            </button>
          </div>
        </div>
      )}

      {/* search */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 mb-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runSearch()}
              placeholder="Search all 10,552 verses — 'gayatri', 'immortal', 'सवितृ'…"
              className="w-full text-sm border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 outline-none focus:border-amber-500"
            />
          </div>
          <button
            onClick={runSearch}
            disabled={searching}
            className="text-sm font-semibold bg-stone-900 text-white rounded-xl px-5 hover:bg-stone-700 disabled:opacity-50"
          >
            {searching ? "…" : "Search"}
          </button>
        </div>
        {progress && <p className="text-xs text-stone-400 mt-2">{progress}</p>}
        {results.length > 0 && (
          <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-stone-100">
            {results.map((r) => (
              <button
                key={`${r.m}.${r.s}.${r.v.n}`}
                onClick={() => gotoSukta(r.m, r.s, r.v.n)}
                className="w-full text-left py-2.5 hover:bg-amber-50/60 px-2 rounded-lg"
              >
                <span className="text-[11px] font-semibold tracking-wide text-amber-800">
                  RV {r.m}.{r.s}.{r.v.n}
                </span>
                <span className="block font-deva text-[15px] leading-relaxed truncate">{r.v.saClean}</span>
                <span className="block text-xs text-stone-500 truncate">{r.v.en}</span>
              </button>
            ))}
            <p className="text-[11px] text-stone-400 py-2">Showing {results.length} of matches (capped at 100).</p>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* mandala rail */}
        <aside className="bg-white border border-stone-200 rounded-2xl p-3 lg:sticky lg:top-20">
          <p className="text-[11px] tracking-[0.25em] uppercase text-stone-400 px-2 pt-1 pb-2">Mandalas</p>
          {manifest ? (
            manifest.mandalas.map((md) => (
              <button
                key={md.n}
                onClick={() => gotoSukta(md.n, 1)}
                className={
                  "w-full text-left rounded-xl px-3 py-2.5 mb-0.5 transition-colors " +
                  (m === md.n ? "bg-amber-100/70 border border-amber-300" : "border border-transparent hover:bg-stone-50")
                }
              >
                <span className="text-sm font-semibold">Mandala {md.n}</span>
                <span className="block text-[11px] text-stone-500">
                  {md.suktas} suktas · {md.verses.toLocaleString("en-IN")} verses
                </span>
              </button>
            ))
          ) : (
            <p className="text-sm text-stone-400 px-2">Loading index…</p>
          )}
          <div className="border-t border-stone-100 mt-2 pt-3 px-2 pb-1">
            <label className="text-[11px] text-stone-400 font-semibold">READING LANGUAGE</label>
            <select
              value={readLang}
              onChange={(e) => setReadLang(e.target.value)}
              className="w-full mt-1 text-sm border border-stone-200 rounded-lg px-2 py-1.5 bg-white"
            >
              {LANGS.map((l) => (
                <option key={l.trans} value={l.trans}>
                  {l.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-stone-400 mt-1.5 leading-relaxed">
              Translations are shown and verses are spoken in {readLabel}.
            </p>
            <button onClick={() => setBmOnly((b) => !b)} className="mt-2 text-xs font-semibold text-amber-800 hover:underline">
              {bmOnly ? "Show all verses" : `Saved verses (${bookmarks.length})`}
            </button>
          </div>
        </aside>

        {/* sukta view */}
        <div>
          {info && (
            <div className="mb-4">
              <h1 className="font-serif text-3xl">Mandala {m}</h1>
              <p className="text-sm text-stone-500 mt-1">
                {info.rishi} · {info.devata}
              </p>
              <p className="text-sm text-stone-500 mt-1 leading-relaxed">{info.note}</p>
            </div>
          )}

          {/* sukta picker */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] tracking-[0.25em] uppercase text-stone-400">
                Sukta {loading ? "…" : `1 – ${data?.suktas.length}`} · jump to
              </p>
              <div className="flex gap-1.5">
                <button
                  disabled={s <= 1}
                  onClick={() => gotoSukta(m, s - 1)}
                  className="p-1.5 border border-stone-200 rounded-lg disabled:opacity-30 hover:border-amber-400"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  disabled={!!data && s >= data.suktas.length}
                  onClick={() => gotoSukta(m, s + 1)}
                  className="p-1.5 border border-stone-200 rounded-lg disabled:opacity-30 hover:border-amber-400"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {Array.from({ length: data?.suktas.length || SUKTA_COUNTS[m - 1] }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => gotoSukta(m, i + 1)}
                  className={
                    "w-9 h-8 text-xs font-semibold rounded-lg border transition-colors " +
                    (s === i + 1
                      ? "bg-[#b45309] text-white border-[#b45309]"
                      : "border-stone-200 text-stone-600 hover:border-amber-400")
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-stone-400 text-sm">
              Opening the manuscript…
            </div>
          ) : !sukta ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
              <p className="text-sm text-stone-500">
                Sukta {m}.{s} does not exist in this mandala.
              </p>
              <button
                onClick={() => gotoSukta(m, 1)}
                className="mt-3 text-sm font-semibold text-amber-800 hover:underline"
              >
                Go to Sukta {m}.1
              </button>
            </div>
          ) : (
            <>
              {/* sukta header */}
              <div className="bg-white border border-stone-200 rounded-2xl p-5 mb-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-serif text-2xl">
                    Sukta {m}.{sukta.n}
                  </h2>
                  <span className="text-xs text-stone-400">{sukta.verses.length} verses</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
                  {sukta.rishi && <span className="bg-stone-100 rounded-full px-2.5 py-1">Rishi · {sukta.rishi}</span>}
                  {sukta.devata && <span className="bg-stone-100 rounded-full px-2.5 py-1">Devata · {sukta.devata}</span>}
                  {sukta.chandas && <span className="bg-stone-100 rounded-full px-2.5 py-1">Chandas · {sukta.chandas}</span>}
                </div>
                <div className="flex items-center gap-2 mt-3 text-sm">
                  <ListMusic size={15} className="text-amber-700 shrink-0" />
                  <span className="text-xs text-stone-500">Authentic recitation:</span>
                  <audio controls preload="none" src={recitationUrl(m, sukta.n)} className="h-8 w-full max-w-xs" />
                </div>
              </div>

              {/* verses */}
              <div className="flex flex-col gap-3">
                {visibleVerses.map((v) => {
                  const id = verseId(m, sukta.n, v.n);
                  return (
                    <VerseItem
                      key={id}
                      id={id}
                      v={v}
                      readLang={readLang}
                      voice={voice}
                      showTr={showTr}
                      saved={bookmarks.includes(id)}
                      onToggleBm={toggleBm}
                      onRead={markRead}
                      spotlit={spotlight === v.n}
                    />
                  );
                })}
                {visibleVerses.length === 0 && (
                  <p className="text-sm text-stone-400 bg-white border border-stone-200 rounded-2xl p-6 text-center">
                    No saved verses in this sukta yet — tap Save on any verse.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={() => setShowTr((t) => !t)}
                  className="text-xs font-semibold text-stone-500 hover:text-amber-800"
                >
                  {showTr ? "Hide transliteration" : "Show transliteration"}
                </button>
                <p className="text-[11px] text-stone-400">
                  {read.length.toLocaleString("en-IN")} verses heard or copied · {bookmarks.length} saved
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
