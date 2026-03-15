# Feature 005 — Special Asteroid Types: Implementation Plan

---

## `asteroids.js` — Constants (top of file)

- [ ] Add `const CRYSTAL_SPEED_MULT = 1.2;`
- [ ] Add `const IRON_SPEED_MULT = 0.8;`
- [ ] Add `const VOLATILE_AOE_RADIUS = 120;`
- [ ] Add `const IRON_HP = 3;`
- [ ] Add `const IRON_FLASH_DURATION = 0.05;`
- [ ] Add `const IRON_SPARK_COUNT = 8;`
- [ ] Add `const IRON_SPARK_SPEED_MIN = 80;`
- [ ] Add `const IRON_SPARK_SPEED_MAX = 150;`
- [ ] Add `const IRON_SPARK_LIFE = 0.2;`
- [ ] Add `const VOLATILE_PARTICLE_COUNT = 40;`
- [ ] Add `const CRYSTAL_TYPE_CHANCE = 0.10;`
- [ ] Add `const VOLATILE_TYPE_CHANCE = 0.10;`
- [ ] Add `const IRON_TYPE_CHANCE = 0.05;`
- [ ] Add `const SPECIAL_TYPES_MIN_WAVE = 3;`
- [ ] Add `const CRYSTAL_SCORE_MULT = 1.5;`
- [ ] Add `const VOLATILE_SCORE_MULT = 2.0;`
- [ ] Add `const IRON_SCORE_MULT = 2.0;`

---

## `asteroids.js` — Pure / Helper Functions

- [ ] Add `generateCrystalVerts(radius)`: bimodal alternating radii (even verts at `radius * 1.1`, odd at `radius * 0.55`), each offset by ±8% random jitter. Produces sharp, angular crystal silhouette.

- [ ] Modify `makeAsteroid(x, y, sizeIndex, vx, vy, type = 'normal')`:
  - Add `type` parameter with default `'normal'`.
  - After computing base speed, multiply: `* CRYSTAL_SPEED_MULT` (crystal), `* IRON_SPEED_MULT` (iron), `* 1.0` (others).
  - Call `generateCrystalVerts(radius)` for crystal type; otherwise use existing `generateAsteroidVerts(radius)`.
  - Add `hp` field: `IRON_HP` (3) if iron, `1` otherwise.
  - Add `flashTimer: 0` field (used for iron white-flash animation).
  - Add `type` field to returned object.

- [ ] Add pure function `assignAsteroidType(roll)`:
  - `roll < CRYSTAL_TYPE_CHANCE` → `'crystal'`
  - `roll < CRYSTAL_TYPE_CHANCE + VOLATILE_TYPE_CHANCE` → `'volatile'`
  - `roll < CRYSTAL_TYPE_CHANCE + VOLATILE_TYPE_CHANCE + IRON_TYPE_CHANCE` → `'iron'`
  - otherwise → `'normal'`

- [ ] Add pure function `getTypedAsteroidScore(sizeIndex, type)`:
  - `type === 'crystal'` → `ASTEROID_SCORE_VALUES[sizeIndex] * CRYSTAL_SCORE_MULT`
  - `type === 'volatile'` → `ASTEROID_SCORE_VALUES[sizeIndex] * VOLATILE_SCORE_MULT`
  - `type === 'iron'` → `ASTEROID_SCORE_VALUES[sizeIndex] * IRON_SCORE_MULT`
  - default → `ASTEROID_SCORE_VALUES[sizeIndex]`
  - Return as integer via `Math.round()`.

- [ ] `splitAsteroid(asteroid, asteroidsArr)` — **no logic change needed**. Children are created via `makeAsteroid(x, y, childIdx, vx, vy)` (no type arg), defaulting to `'normal'`. Confirm children inherit no special type.

---

## `asteroids.js` — Audio

- [ ] Add `playCrystalShatter()`: white noise through a BiquadFilter set to `'bandpass'`, `frequency = 3000`, `Q = 1.0`; gainVal `0.3`; duration `0.2s`; `exponentialRampToValueAtTime` fast decay.

- [ ] Add `playVolatileExplosion()`: sine wave at `80Hz`, `0.45` gain, `0.4s` duration with slow decay; `setTimeout(() => playNoiseBurst(0.1, 0.3), 100)` layered noise burst.

- [ ] Add `playIronHit()`: `playTone(800, 'square', 0.05, 0.35)`.

---

## `asteroids.js` — Particle / Visual Helpers

- [ ] Add `spawnIronSparks(x, y)`: push `IRON_SPARK_COUNT` (8) particles into `particles`; color `'#FFFF00'`; speed random in `[IRON_SPARK_SPEED_MIN, IRON_SPARK_SPEED_MAX]`; lifespan `IRON_SPARK_LIFE`; type `'spark'`.

- [ ] Add `spawnVolatileExplosionVFX(x, y)`: call `spawnExplosionRing(x, y, '#FF6600')`; push `VOLATILE_PARTICLE_COUNT` (40) particles; alternate colors `'#FF6600'` / `'#FF4400'`; speed `PARTICLE_SPEED_MIN`–`PARTICLE_SPEED_MAX`; lifespan `PARTICLE_LIFE`.

---

## `asteroids.js` — Spawn / Wave Logic

- [ ] Modify `spawnAsteroids(count, sizeIndex, shipX, shipY)`:
  - Per asteroid: if `level >= SPECIAL_TYPES_MIN_WAVE`, call `assignAsteroidType(Math.random())`, else `'normal'`.
  - Pass resulting `type` as 6th arg to `makeAsteroid(x, y, sizeIndex, undefined, undefined, type)`.

- [ ] `spawnAttractAsteroids()` — **no change**. Attract mode calls `makeAsteroid(x, y, 0)` with no type, defaulting to `'normal'`.

---

## `asteroids.js` — Update Loop

- [ ] Modify `updateAsteroidsList(dt)`: for each asteroid, add `a.flashTimer = Math.max(0, (a.flashTimer || 0) - dt)`.

---

## `asteroids.js` — Collision System

- [ ] Add `handleVolatileChainExplosion(originAsteroid)`:
  - Uses iterative queue + `Set` of destroyed asteroid references to prevent re-triggering.
  - Seed queue with `originAsteroid`.
  - Each iteration: find all `asteroids` entries (that are not in the visited Set) whose center is within `VOLATILE_AOE_RADIUS` of the current queue item's position.
  - For each victim found: award `getTypedAsteroidScore(victim.sizeIndex, victim.type)` to `score`; call `spawnAsteroidExplosion`, `spawnAsteroidTrail`, `triggerShake`; if victim is `'volatile'`, enqueue its position for further chain processing; add victim to visited Set.
  - After collecting all victims, set `asteroids = asteroids.filter(a => !visited.has(a))` (also remove origin).
  - Check `ufo`: if `circleCollide(ufo.x, ufo.y, 16, originAsteroid.x, originAsteroid.y, VOLATILE_AOE_RADIUS)`, destroy UFO (score, trail, stop saucer sound).
  - Check `ship`: if alive and not invincible and within `VOLATILE_AOE_RADIUS`, call `killShip()`.

- [ ] Modify `checkCollisions()` — bullet→asteroid hit block. After the existing `circleCollide` check, replace the single-path destruction logic with type dispatch:
  - **`'volatile'`**: call `handleVolatileChainExplosion(a)`; add `getTypedAsteroidScore(a.sizeIndex, 'volatile')` to `score`; `spawnVolatileExplosionVFX(a.x, a.y)`; `playVolatileExplosion()`; `triggerShake(SHAKE_LARGE)`; `bullets.splice(bi, 1)`; `hit = true`; `break`. (Note: `handleVolatileChainExplosion` removes the origin asteroid from `asteroids`.)
  - **`'iron'` with `a.hp > 1`**: `a.hp--`; `a.flashTimer = IRON_FLASH_DURATION`; `spawnIronSparks(a.x, a.y)`; `playIronHit()`; `triggerShake(SHAKE_SMALL)`; `bullets.splice(bi, 1)`; `hit = true`; `break`. (Asteroid NOT removed/split yet.)
  - **`'iron'` with `a.hp === 1`** (final hit): `score += getTypedAsteroidScore(a.sizeIndex, 'iron')`; `spawnAsteroidExplosion`; `spawnAsteroidTrail`; `playAsteroidExplosion()`; `triggerShake([SHAKE_LARGE, SHAKE_MEDIUM, SHAKE_SMALL][a.sizeIndex])`; `asteroids = splitAsteroid(a, asteroids)` (children are normal); `bullets.splice(bi, 1)`; `hit = true`; `break`.
  - **`'crystal'`**: `score += getTypedAsteroidScore(a.sizeIndex, 'crystal')`; `spawnAsteroidExplosion`; `spawnAsteroidTrail`; `playCrystalShatter()`; `triggerShake(...)`; `asteroids = splitAsteroid(a, asteroids)`; guaranteed `powerups.push(makePowerUp(a.x, a.y, types[...]))` (always, not conditional); `bullets.splice(bi, 1)`; `hit = true`; `break`.
  - **`'normal'` / default**: existing logic unchanged.

---

## `asteroids.js` — Rendering

- [ ] Modify `drawAsteroid(a)`:
  - **`'crystal'`**: `ctx.strokeStyle = '#00FFFF'`; `ctx.lineWidth = 2`; draw polygon. Then draw inner glow: `ctx.save(); ctx.scale(0.5, 0.5); ctx.globalAlpha = 0.2; ctx.strokeStyle = '#00FFFF'; ctx.beginPath(); ...(same verts); ctx.stroke(); ctx.restore();` Reset `globalAlpha = 1`.
  - **`'volatile'`**: compute pulse alpha: `0.6 + 0.2 * (0.5 + 0.5 * Math.sin(blinkTimer * 2 * Math.PI * 3))`; `ctx.globalAlpha = pulseAlpha`; `ctx.strokeStyle = '#FF4400'`; `ctx.lineWidth = 2`; draw polygon; reset `ctx.globalAlpha = 1`.
  - **`'iron'`**: `ctx.strokeStyle = (a.flashTimer > 0) ? '#FFFFFF' : '#AAAA44'`; `ctx.lineWidth = 3`; draw polygon.
  - **default (normal)**: existing `#fff`, lineWidth 2 — no change.

---

## `asteroids.js` — Exports

- [ ] Add `getTypedAsteroidScore` to `module.exports`.
- [ ] Add `assignAsteroidType` to `module.exports`.
