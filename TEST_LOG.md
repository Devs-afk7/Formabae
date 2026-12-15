# Test Log

## Phase 01 (2026-12-15)

### Automated (Vitest), 18 passing
- save.test.ts: initial state; migrate old save keeps data and fills defaults; non-objects → fresh; load empty; round trip; corrupted JSON → fresh; clear.
- clock.test.ts: hour normalisation (25→1, -1→23, 24→0); all 7 phases; lighting changes smoothly in 0.1 h steps; night darker than noon.
- region.test.ts: water/wall blocking; open ground walkable; bounds; nearestWalkable escapes pond and leaves walkable points alone; scatter never in water/walls/path; scatter deterministic.

### Build
- `tsc --noEmit` clean; `vite build` OK (JS 1.24 MB, 336 kB gzip).

### Browser (dev server, built-in browser; pane was in the background so the game was stepped manually)
| Check | Result |
|---|---|
| Boot, no console errors | PASS |
| Characters render with correct identities | PASS |
| Hand-holding visible | FAIL → fixed (spacing 17→22) → PASS |
| Default zoom readable | FAIL (too far) → fixed → PASS |
| Tap-to-walk moves the pair at 150 px/s, walk pose, facing right | PASS |
| Walking into the pond stops at the shore | PASS (stopped at y 1419, edge 1420) |
| Symbol stone detected as nearest; prompt shows its label | PASS |
| Prompt click → 3-line conversation; Neilu shows "thinking"; movement disabled during dialogue, re-enabled after | PASS |
| Discovery recorded and saved | PASS |
| Reload restores position, hour, discoveries | PASS |
| Night lighting (tint, stars, fireflies) | PASS |
| Golden hour warmth | FAIL (muddy olive) → retuned → PASS |
| Phone 375×812: overlays cover screen | FAIL → fixed (zoom-aware overlay sizing) → PASS |
| Phone: region banner overlapping clock | FAIL → moved down → PASS |

| Settings: reduce-motion toggle (default follows OS preference: on in test browser), saved to storage, Night button sets 22.5 h, close button | PASS |

## Phase 02 (2026-12-15)

### Automated, 33 passing (+15)
- dialogue.test.ts: linear nodes + flags; choice filtering by requirement; recorded choice + branch; text variants; default fallback; broken link ends safely; conditions (flag/equals/not/all/any/companion/discovered).
- content.test.ts: every conversation link resolves; every interactable prop has content; spawns and exit arrivals walkable; exits to unbuilt regions must be locked; no ending spoilers ("dream", "between two stars") in early content.
- objectives.test.ts: no objective before opening; advances with flags; unchanged returns false.
- region.test.ts: river blocks except on bridge.
- save.test.ts: reset keeps settings.

### Browser
| Check | Result |
|---|---|
| Title: Begin on fresh save; Continue / Begin again with progress | PASS |
| Region banner showing under the title | FAIL → emitted after title → PASS |
| Opening, reduced motion: narration → Neilu appears → choices → hold hands → objective → saved | PASS |
| Opening, full motion: camera descent mid-frame, overlays cover screen during zoom | PASS |
| Lighting overlay during zoom tweens | FAIL (dark frame) → overlay re-sized on zoom change → PASS |
| Branch "K herya?" → "Kei haina." with shy expression, flags recorded | PASS |
| Branch "stranger" + "sweet": variant line "Meownie Coonie wants to hold hands…" | PASS |
| Walk east → Willowbrook; arrival point; objective changes | PASS |
| Bridge crossing; river blocks wading (stops at bank) | PASS |
| Fog exit locked: conversation plays, pair pushed back | PASS |
| Stepping stones → compass → objective advances | PASS |
| Photo and carving conversations, choice flags, discoveries | PASS |
| Begin again wiped settings | FAIL → reset keeps settings → PASS |
| Audio context running after Begin; output level | Too quiet (0.008) → rebalanced → peak 0.13 PASS |
| Console errors | none |

### Not yet tested
- Settings text-size slider, new music/nature toggles by clicking.
- Real-time wind/particle smoothness in a foreground tab.
- Touch input on a physical device.
