# Feature 007: Ship Reactive Glow and Aura — Test Constraints

## File: `tests/game.test.js`

### Imports
- [ ] Add `updateShipActivity` and `addFireActivity` to the destructured `require('../asteroids.js')` import

---

### Suite: `updateShipActivity`

Signature: `updateShipActivity(activity, thrusting, dt)`

- `thrusting=true, activity=0.0, dt=1/60`: result ≈ 0.05 (within 1e-6). Verifies rise rate per frame.
- `thrusting=true, activity=0.0, dt=1.0`: result ≈ 3.0 clamped to 1.0 (returns exactly 1.0).
- `thrusting=false, activity=1.0, dt=1/60`: result ≈ 0.98 (within 1e-6). Verifies decay rate per frame.
- `thrusting=false, activity=0.0, dt=1/60`: result === 0.0. Already at floor — no underflow.
- `thrusting=true, activity=1.0, dt=1.0`: result === 1.0. Clamped at max.
- `thrusting=false, activity=0.01, dt=1.0`: result === 0.0. Clamped at floor.
- `thrusting=false, activity=0.5, dt=0`: result === 0.5. Zero dt → no change.
- `thrusting=true, activity=0.5, dt=0`: result === 0.5. Zero dt → no change.
- Return value is always in range [0.0, 1.0] for any finite input and 1000 random (activity, dt) pairs with thrusting=true or false. DO NOT mock Math.random for this test.

**DO NOT** mock `Math.random`. **DO NOT** test canvas rendering. **DO NOT** test audio.

---

### Suite: `addFireActivity`

Signature: `addFireActivity(activity)`

- `activity=0.0`: returns exactly 0.15.
- `activity=0.5`: returns exactly 0.65.
- `activity=0.85`: returns exactly 1.0 (clamped: 0.85 + 0.15 = 1.0).
- `activity=0.9`: returns exactly 1.0 (clamped: 0.9 + 0.15 > 1.0).
- `activity=1.0`: returns exactly 1.0 (already at cap).
- `activity=0.86`: result === 1.0 (0.86 + 0.15 = 1.01 → clamped).
- Return value is always ≤ 1.0.
- Return value is always ≥ input (never decreases activity).

**DO NOT** mock Math library. **DO NOT** test visual output.

---

### Constraints
- All new tests must use `assert.strictEqual` or `assert.ok` with `Math.abs` for floats (tolerance 1e-6 or 1e-9 for dt-based math).
- Do NOT add tests for `drawShipAura`, `drawThrustFlare`, or `drawMuzzleFlash` — canvas-dependent, untestable in Node.
- Do NOT add tests for audio functions.
- Append new test suites after the existing `getNextComboBonus` suite, before the summary `console.log`.
- The summary `passed`/`failed` counters and `process.exit(1)` guard apply to all new tests.
