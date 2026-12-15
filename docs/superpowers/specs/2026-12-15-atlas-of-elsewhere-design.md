# The Atlas of Elsewhere — Design

Source brief: the user's master brief (Atlas of Elsewhere + three expansions), copied verbatim into `docs/BRIEF.md`. That brief is the authoritative requirement list; this doc records the decisions taken on top of it.

## Intent
A browser adventure game made as a gift for Cosmica (Heeru/Cosmilu). It has to feel like one cohesive, emotional, genuinely playable adventure, not a website of sections. The hidden ending (it was Cosmica's dream; two eternal souls watching over them; title *THE DREAM BETWEEN TWO STARS*) must not leak before the final scene.

## Goals / non-goals / anti-goals
- Goals: everything listed in the brief's acceptance criteria (wildlife powers, branching detective with multiple conclusions, lily growing + crafting, chairs, day/night, camping, stargazing, sleeping, seven Neilu incidents, resting activities, two lily fields, dream revelation), persistent save, desktop + mobile, reduced motion.
- Non-goals: multiplayer, accounts, server backend.
- Anti-goals: generic romance template look, emoji art, corporate UI, repeated jokes, timers/scores in rest activities, unfair failure screens, spoiling the ending, claiming untested features are done.

## Constraints
- Static build deployable to GitHub Pages (relative base path).
- No paid asset generation. All art is drawn in code (decision 1).
- Publishing is deferred: build and test locally; create the public repo / deploy only when the user says so in Phase 11 (decision 3).

## Approaches considered
1. **Phaser 3 + TypeScript + Vite, art drawn procedurally into textures at boot** — chosen. Brief prefers it; good 2D scene/camera/input/tween support; procedural textures keep characters consistent with no asset pipeline.
2. Three.js 3D world — richer lighting but character modelling/animation in code would look crude and cost far more effort per feature.
3. Pure DOM/SVG + CSS — easy UI, but a walkable connected world with depth sorting, lighting and camera would be reinvented badly.

## Decisions (user-approved defaults)
1. Art: drawn in code. Painted gradients, layered parallax, generated textures; characters built from layered parts (rigged poses) so walking, holding hands, sitting, blushing, falling etc. are animations on one consistent rig.
2. Personal letters: warm placeholder letters in `src/data/letters.ts`, clearly marked for the user to rewrite.
3. Publishing: local only until the user says otherwise.
4. Pace: phases run back to back, retested after each; checkpoint in `PROJECT_STATE.md` if a turn runs out.

## Shape of the game (my calls, correctable)
- Exploration in 3/4 top-down view with y-sorted depth; key story moments (opening, ending, revelations) as side-on cinematic scenes.
- Connected world of regions joined by walkable edges (no map screen, no teleport). Regions unlock in story order; earlier regions stay revisitable.
- Data-driven: regions, dialogue, animals, chapters/rooms/evidence, lilies, recipes, incidents are data files consumed by engines.
- Single versioned `GameState` in a store; autosave to localStorage with migration by version.
- Systems: SceneController, DialogueEngine, CharacterRig, Interaction system, InvestigationEngine (flags, choice history, evidence board, deductions, conclusions), Inventory, Companion system (14 unique abilities, each a real interaction type), Garden/Crafting, WorldClock (continuous lighting tint), Camp/Chairs placement with validity checks, AudioManager (procedural WebAudio ambience + user-controlled music), Settings (reduced motion, text size, volume).
- Feature registry in `PROJECT_STATE.md` with NOT STARTED / IN PROGRESS / IMPLEMENTED / VERIFIED / INTEGRATED.

## Phases
As in the brief's section H (Phases 01–11), sub-phases allowed.

## Left to the builder
Exact puzzle designs, room layouts, dialogue writing (within the established voices), palette tuning per region, audio synthesis details.
