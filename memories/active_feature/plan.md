# Feature 007: Ship Reactive Glow and Aura — Implementation Plan

## `asteroids.js`

### Constants
- [x] Add `Feature 007` constants block after the Feature 006 block:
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
