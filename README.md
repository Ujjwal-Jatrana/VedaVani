# VedaVani — The Complete Rig Veda, Explained

Read all **10 mandalas · 1,028 suktas · 10,552 verses** with Sanskrit, transliteration
and English — plus one-click listening in 14 languages, instant translation,
authentic recitation audio, and **Rishi**, an AI Vedic guide that explains any
verse until you are satisfied.

React + TypeScript + Tailwind CSS v4 + Framer Motion. No backend — 100% static.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # output in dist/
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com) → Add New → Project → import the repo.
3. Framework preset **Vite** is auto-detected (`npm run build`, output `dist/`).
   No extra config needed — the app uses hash routing, so it works as pure static files.
4. Deploy. Every `git push` redeploys automatically.

## Data sources (public domain / open)

- Sanskrit text: GRETIL; English: R. T. H. Griffith (1896); sukta metadata (rishi/devata/chandas)
  from the traditional anukramani via the Vedic Heritage Portal.
- Recitation audio: the open-source [rv-audio](https://github.com/aasi-archive/rv-audio) project.
- Corpus built with `../__build.js` into `public/data/rv01…rv10.json`.
