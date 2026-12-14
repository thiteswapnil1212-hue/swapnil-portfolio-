# Swapnil Portfolio

Premium cinematic 3D portfolio for **Swapnil Thite** — black + liquid chrome + metallic silver.
One website, two audiences: recruiters and freelance clients.

## Stack

- Next.js (App Router) + React + TypeScript + Tailwind CSS + Lucide
- Three.js + React Three Fiber + Drei — one persistent fixed Canvas, chrome orbit ring motif
- GSAP + ScrollTrigger + @gsap/react for scroll/cinematic animation
- Lenis smooth scroll (driven by GSAP ticker — one scroll authority)
- Motion for small UI interactions only
- Zustand for genuinely shared state only (audience mode, scene readiness)
- Clash Display (Fontshare) + Inter

## Architecture rules

- Content is server-rendered; the 3D canvas is lazy, fixed, and never blocks first paint or SEO.
- Canvas has an Error Boundary with poster fallback, DPR caps, pause when tab hidden,
  and a static mode for reduced-motion / no-WebGL / save-data.
- Every animation has a job: guide, reveal proof, navigate, or decide.
- No fake metrics, testimonials, or unverified links. Project data lives in `src/content/`.

Full documents: [`docs/architecture.md`](docs/architecture.md) ·
[`docs/animation-plan.md`](docs/animation-plan.md)

## Status — Phase 1

- [x] Scaffold, design tokens, nav + Recruiter|Client toggle, skippable intro
- [x] Persistent R3F stage with liquid-chrome core + orbit ring, pointer parallax, scroll journey
- [x] Hero (photo cut-out placeholder — pending Swapnil's full-body photo)
- [x] Project Ring: ANVIX / SkillGrid / Mauli, drag/swipe/arrows/tabs, info on front,
      Live Demo + GitHub actions separate from card interaction
- [x] Identity, Toolbox (skills never gated), System Map, Direction, Contact sections
- [ ] Real photo + project screenshots (Phase 2)
- [ ] Vercel deploy + custom domain (later phase, not yet)

## Develop

```bash
npm install
npm run dev
npm run build
```
