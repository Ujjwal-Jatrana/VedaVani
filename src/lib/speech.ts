/* One-click listening via the browser's speech synthesis (free, offline-capable).
   Global play state with pause / resume support. */
import { LANGS } from "./veda";

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(langCode: string): SpeechSynthesisVoice | null {
  const vs = window.speechSynthesis.getVoices();
  if (!vs.length) return null;
  const base = langCode.split("-")[0].toLowerCase();
  return (
    vs.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
    vs.find((v) => v.lang.toLowerCase().startsWith(base)) ||
    (base === "sa" ? vs.find((v) => v.lang.toLowerCase().startsWith("hi")) : null) ||
    null
  );
}

export function warmUpVoices(): void {
  if (!speechSupported()) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

/** The user's chosen reading language (translation target code, e.g. "hi"). */
export function readingTrans(): string {
  try {
    return localStorage.getItem("vv_readlang") || "en";
  } catch {
    return "en";
  }
}

/** TTS voice locale that matches a translation target code. */
export function ttsForTrans(trans: string): string {
  return LANGS.find((l) => l.trans === trans)?.tts ?? "en-IN";
}

export interface SpeakOptions {
  lang?: string;
  rate?: number;
  onend?: () => void;
  onerror?: () => void;
}

export interface SpeechState {
  speaking: boolean;
  paused: boolean;
  text: string;
}

let state: SpeechState = { speaking: false, paused: false, text: "" };
let seq = 0;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* best-effort */
    }
  });
}

export function subscribeSpeech(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getSpeechState(): SpeechState {
  return { ...state };
}

function reset(): void {
  state = { speaking: false, paused: false, text: "" };
  emit();
}

export function speak(text: string, opts: SpeakOptions = {}): void {
  if (!speechSupported()) {
    opts.onerror?.();
    return;
  }
  const my = ++seq;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = opts.lang || "hi-IN";
  const v = pickVoice(u.lang);
  if (v) u.voice = v;
  u.rate = opts.rate ?? 0.9;
  state = { speaking: true, paused: false, text: text.slice(0, 140) };
  emit();
  u.onend = () => {
    if (my === seq) {
      opts.onend?.();
      reset();
    }
  };
  u.onerror = () => {
    if (my === seq) {
      opts.onerror?.();
      reset();
    }
  };
  window.speechSynthesis.speak(u);
}

/** Pause mid-verse. Call resumeSpeaking() to continue where it stopped. */
export function pauseSpeaking(): void {
  if (!speechSupported()) return;
  if (state.speaking && !state.paused) {
    window.speechSynthesis.pause();
    state = { ...state, paused: true };
    emit();
  }
}

export function resumeSpeaking(): void {
  if (!speechSupported()) return;
  if (state.speaking && state.paused) {
    window.speechSynthesis.resume();
    state = { ...state, paused: false };
    emit();
  }
}

export function stopSpeaking(): void {
  seq++;
  if (speechSupported()) window.speechSynthesis.cancel();
  reset();
}
