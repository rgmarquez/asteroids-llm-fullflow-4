# Audit Report — Feature 011

## Rubric #1 — Missing test_spec.md edge cases

- `tests/game.test.js` — `generateSwarmAsteroidVerts` — **Missing**: angular distribution test. Spec requires: consecutive vertex angles ≈ 2π/5 apart ±0.01 rad tolerance. Add `Math.atan2(v[i+1].y, v[i+1].x) - Math.atan2(v[i].y, v[i].x)` check over all 5 vertices.

- `tests/game.test.js` — `calcSwarmMemberOffsets` — **Missing 3 required cases**:
  1. `('line', 3, Math.PI/2)` → index 1 `x≈0, y≈-25` (non-zero travel angle coverage)
  2. V-formation mirror symmetry: `|offsets[1].y| ≈ |offsets[2].y|` for paired left/right wings
  3. Circle evenly spaced: consecutive members angle diff ≈ `2π/8` for count=9

- `tests/game.test.js` — `shouldSpawnSwarm` — **Missing 1 of 10 required cases**: `(4, 0.00, false, false, true) → true` (roll=0.0 minimum edge). Only 9 of the spec-mandated 10 cases are present.

## Rubric #5 — Happy Path Monopoly

- `tests/game.test.js` — `generateSwarmAsteroidVerts` — No null/undefined/zero/negative radius tests. Add: `generateSwarmAsteroidVerts(0)`, `generateSwarmAsteroidVerts(-1)`, `generateSwarmAsteroidVerts(null)`.

- `tests/game.test.js` — `calcSwarmMemberOffsets` — No invalid pattern, `count=0`, or `count=1` (leader-only) tests. Plausible defect paths (off-by-one in loop bounds).

- `tests/game.test.js` — `getSwarmMemberScore` — No `null`/`undefined`/`0` input tests.

- `tests/game.test.js` — `shouldSpawnSwarm` — No `null`/`NaN` level, no `roll < 0`, no `roll > 1` boundary tests.

## Fix Instructions
1. Add missing angular distribution test for `generateSwarmAsteroidVerts`
2. Add `('line', 3, Math.PI/2)` test, V-symmetry test, circle spacing test for `calcSwarmMemberOffsets`
3. Add `(4, 0.00, false, false, true) → true` test for `shouldSpawnSwarm`
4. Add defect audit tests (null/zero/negative inputs) for all 4 pure functions
