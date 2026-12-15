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

## Phase 03 (2026-12-15)

### Automated, 42 passing (+9)
- abilities.test.ts: exactly the 14 requested species, 14 unique abilities; every animal has ≥2 facts, ≥2 pet lines, feed and play lines; every ability solves ≥2 spots and ≤ half; spots in real regions; each accepted ability has distinct outcome text; solve grants reward once; wrong ability doesn't solve.
- dialogue.test.ts: if/else routing. content.test.ts: else-links resolve.

### Browser
| Check | Result |
|---|---|
| Fog lifts via compass conversation; walking on enters the sanctuary automatically | PASS |
| Arrival conversation; 14 animals present | PASS |
| Animal lineup: all distinct and readable | PASS after fix: axolotl bubble far too large (scale bug) |
| Animal prompt "<Name> the <species>"; card opens | PASS |
| Card covered the animal | FAIL → camera lifts while card is open → PASS |
| Pet → love face, hearts, reaction, counter | PASS |
| Choose Bhalu: conversation, badge, objective with name and gift | PASS |
| Companion follows; senses hut spot (badge glow); Gentle Strength opens it; map fragment granted | PASS |
| Wrong gift at pond: "needs a different kind of gift" + spotSeen flag | PASS |
| Switch to Meownie: Bhalu returns to herd and can be met again | PASS |
| Reload keeps companion; companion travels to Willowbrook and the meadow | PASS |
| Meownie at symbol stone: brass key | PASS |
| Little walk: Comet follows | PASS |
| East gate: choice offered; "stay" keeps choice open | PASS |
| Note: scripted sequences are async; manual frame-stepping must continue until `cutscene` clears | — |

## Phase 04 (2026-12-15)

### Automated, 51 passing (+9)
- rest.test.ts: open meadow OK; water + shoreline refused; walls refused; puzzle zone refused; exit refused; indoors refused; camp needs more room than chairs; findRestSpot returns a valid spot; region/phase conditions.
- content.test.ts: every outdoor region has a valid chair spot and camp spot near spawn.

### Browser
| Check | Result |
|---|---|
| Wildwood arrival conversation with companion-specific line (Meownie) | PASS |
| Bag lists tools, finds; "Set up the chairs" | PASS |
| Placement: pine trunk refused, open ground accepted, confirm → sit pose, menu | PASS |
| Couple hidden behind a tree | FAIL → occluding trees/buildings fade → PASS |
| "Sit together" prompt visible while sitting | FAIL → prompts suppressed during scenes → PASS |
| Chairs invisible behind sitters | FAIL → front chair layer drawn over them → PASS |
| Shoulder lean barely visible | FAIL → body lean + head shift → PASS |
| Chairs persist after reload; sit again via "Sit together" | PASS |
| Talk (golden hour → "K herya?" talk), view, butterflies, Meownie on lap, pack → back in bag | PASS |
| Mistfalls: chairs refused by the pool, accepted at viewpoint | PASS |
| Flat props drawn under the ground near the top of maps (bridge missing) | FAIL → flat depth band → PASS |

## Phase 05 (2026-12-15)

### Automated, 61 passing (+10)
- sky.test.ts: shadows west in the morning, east in the evening, short at noon, faint at night, smooth; sleep plans (late evening → next day 06:24, small hours → same day, afternoon → full night); constellations (≥6, valid lines/stars in 0..1, stories, no ending spoilers); barks (place-specific chosen, no immediate repeat).

### Browser
| Check | Result |
|---|---|
| Camp button → spot found, tent/blanket/lantern unpack, conversation, camp menu | PASS |
| Lilies poking through the blanket | FAIL → flowers tucked away under camp/chairs → PASS |
| Stargazing opens (world paused), intro conversation with companion line | PASS |
| Tapping stars did nothing | FAIL → hit area was offset for 2× textures → PASS (Two Lanterns found by real clicks, golden line drawn, story + lines) |
| Silhouettes too small | FAIL → enlarged with moonlit rim → PASS |
| Sleep: goodnight, lying under blanket, companion asleep, time-lapse, wake lines, day advances | PASS |
| Golden-hour bark in the lily field | PASS |
| Mushroom ring at night: night version of the conversation | PASS |
| Ring glow muted by darkness | FAIL → additive glow above darkness → PASS (softened) |

### Not yet tested
- Settings text-size slider, new music/nature toggles by clicking.
- Every one of the 14 abilities in the browser (2 done there; all 14 covered by unit tests on data + shared code path).
- Real-time wind/particle smoothness in a foreground tab.
- Touch input on a physical device.
