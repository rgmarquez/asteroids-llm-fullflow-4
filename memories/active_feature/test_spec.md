# Feature 005 — Special Asteroid Types: Test Specification

---

## File: `tests/game.test.js`

### Setup
- Add `getTypedAsteroidScore` and `assignAsteroidType` to the destructured `require('../asteroids.js')` import at the top of the file.
- Use the existing `test(name, fn)` helper and Node.js `assert` module. No Jest/Mocha. No new test infrastructure.

---

## Section: `assignAsteroidType`

Thresholds (from constants):
- `[0.00, 0.10)` → `'crystal'`
- `[0.10, 0.20)` → `'volatile'`
- `[0.20, 0.25)` → `'iron'`
- `[0.25, 1.00)` → `'normal'`

**Constraints:**
- DO NOT mock `Math.random`.
- All inputs are deterministic rolls passed directly.

| Test name | Input `roll` | Expected output |
|---|---|---|
| `roll=0.00 → 'crystal'` | `0.00` | `'crystal'` |
| `roll=0.09 → 'crystal'` | `0.09` | `'crystal'` |
| `roll=0.10 → 'volatile'` (exact lower boundary) | `0.10` | `'volatile'` |
| `roll=0.19 → 'volatile'` | `0.19` | `'volatile'` |
| `roll=0.20 → 'iron'` (exact lower boundary) | `0.20` | `'iron'` |
| `roll=0.24 → 'iron'` | `0.24` | `'iron'` |
| `roll=0.25 → 'normal'` (exact lower boundary) | `0.25` | `'normal'` |
| `roll=0.50 → 'normal'` | `0.50` | `'normal'` |
| `roll=0.999 → 'normal'` | `0.999` | `'normal'` |

All assertions use `assert.strictEqual`.

---

## Section: `getTypedAsteroidScore`

Base scores: large=20, medium=50, small=100.
Multipliers: crystal=1.5×, volatile=2×, iron=2×, normal=1×.

**Constraints:**
- Return values must be integers (implementations must use `Math.round()` or equivalent).
- DO NOT test floating-point intermediate arithmetic directly; verify final integer output.

| Test name | `sizeIndex` | `type` | Expected |
|---|---|---|---|
| `normal large → 20` | `0` | `'normal'` | `20` |
| `normal medium → 50` | `1` | `'normal'` | `50` |
| `normal small → 100` | `2` | `'normal'` | `100` |
| `crystal large → 30` | `0` | `'crystal'` | `30` |
| `crystal medium → 75` | `1` | `'crystal'` | `75` |
| `crystal small → 150` | `2` | `'crystal'` | `150` |
| `volatile large → 40` | `0` | `'volatile'` | `40` |
| `volatile medium → 100` | `1` | `'volatile'` | `100` |
| `volatile small → 200` | `2` | `'volatile'` | `200` |
| `iron large → 40` | `0` | `'iron'` | `40` |
| `iron medium → 100` | `1` | `'iron'` | `100` |
| `iron small → 200` | `2` | `'iron'` | `200` |

All assertions use `assert.strictEqual`.

---

## Hard Constraints

- DO NOT modify or rewrite any existing test cases.
- DO NOT mock `Math`, canvas APIs, or `audioCtx`.
- DO NOT add `makeAsteroid` to exports for testing; use inline mock objects if structural tests are needed.
- The new `console.log('\n--- assignAsteroidType ---')` and `console.log('\n--- getTypedAsteroidScore ---')` section headers must follow the existing numbering convention (sections 20 and 21 respectively, or continuing from the last section).
- All tests must pass via `node tests/game.test.js` with exit code `0`.
