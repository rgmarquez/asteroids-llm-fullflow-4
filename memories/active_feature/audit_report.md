# Audit Report — Feature 009: Bullet Ricochet Trails and Impact Sparks

**Verdict: REJECTED**

---

## Violations

- `tests/game.test.js` - Lines 1326–1357 (Section 34) - **HAPPY PATH MONOPOLY**:
  `getBulletTrailColor` has zero Plausible Defect Audit tests. Add the following:
  - `t = -0.5` (below range): result channels exceed 255; verify no corrupt hex output.
  - `t = 1.5` (above range): result channels go negative; verify no corrupt hex output.
  - `t = NaN`: current implementation produces `'#NaNNaNNaN'` (length ≠ 7); must be caught.

- `tests/game.test.js` - Lines 1359–1395 (Section 35) - **HAPPY PATH MONOPOLY**:
  `checkGraze` has zero Plausible Defect Audit tests. Add the following:
  - `ar = 0` (zero-radius asteroid): grazeR = 0, math still defined — verify returns `false`.
  - `shipR = 0` (zero-radius ship): verify boundary math holds.
  - Negative `ar` (e.g., `ar = -50`): `GRAZE_CHECK_MULT * ar` becomes negative; squaring salvages the upper bound but `(shipR + ar)^2` may underflow. Verify expected `false` result.

---

## Passing Checks

- Implementation correctness: `getBulletTrailColor` interpolation math is correct for all
  spec-mandated cases; hard-coded expected values in tests match the spec derivation and
  the `Math.round` behavior precisely.
- `checkGraze` logic (`dist2 < (GRAZE_CHECK_MULT*ar)^2 && dist2 >= (shipR+ar)^2`) is
  correct for all seven spec-mandated cases, including the inclusive `>=` boundary.
- All test oracle values are hard-coded constants, not mirrored from implementation.
- No test fudging (`true === true`) detected.
- No YAGNI violations detected in Feature 009 constants or state variables.
- No scope creep to unrelated files detected.
- Feature 009 constants and state variables match the spec exactly.
