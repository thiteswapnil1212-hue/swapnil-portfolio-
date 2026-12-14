# Portfolio Technical Architecture

**Swapnil Thite — premium cinematic 3D portfolio**
Black + liquid chrome + metallic silver. One website, two audiences: recruiters and freelance clients.

This document is the complete technical plan: architecture, folder structure, dependencies, asset pipeline, performance rules, and a phased build order with approval gates. No code is written until Phase 0 is approved.

## 1. Vision and non-negotiables

The site must feel like an expensive digital product, not a developer template. Five rules govern every decision below:

1. **Real 3D, not decoration.** The hero is a genuine real-time Three.js scene the visitor can influence (pointer, scroll), not a video pretending to be 3D.
2. **Restraint reads as luxury.** One hero sculpture, one accent material (chrome), huge typography, generous black space. No gradients, no coloured glow, no glass cards, no identical project-card grid.
3. **Motion serves content.** Every animation either reveals information or deepens the chrome/black identity. If removing an animation loses nothing, it is removed.
4. **Fast is part of the aesthetic.** A slow site never feels expensive. Performance budgets in Section 12 are hard gates, not aspirations.
5. **Content is real.** Real projects (ANVIX, SkillGrid, Mauli Interior, Doctor Portfolio, SkillPath), real screenshots, live links. No fake stats or testimonials.

## 2. Stack and the one job of each tool

| Layer | Tool | Its single job |
|---|---|---|
| Framework | Next.js (App Router) | Routing, server rendering, SEO, image/font optimization |
| UI | React + TypeScript | Component model with typed content and scene props |
| Styling | Tailwind CSS | Design tokens and responsive layout |
| Icons | Lucide React | The only icon set; no emoji icons |
| Type | Clash Display + Inter | Display headlines / readable body text |
| 3D engine | Three.js | WebGL rendering, materials, lighting |
| 3D React layer | React Three Fiber | Declarative scene graph inside React |
| 3D helpers | Drei | Environment lighting, loaders, adaptive quality |
| 3D assets | Blender | Custom chrome sculpture and props, exported as GLB |
| Scroll animation | GSAP + ScrollTrigger | Scroll-synced camera moves and section reveals |
| Smooth scroll | Lenis | Buttery scroll feel, driven by GSAP's ticker |
| UI animation | Motion | Micro-interactions only: menus, toggles, hovers |
| Cinematic frames | HTML Canvas 2D | Scroll-scrubbed portrait sequence (one section) |
| AI visuals | Google Flow / Veo, Nano Banana | Portrait start/end frames and cinematic clip |
| Media processing | FFmpeg + Sharp | Frame extraction, WebP conversion, resizing |
| Environment assets | Poly Haven | HDRIs/textures if procedural lighting is not enough |
| Design | Figma | Layout, type scale, and section compositions first |
| Build agents | Codex / Antigravity | Code generation inside this architecture |
| Testing | Playwright + Lighthouse | Visual/interaction tests and performance gates |
| Hosting | Vercel | Preview per phase, production deploy |

Two deliberate exclusions: no second animation library competing with GSAP for scroll, and no CMS or database — content lives in typed files in the repo (Section 8), which keeps the site fast, free to host, and easy to edit.

## 3. System architecture

The site is three layers that never fight each other:

**Layer 1 — Content shell (server-rendered).** Next.js App Router renders all text, project data, and section structure as HTML on the server. This is what Google indexes, what screen readers read, and what shows instantly before any 3D loads. A visitor on a slow connection sees a complete, elegant black-and-silver page — never a blank loader.

**Layer 2 — WebGL stage (client-only, one canvas).** A single fixed, full-viewport React Three Fiber `<Canvas>` sits behind the content (`position: fixed`, `z-index: 0`, `pointer-events: none` except where interaction is designed). One persistent canvas — not one per section — because multiple WebGL contexts are the fastest way to make a portfolio slow and crash-prone on mobile. Scenes cross-fade and the camera travels as the visitor scrolls; the canvas itself never unmounts.

**Layer 3 — DOM motion (client-only).** GSAP ScrollTrigger animates headlines, rules, and section reveals; Lenis smooths the scroll; Motion handles small UI state changes. DOM motion and 3D motion read from the same scroll progress so they stay in sync.

Key architectural decisions:

- **Server Components by default.** Only the canvas, scroll rig, and interactive controls are Client Components. The 3D bundle is loaded with `next/dynamic` (`ssr: false`) so it never blocks first paint or SEO.
- **One scroll authority.** Lenis owns scrolling; GSAP's ticker drives Lenis; ScrollTrigger reads from Lenis. No competing scroll listeners anywhere in the codebase.
- **Shared scroll state, not React state.** Scroll progress and pointer position live in mutable refs / a tiny Zustand store read inside `useFrame`. Scrolling never triggers React re-renders.
- **Content as data.** Projects, services, skills, and copy live in typed files under `src/content/`. Sections render from data, so adding a project is a data edit, not a redesign.
- **Progressive enhancement.** WebGL, smooth scroll, and frame sequences are enhancements layered on a complete static page. If any layer fails or is disabled, the portfolio still works (Section 12).

## 4. The 3D scene

### Hero sculpture

The centrepiece is a single liquid-chrome form — an abstract sculptural object (torus-knot variant or custom Blender form) with a mirror-metal material, floating in black space with a soft silver rim light. It slowly rotates, reacts subtly to pointer movement (parallax tilt, never wild spinning), and is the first thing seen beside the huge `SWAPNIL THITE` typography.

- **Material:** `MeshPhysicalMaterial` with `metalness: 1`, low `roughness` (0.05–0.15), and an environment map for reflections. Chrome realism comes from the environment it reflects, not from texture detail.
- **Environment:** a procedural studio rig built from Drei `Lightformer` panels (bright silver strips on black) rendered into an environment map. This gives controlled, expensive-looking reflections at near-zero download cost. A small self-hosted Poly Haven HDRI is the fallback if more realism is needed — never a CDN preset at runtime.
- **Geometry:** custom form modelled in Blender, exported as GLB, optimized with meshopt compression (Section 11). Target under 150k triangles for the hero, far less on mobile tier.
- **Lighting:** one key directional light, silver rim light, no coloured lights. Depth comes from reflection contrast and fog, not glow effects.

### Camera choreography

ScrollTrigger maps page scroll to a camera path: the sculpture starts large and offset, drifts and rotates as the intro text passes, recedes during project sections (becoming ambient background), and returns for the closing contact moment. Camera moves are damped (`maath`-style easing inside `useFrame`) so motion feels weighted and expensive, never jittery or 1:1 locked to the scrollbar.

### Supporting 3D moments

Used sparingly, maximum two beyond the hero:

- **Project screens in 3D space** — ANVIX, SkillGrid, and Mauli screens as textured planes that assemble around the sculpture during the work section intro, then hand over to readable DOM case studies.
- **Chrome monogram** — an extruded "ST" or initial form in the footer/contact section, slowly rotating.

Everything else is typography and layout. If a section works without 3D, it ships without 3D.

## 5. Scroll and motion system

- **Lenis + GSAP integration:** Lenis is driven by `gsap.ticker`, and ScrollTrigger updates on Lenis scroll events. This is the documented pairing and prevents the double-smoothing jitter that makes sites feel cheap.
- **ScrollTrigger duties:** pinning the hero during its reveal, scrubbing camera progress, headline line reveals, horizontal drift of the project index, and section entrance states. Each trigger is created in a `useGSAP` hook with proper cleanup.
- **Motion duties:** mode toggle (Recruiter / Client), mobile menu, button hover states, page-transition fades. Motion never animates scroll position.
- **Timing language:** slow, weighted easings (`power3.out`, custom cubic-beziers), durations 0.8–1.4s for reveals. Fast bouncy motion is banned — it reads playful, not premium.
- **Reduced motion:** `prefers-reduced-motion` disables Lenis smoothing, camera travel, and frame scrubbing; content appears in final states (Section 12).

## 6. Cinematic frame sequence (Canvas)

One section uses the Apple-style technique: a short cinematic clip of Swapnil (generated in Google Flow/Veo from approved start/end frames), extracted to frames with FFmpeg, converted to WebP with Sharp, and scrubbed on a 2D canvas by scroll progress.

Why here and only here: a photoreal human portrait cannot be done in real-time 3D at this budget; video frames do it better. Everything object-like stays real 3D.

Rules for the sequence:

- 90–150 frames desktop, 45–75 mobile; each frame a WebP under ~60 KB; total sequence budget under 6 MB desktop, under 2.5 MB mobile.
- Frames preload progressively (first frame immediate, rest in idle chunks); scrubbing starts only when enough frames are ready, with the poster frame shown meanwhile.
- Canvas is sized to device pixel ratio capped at 2, redraws only when the frame index changes, and pauses entirely off-screen.
- The sequence is decorative enhancement: the same section carries real headline text in the DOM, so meaning never depends on the frames loading.

## 7. Visual identity

| Token | Value | Use |
|---|---|---|
| `black` | `#050505` | Page background |
| `black-raised` | `#0D0D0F` | Panels, footer |
| `silver-100` | `#F4F4F5` | Headlines |
| `silver-300` | `#C9CBD1` | Body text |
| `silver-500` | `#8A8D94` | Muted text, captions |
| `chrome-line` | `rgba(220,222,228,0.16)` | Hairline rules, borders |
| `chrome` | gradient `#E8EAEE → #9BA0A8 → #F5F6F8` | Rare metallic text/button accents |

- **Typography:** Clash Display for huge display headlines (fluid `clamp()` scale, tight tracking, uppercase for the name reveal); Inter for body, labels, and UI. Fonts self-hosted via `next/font` with `font-display: swap`.
- **Layout:** asymmetric editorial grid, oversized section numbers, hairline silver rules, full-bleed project imagery in black frames. Project screenshots keep their real colours inside the frames; the chrome identity lives in the surrounding design.
- **Banned:** purple/blue gradients, coloured glow, glassmorphism cards, emoji icons, generic "passionate developer" copy, fake metrics.

## 8. Content model and dual mode

Sections, in scroll order: Hero (name + chrome sculpture) → Intro statement → Portrait frame sequence → Selected work (case studies) → Services / What I do → Skills and stack → Hackathons and proof → About → Contact.

**Recruiter / Client mode** is a single toggle in the header. It switches copy emphasis, section order weighting, and calls to action (Resume + GitHub vs Services + WhatsApp) from the same content files — it is a content-layer state, not two websites and not two 3D scenes. Mode persists in `localStorage`; default is Recruiter. The 3D stage is identical in both modes.

Content files (`src/content/`) hold typed data: `projects.ts` (title, role, problem, solution, result, screenshots, live link, stack), `services.ts`, `skills.ts`, `proof.ts` (hackathons, certifications), and `copy.ts` (per-mode headlines and CTAs). No copy is hard-coded inside components.

## 9. Folder structure

```text
portfolio/
├── public/
│   ├── models/                  # Optimized GLB files (hero sculpture, monogram)
│   ├── frames/portrait/         # WebP frame sequence + poster
│   ├── images/projects/         # Case-study screenshots (WebP)
│   ├── fonts/                   # Clash Display, Inter (woff2)
│   └── og-image.png             # Social share image
├── scripts/
│   ├── extract-frames.mjs       # FFmpeg: clip → frames
│   ├── optimize-frames.mjs      # Sharp: frames → sized WebP sets
│   └── optimize-model.mjs       # glTF-Transform: GLB compression
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Fonts, metadata, providers, canvas mount
│   │   ├── page.tsx             # Section composition (server)
│   │   ├── globals.css          # Tailwind + design tokens
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/
│   │   ├── layout/              # Header, mode toggle, footer, menu
│   │   ├── sections/            # Hero, Intro, Work, Services, Proof, Contact
│   │   ├── ui/                  # Buttons, rules, labels, marquee
│   │   └── motion/              # Reveal helpers, text splitting
│   ├── three/
│   │   ├── Stage.tsx            # The single fixed Canvas + quality tiers
│   │   ├── scenes/              # HeroSculpture, ProjectScreens, Monogram
│   │   ├── materials/           # Chrome material definition
│   │   ├── rig/                 # CameraRig, PointerRig, ScrollProgress
│   │   └── environment/         # Lightformer studio rig
│   ├── canvas/
│   │   └── FrameSequence.tsx    # 2D canvas portrait scrubber
│   ├── content/                 # Typed data: projects, services, copy
│   ├── lib/
│   │   ├── scroll.ts            # Lenis + GSAP setup (single authority)
│   │   ├── store.ts             # Zustand: mode, quality tier, progress
│   │   └── device.ts            # Capability detection, reduced motion
│   └── hooks/                   # useMediaQuery, useInView, useQuality
├── tests/
│   ├── smoke.spec.ts            # Playwright: load, toggle, contact links
│   └── visual.spec.ts           # Playwright: section screenshots
├── .lighthouserc.json           # Performance budgets
├── next.config.ts
├── tailwind.config / postcss    # Tailwind v4 CSS-first tokens
├── tsconfig.json
└── package.json
```

The rule the structure enforces: `three/` never imports from `components/sections/`, and sections never import Three.js directly. They communicate only through the store and scroll progress. That boundary is what keeps the 3D bundle separable and the codebase maintainable.

## 10. Dependencies

Runtime (shipped to visitors — kept deliberately small):

| Package | Purpose |
|---|---|
| `next`, `react`, `react-dom` | Framework |
| `three` | WebGL engine |
| `@react-three/fiber` | React renderer for Three.js |
| `@react-three/drei` | Environment, loaders, adaptive quality helpers |
| `gsap` | ScrollTrigger and DOM animation (now fully free) |
| `lenis` | Smooth scrolling |
| `motion` | UI micro-interactions |
| `lucide-react` | Icons |
| `zustand` | Tiny shared store (mode, progress, quality) |

Development and pipeline only (never shipped): `typescript`, `@types/three`, `tailwindcss` + PostCSS, `eslint`, `prettier`, `@playwright/test`, `@lhci/cli` (Lighthouse CI), `sharp`, `@gltf-transform/cli`.

Versions are pinned at scaffold time to current stable releases and locked in the lockfile; upgrades are deliberate, one at a time, with the visual tests as the safety net. No package is added without a named job in this document.

## 11. Asset production pipeline

Raw AI or Blender output is never shipped. Every asset passes a scripted pipeline with a size budget:

**3D models (Blender → site):** model in Blender → export GLB → `optimize-model.mjs` (glTF-Transform: meshopt geometry compression, texture resize to max 1024px, KTX2 where textures exist) → `public/models/`. Budget: hero sculpture under 1.5 MB, monogram under 500 KB.

**Portrait clip (Flow/Veo → site):** approve start/end frames (Nano Banana) → generate clip in Flow/Veo → `extract-frames.mjs` (FFmpeg, fixed frame count) → `optimize-frames.mjs` (Sharp: desktop + mobile WebP sets, quality tuned per frame) → `public/frames/portrait/`. Budgets in Section 6.

**Project screenshots:** captured from the live products, cropped to a consistent aspect ratio, converted to WebP with Sharp, served through `next/image` with explicit sizes. No screenshot ships above 250 KB.

**Environment:** procedural Lightformer rig by default (zero download). If a Poly Haven HDRI is used, it is downscaled to 1K, self-hosted, and counted in the hero budget.

## 12. Performance, fallbacks, accessibility, SEO

### Quality tiers

The stage detects capability once (GPU tier via Drei helpers, `deviceMemory`, `hardwareConcurrency`, screen size, save-data) and picks a tier; a runtime FPS monitor can step quality down mid-session, never up.

| Tier | Who | Rendering |
|---|---|---|
| High | Desktop, discrete/strong GPU | DPR up to 1.75, full sculpture, project screens, frame sequence HD |
| Medium | Mid-range laptops | DPR up to 1.5, full sculpture, reduced reflections |
| Low | Mobile / weak GPU | DPR up to 1.25, simplified sculpture, no project screens, mobile frame set |
| Static | No WebGL, reduced motion, save-data | Poster image + typography; no canvas at all |

Rendering pauses when the tab is hidden or the stage is fully covered; `frameloop` is demand-driven where the scene is idle. Draw calls stay under ~40; no per-frame allocations in `useFrame` loops.

### Budgets (Lighthouse CI gates)

- Largest Contentful Paint under 2.5s on mid-range mobile emulation; hero text paints before 3D loads.
- Cumulative Layout Shift under 0.1; canvas and frames reserve space, fonts use `swap` with metric-matched fallback.
- Initial JS (excluding lazy 3D chunk) under 200 KB gzipped; 3D chunk loads after first paint.
- Interaction to Next Paint under 200ms; scroll handlers never block the main thread.

### Accessibility

Semantic landmarks and heading order; canvas and frame sequence are `aria-hidden` decoration with real text equivalents; visible silver focus rings; mode toggle and menu fully keyboard-operable; body text contrast at least 4.5:1 on black; `prefers-reduced-motion` fully honoured (Section 5).

### SEO

Next.js Metadata API (title, description, Open Graph, Twitter card), `sitemap.ts`, `robots.ts`, canonical URL, and JSON-LD `Person` schema with GitHub/LinkedIn `sameAs` links. All meaningful copy is server-rendered HTML — nothing important lives only inside canvas or images.

## 13. Phased implementation plan

Each phase ends with a Vercel preview link and a screenshot review. A phase that looks generic is redone before the next phase starts — boring output is treated as a defect, not a draft.

**Phase 0 — Design direction (Figma).** Type scale, black/silver tokens, hero composition, section layouts, mode-toggle behaviour. Deliverable: approved Figma frames for desktop + mobile hero and one work section. **Gate: Swapnil approves the look before any code.**

**Phase 1 — Scaffold and design system.** Next.js + TypeScript + Tailwind, fonts, tokens, layout shell, header/footer, content files with real data. No 3D yet. Exit: static page already looks expensive with typography alone.

**Phase 2 — Hero 3D prototype.** Blender sculpture (or procedural stand-in), chrome material, Lightformer environment, pointer parallax, quality tiers. **Gate: hero demo approved on a real phone and a mid-range laptop before building further.** This is the riskiest phase and it happens early on purpose.

**Phase 3 — Scroll choreography.** Lenis + GSAP integration, pinned hero reveal, camera path, section reveals. Exit: full-page scroll feels like one continuous cinematic move, 60fps on medium tier.

**Phase 4 — Portrait frame sequence.** Approved photo → start/end frames → Flow/Veo clip → FFmpeg/Sharp pipeline → canvas scrubber with mobile set and poster fallback. **Gate: frames approved before integration** (identity and likeness check).

**Phase 5 — Work and content sections.** Case studies with real screenshots, services, skills, proof, about, contact; Recruiter/Client mode wired to content. Exit: both modes read as complete, honest pitches.

**Phase 6 — Polish and hardening.** Micro-interactions, monogram/footer 3D, reduced-motion and static fallbacks, accessibility pass, SEO metadata and OG image.

**Phase 7 — Performance and launch.** Lighthouse budgets enforced, Playwright suite green, device matrix check (mid-range Android, iPhone, mid-range laptop), custom domain, production deploy on Vercel.

## 14. Testing and deployment

- **Playwright:** smoke tests (page loads, mode toggle switches copy, contact links correct), visual regression screenshots per section at desktop and mobile widths, reduced-motion rendering check.
- **Lighthouse CI:** budgets from Section 12 run on every preview; a budget failure blocks promotion to production.
- **Manual device checks:** real mid-range Android phone for scroll smoothness and heat, one iPhone for Safari WebGL behaviour. Emulators alone do not sign off a 3D site.
- **Deployment:** GitHub repo, Vercel preview per phase/branch, production from `main`. Environment variables: none required for v1 (no backend); contact is WhatsApp/email links.

## 15. Open decisions and inputs needed

1. **Portrait photo** — clear front photo, plain background, black shirt, daylight, no filter. Blocks Phase 4 only; Phases 0–3 proceed without it.
2. **Sculpture form** — abstract chrome form vs "ST" monogram as the hero object. Decided in Phase 0 Figma exploration.
3. **Final copy per mode** — recruiter headline, client headline, services list. Drafted from real projects; Swapnil approves wording in Phase 5.
4. **Domain** — custom domain at launch (approx. ₹500–800/year) or Vercel subdomain first. Decided in Phase 7.
5. **Resume file** — latest PDF for the Recruiter mode download button.

Nothing else blocks the start. Phase 0 begins on approval of this architecture.

## 16. Approved refinements (Swapnil, 2026-12-14)

Architecture approved as-is with these binding refinements:

1. Add `@gsap/react` (`useGSAP`) for GSAP integration and automatic cleanup in React.
2. Zustand only for genuinely shared state (audience mode, quality tier, scene readiness) — never for per-frame animation values; those live in refs/mutable objects read inside `useFrame`.
3. React Error Boundary wraps the Three.js canvas; on failure it swaps to the static poster fallback without breaking the page.
4. Adaptive quality (runtime FPS-based tier step-down) plus graceful WebGL fallback (no WebGL → poster image + full content).
5. Scene pauses when off-screen (IntersectionObserver) or tab inactive (`visibilitychange`); `frameloop="demand"` where continuous rendering is unnecessary.
6. GSAP owns scroll-driven/cinematic animation; Motion only for small UI interactions (hover, toggle, menu).
7. Canvas is lazy-loaded after first paint and never blocks initial content rendering or SEO; all copy is server-rendered HTML.
8. Performance testing on mid-range laptops and Android devices, especially integrated GPUs (Playwright device profiles + real-device check before launch).
9. Verify every project name, screenshot, link and contribution before publishing; no invented metrics or testimonials.
10. Modular scene/project registries so new 3D scenes and projects plug in without architecture rewrites.
