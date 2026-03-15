# Audit Report — Feature 007: Ship Reactive Glow and Aura

**Verdict: REJECTED**

---

## Violations

### Rule 5 — The Happy Path Monopoly

Both new test suites (28 `updateShipActivity`, 29 `addFireActivity`) test **only valid inputs** in the range [0.0, 1.0]. The rubric requires Plausible Defect Audits covering null/undefined inputs, out-of-bounds values, and integration failures. None are present.

---

**`tests/game.test.js` — Suite 28 (`updateShipActivity`) — Missing defect audits:**

- [tests/game.test.js](tests/game.test.js#L1014) - Line 1014 (1000-random loop) - **Out-of-bounds coverage gap**: `Math.random()` produces `activity` in [0, 1) only. Add `activity = -0.5` and `activity = 1.5` cases to verify clamping behavior when caller passes unchecked state.
  - *Fix*: Add `assert.ok(updateShipActivity(-0.5, false, 0.1) >= 0.0, ...)` and `assert.ok(updateShipActivity(1.5, true, 0.1) <= 1.0, ...)`.

- [tests/game.test.js](tests/game.test.js#L976) - Line 976 (suite entry) - **Null/undefined input missing**: No test for `updateShipActivity(null, true, 0.1)` or `updateShipActivity(undefined, false, 0.1)`.
  - *Fix*: Add tests asserting the return is a finite number or that behavior is defined (e.g., returns 0 for `null` activity due to coercion, or that callers guarantee non-null — whichever is the contract).

- [tests/game.test.js](tests/game.test.js#L976) - Line 976 (suite entry) - **Negative `dt` not tested**: `updateShipActivity(0.5, true, -0.1)` is a plausible integration failure (caller passes `delta = now - lastTime` which can be 0 or negative on clock jitter). No test verifies the function is monotone and clamps correctly for negative dt.
  - *Fix*: Add `assert.ok(updateShipActivity(0.5, true, -0.1) >= 0.0 && updateShipActivity(0.5, true, -0.1) <= 1.0, ...)`.

---

**`tests/game.test.js` — Suite 29 (`addFireActivity`) — Missing defect audits:**

- [tests/game.test.js](tests/game.test.js#L1024) - Line 1024 (suite entry) - **Null/undefined input missing**: No test for `addFireActivity(null)` or `addFireActivity(undefined)`.
  - *Fix*: Add explicit tests. `null` coerces to 0 in arithmetic (`Math.min(1.0, null + 0.15) = 0.15`); either assert the coercion result or document that null is not a legal input and guard at callsite.

- [tests/game.test.js](tests/game.test.js#L1024) - Line 1024 (suite entry) - **Out-of-bounds input not tested**: No test for `addFireActivity(-0.5)` (below-floor) or `addFireActivity(2.0)` (above-cap). The first returns `-0.35` (a bug—should clamp), the second returns `1.0` (correct). The negative case is an actual defect undetected by the current suite.
  - *Fix*: Add `assert.ok(addFireActivity(-0.5) >= 0.0, ...)` to expose the unclamped lower-bound bug, and `assert.strictEqual(addFireActivity(2.0), 1.0)`.

---

**No violations found for Rules 1–4:**
- Tests use hard-coded oracle values (0.05, 0.98, 0.15, etc.) derived from spec constants, not mirrored implementation logic. ✓
- No `true === true` assertions or SUT mocking. ✓
- No YAGNI violations: all new constants and functions are spec-driven. ✓
- No scope creep: only `asteroids.js` and `tests/game.test.js` modified. ✓
