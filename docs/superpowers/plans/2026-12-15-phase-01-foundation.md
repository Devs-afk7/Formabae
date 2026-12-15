# Phase 01 — Foundation & Vertical Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A running Phaser game with the core architecture (state, save, clock, regions, rig, input) and one representative walkable environment (a lily meadow prototype) where Cosmica and Neilu walk holding hands.

**Architecture:** Pure-logic modules in `src/core` and `src/world` are unit-tested with Vitest; Phaser scenes in `src/scenes` consume them. All art is generated into textures at boot (`src/render`). Content lives in `src/data`.

**Tech Stack:** Phaser 3.90, TypeScript 5 (strict), Vite 6, Vitest 3.

**Spec:** `docs/superpowers/specs/2026-12-15-atlas-of-elsewhere-design.md` (+ `docs/BRIEF.md`)

## Global Constraints
- `vite.config.ts` `base: './'` (GitHub Pages compatible).
- No external image/audio assets; textures generated in code.
- Palette: forest green `#2f4a34`, sage `#9cb59a`, cream `#f4efe1`, muted green-blue `#6f8f8c`, gold `#e8b860`.
- Save key `atlas-of-elsewhere/save`; state carries `version: number`.
- Respect `prefers-reduced-motion` (settings.reducedMotion default from media query).
- No spoilers: strings "dream between two stars" must not appear outside the ending data (added Phase 10).

## Review Focus
- Corrupted / foreign JSON in localStorage → game starts with fresh state, no crash (test in Task 2).
- Old save version → migrated, not discarded (test in Task 2).
- Tap/click target outside walkable area → characters walk to nearest walkable point, never into water/trees (test in Task 4).
- Clock wraps past 24h → hour normalised to [0,24) (test in Task 3).
- Window resize / portrait phone → camera and UI rescale (manual check in Task 6).

---

### Task 1: Project scaffold
**Files:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `.gitignore`
- [ ] npm init, install phaser, dev deps typescript vite vitest
- [ ] scripts: `dev`, `build` (`tsc --noEmit && vite build`), `test` (`vitest run`), `preview`
- [ ] Verify `npm run build` succeeds; commit.

### Task 2: GameState + SaveManager
**Files:** `src/core/GameState.ts`, `src/core/SaveManager.ts`, `tests/save.test.ts`
**Produces:** `GameState` type, `createInitialState(): GameState`, `CURRENT_VERSION`, `migrate(raw: unknown): GameState`, `SaveManager { load(): GameState; save(s): void; clear(): void }` (storage injectable).
- [ ] Tests: fresh load returns initial; round trip; garbage JSON → initial; version 0 object → migrated with defaults filled, version = CURRENT.
- [ ] Implement; tests pass; commit.

### Task 3: WorldClock
**Files:** `src/core/WorldClock.ts`, `tests/clock.test.ts`
**Produces:** `normaliseHour(h): number`, `phaseOf(h): DayPhase` ('dawn'|'morning'|'afternoon'|'golden'|'sunset'|'evening'|'night'), `lightingAt(h): {tint:number, darkness:number, sky:[number,number]}` (interpolated between keyframes).
- [ ] Tests: 25 → 1, -1 → 23; phaseOf boundaries (5.5 dawn, 9 morning, 14 afternoon, 17 golden, 18.5 sunset, 20 evening, 23 night); lightingAt continuous (no jump > threshold between 0.1h steps).
- [ ] Implement; pass; commit.

### Task 4: Region data + walkability
**Files:** `src/world/Region.ts`, `src/data/regions/firstMeadow.ts`, `tests/region.test.ts`
**Produces:** `RegionDef { id, name, width, height, blockers: Shape[], props: PropDef[], exits: ExitDef[], spawn }`, `isWalkable(r, x, y)`, `nearestWalkable(r, x, y): {x,y}`.
- [ ] Tests: inside pond blocker → not walkable; outside bounds → not walkable; nearestWalkable from pond centre returns walkable point.
- [ ] Implement; pass; commit.

### Task 5: Procedural textures + character rig
**Files:** `src/render/palette.ts`, `src/render/textures.ts`, `src/characters/CharacterRig.ts`, `src/characters/defs.ts`
**Produces:** `generateTextures(scene)`; `CharacterRig` (Phaser Container) with `setPose('idle'|'walk'|'sit'|'blush'|'lookAt')`, `faceDirection`, `update(dt, moving)`; defs for Cosmica (beige skin, black long hair, tall) and Neilu (brown skin, black curly hair, slightly taller, athletic).
- [ ] Build; visually check in browser; commit.

### Task 6: Scenes + exploration slice
**Files:** `src/scenes/BootScene.ts`, `src/scenes/WorldScene.ts`, `src/scenes/UIScene.ts`, `src/systems/PlayerController.ts`, `src/systems/AmbientLayer.ts`
- [ ] WorldScene renders region (painted ground, swaying lilies, trees, pond), y-sorted depth, camera follow, clock tint overlay; PlayerController moves pair via WASD/arrows and tap-to-move, Neilu follows holding hands.
- [ ] UIScene: minimal, low-stimulation HUD (time-of-day glyph, settings button).
- [ ] Verify in preview: walking, collisions, resize, no console errors; commit.

### Task 7: Docs
**Files:** `PROJECT_STATE.md`, `ARCHITECTURE.md`, `ART_BIBLE.md`, `GAME_DESIGN.md`, `TEST_LOG.md`
- [ ] Write with feature registry; commit.
