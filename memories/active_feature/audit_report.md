# Audit Report — Feature 005

## Rejection Reason: Rule 5 — Happy Path Monopoly

- `tests/game.test.js` - Section 22 - `assignAsteroidType` - Missing defect audits: Add tests for `null`, `undefined`, negative roll, and roll ≥ 1.0 inputs.
- `tests/game.test.js` - Section 23 - `getTypedAsteroidScore` - Missing defect audits: Add tests for out-of-bounds `sizeIndex` (-1, 3) and `type=null`, `type=undefined`, `type='unknown'`.

## Fix Instructions
1. `assignAsteroidType(null)` → JS coerces to 0 → `'crystal'` (assert strictEqual)
2. `assignAsteroidType(undefined)` → all comparisons false → `'normal'` (assert strictEqual)
3. `assignAsteroidType(-1)` → below all thresholds → `'crystal'` (assert strictEqual)
4. `assignAsteroidType(1.0)` → above all thresholds → `'normal'` (assert strictEqual)
5. `getTypedAsteroidScore(-1, 'normal')` → `ASTEROID_SCORE_VALUES[-1]` = undefined → returns `undefined`
6. `getTypedAsteroidScore(3, 'normal')` → same → `undefined`
7. `getTypedAsteroidScore(0, null)` → default branch → normal score `20`
8. `getTypedAsteroidScore(0, undefined)` → default branch → normal score `20`
9. `getTypedAsteroidScore(0, 'unknown')` → default branch → normal score `20`
