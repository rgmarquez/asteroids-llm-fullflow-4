# Feature 011 — Swarm Waves: Test Spec

## File: `tests/game.test.js`

### Imports to add
```
generateSwarmAsteroidVerts,
calcSwarmMemberOffsets,
getSwarmMemberScore,
shouldSpawnSwarm,
```

---

## Test Group: `generateSwarmAsteroidVerts`

Tests: exports a compact 5-vertex polygon at given radius.

- `generateSwarmAsteroidVerts(8)` returns array of exactly 5 vertices.
- `generateSwarmAsteroidVerts(12)` returns array of exactly 5 vertices.
- Each vertex has numeric `x` and `y` properties.
- Vertex radius for `generateSwarmAsteroidVerts(8)` is within `[7.2, 8.8]` (±10% of 8).
- Vertex radius for `generateSwarmAsteroidVerts(12)` is within `[10.8, 13.2]` (±10% of 12).
- Vertices are evenly distributed angularly: consecutive angles ~2π/5 apart (±0.01 radians tolerance).

---

## Test Group: `calcSwarmMemberOffsets`

Tests: `calcSwarmMemberOffsets(pattern, count, travelAngle)` returns correct offset array.

**Common:**
- Returns array of `count` elements.
- Index 0 always has offset `{x: 0, y: 0}` (leader at origin for all patterns).

**Line pattern (travelAngle = 0):**
- `calcSwarmMemberOffsets('line', 5, 0)`: index 1 offset.x ≈ -25 (SWARM_LINE_SPACING = 25), offset.y ≈ 0.
- `calcSwarmMemberOffsets('line', 5, 0)`: index 2 offset.x ≈ -50, offset.y ≈ 0.
- `calcSwarmMemberOffsets('line', 3, Math.PI/2)`: index 1 offset.x ≈ 0, offset.y ≈ -25 (traveling down, trailing is up).

**V-formation (travelAngle = 0):**
- `calcSwarmMemberOffsets('v', 5, 0)`: members 1..4 have non-zero offsets.
- Left/right wing members have mirror-symmetric y offsets (|y1| ≈ |y2| for paired members).
- Members are behind the leader: all non-leader offsets have negative x when travelAngle = 0 (trailing).

**Circle pattern (travelAngle = 0):**
- `calcSwarmMemberOffsets('circle', 9, 0)`: indices 1..8 each have radius ≈ 40 (`SWARM_CIRCLE_RADIUS`). Check `Math.hypot(offset.x, offset.y) ≈ 40` within 0.01.
- 8 circle members (indices 1..8) are evenly spaced: angle difference between consecutive members ≈ `2π/8`.

---

## Test Group: `getSwarmMemberScore`

- `getSwarmMemberScore(true)` returns `500` (leader).
- `getSwarmMemberScore(false)` returns `150` (member).
- `getSwarmMemberScore(true)` is exactly `500`.
- `getSwarmMemberScore(false)` is exactly `150`.

---

## Test Group: `shouldSpawnSwarm`

Signature: `shouldSpawnSwarm(level, roll, hasActiveSwarm, isBossWave, timerReady)`

- `(4, 0.10, false, false, true)` → `true` (all conditions met, roll 0.10 < 0.30).
- `(3, 0.10, false, false, true)` → `false` (level below minimum 4).
- `(4, 0.10, true, false, true)` → `false` (active swarm already exists).
- `(4, 0.10, false, true, true)` → `false` (boss wave active).
- `(4, 0.10, false, false, false)` → `false` (timer not ready / cooldown still running).
- `(4, 0.35, false, false, true)` → `false` (roll 0.35 >= 0.30, below 30% chance).
- `(4, 0.00, false, false, true)` → `true` (roll = 0.0, definitely spawns).
- `(4, 0.299, false, false, true)` → `true` (roll just below threshold).
- `(10, 0.10, false, false, true)` → `true` (high level, conditions met).
- `(4, 0.30, false, false, true)` → `false` (roll === 0.30, not strictly less than).
