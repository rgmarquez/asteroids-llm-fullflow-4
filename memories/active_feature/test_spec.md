# Feature 004 — Test Spec

## `tests/game.test.js`

### Import constraint
- Add `getAsteroidTrailCount` to the destructured import from `'../asteroids.js'`. DO NOT alter any other import.

---

### Section: `--- getAsteroidTrailCount ---`

All tests use `assert.strictEqual`.

| Test name | Call | Expected |
|---|---|---|
| `sizeIndex=0 (large) → 30` | `getAsteroidTrailCount(0)` | `30` |
| `sizeIndex=1 (medium) → 20` | `getAsteroidTrailCount(1)` | `20` |
| `sizeIndex=2 (small) → 10` | `getAsteroidTrailCount(2)` | `10` |

### Constraints
- DO NOT mock `Math.random`.
- DO NOT test internal pool mechanics (no access to `trailPool` — it is not exported).
- DO NOT test draw or DOM functions.
- These three tests are the only new tests required.
