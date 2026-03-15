# Feature 010 — Chain Lightning Weapon: Test Spec

All tests append to `tests/game.test.js`. DO NOT modify existing tests. Add the four new sections below the existing `// ===== Final Summary =====` block, and update the summary `console.log` to include new counts.

Import new exported functions at the top of the file (add to the destructuring require from `../asteroids.js`):
```js
getLightningChargeAfterKill,
calcLightningJaggedVerts,
canFireLightning,
findLightningTargets,
```

---

## ===== 36. getLightningChargeAfterKill =====

- `(0, true)` → `10`
- `(50, true)` → `60`
- `(90, true)` → `100` (capped at max)
- `(100, true)` → `100` (already at max, no overflow)
- `(99, true)` → `100` (ceiling clamp)
- `(0, false)` → `0` (attract mode: charge unchanged)
- `(50, false)` → `50` (attract mode: no change)
- `(100, false)` → `100` (attract mode: no change)
- result is always a finite number for any numeric input with `inGame=true`
- result never exceeds 100 for any starting value `>= 0` with `inGame=true`
- DO NOT mock `Math` or constants

---

## ===== 37. calcLightningJaggedVerts =====

- `count=6` → returned array has exactly 6 elements
- `count=10` → returned array has exactly 10 elements
- `count=1` → returned array has exactly 1 element
- All elements have finite `x` and `y` properties
- Horizontal segment (sx=0, sy=0, tx=100, ty=0, count=6): all `x` values are in range `(-10, 110)` (between src and tgt with slight overshoot allowed); all `y` values are in range `[-(LIGHTNING_JITTER), LIGHTNING_JITTER]` (i.e., `[-12, 12]`)
- Vertical segment (sx=0, sy=0, tx=0, ty=100, count=6): all `y` in `(-10, 110)`; all `x` in `[-12, 12]`
- DO NOT mock `Math.random`
- DO NOT assert exact values (random function — check structural bounds only)

---

## ===== 38. canFireLightning =====

- `(100, false, true)` → `true`
- `(99, false, true)` → `false` (charge one below threshold)
- `(100, true, true)` → `false` (ship is dead)
- `(100, false, false)` → `false` (not in GAME state)
- `(0, false, true)` → `false` (zero charge)
- `(0, false, false)` → `false`
- `(100, true, false)` → `false` (dead + wrong state)
- result is a boolean for all inputs

---

## ===== 39. findLightningTargets =====

Helper to make a minimal asteroid: `function makeLitAsteroid(x, y, id) { return { x, y, radius: 20, isUFO: false, id, sizeIndex: 0, type: 'normal' }; }`

- Empty asteroid array, no UFO → returns `[]`
- Single asteroid at distance 200 (within `firstRange=250`), no UFO → returns array of length 1; element has `ref` equal to that asteroid object
- Single asteroid at distance 300 (outside `firstRange=250`) → returns `[]`
- Single asteroid at exactly `firstRange` distance → returns `[]` (exclusive, uses `<` not `<=`; verify the behavior matches circleCollide strict-less-than semantics of the codebase) — **Note**: implementation may use `<` or `<=`; document actual behavior and test consistently
- Two asteroids: asteroid A at dist 100 (nearest), asteroid B at dist 150 from ship; both within `firstRange`. After first target is A, asteroid B at dist 50 from A (within `chainRange=150`) → both returned in order `[A, B]`
- Greedy selection: two asteroids both within `firstRange`, one at dist 80, one at dist 200; result first element is the nearer one (dist 80)
- UFO only, within `firstRange` → result length 1, element `isUFO === true`
- Both asteroid and UFO within `firstRange`, UFO is nearer → first target is UFO
- Chain capped at `maxChains=5`: set up 7 asteroids in a chain each within 150px → returns array length at most 5
- No duplicate refs in returned array (even if chain could revisit same object)
- DO NOT mock `circleCollide` or `Math`; use real coordinates
