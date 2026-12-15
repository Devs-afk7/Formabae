# Project State — The Atlas of Elsewhere

**Current phase:** 01 complete → next: **Phase 02 (Opening lily field, characters, initial explorable region)**
**Last updated:** 2026-12-15

Requirements: `docs/BRIEF.md` (verbatim user brief). Design decisions: `docs/superpowers/specs/2026-12-15-atlas-of-elsewhere-design.md`.

## How to run
```
npm install
npm run dev      # http://localhost:5173 (or the port shown)
npm test         # unit tests (Vitest)
npm run build    # production build into dist/ (GitHub Pages ready, relative paths)
```
Dev-only helpers: `[` / `]` shift the hour; `window.__atlas` (session, scene, setHour); `window.__game` (step the game in background tabs).

## Phase roadmap
| Phase | Scope | Status |
|---|---|---|
| 01 | Architecture, rendering, environment prototype, exploration foundation | COMPLETE |
| 02 | Opening lily field, characters, meeting scene, dialogue engine, initial region | NOT STARTED |
| 03 | Wildlife sanctuary, 14 animals, powers, companion selection | NOT STARTED |
| 04 | Connected world, portable inventory, foldable chairs | NOT STARTED |
| 05 | Day/night integration, campsite, camping interactions | NOT STARTED |
| 06 | Detective engine, chapters 1–2, teamwork | NOT STARTED |
| 07 | Chapters 3–6, branching, alternative conclusions | NOT STARTED |
| 08 | Lily garden: sow, grow, pick, craft, keepsakes | NOT STARTED |
| 09 | Seven Neilu incidents, resting, stargazing, sleeping, polish | NOT STARTED |
| 10 | Final lakeside lily field and dream revelation | NOT STARTED |
| 11 | Integration, traversal testing, save validation, performance, deploy | NOT STARTED |

## Feature registry
Statuses: NOT STARTED · IN PROGRESS · IMPLEMENTED · VERIFIED · INTEGRATED

| Feature | Status | Notes |
|---|---|---|
| Project scaffold (Vite + TS + Phaser 3.90) | VERIFIED | build passes |
| Versioned GameState + migrate | VERIFIED | unit tests |
| SaveManager (localStorage, corrupt-safe) | VERIFIED | unit tests + reload in browser |
| Autosave (4 s + page hide) | VERIFIED | reload restored position/hour/discoveries |
| WorldClock (7 phases, continuous lighting) | VERIFIED | unit tests + visual night/golden checks |
| Lighting system (sky, tint, glow, shafts, stars, fireflies, motes) | VERIFIED | desktop + phone |
| Region data model + walkability + scatter | VERIFIED | unit tests; pond collision in browser |
| Procedural art: lilies, grass, trees, rocks, stone, pond, backdrop, ground | VERIFIED | visual |
| Character rig (parts, 11 expressions, blink, walk/stand/sit/crouch poses) | IMPLEMENTED | walk/stand + expressions seen; sit/crouch not yet exercised in a scene |
| Couple walking holding hands | VERIFIED | hands meet between them |
| Player movement: keyboard + tap/click to walk | VERIFIED | movement measured at 150 px/s |
| Wind sway (field-wide gusts) | IMPLEMENTED | runs; visual timing not checked in a foreground tab |
| Interaction system (proximity, marker, E/Space/tap, prompt button) | VERIFIED | stone conversation |
| DOM UI: dialogue box, clock, toast, settings (reduced motion, time flow, text size, time-of-day, reset) | VERIFIED | dialogue + settings click-tested (reduce-motion toggle saves, Night button, close) |
| Responsive layout (phone portrait) | VERIFIED | 375×812 |
| Audio | NOT STARTED | Phase 02 |
| Dialogue engine with branching | NOT STARTED | Phase 02 (Phase 01 has a linear observation box) |
| Region transitions (exits) | IMPLEMENTED (data only) | only one region so far |

## Known limitations
- Browser pane testing runs in a background tab; animation was verified by stepping the game manually, not by real-time watching.
- Main bundle is 1.2 MB (Phaser). Fine for Pages; may code-split in Phase 11.
- Google Fonts are loaded from the web; offline play falls back to system fonts.
- Personal letters are placeholders to be written by the user (Phase 09).
