import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, ChevronDown, Headphones, MessagesSquare } from "lucide-react";
import AuroraBackground from "@/components/ui/aurora-background";

interface Book {
  deva: string;
  name: string;
  desc: string;
  meta: string;
  live: boolean;
  to: string;
}

const BOOKS: Book[] = [
  { deva: "ऋग्वेद", name: "Rigveda", desc: "1,028 hymns to fire, dawn, thunder and the One behind all gods.", meta: "10 mandalas · 10,552 verses", live: true, to: "/reader" },
  { deva: "सामवेद", name: "Samaveda", desc: "Melodies drawn from the Rigveda, sung in the Soma sacrifice.", meta: "1,875 verses", live: false, to: "#" },
  { deva: "यजुर्वेद", name: "Yajurveda", desc: "Prose and verse for the hands of the priest at the altar.", meta: "Shukla & Krishna recensions", live: false, to: "#" },
  { deva: "अथर्ववेद", name: "Atharvaveda", desc: "Spells, healing and household wisdom of everyday life.", meta: "20 kandas · 5,977 verses", live: false, to: "#" },
];

export default function Landing() {
  return (
    <div>
      {/* Intro — only the name, then scroll */}
      <AuroraBackground starCount={40} pulseDuration={9} className="px-6">
        <div className="max-w-2xl mx-auto text-center pt-24 pb-20">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-xs tracking-[0.35em] uppercase text-amber-800"
          >
            The complete Rig Veda
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-deva text-7xl mt-6 text-amber-900"
          >
            ॐ
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-serif text-6xl md:text-7xl mt-4 tracking-tight"
          >
            VedaVani
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-5 text-stone-600 leading-relaxed"
          >
            Read every verse. Hear it spoken. Ask until it is clear.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="mt-3 text-xs tracking-widest uppercase text-stone-400"
          >
            10 mandalas · 1,028 suktas · 10,552 mantras
          </motion.p>
          <motion.a
            href="#vedas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="inline-flex flex-col items-center gap-1 mt-16 text-stone-400 hover:text-amber-800 transition-colors"
          >
            <span className="text-[11px] tracking-[0.3em] uppercase">The four Vedas</span>
            <ChevronDown size={20} className="animate-bounce" />
          </motion.a>
        </div>
      </AuroraBackground>

      {/* The shelf */}
      <section id="vedas" className="max-w-5xl mx-auto px-6 py-20">
        <p className="text-xs tracking-[0.35em] uppercase text-amber-800 text-center">Shruti · The heard wisdom</p>
        <h2 className="font-serif text-4xl text-center mt-3">Four books, one beginning</h2>
        <p className="text-stone-500 text-center mt-3 max-w-xl mx-auto text-[15px] leading-relaxed">
          The Rigveda is open now — every verse with Sanskrit, translation, recitation and Rishi's guidance.
          The other three will join soon.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {BOOKS.map((b, i) => {
            const card = (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={
                  "relative bg-white border rounded-2xl p-6 text-center transition-all duration-300 " +
                  (b.live
                    ? "border-stone-200 hover:scale-[1.05] hover:border-amber-400 hover:shadow-[0_0_50px_rgba(217,119,6,0.35)] cursor-pointer"
                    : "border-stone-200 opacity-80 hover:scale-[1.03] hover:border-amber-300 hover:shadow-[0_0_35px_rgba(217,119,6,0.25)]")
                }
              >
                {!b.live && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-widest uppercase bg-stone-800 text-amber-100 rounded-full px-3 py-1">
                    Coming soon
                  </span>
                )}
                <p className="font-deva text-4xl text-amber-900">{b.deva}</p>
                <p className="font-serif text-xl mt-3">{b.name}</p>
                <p className="text-[13px] text-stone-500 leading-relaxed mt-2 min-h-[60px]">{b.desc}</p>
                <p className="text-[11px] text-stone-400 mt-2">{b.meta}</p>
                {b.live && (
                  <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-amber-800">
                    Open the Rigveda <ArrowRight size={15} />
                  </span>
                )}
              </motion.div>
            );
            return b.live ? (
              <Link key={b.name} to={b.to} className="block">
                {card}
              </Link>
            ) : (
              <div key={b.name} className="cursor-not-allowed" title="Coming soon">
                {card}
              </div>
            );
          })}
        </div>

        {/* quiet feature row */}
        <div className="grid sm:grid-cols-3 gap-5 mt-16 text-center">
          {[
            { icon: Headphones, t: "Listen", d: "One click — Sanskrit recitation or spoken translation in 14 languages." },
            { icon: BookOpen, t: "Translate", d: "Any verse into Hindi, Tamil, Bengali and more, instantly." },
            { icon: MessagesSquare, t: "Ask Rishi", d: "A patient guide that explains until you are satisfied." },
          ].map((f) => (
            <div key={f.t} className="px-4">
              <f.icon size={20} className="mx-auto text-amber-700" />
              <p className="font-serif text-lg mt-2">{f.t}</p>
              <p className="text-[13px] text-stone-500 mt-1 leading-relaxed">{f.d}</p>
            </div>
          ))}
        </div>

        <footer className="text-center text-xs text-stone-400 mt-20 leading-relaxed">
          VedaVani · Sanskrit from GRETIL, English after Griffith (1896, public domain),
          <br />
          recitation audio from the open RV-audio project · ॥ आ नो भद्राः क्रतवो यन्तु विश्वतः ॥
        </footer>
      </section>
    </div>
  );
}
