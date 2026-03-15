# Feature 008 — Test Specification

All tests go in `tests/game.test.js`.

**New imports** required at the top of the destructure:
```js
generateFractureLines,
getFractureLineCount,
getIronFractureAlpha,
```

**Rules:**
- Do NOT mock `Math.random`.
- Do NOT mock canvas or AudioContext.
- All tested functions are pure (no module-level side effects).
- Continue the section-numbering convention: `--- 30. getFractureLineCount ---`, `--- 31. generateFractureLines ---`, `--- 32. getIronFractureAlpha ---`.

---

## Section 30 — `getFractureLineCount(sizeIndex)`

| Test name | Input | Expected output |
|-----------|-------|-----------------|
| large (sizeIndex=0) returns 3 | `0` | `3` |
| medium (sizeIndex=1) returns 2 | `1` | `2` |
| small (sizeIndex=2) returns 1 | `2` | `1` |
| out-of-bounds low returns undefined | `-1` | `undefined` |
| out-of-bounds high returns undefined | `3` | `undefined` |
| null coerces to array[0]=3 OR undefined | `null` | do not assert specific value — assert `Number.isFinite(result) || result === undefined` |

---

## Section 31 — `generateFractureLines(verts, count)`

Use this helper (define once at the top of section):
```js
function makeSquareVerts(r) {
    return [
        { x:  r, y:  0 },
        { x:  0, y:  r },
        { x: -r, y:  0 },
        { x:  0, y: -r }
    ];
}
const SQ = makeSquareVerts(50);
```

### Length tests
- `count=0, verts=SQ` → returns array of length 0 (empty).
- `count=1, verts=SQ` → returns array of length 1.
- `count=2, verts=SQ` → returns array of length 2.
- `count=3, verts=SQ` → returns array of length 3.

### Structure tests (run single call, check element 0)
- Each element has property `p1`.
- Each element has property `p2`.
- `p1` has numeric `x` (use `Number.isFinite`).
- `p1` has numeric `y` (use `Number.isFinite`).
- `p2` has numeric `x` (use `Number.isFinite`).
- `p2` has numeric `y` (use `Number.isFinite`).

### Bounds test (run 30 iterations to cover randomness)
- For `count=3, verts=SQ` (r=50): in each of 30 iterations, every coord (`p1.x`, `p1.y`, `p2.x`, `p2.y`) of every line must be within `[-50, 50]`. Perimeter interpolation cannot exceed vertex extremes.

### Edge cases
- `count=0, verts=[]` → `[]`.
- `count=2, verts=[]` → `[]` (empty verts guard).
- `count=-1, verts=SQ` → `[]` (negative count treated as 0).
- `count=1, verts=[{x:10, y:20}]` (single-vertex polygon) → must NOT throw; returns array of length 1 with all finite coords.
- `count=1, verts=null` → must NOT throw; returns `[]` or handles gracefully.

---

## Section 32 — `getIronFractureAlpha(hp)`

| Test name | Input `hp` | Expected |
|-----------|------------|----------|
| full health (IRON_HP=3, no hits) | `3` | `0` |
| one hit taken (hp=2) | `2` | `0.3` exactly |
| two hits taken (hp=1) | `1` | `0.6` exactly |
| destroyed/zero (edge) | `0` | `0` |
| negative (invalid) | `-1` | `0` |
| above max (hp=4) | `4` | `0` |
| null | `null` | `0` |
| undefined | `undefined` | `0` |

### Range test
- For all integer inputs `0..3`: result is in `[0.0, 1.0]`. Assert `r >= 0 && r <= 1`.

---

## Section 33 — `generateFractureLines` integration with `getFractureLineCount`

- For a 12-vertex polygon (simulate `generateAsteroidVerts` output by building a regular 12-gon at radius 80):
  - `generateFractureLines(verts12, getFractureLineCount(0))` returns exactly 3 lines.
  - `generateFractureLines(verts12, getFractureLineCount(1))` returns exactly 2 lines.
  - `generateFractureLines(verts12, getFractureLineCount(2))` returns exactly 1 line.
- All coords are finite numbers (use `Number.isFinite`).

---

## Constraint Checklist

- DO NOT test `spawnDustCloud` directly — it mutates the module-level `particles` array.
- DO NOT test `drawCrackingAsteroid` or `drawFractureLines` — they require a canvas `ctx`.
- DO NOT test `playCrackSound` or `playSplitSound` — they require `AudioContext`.
- DO NOT test `updateAsteroidsList` crack completion — it mutates global `asteroids`.
- DO NOT assert on the exact `p1`/`p2` values from `generateFractureLines` (they are random); only assert structure, type, and bounds.
