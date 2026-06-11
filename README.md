# Tejas Shinde — Portfolio

Next.js 15 · TypeScript · GSAP ScrollTrigger · Lenis · Framer Motion

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build

```bash
npm run build
npm start
```

## Stack

| Layer | Library | Purpose |
|---|---|---|
| Framework | Next.js 15 (App Router) | SSR, routing, font optimization |
| Language | TypeScript | Type safety |
| Scroll | Lenis 1.1 | Smooth inertial scroll, synced to GSAP |
| Animation | GSAP 3.12 + ScrollTrigger | Scroll-pinned hero timeline, section reveals |
| Motion | Framer Motion 11 | Available for component-level transitions |
| Styling | Tailwind CSS + CSS variables | Utility classes + design tokens |
| Fonts | Geist Sans + Geist Mono (next/font) | Zero CLS, auto-optimized |

## Hero Architecture

The hero uses GSAP ScrollTrigger `pin` + `scrub`:

1. Section is 300vh tall
2. Inner div is `sticky` — stays in viewport
3. GSAP pins the sticky div and scrubs a timeline against scroll
4. 4 phases: Immersion → Transformation → Split State → Handoff

No video. No particles. No Remix assets. Pure typographic motion.
