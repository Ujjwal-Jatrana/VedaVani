import { ExternalLink, Maximize } from "lucide-react";

const PDF = `${import.meta.env.BASE_URL}rigved.pdf`;

export default function Library() {
  const frame = () => document.getElementById("pdf-frame") as HTMLIFrameElement | null;

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <h1 className="font-serif text-3xl">Library</h1>
      <p className="text-sm text-stone-500 mt-1">
        Your 739-page Rig Veda — the complete printed scripture, page by page.
      </p>

      <div className="bg-white border border-stone-200 rounded-2xl p-4 mt-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <button
            onClick={() => frame()?.requestFullscreen?.()}
            className="text-xs font-semibold border border-stone-200 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 hover:border-amber-500"
          >
            <Maximize size={13} /> Fullscreen
          </button>
          <a
            href={PDF}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold border border-stone-200 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 hover:border-amber-500"
          >
            <ExternalLink size={13} /> Open in new tab
          </a>
          <span className="text-[11px] text-stone-400 ml-1">
            Tip: use Ctrl+F inside the viewer to find any word.
          </span>
        </div>
        <iframe
          id="pdf-frame"
          src={PDF}
          title="Rig Veda — complete PDF"
          className="w-full h-[70vh] rounded-xl bg-stone-100 border border-stone-100"
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        {[
          { t: "Samhita", d: "The 10,552 verses — read interactively in the Reader." },
          { t: "Brahmanas", d: "Prose on the meaning of the rites, in the PDF." },
          { t: "Aranyakas & Upanishads", d: "Forest teachings and philosophy, in the PDF." },
        ].map((c) => (
          <div key={c.t} className="bg-white border border-stone-200 rounded-2xl p-5">
            <p className="font-serif text-lg">{c.t}</p>
            <p className="text-[13px] text-stone-500 mt-1 leading-relaxed">{c.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
