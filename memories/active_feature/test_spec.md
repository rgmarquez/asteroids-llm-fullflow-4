# Feature 009 — Test Specification

## Hard Constraints

### Exported Functions Under Test

1. `getBulletTrailColor(isUFO, t)` — add to `module.exports`
2. `checkGraze(shipX, shipY, shipR, ax, ay, ar)` — add to `module.exports`

All other new functions (`spawnImpactSparks`, `spawnGrazeGlow`, `updateImpactSparks`,
`updateGrazeGlows`, `checkShipGraze`, `makeBulletTrailSegs`, draw functions, audio functions)
are impure or UI-only and are NOT exported or tested directly.

---

### Section 34: `getBulletTrailColor` — Exact Expected Values

`toString(16)` produces lowercase hex digits; all expected strings are lowercase.

| Call | Expected |
|------|----------|
| `getBulletTrailColor(false, 0)` | `'#ffffff'` |
| `getBulletTrailColor(false, 1)` | `'#00ccff'` |
| `getBulletTrailColor(true, 0)` | `'#ffffff'` |
| `getBulletTrailColor(true, 1)` | `'#ff4444'` |
| `getBulletTrailColor(false, 0.5)` | `'#80e6ff'` |
| `getBulletTrailColor(true, 0.5)` | `'#ffa2a2'` |

**Mid-point derivation (t=0.5):**
- isUFO=false, target `#00CCFF` (tr=0, tg=204, tb=255):
  - r = Math.round(255 + (0-255)*0.5) = Math.round(127.5) = 128 = 0x80
  - g = Math.round(255 + (204-255)*0.5) = Math.round(229.5) = 230 = 0xe6
  - b = Math.round(255 + (255-255)*0.5) = 255 = 0xff
  - Result: `#80e6ff`
- isUFO=true, target `#FF4444` (tr=255, tg=68, tb=68):
  - r = Math.round(255 + (255-255)*0.5) = 255 = 0xff
  - g = Math.round(255 + (68-255)*0.5) = Math.round(161.5) = 162 = 0xa2
  - b = same as g = 162 = 0xa2
  - Result: `#ffa2a2`

**Format invariant:** `result.length === 7 && result[0] === '#'` for all finite inputs.

---

### Section 35: `checkGraze` — All Test Cases

Constants used: `GRAZE_CHECK_MULT = 1.5` (from module). All cases use `shipR=10`.

Logic: `dist2 < (GRAZE_CHECK_MULT * ar)^2 && dist2 >= (shipR + ar)^2`

| Description | Call | grazeR | collR | dist | Expected |
|---|---|---|---|---|---|
| Too far | `checkGraze(0,0,10, 100,0,50)` | 75 | 60 | 100 | `false` |
| In graze zone | `checkGraze(0,0,10, 70,0,50)` | 75 | 60 | 70 | `true` |
| Exact collision boundary | `checkGraze(0,0,10, 60,0,50)` | 75 | 60 | 60 | `true` |
| Inside collision | `checkGraze(0,0,10, 55,0,50)` | 75 | 60 | 55 | `false` |
| Same position | `checkGraze(0,0,10, 0,0,50)` | 75 | 60 | 0 | `false` |
| Just outside graze | `checkGraze(0,0,10, 76,0,50)` | 75 | 60 | 76 | `false` |
| Diagonal in zone | `checkGraze(0,0,10, 50,50,60)` | 90 | 70 | ~70.7 | `true` |

**Boundary note:** The condition uses `>= collR^2` (inclusive), so a bullet at exactly
`dist == collR` returns `true` (grazing the surface, not yet a full collision).

---

### No Other New Unit Tests Required

- `makeBulletTrailSegs` — depends on `BULLET_TRAIL_SEG_LIFE` constant; no stateful side
  effects worth isolating; not exported.
- `spawnImpactSparks`, `spawnGrazeGlow` — write to module-level mutable arrays; not exported.
- `updateImpactSparks`, `updateGrazeGlows`, `checkShipGraze` — read/write module state; not exported.
- Audio functions (`playImpactTick`, `playGrazeZing`) — AudioContext-dependent; not exported.
- Draw functions — Canvas Context-dependent; not exported.
