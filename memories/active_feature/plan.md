# Feature 010 — Chain Lightning Weapon: Implementation Plan

---

## `asteroids.js`

### 1. Constants (new block after Feature 009 constants)
- [ ] Add `// Feature 010 — Chain Lightning Weapon` constant block:
  - `LIGHTNING_CHARGE_MAX = 100`
  - `LIGHTNING_CHARGE_PER_KILL = 10`
  - `LIGHTNING_FIRST_RANGE = 250`
  - `LIGHTNING_CHAIN_RANGE = 150`
  - `LIGHTNING_MAX_CHAINS = 5`
  - `LIGHTNING_BOLT_DURATION = 0.3`
  - `LIGHTNING_BOLT_FADE_START = 0.2`     // bolt starts fading at t=0.2
  - `LIGHTNING_CHAIN_STAGGER = 0.05`      // seconds between each link appearing
  - `LIGHTNING_HARMLESS_LENGTH = 80`
  - `LIGHTNING_VERT_COUNT_MIN = 6`
  - `LIGHTNING_VERT_COUNT_MAX = 10`
  - `LIGHTNING_JITTER = 12`              // ±px perpendicular displacement
  - `LIGHTNING_REGEN_FRAMES = 2`         // regenerate verts every N frames
  - `LIGHTNING_NODE_RADIUS = 6`
  - `LIGHTNING_NODE_DURATION = 0.15`
  - `LIGHTNING_PRIMARY_LINE_WIDTH = 2`
  - `LIGHTNING_FORK_LINE_WIDTH = 1`
  - `LIGHTNING_FORK_CHANCE = 0.4`
  - `LIGHTNING_FORK_LENGTH_MIN = 15`
  - `LIGHTNING_FORK_LENGTH_MAX = 25`
  - `LIGHTNING_FIRE_NOISE_DURATION = 0.2`
  - `LIGHTNING_FIRE_NOISE_GAIN = 0.08`
  - `LIGHTNING_FIRE_SWEEP_GAIN = 0.05`
  - `LIGHTNING_FIRE_SWEEP_START = 3000`
  - `LIGHTNING_FIRE_SWEEP_END = 800`
  - `LIGHTNING_SNAP_FREQ = 2000`
  - `LIGHTNING_SNAP_DURATION = 0.015`
  - `LIGHTNING_SNAP_GAIN = 0.04`
  - `LIGHTNING_HARMLESS_NOISE_DURATION = 0.08`
  - `LIGHTNING_HARMLESS_NOISE_GAIN = 0.04`
  - `LIGHTNING_HUD_WIDTH = 8`
  - `LIGHTNING_HUD_HEIGHT = 80`
  - `LIGHTNING_HUD_PULSE_HZ = 3`

### 2. Mutable state section
- [ ] Add `let lightningBolts = [];`
- [ ] Add `let lightningNodes = [];`
- [ ] Add `let eWasDown = false;`

### 3. Audio functions (new, alongside existing play* functions)
- [ ] Add `playLightningFireSound()`:
  - `playNoiseBurst(LIGHTNING_FIRE_NOISE_DURATION, LIGHTNING_FIRE_NOISE_GAIN)`
  - Plus: create oscillator with `linearRampToValueAtTime` sweep from `LIGHTNING_FIRE_SWEEP_START` to `LIGHTNING_FIRE_SWEEP_END` over `LIGHTNING_FIRE_NOISE_DURATION`, gain `LIGHTNING_FIRE_SWEEP_GAIN`
- [ ] Add `playLightningSnapSound(delaySeconds)`:
  - `setTimeout(() => playTone(LIGHTNING_SNAP_FREQ, 'square', LIGHTNING_SNAP_DURATION, LIGHTNING_SNAP_GAIN), delaySeconds * 1000)`
- [ ] Add `playLightningHarmlessSound()`:
  - `playNoiseBurst(LIGHTNING_HARMLESS_NOISE_DURATION, LIGHTNING_HARMLESS_NOISE_GAIN)`

### 4. Pure functions (new, in the exported pure functions section)

- [ ] Add `getLightningChargeAfterKill(currentCharge, inGame)`:
  ```
  if (!inGame) return currentCharge;
  return Math.min(currentCharge + LIGHTNING_CHARGE_PER_KILL, LIGHTNING_CHARGE_MAX);
  ```

- [ ] Add `calcLightningJaggedVerts(sx, sy, tx, ty, count)`:
  - Compute perpendicular unit vector to (tx-sx, ty-sy)
  - Generate `count` vertices evenly spaced along line, each displaced ±LIGHTNING_JITTER in perpendicular direction (Math.random)
  - Returns `[{x, y}]` — does NOT include src or tgt endpoints

- [ ] Add `canFireLightning(charge, shipDead, inGame)`:
  ```
  return inGame && !shipDead && charge >= LIGHTNING_CHARGE_MAX;
  ```

- [ ] Add `findLightningTargets(shipX, shipY, asteroidsArr, ufoOrNull, firstRange, chainRange, maxChains)`:
  - Build a combined candidate list: all asteroids (with `{x, y, isUFO: false, ref}`) + UFO if present (`{x, y, isUFO: true, ref}`)
  - Step 1: find nearest candidate within `firstRange` of ship; if none, return `[]`
  - Step 2: greedily chain from last target: find nearest unchained candidate within `chainRange` of last target
  - Repeat up to `maxChains` total targets
  - Returns ordered array of `{x, y, isUFO, ref}`
  - Notes: candidate `x/y` from asteroid `.x/.y`; UFO from `ufoOrNull.x/y`; no same-object twice

### 5. `createShip()` — add `lightningCharge: 0` to returned object

### 6. `startGame()` — after existing resets, add:
- [ ] `lightningBolts = [];`
- [ ] `lightningNodes = [];`
- [ ] `eWasDown = false;`

### 7. `resetAttract()` — after existing resets, add:
- [ ] `lightningBolts = [];`
- [ ] `lightningNodes = [];`
- [ ] `eWasDown = false;`

### 8. New game logic function: `fireLightning()`
- [ ] Compute ship nose: `const sx = ship.x + Math.cos(ship.angle) * SHIP_SIZE; const sy = ...`
- [ ] Call `findLightningTargets(ship.x, ship.y, asteroids, ufo, LIGHTNING_FIRST_RANGE, LIGHTNING_CHAIN_RANGE, LIGHTNING_MAX_CHAINS)`
- [ ] Set `ship.lightningCharge = 0`
- [ ] If no targets: spawn harmless arc bolt entry (single vanity link from ship nose at `ship.angle` direction, 80px, no target), `playLightningHarmlessSound()`, return
- [ ] For each target (index `i`):
  1. If target is asteroid: `score += getTypedAsteroidScore(a.sizeIndex, a.type)`, spawn particles/VFX (reuse existing helpers: `spawnAsteroidExplosion`, `spawnAsteroidTrail`, `spawnKillFlashVFX`, `triggerShake`), call `asteroids = splitAsteroid(a, asteroids)` (handles removal + children). For iron at any HP, force-destroy (skip hp > 1 guard; override score to `getTypedAsteroidScore`).
  2. If target is UFO: `score += getUFOScore(ufo.size)`, spawn UFO VFX (`spawnAsteroidExplosion`, `spawnUFODestructionTrail`, `spawnKillFlashVFX`), `stopSaucerSound()`, `ufo = null`, reset `ufoSpawnTimer`
  3. `ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true)`
  4. `playLightningSnapSound(i * LIGHTNING_CHAIN_STAGGER)`
- [ ] Build `links` array for visual: index 0 = ship-nose → target[0]; index k = target[k-1] → target[k]
  - Each link: `{ src: {x,y}, tgt: {x,y}, verts: calcLightningJaggedVerts(...initial...), visibleAt: i * LIGHTNING_CHAIN_STAGGER }`
- [ ] Push to `lightningBolts`: `{ links, elapsed: 0, maxTime: LIGHTNING_BOLT_DURATION, frameCount: 0 }`
- [ ] Push to `lightningNodes`: one per target `{ x: tgt.x, y: tgt.y, life: LIGHTNING_NODE_DURATION, maxLife: LIGHTNING_NODE_DURATION }`
- [ ] `playLightningFireSound()`

### 9. New update functions

- [ ] Add `updateLightningBolts(dt)`:
  - For each bolt: `bolt.elapsed += dt`, `bolt.frameCount++`
  - On `bolt.frameCount % LIGHTNING_REGEN_FRAMES === 0`: regenerate `link.verts` for each active link using `calcLightningJaggedVerts`
  - Remove bolts where `bolt.elapsed >= bolt.maxTime`

- [ ] Add `updateLightningNodes(dt)`:
  - Decrement `node.life -= dt` for each node
  - Filter out nodes where `node.life <= 0`

### 10. `updateShip()` — after existing `spaceWasDown` block, add:
```js
if (keys['KeyE'] && !eWasDown) {
    if (canFireLightning(ship.lightningCharge, ship.dead, gameState === 'GAME')) {
        fireLightning();
    }
}
eWasDown = !!keys['KeyE'];
```

### 11. `update()` — in GAME block alongside existing update calls, add:
- [ ] `updateLightningBolts(dt);`
- [ ] `updateLightningNodes(dt);`

### 12. Charge accumulation — `checkCollisions()`
- [ ] After each `score +=` line in an asteroid kill path, add:
  `if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);`
- [ ] After the UFO kill `score +=`, add the same

### 13. Charge accumulation — `handleVolatileChainExplosion()`
- [ ] After each `score +=` line inside the while-loop asteroid loop, add:
  `if (ship) ship.lightningCharge = getLightningChargeAfterKill(ship.lightningCharge, true);`
- [ ] After the UFO kill `score +=`, add the same

### 14. New draw functions

- [ ] Add `drawLightningBolts()`:
  - For each `bolt` in `lightningBolts`:
    - Compute `globalAlpha`: `1.0` before `LIGHTNING_BOLT_FADE_START`; ramps to 0 after
    - For each `link` where `bolt.elapsed >= link.visibleAt`:
      - Draw jagged polyline src → verts[0] → … → verts[n-1] → tgt; `lineWidth = LIGHTNING_PRIMARY_LINE_WIDTH`, `strokeStyle = '#00FFFF'`
      - For each segment in the polyline: 40% chance draw a fork: pick midpoint + small perpendicular offset for 3 verts; `lineWidth = LIGHTNING_FORK_LINE_WIDTH`, `strokeStyle = '#4488FF'`, `globalAlpha *= 0.5`
  - Reset `globalAlpha = 1`

- [ ] Add `drawLightningNodes()`:
  - For each `node` in `lightningNodes`:
    - `t = node.life / node.maxLife` (1.0 → 0)
    - `radius = LIGHTNING_NODE_RADIUS * t`
    - `alpha = t`
    - Draw filled white circle at `(node.x, node.y)` radius `radius`
  - Reset `globalAlpha = 1`

- [ ] Add `drawLightningChargeBar()`:
  - Position: `bx = WIDTH - 20`, `by = HEIGHT / 2 - LIGHTNING_HUD_HEIGHT / 2`
  - Border: 1px white rect `(bx - 1, by - 1, LIGHTNING_HUD_WIDTH + 2, LIGHTNING_HUD_HEIGHT + 2)`
  - Background: `#002244` fill, `(bx, by, LIGHTNING_HUD_WIDTH, LIGHTNING_HUD_HEIGHT)`
  - Fill height: `fillH = (ship.lightningCharge / LIGHTNING_CHARGE_MAX) * LIGHTNING_HUD_HEIGHT`
  - Fill gradient (re-compute each frame): `createLinearGradient` from `by + LIGHTNING_HUD_HEIGHT` to `by`; stop 0 `#002244`, stop 0.5 `#00CCFF`, stop 1.0 `#FFFFFF`
  - Draw fill rect at `(bx, by + LIGHTNING_HUD_HEIGHT - fillH, LIGHTNING_HUD_WIDTH, fillH)`
  - If `ship.lightningCharge >= LIGHTNING_CHARGE_MAX`: pulse `globalAlpha` at `0.7 + 0.3 * (0.5 + 0.5 * Math.sin(blinkTimer * 2 * Math.PI * LIGHTNING_HUD_PULSE_HZ))`; draw full bar again in white overlay

### 15. `drawGame()` — after `drawAfterimageLines()`, before `drawHUD()`, add:
- [ ] `drawLightningBolts();`
- [ ] `drawLightningNodes();`

### 16. `drawHUD()` — at end, before closing, add:
- [ ] `if (ship && !ship.dead) drawLightningChargeBar();`

### 17. `module.exports` — add to the export object:
- [ ] `getLightningChargeAfterKill`
- [ ] `calcLightningJaggedVerts`
- [ ] `canFireLightning`
- [ ] `findLightningTargets`
