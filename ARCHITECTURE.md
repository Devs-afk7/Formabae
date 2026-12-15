# Architecture

Phaser 3 + TypeScript (strict) + Vite. Static output, relative paths (`base: './'`) for GitHub Pages.

## Layers
```
src/
  core/        pure logic, unit-tested, no Phaser
    GameState.ts    single versioned state object + migrate()
    SaveManager.ts  localStorage persistence (falls back to memory)
    Session.ts      live state + save + EventBus (singleton `session`)
    EventBus.ts     typed pub/sub between systems and DOM UI
    WorldClock.ts   hour maths, day phases, continuous lighting keyframes
    rng.ts          seeded RNG (worlds look identical every visit)
  world/
    Region.ts       region data types, walkability, scatter placement
  data/        content only (no logic)
    regions/        one file per region + index
    interactions.ts observation text (→ dialogue data in Phase 02)
  render/      procedural art painted into textures at boot
    canvasTex.ts    canvas-texture helper (painted at TEX=2 for crisp zoom)
    palette.ts      art-bible colours
    characterArt.ts every body part + 11 expressions per character
    natureArt.ts    lilies, grass, trees, rocks, symbol stone, particles, ground & backdrop painters
  characters/
    defs.ts         Cosmica / Neilu identity + rig proportions
    CharacterRig.ts puppet: poses, expressions, blinking, limb overrides
    CouplePair.ts   the two walking as one unit, hand-hold IK
  systems/     per-scene runtime systems
    PlayerController.ts keyboard + tap-to-walk, collision sliding
    Wind.ts             one wind field for all swaying props
    Lighting.ts         applies WorldClock to the scene
    Interactables.ts    proximity, marker, triggering
  scenes/
    BootScene.ts    paints textures
    WorldScene.ts   renders the current region and runs systems
  ui/
    Hud.ts, ui.css  DOM overlay: dialogue, clock, toast, settings
tests/          Vitest specs for core/world
```

## Key rules
- **State:** everything persistent lives in `session.state` (`GameState`). Add fields with defaults in `createInitialState`; bump `CURRENT_VERSION` and extend `migrate` for transforms. Saves never crash the game.
- **Data-driven:** regions, props, scatter rules and text are data. New content should not need engine changes.
- **Depth:** world objects use `depth = y` (3/4 view y-sorting). Flat ground things (lily pads, shimmer) sit below at `y - 2000`. Overlays live at 8000+.
- **Art:** textures are painted once at boot with Canvas2D (gradients, béziers). Displayed at `1/TEX` scale.
- **UI:** DOM, not canvas, for text quality, accessibility and large touch targets. Communicates through `session.bus`.
- **Screen overlays:** sized in unzoomed units (`Lighting.resize(w,h,zoom)`), because scroll-factor-0 objects still scale with camera zoom.
- **Testing in background tabs:** `window.__game.step(t, dt)` advances the game when `requestAnimationFrame` is paused.

## Added in Phase 02
- `core/Dialogue.ts`: `Conversation` data (nodes with speaker, text, expr, variants, choices, set, cue, if) + `DialogueRunner` + `evalCondition`. Choices are recorded as flags `choice:<conv>:<node>`.
- `data/dialogue/*`: all conversation content; `data/dialogue/index.ts` maps interactable ids → conversations.
- `story/Director.ts`: promise-based cinematic helpers (pan/zoom, scripted walk of one rig, say with expressions and cues).
- `story/opening.ts`: the opening cinematic. `story/objectives.ts` + `data/objectives.ts`: first-matching-rule objective.
- `audio/AudioManager.ts`: WebAudio synthesis (music, ambience by region and hour, chimes). Starts on the title-screen click.
- `ui/Hud.ts`: title screen, conversation player with numbered choices (keys 1–9), objective line, cinematic mode, screen fades.
- WorldScene: `cutscene` flag owns input; exits trigger fade → `scene.restart()` with the new region; locked exits play a line or conversation.

## Added in Phase 03
- `data/animals.ts`: 14 `AnimalDef`s (look params, personality, ability, home, food, facts, pet/feed/play/walk/choose lines).
- `render/animalArt.ts`: one parametric painter (body patterns, 10 ear types, 12 tail types, masks, horns, mane) + 5 expression faces; `render/sanctuaryArt.ts`.
- `characters/AnimalRig.ts`: side-view body flips by direction; head stays front-facing; poses stand/walk/sit/sleep; actions (pet, feed, hop, spin, sniff, ears, dig, stomp, push, climb, run, dive, squeeze, paw, approach) as promises; `burst()` hearts/sparkles/dirt.
- `systems/Wildlife.ts`: `WildlifeSystem` (roam near home, sleep by night, nocturnal species inverted, look at visitors, little walks) and `Companion` (follows along the walked trail, sits, naps).
- `core/Abilities.ts` + `data/abilitySpots.ts`: ability ids/info, spots with per-ability outcomes, `useAbility()` (pure, tested).
- `story/companionStory.ts`: animal card flow, choosing/switching, using the gift (walk to spot → animation → conversation → reward).
- `ui/AnimalCard.ts`: animal card + companion badge (Q key or tap).
- Dialogue nodes now support `else`. Interactables can `follow` a moving object.

## Added in Phase 04
- `world/Rest.ts`: `restSpotProblem(region, x, y, 'chairs'|'camp')` and `findRestSpot` (pure, tested). `world/Region.ts`: `plantForest` (deterministic trees + trunk blockers), backdrop styles (mountains/forest/cliffs), canopy flag.
- `data/items.ts`, `data/chairTalks.ts`; Dialogue conditions `{region}` and `{phase}`.
- `systems/RestController.ts`: placement ghost + validity, unfold, sit flow and menu actions, pack/auto-pack. Uses `ui.menu` (ActionMenu), `ui.placement` (PlacementBar), `ui.bag` (BagPanel) from `ui/Panels.ts`.
- CharacterRig: `lean` and `headShift` for affectionate poses.
- WorldScene: animated waterfall (TileSprite), canopy light, occluder fading for tall props, flat-prop depth band `flatDepth(y)`.

## Added in Phase 05
- `core/Sky.ts`: `shadowAt(hour)`, `sleepPlan(hour)`, `WAKE_HOUR` (pure, tested).
- `data/constellations.ts` (+ wishes), `data/barks.ts` (`pickBark`).
- `systems/CampController.ts`: one-click setup (findRestSpot → walk → unpack), camp menu, `timeLapse(toHour, ms)`, sleep, pack/auto-pack, lantern glow above darkness.
- `scenes/StarsScene.ts`: launched over a paused WorldScene; constellations by tapping, shooting-star wishes. Remember: interactive hit areas are in texture-frame pixels (2× textures → double the coordinates).
- WorldScene `applyTimeOfDay`: shadows on rigs, water tint, night glows, barks on phase change; `clearScatter()` hides flowers under camp/chairs.
- CharacterRig: `sitGround` pose; rigs `setShadow()`.

## Planned systems (later phases) Inventory + chairs (04), Camp (05), Investigation engine (06–07), Garden + crafting (08), Incidents + rest activities (09), Cinematic sequencer (02, extended in 10).
