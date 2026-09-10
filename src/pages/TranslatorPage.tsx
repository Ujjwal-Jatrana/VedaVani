import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Copy, Volume2 } from "lucide-react";
import { LANGS } from "@/lib/veda";
import { speak, ttsForTrans } from "@/lib/speech";
import { translateText } from "@/lib/translate";

export default function TranslatorPage() {
  const [params] = useSearchParams();
  const [input, setInput] = useState("");
  const [target, setTarget] = useState(() => {
    const saved = localStorage.getItem("vv_trans");
    if (saved) return saved;
    const rl = localStorage.getItem("vv_readlang") || "en";
    return rl === "en" ? "hi" : rl;
  });
  const [out, setOut] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const voice = ttsForTrans(target);

  useEffect(() => {
    const t = params.get("text");
    if (t) setInput(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = async () => {
    const text = input.trim();
    if (!text) return;
    setState("busy");
    setOut("");
    try {
      const r = await translateText(text, target);
      setOut(r);
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <h1 className="font-serif text-3xl">Translator</h1>
      <p className="text-sm text-stone-500 mt-1">Any verse or line — into Hindi, Sanskrit, Tamil, Bengali and more.</p>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <div className="bg-white border border-stone-200 rounded-2xl p-5">
          <label className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-400">
            Original — Sanskrit or English
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a verse, e.g. तत्सवितुर्वरेण्यं…"
            rows={8}
            className="w-full mt-2 text-[15px] leading-relaxed border border-stone-200 rounded-xl p-3 outline-none focus:border-amber-500 font-deva"
          />
          <button
            onClick={() => input.trim() && speak(input.trim(), { lang: voice })}
            className="mt-2 text-xs font-semibold text-stone-500 hover:text-amber-800 inline-flex items-center gap-1.5"
          >
            <Volume2 size={14} /> Hear the original
          </button>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-5">
          <label className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-400">Translate to</label>
          <div className="flex gap-2 mt-2">
            <select
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                localStorage.setItem("vv_trans", e.target.value);
              }}
              className="flex-1 text-sm border border-stone-200 rounded-xl px-3 py-2.5 bg-white outline-none focus:border-amber-500"
            >
              {LANGS.map((l) => (
                <option key={l.trans} value={l.trans}>
                  {l.label}
                </option>
              ))}
            </select>
            <button
              onClick={go}
              disabled={state === "busy"}
              className="text-sm font-semibold bg-stone-900 text-white rounded-xl px-5 inline-flex items-center gap-1.5 hover:bg-stone-700 disabled:opacity-50"
            >
              {state === "busy" ? "…" : (
                <>
                  Go <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
          <div className="mt-3 min-h-[180px] text-[15px] leading-relaxed bg-stone-50 border border-stone-100 rounded-xl p-3">
            {state === "idle" && <span className="text-stone-400 text-sm">Translation appears here. Free, no signup.</span>}
            {state === "busy" && <span className="text-stone-400 text-sm">Translating…</span>}
            {state === "error" && (
              <span className="text-sm text-stone-500">
                The free service is busy — please try again in a moment. Your text is safe on the left.
              </span>
            )}
            {state === "done" && <span className="whitespace-pre-wrap">{out}</span>}
          </div>
          {state === "done" && (
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => speak(out, { lang: voice })}
                className="text-xs font-semibold text-stone-500 hover:text-amber-800 inline-flex items-center gap-1.5"
              >
                <Volume2 size={14} /> Listen
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(out)}
                className="text-xs font-semibold text-stone-500 hover:text-amber-800 inline-flex items-center gap-1.5"
              >
                <Copy size={14} /> Copy
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
