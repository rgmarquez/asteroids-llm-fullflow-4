# Feature 011 — Asteroid Swarm Waves: Implementation Plan

## `asteroids.js`

### A. Constants (after Feature 010 block, ~line 230)
- [ ] Add `// Feature 011 — Asteroid Swarm Waves` block with:
  - `SWARM_MEMBER_RADIUS = 8`, `SWARM_LEADER_RADIUS = 12`
  - `SWARM_SPEED_MIN = 100`, `SWARM_SPEED_MAX = 140`
  - `SWARM_MEMBER_COUNT_MIN = 8`, `SWARM_MEMBER_COUNT_MAX = 12`
  - `SWARM_SCORE_MEMBER = 150`, `SWARM_SCORE_LEADER = 500`, `SWARM_SCORE_CLEARED = 2000`
  - `SWARM_SPAWN_CHANCE = 0.30`, `SWARM_SPAWN_MIN_WAVE = 4`
  - `SWARM_SPAWN_DELAY = 15`, `SWARM_SPAWN_COOLDOWN = 10`
  - `SWARM_LINE_SPACING = 25`
  - `SWARM_CIRCLE_RADIUS = 40`, `SWARM_CIRCLE_ROT_SPEED = 120 * Math.PI / 180`
  - `SWARM_V_ANGLE = 30 * Math.PI / 180`
  - `SWARM_PULSE_HZ = 2`, `SWARM_PULSE_ALPHA_MIN = 0.7`, `SWARM_PULSE_ALPHA_MAX = 1.0`
  - `SWARM_SCATTER_SPEED_MIN = 60`, `SWARM_SCATTER_SPEED_MAX = 120`
  - `SWARM_SCATTER_TRAIL_COUNT = 3`, `SWARM_SCATTER_TRAIL_LIFE = 0.2`, `SWARM_SCATTER_TRAIL_DURATION = 0.5`
  - `SWARM_CLEARED_TEXT_LIFE = 1.5`
  - `SWARM_COLOR_MEMBER = '#FF8800'`, `SWARM_COLOR_LEADER = '#FF2200'`
  - `SWARM_ENTRANCE_FREQS = [150, 155, 160]`, `SWARM_ENTRANCE_GAIN = 0.03`
  - `SWARM_ENTRANCE_FADE_IN = 0.5`, `SWARM_ENTRANCE_FADE_OUT = 0.3`
  - `SWARM_LEADER_NOISE_DURATION = 0.06`, `SWARM_LEADER_NOISE_GAIN = 0.07`, `SWARM_LEADER_NOISE_FREQ = 2500`
  - `SWARM_LEADER_SWEEP_DURATION = 0.2`, `SWARM_LEADER_SWEEP_START = 1000`, `SWARM_LEADER_SWEEP_END = 200`, `SWARM_LEADER_SWEEP_GAIN = 0.05`
  - `SWARM_CLEARED_NOTES = [523.25, 587.33, 659.25, 783.99, 1046.5]`
  - `SWARM_CLEARED_NOTE_DURATION = 0.04`, `SWARM_CLEARED_NOTE_GAIN = 0.06`

### B. Mutable State (after lightningNodes/eWasDown block, ~line 320)
- [ ] Add: `let activeSwarmFormation = null;`
- [ ] Add: `let swarmSpawnTimer = 0;`
- [ ] Add: `let swarmCooldownTimer = 0;`
- [ ] Add: `let swarmEntranceOscs = null;`  (array of 3 OscillatorNodes)
- [ ] Add: `let swarmEntranceGainNode = null;`
- [ ] Add: `let swarmClearedTexts = [];`  (array of {x,y,life,maxLife} floating labels)

### C. Audio Functions (after `playLightningHarmlessSound`, ~line 535)
- [ ] Add `startSwarmEntranceSound()`: 3 detuned sawtooth oscs at 150/155/160Hz, gain fades in over 0.5s. Stores refs in `swarmEntranceOscs` and `swarmEntranceGainNode`.
- [ ] Add `stopSwarmEntranceSound(fade)`: fade out over `SWARM_ENTRANCE_FADE_OUT` (0.3s) then disconnect. Clears refs.
- [ ] Add `playSwarmLeaderDestroySound()`: white noise 60ms bandpass 2500Hz at 0.07, then descending sine 1000→200Hz over 200ms at 0.05.
- [ ] Add `playSwarmClearedSound()`: 5-note ascending scale (C5,D5,E5,G5,C6), sine, 40ms each at 0.06, staggered by index*40ms.

### D. Pure Functions (after `findLightningTargets`, before "Asteroid spawning helpers" ~line 820)
- [ ] Add `generateSwarmAsteroidVerts(radius)`: 5-vertex compact polygon. `n=5`, angle = `(i/5)*2π`, radius with small jitter `±10%`. Returns array of `{x,y}`.
- [ ] Add `calcSwarmMemberOffsets(pattern, count, travelAngle)`: Returns array of `count` `{x,y}` offset vectors (index 0 = leader at `{0,0}`).
  - `'line'`: offset `{x: -i * SWARM_LINE_SPACING * cos(travelAngle), y: -i * SWARM_LINE_SPACING * sin(travelAngle)}` for i=0..count-1
  - `'v'`: index 0 = `{0,0}`; remaining split evenly between left/right wings at SWARM_V_ANGLE off trailing direction, spacing 25px per step
  - `'circle'`: index 0 = `{0,0}`; others evenly placed on circle of SWARM_CIRCLE_RADIUS
- [ ] Add `getSwarmMemberScore(isLeader)`: returns `SWARM_SCORE_LEADER` (500) if true, else `SWARM_SCORE_MEMBER` (150).
- [ ] Add `shouldSpawnSwarm(level, roll, hasActiveSwarm, isBossWave, timerReady)`: returns `true` iff `level >= SWARM_SPAWN_MIN_WAVE && !hasActiveSwarm && !isBossWave && timerReady && roll < SWARM_SPAWN_CHANCE`.

### E. Spawn / Update / Scatter Functions (after `spawnAttractAsteroids`, ~line 1200)
- [ ] Add `spawnSwarmFormation()`:
  - Pick random edge (top/bottom/left/right)
  - Calculate `travelAngle` toward opposite edge
  - Pick random pattern: `'v'`, `'line'`, or `'circle'`
  - Pick `count` = random 8–12
  - Pick speed = random 100–140
  - Compute `vx = cos(travelAngle)*speed`, `vy = sin(travelAngle)*speed`
  - Compute starting leader position at edge (offset -20px outside)
  - Compute offsets via `calcSwarmMemberOffsets(pattern, count, travelAngle)`
  - Build `members` array (index 0 = leader): each member has `{x, y, vx, vy, radius, isLeader, isScattered, offsetX, offsetY, verts, scatterTrailTimer:0}`
  - Set `activeSwarmFormation = { members, pattern, travelAngle, circleAngle: 0, centerX, centerY }`
  - Call `startSwarmEntranceSound()`
- [ ] Add `updateSwarmFormation(dt)`:
  - Update timer logic for swarm spawn:
    - If `gameState !== 'GAME'` return
    - If no `activeSwarmFormation`: decrement `swarmSpawnTimer` and `swarmCooldownTimer` by dt
    - Check if should spawn: `level >= 4`, `swarmSpawnTimer <= 0`, cooldown <= 0, random roll
    - If spawning: call `spawnSwarmFormation()`, reset timers
  - If `activeSwarmFormation` exists:
    - If circle pattern: update `circleAngle += SWARM_CIRCLE_ROT_SPEED * dt`
    - For each member:
      - If scattered: move independently (`x += vx*dt`, `y += vy*dt`), wrap screen
        - If `scatterTrailTimer > 0`: decrement timer, emit trail particles
      - If not scattered (in formation):
        - Leader moves: `leader.x += leader.vx * dt`, `leader.y += leader.vy * dt`
        - Others: position = leaderPos + rotated offset
        - For circle pattern: offset is `{r*cos(circleAngle + i*2π/N), r*sin(circleAngle + i*2π/N)}`
        - For v/line: static offsets (pre-computed at spawn)
    - Update centerX/centerY to current leader position (or average of surviving members)
    - Check exit: if leader exited screen (and not scattered), despawn all non-scattered members; call `stopSwarmEntranceSound()`; `activeSwarmFormation = null; swarmCooldownTimer = SWARM_SPAWN_COOLDOWN`
    - Update `swarmClearedTexts`: decrement life, remove expired

- [ ] Add `scatterSwarm(formation)`:
  - For each non-leader member: assign random velocity (60–120 px/s), mark `isScattered = true`, `scatterTrailTimer = SWARM_SCATTER_TRAIL_DURATION`
  - Call `stopSwarmEntranceSound()`

### F. Collision Detection Additions in `checkCollisions()` (after UFO bullets → asteroids block, before ship collision)
- [ ] Add **Ship bullets → swarm members**:
  ```
  for each swarm member (activeSwarmFormation.members):
    if circleCollide(bullet, member):
      score += getSwarmMemberScore(member.isLeader)
      spawnAsteroidExplosion(member)
      spawnAsteroidTrail(member, 2)  // treat as small
      spawnKillFlashVFX(member, 2, member.verts, 0)
      if ship: ship.lightningCharge = getLightningChargeAfterKill(...)
      bullets.splice(bi, 1)
      if member.isLeader: scatterSwarm(formation); playSwarmLeaderDestroySound()
      remove member from formation.members
      if formation.members.length === 0: award bonus, spawn cleared text, playSwarmClearedSound(), stopSwarmEntranceSound(), activeSwarmFormation = null
  ```
- [ ] Add **Ship → swarm members** (in existing ship → asteroids block):
  ```
  for each swarm member:
    if circleCollide(ship, member):
      if shield: breakShield() else killShip(); return
  ```
- [ ] Add **Normal asteroids ↔ swarm members** (in new block before ship section):
  ```
  for each asteroid ai:
    for each swarm member:
      if circleCollide(asteroid, member):
        destroy asteroid (no score, use splitAsteroid)
        remove member from formation
        if member was leader: scatterSwarm(remaining), playSwarmLeaderDestroySound()
        check if formation empty → bonus
  ```

### G. Drawing (in `drawGame()`, after `drawLightningNodes()`)
- [ ] Add call `drawSwarmAsteroids()` 
- [ ] Add call `drawSwarmClearedTexts()`
- [ ] Add `drawSwarmAsteroids()`:
  - If no `activeSwarmFormation` return
  - Compute sync pulse alpha: `0.7 + 0.15*(1 + sin(blinkTimer * 2*π*2))` (2Hz, synchronized)
  - For each member:
    - Draw outer glow (shape at +2px, alpha 0.15 / 0.25 for leader)
    - Draw polygon (orange for member, red for leader) with pulse alpha
- [ ] Add `drawSwarmClearedTexts()`: render large orange "SWARM CLEARED" text drifting up, fading over 1.5s

### H. Game Init/Reset
- [ ] `startGame()`: add `activeSwarmFormation = null; swarmSpawnTimer = SWARM_SPAWN_DELAY; swarmCooldownTimer = 0; swarmClearedTexts = [];`
- [ ] `resetAttract()`: add `activeSwarmFormation = null; swarmSpawnTimer = 0; swarmCooldownTimer = 0; swarmClearedTexts = []; if (swarmEntranceOscs) stopSwarmEntranceSound();`

### I. Level Complete (in `update()` level-complete block)
- [ ] Add: `activeSwarmFormation = null; swarmSpawnTimer = SWARM_SPAWN_DELAY; swarmCooldownTimer = 0;`

### J. `module.exports` (end of file)
- [ ] Add: `generateSwarmAsteroidVerts, calcSwarmMemberOffsets, getSwarmMemberScore, shouldSpawnSwarm`

## `tests/game.test.js`

### K. Imports
- [ ] Add to destructured imports: `generateSwarmAsteroidVerts, calcSwarmMemberOffsets, getSwarmMemberScore, shouldSpawnSwarm`

### L. New Test Groups
- [ ] Add `// ===== Feature 011 — Swarm Waves =====` section with groups:
  - `generateSwarmAsteroidVerts`
  - `calcSwarmMemberOffsets`
  - `getSwarmMemberScore`
  - `shouldSpawnSwarm`
