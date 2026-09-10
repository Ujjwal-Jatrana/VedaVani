import { useEffect } from "react";
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Landing from "@/pages/Landing";
import Reader from "@/pages/Reader";
import TranslatorPage from "@/pages/TranslatorPage";
import Library from "@/pages/Library";
import RishiChat from "@/components/RishiChat";
import NowPlaying from "@/components/NowPlaying";
import { warmUpVoices } from "@/lib/speech";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Header() {
  const link = ({ isActive }: { isActive: boolean }) =>
    "text-sm font-medium px-3 py-1.5 rounded-full transition-colors " +
    (isActive ? "bg-amber-100 text-amber-900" : "text-stone-500 hover:text-stone-900");
  return (
    <header className="sticky top-0 z-50 bg-[#faf7f0]/90 backdrop-blur border-b border-stone-200/70">
      <div className="max-w-6xl mx-auto px-5 h-14 flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2 mr-2">
          <span className="w-8 h-8 rounded-full bg-[#b45309] text-white font-deva flex items-center justify-center text-lg">
            ॐ
          </span>
          <span className="font-serif font-semibold text-lg tracking-tight">VedaVani</span>
        </Link>
        <nav className="ml-auto flex items-center gap-1">
          <NavLink to="/reader" className={link}>
            Reader
          </NavLink>
          <NavLink to="/translator" className={link}>
            Translator
          </NavLink>
          <NavLink to="/library" className={link}>
            Library
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  useEffect(() => {
    warmUpVoices();
  }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <Header />
      <main className="min-h-[80vh]">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/reader" element={<Reader />} />
          <Route path="/translator" element={<TranslatorPage />} />
          <Route path="/library" element={<Library />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <NowPlaying />
      <RishiChat />
    </HashRouter>
  );
}
