# Feature 008 — Asteroid Fracture Lines and Stress Cracks
## Implementation Plan

---

### `asteroids.js` — Constants

- [x] Add `// Feature 008 — Asteroid Fracture Lines` block comment after the Feature 007 constants.
- [x] Add `FRACTURE_LINE_COUNTS = [3, 2, 1]` (indexed by sizeIndex: large=3, medium=2, small=1).
- [x] Add `CRACK_ANIM_DURATION = 0.15` (seconds, total crack animation).
- [x] Add `CRACK_FLASH_DURATION = 0.05` (seconds, fracture-line alpha flash-in phase).
- [x] Add `CRACK_SPLIT_DISTANCE = 4` (px, total separation of visual halves).
- [x] Add `DUST_PARTICLE_COUNT_MIN = 8`, `DUST_PARTICLE_COUNT_MAX = 15`.
- [x] Add `DUST_SPEED_MIN = 5`, `DUST_SPEED_MAX = 20`.
- [x] Add `DUST_COLOR = '#888888'`, `DUST_ALPHA = 0.3`.
- [x] Add `DUST_LIFE_MIN = 0.8`, `DUST_LIFE_MAX = 1.5`.
- [x] Add `CRACK_SOUND_DURATION = 0.04`, `CRACK_SOUND_FREQ = 1500`, `CRACK_SOUND_GAIN = 0.07`.
- [x] Add `SPLIT_SOUND_DURATION = 0.08`, `SPLIT_SOUND_FREQ = 400`, `SPLIT_SOUND_GAIN = 0.06`.
- [x] Add `IRON_FRACTURE_ALPHAS = [0.3, 0.6]` (indexed by hit-count-minus-1: hp=2->0.3, hp=1->0.6).

---

### `asteroids.js` — New Pure Functions (add before `makeAsteroid`)

- [x] Add `getFractureLineCount(sizeIndex)`: returns `FRACTURE_LINE_COUNTS[sizeIndex]`.
- [x] Add `interpolatePerimeterPoint(verts, edgeIndex, t)`: returns `{x, y}` linearly interpolated between `verts[edgeIndex]` and `verts[(edgeIndex+1) % verts.length]` at `t` in `[0,1]`. Returns `{x:0, y:0}` if `verts` is empty.
- [x] Add `generateFractureLines(verts, count)`: returns `[]` when `count <= 0` or `verts.length === 0`. Otherwise loops `count` times; each iteration calls `interpolatePerimeterPoint` twice with independent random `(edgeIndex, t)` values and pushes `{p1, p2}`.
- [x] Add `getIronFractureAlpha(hp)`: returns `0.3` when `hp === 2`, `0.6` when `hp === 1`, else `0`.

---

### `asteroids.js` — Modified `makeAsteroid()`

- [x] Extract the `verts` assignment to a `const` before the `return` statement (currently inline in the return object literal).
- [x] After `verts` is defined: `const fractureLines = generateFractureLines(verts, getFractureLineCount(sizeIndex));`
- [x] Add `fractureLines` to the returned object.
- [x] Add `cracking: false` to the returned object.
- [x] Add `crackTimer: 0` to the returned object.

---

### `asteroids.js` — New Audio Functions (add near `playIronHit`)

- [x] Add `playNoiseBandpass(duration, gainVal, bpFreq)`: same structure as `playNoiseBurst` but `filt.type = 'bandpass'` instead of `'lowpass'`.
- [x] Add `playCrackSound()`: calls `playNoiseBandpass(CRACK_SOUND_DURATION, CRACK_SOUND_GAIN, CRACK_SOUND_FREQ)`.
- [x] Add `playSplitSound()`: calls `playNoiseBandpass(SPLIT_SOUND_DURATION, SPLIT_SOUND_GAIN, SPLIT_SOUND_FREQ)`.

---

### `asteroids.js` — Modified `updateAsteroidsList()`

- [x] Declare `const completedCracks = []` at top of function.
- [x] Wrap existing physics block (`a.x +=`, wrap, `a.angle +=`, `a.flashTimer`) in `if (!a.cracking) { ... }`.
- [x] In the `else` (cracking) branch: `a.crackTimer -= dt`; if `a.crackTimer <= 0` push `a` onto `completedCracks`.
- [x] After the `for` loop, iterate `completedCracks`: for each `a`, call `asteroids = splitAsteroid(a, asteroids)`, `spawnDustCloud(a.x, a.y)`, `playSplitSound()`.

---

### `asteroids.js` — New `spawnDustCloud(x, y)` (add near `spawnAsteroidExplosion`)

- [x] Compute `count = DUST_PARTICLE_COUNT_MIN + Math.floor(Math.random() * (DUST_PARTICLE_COUNT_MAX - DUST_PARTICLE_COUNT_MIN + 1))`.
- [x] Push `count` particles to `particles[]` each with: random angle, speed in `[DUST_SPEED_MIN, DUST_SPEED_MAX]`, life/maxLife in `[DUST_LIFE_MIN, DUST_LIFE_MAX]`, `type: 'dust'`, `color: DUST_COLOR`, `baseAlpha: DUST_ALPHA`.

---

### `asteroids.js` — Modified `checkCollisions()`

- [x] In the ship-bullets->asteroids loop, at top of collision-check body: add `if (a.cracking) continue;`.
- [x] **Normal** lethal branch: replace `asteroids = splitAsteroid(a, asteroids)` with `a.cracking = true; a.crackTimer = CRACK_ANIM_DURATION; playCrackSound();`. Keep all other calls unchanged (score, `spawnAsteroidExplosion`, `spawnAsteroidTrail`, `spawnKillFlashVFX`, `playAsteroidExplosion`, `triggerShake`).
- [x] **Crystal** lethal branch: same substitution.
- [x] **Iron lethal** (`hp === 1`) branch: same substitution.
- [x] Volatile and UFO branches: no change.

---

### `asteroids.js` — New `drawFractureLines(a, alpha)` (add above `drawAsteroid`)

- [x] Must be called inside `ctx.save()/translate(a.x,a.y)/rotate(a.angle)` block (asteroid-local space).
- [x] Guard: return early if `!a.fractureLines || a.fractureLines.length === 0 || alpha <= 0`.
- [x] Set `ctx.strokeStyle = '#FFFFFF'`, `ctx.lineWidth = 1`, `ctx.globalAlpha = alpha`.
- [x] For each `line` in `a.fractureLines`: `beginPath -> moveTo(line.p1.x, line.p1.y) -> lineTo(line.p2.x, line.p2.y) -> stroke()`.
- [x] Reset `ctx.globalAlpha = 1`.

---

### `asteroids.js` — New `drawCrackingAsteroid(a)` (add above `drawAsteroid`)

- [x] Called from inside `drawAsteroid`'s translated/rotated context.
- [x] Compute `progress = 1.0 - (a.crackTimer / CRACK_ANIM_DURATION)`.
- [x] Compute `flashRatio = CRACK_FLASH_DURATION / CRACK_ANIM_DURATION`.
- [x] Compute `fracAlpha`: `progress < flashRatio ? progress / flashRatio : 1.0`.
- [x] Compute `splitOffset`: `progress > flashRatio ? (CRACK_SPLIT_DISTANCE / 2) * ((progress - flashRatio) / (1.0 - flashRatio)) : 0`.
- [x] Get normal of `a.fractureLines[0]`: `dx = p2.x-p1.x`, `dy = p2.y-p1.y`, `len = Math.hypot(dx,dy)||1`, `nx = -dy/len`, `ny = dx/len`.
- [x] Determine `ctx.strokeStyle` by `a.type` (crystal->`'#00FFFF'`, iron->`'#AAAA44'`, volatile->`'#FF4400'`, normal/default->`'#fff'`).
- [x] Draw asteroid polygon outline twice: `ctx.save(); ctx.translate(+nx*splitOffset, +ny*splitOffset); (polygon path + stroke); ctx.restore()` and same for `-offset`.
- [x] Call `drawFractureLines(a, fracAlpha)` after both polygon draws.

---

### `asteroids.js` — Modified `drawAsteroid(a)`

- [x] After `ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle);` add: `if (a.cracking) { drawCrackingAsteroid(a); ctx.restore(); return; }`.
- [x] In the **iron** rendering branch: after the existing `ctx.stroke()`, add `if (a.hp < IRON_HP) { drawFractureLines(a, getIronFractureAlpha(a.hp)); }`.

---

### `asteroids.js` — Modified `drawParticles()`

- [x] Add `else if (p.type === 'dust')` case: `ctx.globalAlpha = p.baseAlpha * (p.life / p.maxLife); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 0.5, 0, Math.PI * 2); ctx.fill();`.

---

### `asteroids.js` — Modified `module.exports`

- [x] Add `generateFractureLines`, `getFractureLineCount`, `getIronFractureAlpha` to the exports object.
  - `AURA_IDLE_RADIUS = 20`, `AURA_ACTIVE_RADIUS = 35`
  - `AURA_IDLE_ALPHA = 0.04`, `AURA_ACTIVE_ALPHA = 0.12`
  - `AURA_THRUST_COLOR = '#00CCFF'`, `AURA_FIRE_COLOR = '#FF8800'`
  - `AURA_PULSE_HZ = 8`
  - `ACTIVITY_RISE_RATE = 3.0`  (= 0.05/frame × 60fps)
  - `ACTIVITY_DECAY_RATE = 1.2` (= 0.02/frame × 60fps)
  - `ACTIVITY_FIRE_ADD = 0.15`
  - `FLARE_LEN_MIN = 12`, `FLARE_LEN_MAX = 20`
  - `MUZZLE_FLASH_DURATION = 0.033` (2 frames ≈ 33 ms)
  - `FIRE_COLOR_DECAY_RATE = 2.4` (decays fire-orange blend ~0.04/frame × 60fps)
  - `THRUST_NOISE_FREQ = 300`, `THRUST_NOISE_GAIN = 0.03`
  - `FIRE_CLICK_FREQ = 2000`, `FIRE_CLICK_DURATION = 0.01`, `FIRE_CLICK_GAIN = 0.04`

### Module variables
- [x] Add `let thrustNoiseNode = null;` and `let thrustNoiseGain = null;` alongside `let thrustOsc = null;`

### New pure functions (add in the "Pure functions — exported" section)
- [x] `updateShipActivity(activity, thrusting, dt)`:
  - If `thrusting`: return `Math.min(1.0, activity + ACTIVITY_RISE_RATE * dt)`
  - Else: return `Math.max(0.0, activity - ACTIVITY_DECAY_RATE * dt)`
- [x] `addFireActivity(activity)`:
  - Return `Math.min(1.0, activity + ACTIVITY_FIRE_ADD)`

### `createShip()`
- [x] Add three fields to the returned object:
  - `activityLevel: 0.0`
  - `muzzleFlashTimer: 0.0`
  - `fireColorBlend: 0.0`

### `startThrustSound()`
- [x] After the sawtooth oscillator is started, create a looping bandpass noise layer:
  - `bufSize = Math.floor(audioCtx.sampleRate * 0.5)` buffer of white noise, `src.loop = true`
  - `BiquadFilterNode` type `bandpass`, `frequency.value = THRUST_NOISE_FREQ`
  - `GainNode` `gain.value = THRUST_NOISE_GAIN`
  - Chain: `src → filter → gain → audioCtx.destination`; `src.start()`
  - Assign to `thrustNoiseNode` / `thrustNoiseGain`

### `stopThrustSound()`
- [x] After stopping `thrustOsc`, also `try { thrustNoiseNode.stop(); } catch(_) {}` and null both `thrustNoiseNode` and `thrustNoiseGain`

### `playFireSound()`
- [x] After the existing `playTone(800, ...)` call, add: `playTone(FIRE_CLICK_FREQ, 'triangle', FIRE_CLICK_DURATION, FIRE_CLICK_GAIN)`

### `updateShip(dt)`
- [x] After `ship.thrusting` is set, call:
  `ship.activityLevel = updateShipActivity(ship.activityLevel, ship.thrusting, dt);`
- [x] Decay fire color blend every frame:
  `ship.fireColorBlend = Math.max(0, ship.fireColorBlend - FIRE_COLOR_DECAY_RATE * dt);`
- [x] Decrement muzzle flash timer every frame:
  `ship.muzzleFlashTimer = Math.max(0, ship.muzzleFlashTimer - dt);`
- [x] When a bullet is fired (inside the `if (keys['Space'] && !spaceWasDown)` branch, after `bullets.push(...)`):
  ```js
  ship.activityLevel = addFireActivity(ship.activityLevel);
  ship.fireColorBlend = Math.min(1.0, ship.fireColorBlend + ACTIVITY_FIRE_ADD);
  ship.muzzleFlashTimer = MUZZLE_FLASH_DURATION;
  ```

### New draw functions (add before `drawShip`)

- [x] `drawShipAura(s)`:
  - Compute `r = AURA_IDLE_RADIUS + (AURA_ACTIVE_RADIUS - AURA_IDLE_RADIUS) * s.activityLevel`
  - Compute `baseAlpha = AURA_IDLE_ALPHA + (AURA_ACTIVE_ALPHA - AURA_IDLE_ALPHA) * s.activityLevel`
  - Compute `color`: lerp hex string from white `'#FFFFFF'` toward `AURA_THRUST_COLOR` when `s.thrusting`, then blend toward `AURA_FIRE_COLOR` by `s.fireColorBlend`. Use simple channel arithmetic (not CSS lerp magic — just compute R/G/B integers and format as `#RRGGBB`).
  - During invincibility (`s.invincibleTimer > 0`): override `baseAlpha` to pulse: `baseAlpha = (Math.floor(blinkTimer * AURA_PULSE_HZ * 2) % 2 === 0) ? AURA_ACTIVE_ALPHA : 0`; override `color = '#FFFFFF'`
  - Draw 3 filled arcs at `(s.x, s.y)` using direct `ctx.arc` calls (no Path2D):
    - Outermost: radius `r`, `ctx.globalAlpha = baseAlpha * 0.3`
    - Middle: radius `r * 0.66`, `ctx.globalAlpha = baseAlpha * 0.6`
    - Innermost: radius `r * 0.33`, `ctx.globalAlpha = baseAlpha * 1.0`
  - Reset `ctx.globalAlpha = 1` after

- [x] `drawThrustFlare(s)`:
  - Only draw if `s.thrusting`
  - Compute `flareLen = FLARE_LEN_MIN + Math.random() * (FLARE_LEN_MAX - FLARE_LEN_MIN)`
  - In ship-local rotated frame (ctx already translated + rotated by `drawShip`):
    - Base vertex: near `(-SHIP_SIZE * 0.4, 0)`; jitter each vertex ±2px via `(Math.random() * 4 - 2)`
    - 4-segment gradient: white→yellow→orange→red tip
    - Draw 4 connected line segments with `lineWidth` decreasing 3→1 px, colors `['#FFFFFF','#FFDD00','#FF6600','#FF2200']`
    - Or draw as single filled polygon (4 vertices: top-left, top-right near base → tip)

- [x] `drawMuzzleFlash(s)`:
  - Only draw if `s.muzzleFlashTimer > 0`
  - In ship-local rotated frame (ctx already translated + rotated):
    - `halfSize = s.muzzleFlashTimer > MUZZLE_FLASH_DURATION * 0.5 ? 4 : 2` (half of 8px / 4px)
    - `alpha = s.muzzleFlashTimer / MUZZLE_FLASH_DURATION`
    - At nose (`SHIP_SIZE, 0`): draw two overlapping thin filled triangles (plus rotated 45°):
      - Triangle 1 (vertical diamond): (nx, ny-halfSize), (nx+halfSize, ny), (nx, ny+halfSize), (nx-halfSize, ny) — use two triangles
      - Triangle 2 (diagonal diamond): same shape rotated 45°
    - `ctx.fillStyle = '#FFFFFF'`, `ctx.globalAlpha = alpha`
    - Reset `ctx.globalAlpha = 1`

### `drawGame()`
- [x] Before the `if (ship && !ship.dead) { ... drawShip(ship) }` block, add:
  ```js
  if (ship && !ship.dead) drawShipAura(ship);
  ```
  This ensures the aura is always drawn (doesn't blink with the ship polygon).

### `drawShip(s)`
- [x] After `ctx.rotate(s.angle)`, add a call to `drawThrustFlare(s)` (draws in local frame, before hull)
- [x] **Remove** the existing thrust flicker block:
  ```js
  // DELETE THIS:
  if (s.thrusting && Math.random() < 0.7) {
      ctx.beginPath();
      ...
      ctx.stroke();
  }
  ```
- [x] After the hull `ctx.stroke()` and `ctx.closePath()`, add a call to `drawMuzzleFlash(s)`

### `module.exports`
- [x] Add `updateShipActivity` and `addFireActivity` to the exports object

## Audit Fixes (post-implementation)

- [x] `updateShipActivity`: added `Number.isFinite` guard — null/undefined treated as 0
- [x] `addFireActivity`: added `Number.isFinite` guard + lower-bound clamp (`Math.max(0.0, ...)`) — fixes latent bug where negative input produced sub-zero result
- [x] Suite 28: added OOB low/high, null, undefined, and negative-dt edge-case tests (5 new tests)
- [x] Suite 29: added null, undefined, OOB low, and OOB high edge-case tests (4 new tests)
- [x] All 206 tests passing
