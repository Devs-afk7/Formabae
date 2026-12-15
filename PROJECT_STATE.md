# Project State — The Atlas of Elsewhere

**Current phase:** 05 complete → next: **Phase 06 (Detective engine, Case 001 chapters 1–2, teamwork)**
**Last updated:** 2026-12-15

Requirements: `docs/BRIEF.md` (verbatim user brief). Design decisions: `docs/superpowers/specs/2026-12-15-atlas-of-elsewhere-design.md`.

## How to run
```
npm install
npm run dev      # dev server
npm test         # unit tests (Vitest)
npm run build    # production build into dist/ (GitHub Pages ready, relative paths)
```
Dev-only helpers: `[` / `]` shift the hour; `window.__atlas` (session, scene, audio, setHour); `window.__game` (step the game in background tabs).

## Phase roadmap
| Phase | Scope | Status |
|---|---|---|
| 01 | Architecture, rendering, environment prototype, exploration foundation | COMPLETE |
| 02 | Title, opening lily field cinematic, meeting, dialogue engine, audio, second region | COMPLETE |
| 03 | Wildlife sanctuary, 14 animals, powers, companion selection | COMPLETE |
| 04 | Connected world, portable inventory, foldable chairs | COMPLETE |
| 05 | Day/night integration, campsite, camping interactions (+ stargazing & sleeping, pulled forward from 09) | COMPLETE |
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
| SaveManager / autosave / reload | INTEGRATED | position, region, flags, discoveries restored |
| Start over keeps settings | VERIFIED | unit test (bug found in Phase 02) |
| WorldClock + Lighting | INTEGRATED | overlay now follows camera zoom tweens |
| Region model: walkability, scatter, rivers, bridges, exits | INTEGRATED | unit tests + browser |
| Region travel (walk off an edge → fade → next region; revisit) | VERIFIED | meadow ↔ willowbrook |
| Locked exits (flag-gated with gentle line / conversation) | VERIFIED | fog to the sanctuary |
| Procedural art: meadow + brook sets | VERIFIED | visual |
| Character rig (11 expressions, blink, poses, head turn) | INTEGRATED | sit/crouch/lie still to be exercised (Phases 04/05/09) |
| Couple walking holding hands | INTEGRATED | |
| Player movement keyboard + tap | INTEGRATED | |
| Interaction system | INTEGRATED | 6 interactables |
| Dialogue engine (branching, conditions, variants, recorded choices, cues) | VERIFIED | 7 unit tests + full opening playthroughs on two branches |
| Director (camera pans, scripted walks, cues) | VERIFIED | opening with motion on and off |
| Opening cinematic + meeting + hand-holding | VERIFIED | "K herya?" / "Kei haina." with shy smile; 3×2 choice branches |
| Title screen (Begin / Continue / Begin again) | VERIFIED | |
| Objectives (data-driven rule list) | VERIFIED | unit tests + browser |
| Audio: generative music, wind, birds, crickets, water, chimes | IMPLEMENTED | signal measured (peak 0.13); not listened to by a human yet |
| Settings: music on/volume, nature sounds, motion, time, text size, time of day, start over | VERIFIED (Phase 01 items) | new audio toggles not click-tested |
| Content integrity tests (links, interactables, spawns, no ending spoilers) | VERIFIED | |
| Sanctuary region (hut, pond, oak, burrows, sand, hay, ferns, fences) | VERIFIED | |
| 14 animals: distinct art, personalities, idle/blink/tail/sit/sleep | VERIFIED | lineup screenshot; nocturnal fennec + hedgehog |
| Animal card: pet, feed, play, facts, little walk | VERIFIED | reactions, expressions, hearts/sparkles, counters in flags |
| Companion choice (one at a time, switchable until leaving) | VERIFIED | Bhalu → Meownie swap returns Bhalu to the herd |
| Companion follows across regions and reloads | VERIFIED | |
| 14 unique abilities, 8 ability spots, 2 per ability | VERIFIED | unit tests for balance + distinct outcomes; Bhalu at hut, Meownie at stone in browser |
| Ability sensing (badge glow, companion sparkles) | VERIFIED | |
| "Cannot" and "nothing here" responses | VERIFIED | |
| Fog lifts via compass (dialogue if/else) | VERIFIED | |
| Sanctuary east gate: leave together → companion locked | IMPLEMENTED | "stay" path verified; leaving leads to the Phase 04 wood |
| Companion abilities in detective chapters | NOT STARTED | Phase 06–07 |
| Wildwood (forest, deer track, hidden clearing, moss hollow, survey marker "HOLLOWMERE") | VERIFIED | |
| Mistfalls (animated waterfall, pool, river + bridge, viewpoint, rails glimpse) | VERIFIED | |
| Five connected regions, walk-through edges, revisitable | VERIFIED | meadow ↔ brook ↔ sanctuary ↔ wood ↔ falls |
| Time-dependent discovery (fairy ring glows only at night) | IMPLEMENTED | content tested; not yet viewed at night in browser |
| Bag (tools / curious finds / keepsakes, Use buttons, B key) | VERIFIED | |
| Chair placement with live validity (water, walls, puzzles, exits, indoors) | VERIFIED | 8 unit tests + pine/pool refused, viewpoint accepted |
| Sitting together: hands, shoulder lean, view, creatures, talk, quiet, companion, stand, pack | VERIFIED | all options exercised |
| Chairs persist where placed; auto-packed when leaving the region | VERIFIED (persist) / IMPLEMENTED (auto-pack) | |
| Contextual chair talks (place, time, companion, progress), each once | VERIFIED | golden-hour talk chosen at 17.6 h |
| Trees/buildings fade when the couple is behind them | VERIFIED | |
| Shadows follow sun/moon (direction, length, strength) | IMPLEMENTED | unit-tested maths; subtle on screen |
| Water shimmer tinted by time (gold at golden hour, silver at night) | IMPLEMENTED | |
| Night glows (lantern, glowing mushrooms) shine above the darkness | VERIFIED | |
| Time-of-day spoken lines (barks), place-specific first, no repeats | VERIFIED | "The lilies are glowing." at golden hour in the field |
| One-click camp (button, C key, bag): finds a flat spot, walks there, unpacks tent/blanket/lantern/tea, companion joins | VERIFIED | |
| Camp menu: sit & talk, stars (or wait for them), sleep, play with companion, leave up, pack | VERIFIED | |
| Stargazing scene: Milky Way, moon, twinkle, 6 constellations by tapping, shooting-star wishes, silhouettes | VERIFIED | Two Lanterns found by real clicks; tap hit-area bug fixed |
| Sleeping: lie down under the blanket, companion sleeps, time-lapse to 06:24 next day, wake-up talk | VERIFIED | day 1 → 2 → 3 |
| Camp persists in region; auto-packed when leaving | VERIFIED (persist) / IMPLEMENTED (auto-pack) | |
| Flowers tucked away under camp/chairs | VERIFIED | |

## Story flags in use
openingDone, openingTone (warm/tease/kherya), openingTheory (dumb/sweet), softStart, keiHaina, hasBenchPhoto, carvingReaction (wonder/skeptic), sawBlankSign, foundCompass, reachedBrook, sanctuaryOpen, sanctuaryArrived, readLedger, companionChosen, companionLocked, companionWas:<id>, pet:/fed:/played:/fact:<id> (counts), spotBy:<spot> (which gift solved it), spotSeen:<spot>.
Inventory rewards from spots: mapFragmentStation, mapFragmentLibrary, lilyLocket, inkPot, brassKey, letterFragment, surveyFeather, surveyPin (optional evidence for the case).

## Known limitations
- Testing ran in a background browser tab; motion was verified by stepping frames, audio by measuring the signal, not by watching or listening in real time.
- Bundle 1.28 MB (Phaser). Fine for Pages; may code-split in Phase 11.
- Google Fonts load from the web; offline falls back to system fonts.
- Personal letters are placeholders for the user to rewrite (Phase 09).
