import { useCallback, useEffect, useRef, useState } from "react";
import { KeyRound, Mic, Send, Volume2, VolumeX, X } from "lucide-react";
import { getSukta, LANGS, verseId } from "@/lib/veda";
import { speak, ttsForTrans } from "@/lib/speech";
import {
  detectVerseRef,
  explainSukta,
  explainVerse,
  geminiAnswer,
  isSatisfiedMsg,
  offlineAnswer,
  type RishiVerseCtx,
} from "@/lib/rishi";

interface Msg {
  id: number;
  who: "user" | "bot";
  text: string;
}

const QUICK = [
  { label: "Gayatri", q: "Explain the Gayatri mantra 3.62.10 word by word" },
  { label: "Creation", q: "What is the Nasadiya creation hymn 10.129?" },
  { label: "Purusha", q: "Explain Purusha Sukta 10.90 simply" },
  { label: "Varuna", q: "Who is Varuna?" },
];

let uid = 1;

export default function RishiChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [ctx, setCtx] = useState<RishiVerseCtx | null>(null);
  const [voiceOn, setVoiceOn] = useState(false);
  const [welcomed, setWelcomed] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Spoken answers follow the reader's chosen language.
  const readTrans = typeof window !== "undefined" ? localStorage.getItem("vv_readlang") || "en" : "en";
  const lang = LANGS.find((l) => l.trans === readTrans)?.tts || ttsForTrans(readTrans);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, open]);

  const push = useCallback((who: Msg["who"], text: string) => {
    setMsgs((prev) => [...prev, { id: uid++, who, text }]);
  }, []);

  /** Core pipeline: user text -> typing dots + human-like pause -> reply. */
  const respond = useCallback(
    async (question: string, forcedCtx?: RishiVerseCtx | null) => {
      setTyping(true);
      const started = Date.now();
      let reply: string;
      let nextCtx: RishiVerseCtx | null | undefined = forcedCtx;

      try {
        if (isSatisfiedMsg(question) && !detectVerseRef(question)) {
          reply =
            "Wonderful. May the light of the mantras stay with you. Bring me another verse whenever you wish — or press listen on any verse in the Reader to hear it.";
        } else {
          const ref = detectVerseRef(question);
          if (ref) {
            try {
              const sk = await getSukta(ref.m, ref.s);
              if (ref.v && sk.verses[ref.v - 1]) {
                const v = sk.verses[ref.v - 1];
                nextCtx = {
                  id: verseId(ref.m, ref.s, v.n),
                  sanskrit: v.saClean,
                  english: v.en,
                  rishi: sk.rishi,
                  devata: sk.devata,
                };
                reply = explainVerse(ref.m, ref.s, v);
              } else {
                nextCtx = null;
                reply = explainSukta(ref.m, ref.s, sk.rishi, sk.devata, sk.verses.length);
              }
            } catch {
              reply = `I could not find Sukta ${ref.m}.${ref.s} — the Rig Veda has 10 mandalas and 1,028 suktas. Check the numbers, for example 3.62.10 or 10.129.1, and ask again.`;
            }
          } else {
            const key = localStorage.getItem("vv_gemini") || "";
            const activeCtx = forcedCtx !== undefined ? forcedCtx : ctx;
            if (key) {
              try {
                reply = await geminiAnswer(key, question, activeCtx);
              } catch {
                reply = offlineAnswer(question, activeCtx) + "\n\n(My online mind stumbled — answered from built-in wisdom. Check your AI key under the key icon.)";
              }
            } else {
              reply = offlineAnswer(question, activeCtx);
            }
          }
        }
      } catch {
        reply = "Forgive me, my thoughts scattered like leaves. Please ask again.";
      }

      if (nextCtx !== undefined) setCtx(nextCtx);
      // Human-like pause: never instant, 0.9 – 2s.
      const wait = Math.max(0, 900 + Math.random() * 1100 - (Date.now() - started));
      await new Promise((res) => setTimeout(res, wait));
      setTyping(false);
      push("bot", reply);
      if (voiceOn) {
        try {
          speak(reply.slice(0, 500), { lang });
        } catch {
          /* voice is best-effort */
        }
      }
    },
    [ctx, lang, push, voiceOn],
  );

  const send = useCallback(
    (text: string) => {
      const q = text.trim();
      if (!q || typing) return;
      push("user", q);
      setInput("");
      void respond(q);
    },
    [push, respond, typing],
  );

  // External triggers: askRishi(question) / openRishi() from any page.
  useEffect(() => {
    const onAsk = (e: Event) => {
      const q = (e as CustomEvent<string>).detail || "";
      setOpen(true);
      if (q) {
        push("user", q);
        void respond(q);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("rishi:ask", onAsk);
    window.addEventListener("rishi:open", onOpen);
    return () => {
      window.removeEventListener("rishi:ask", onAsk);
      window.removeEventListener("rishi:open", onOpen);
    };
  }, [push, respond]);

  const openPanel = () => {
    setOpen(true);
    if (!welcomed) {
      setWelcomed(true);
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        push(
          "bot",
          "Namaste. I am Rishi, your guide to the complete Rig Veda — all 10,552 verses. Name any verse, like 3.62.10, or ask me anything. I will explain until you are satisfied.",
        );
      }, 1200);
    }
  };

  const setKey = () => {
    const cur = localStorage.getItem("vv_gemini") || "";
    const v = window.prompt(
      "Optional: paste a free Google Gemini API key for deeper answers (aistudio.google.com → Get API key). Leave empty for built-in wisdom.",
      cur,
    );
    if (v === null) return;
    if (v.trim()) localStorage.setItem("vv_gemini", v.trim());
    else localStorage.removeItem("vv_gemini");
  };

  const mic = () => {
    const SR = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SR) {
      push("bot", "Voice input is not supported in this browser — please type your question.");
      return;
    }
    try {
      const Rec = SR as new () => { lang: string; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; start: () => void };
      const rec = new Rec();
      rec.lang = localStorage.getItem("vv_chatlang") || "hi-IN";
      rec.onresult = (e) => send(e.results[0][0].transcript);
      rec.start();
    } catch {
      push("bot", "The microphone did not respond — please check permission and try again.");
    }
  };

  return (
    <>
      {/* Floating diya — the new Rishi mark */}
      <button
        onClick={() => (open ? setOpen(false) : openPanel())}
        title="Ask Rishi"
        className="fixed bottom-5 right-5 z-[80] w-14 h-14 rounded-full bg-[#b45309] text-2xl shadow-lg shadow-amber-900/30 hover:scale-105 active:scale-95 transition-transform flex items-center justify-center"
      >
        🪔
        <span className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
      </button>

      {open && (
        <div className="fixed bottom-22 right-4 z-[81] w-[min(390px,calc(100vw-2rem))] bg-white border border-stone-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[min(600px,calc(100vh-7rem))]">
          {/* header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-100">
            <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center text-xl">🪔</div>
            <div className="flex-1">
              <p className="font-serif font-semibold leading-tight">Rishi</p>
              <p className="text-[11px] text-emerald-700 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Vedic guide
              </p>
            </div>
            <button title="AI key (optional)" onClick={setKey} className="p-1.5 text-stone-400 hover:text-stone-700">
              <KeyRound size={16} />
            </button>
            <button
              title={voiceOn ? "Mute spoken answers" : "Speak answers aloud"}
              onClick={() => setVoiceOn((v) => !v)}
              className="p-1.5 text-stone-400 hover:text-stone-700"
            >
              {voiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button onClick={() => setOpen(false)} className="p-1.5 text-stone-400 hover:text-stone-700">
              <X size={16} />
            </button>
          </div>

          {/* context chip */}
          {ctx && (
            <div className="px-4 pt-2">
              <span className="inline-flex items-center gap-2 text-[11px] bg-amber-50 border border-amber-200 text-amber-900 rounded-full px-2.5 py-1">
                Discussing RV {ctx.id}
                <button onClick={() => setCtx(null)} className="hover:text-amber-600">
                  <X size={12} />
                </button>
              </span>
            </div>
          )}

          {/* messages */}
          <div ref={bodyRef} className="px-4 py-3 overflow-y-auto flex flex-col gap-2.5 min-h-[220px] max-h-[340px]">
            {msgs.length === 0 && !typing && (
              <p className="text-sm text-stone-400 text-center mt-8">Ask about any verse — try “3.62.10”.</p>
            )}
            {msgs.map((m) => (
              <div
                key={m.id}
                className={
                  m.who === "user"
                    ? "self-end max-w-[85%] bg-[#b45309] text-white text-sm leading-relaxed rounded-2xl rounded-br-md px-3.5 py-2.5 whitespace-pre-wrap"
                    : "self-start max-w-[88%] bg-stone-100 text-stone-800 text-sm leading-relaxed rounded-2xl rounded-bl-md px-3.5 py-2.5 whitespace-pre-wrap"
                }
              >
                {m.text}
              </div>
            ))}
            {typing && (
              <div className="self-start bg-stone-100 rounded-2xl rounded-bl-md px-4 py-3">
                <span className="typing-dots">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            )}
          </div>

          {/* quick prompts */}
          <div className="flex gap-1.5 flex-wrap px-4 pb-2">
            {QUICK.map((q) => (
              <button
                key={q.label}
                onClick={() => send(q.q)}
                className="text-[11px] border border-stone-200 rounded-full px-2.5 py-1 text-stone-600 hover:border-amber-400 hover:text-amber-800 transition-colors"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* input */}
          <div className="flex gap-2 p-3 border-t border-stone-100">
            <button onClick={mic} title="Ask by voice" className="p-2 text-stone-400 hover:text-amber-700">
              <Mic size={17} />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="Ask Rishi any verse…"
              className="flex-1 text-sm border border-stone-200 rounded-xl px-3 py-2 outline-none focus:border-amber-500 bg-white"
            />
            <button
              onClick={() => send(input)}
              title="Send"
              className="p-2 rounded-xl bg-[#b45309] text-white hover:bg-[#92400e] transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
