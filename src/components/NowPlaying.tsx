import { useEffect, useState } from "react";
import { Pause, Play, Square } from "lucide-react";
import {
  getSpeechState,
  pauseSpeaking,
  resumeSpeaking,
  stopSpeaking,
  subscribeSpeech,
} from "@/lib/speech";

/** Floating mini-player: pause / resume the speaker mid-verse, or stop it. */
export default function NowPlaying() {
  const [st, setSt] = useState(getSpeechState);

  useEffect(() => subscribeSpeech(() => setSt(getSpeechState())), []);

  if (!st.speaking) return null;
  const paused = st.paused;

  return (
    <div className="fixed bottom-5 left-5 z-[70] flex items-center gap-3 bg-white border border-stone-200 rounded-2xl shadow-xl pl-4 pr-2.5 py-2.5 max-w-[calc(100vw-2.5rem)]">
      {/* equaliser */}
      <span className="flex items-end gap-[3px] h-4 shrink-0" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={
              "w-[3px] rounded-full bg-amber-600 " +
              (paused ? "h-1.5 opacity-40" : "animate-pulse " + (i === 1 ? "h-4" : "h-2.5"))
            }
            style={paused ? undefined : { animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-amber-800">
          {paused ? "Paused" : "Speaking"}
        </span>
        <span className="block text-xs text-stone-500 truncate max-w-[200px] sm:max-w-[260px]">{st.text}</span>
      </span>
      <button
        onClick={() => (paused ? resumeSpeaking() : pauseSpeaking())}
        title={paused ? "Resume" : "Pause"}
        className="p-2 rounded-xl bg-[#b45309] text-white hover:bg-[#92400e] transition-colors shrink-0"
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
      <button
        onClick={stopSpeaking}
        title="Stop"
        className="p-2 rounded-xl border border-stone-200 text-stone-500 hover:border-amber-500 hover:text-amber-800 transition-colors shrink-0"
      >
        <Square size={14} />
      </button>
    </div>
  );
}
