# Feature 006 — Chromatic Kill Flash — Implementation Plan

## `asteroids.js`

### 1. Constants — append after the Feature 005 block (~line 95)
- [x] Add `KILL_FLASH_PALETTE` array: `['#FF004D','#00FFCE','#FFD700','#FF6EFF','#29ADFF','#00FF44','#FF7744','#FFFFFF']`.
- [x] Add `KILL_FLASH_RING_DURATION = 0.35`.
- [x] Add `KILL_FLASH_RADIUS_LARGE = 160`, `KILL_FLASH_RADIUS_MEDIUM = 120`, `KILL_FLASH_RADIUS_SMALL = 80`, `KILL_FLASH_RADIUS_UFO = 100`.
- [x] Add `KILL_FLASH_LINE_WIDTH_START = 3`, `KILL_FLASH_LINE_WIDTH_END = 0.5`.
- [x] Add `AFTERIMAGE_HOLD = 0.1`, `AFTERIMAGE_SHRINK = 0.25`, `AFTERIMAGE_ALPHA_START = 0.9`.
- [x] Add `KILL_FLASH_COMBO_WINDOW = 0.3`, `KILL_FLASH_COMBO_STEP = 0.10`, `KILL_FLASH_COMBO_MAX = 0.50`.
- [x] Add `KILL_FLASH_MAX_RINGS = 30`, `KILL_FLASH_MAX_LINES = 60`.
- [x] Add `KILL_FLASH_PING_FREQ_MIN = 800`, `KILL_FLASH_PING_FREQ_MAX = 1600`, `KILL_FLASH_PING_DURATION = 0.035`, `KILL_FLASH_PING_GAIN = 0.08`.

### 2. Mutable state — append after existing globals block
- [x] Add `let killFlashRings = [];`
- [x] Add `let afterimageLines = [];`
- [x] Add `let killComboTimer = 0;`
- [x] Add `let killComboBonus = 0;`

### 3. Pure functions (exported) — add in the pure-functions section, before `wrapPosition`'s comment block
- [x] `getKillFlashColor(roll)`: Returns `KILL_FLASH_PALETTE[Math.floor(roll * KILL_FLASH_PALETTE.length)]`.
- [x] `getKillFlashBaseRadius(sizeIndex)`: Returns `KILL_FLASH_RADIUS_LARGE` (160) if `sizeIndex === 0`, `KILL_FLASH_RADIUS_MEDIUM` (120) if `sizeIndex === 1`, `KILL_FLASH_RADIUS_SMALL` (80) if `sizeIndex === 2`, else `KILL_FLASH_RADIUS_UFO` (100).
- [x] `getKillFlashBonusRadius(baseRadius, comboBonus)`: Returns `baseRadius * (1 + Math.min(comboBonus, KILL_FLASH_COMBO_MAX))`.
- [x] `getNextComboBonus(currentBonus, comboTimer)`: If `comboTimer > 0` return `Math.min(currentBonus + KILL_FLASH_COMBO_STEP, KILL_FLASH_COMBO_MAX)`; else return `0`.

### 4. Audio — add after `playIronHit()`
- [x] `playKillFlashPing()`: Calls `playTone(KILL_FLASH_PING_FREQ_MIN + Math.random() * (KILL_FLASH_PING_FREQ_MAX - KILL_FLASH_PING_FREQ_MIN), 'sine', KILL_FLASH_PING_DURATION, KILL_FLASH_PING_GAIN)`.

### 5. VFX helper — `makeUFOVerts()` — add near UFO section
- [x] `makeUFOVerts()`: Returns 8 world-space-relative `{x, y}` points approximating the UFO hull: `Math.cos(i/8 * 2π) * 20, Math.sin(i/8 * 2π) * 8 + 4` for i in [0..7]. Used as stand-in verts for UFO afterimage.

### 6. VFX spawn functions — add after trail helpers
- [x] `spawnKillFlashRing(x, y, radius, color)`: Pushes `{ x, y, maxRadius: radius, elapsed: 0, color }` to `killFlashRings`. If `killFlashRings.length > KILL_FLASH_MAX_RINGS`, splice index 0 (remove oldest).
- [x] `spawnAfterimageLines(x, y, angle, verts, color)`: 
  - If `verts` is null/empty, return early.
  - Compute `cosA = Math.cos(angle)`, `sinA = Math.sin(angle)`.
  - Convert each `verts[i]` to world-space: `wx = x + cosA*v.x - sinA*v.y`, `wy = y + sinA*v.x + cosA*v.y`.
  - For each consecutive pair `(i, (i+1) % verts.length)`, push `{ x1, y1, x2, y2, cx: x, cy: y, timer: 0, color }` to `afterimageLines`.
  - After all pushes: `while (afterimageLines.length > KILL_FLASH_MAX_LINES) afterimageLines.shift()`.
- [x] `spawnKillFlashVFX(x, y, sizeIndex, verts, angle)`:
  1. `const color = getKillFlashColor(Math.random())`.
  2. `killComboBonus = getNextComboBonus(killComboBonus, killComboTimer)`.
  3. `killComboTimer = KILL_FLASH_COMBO_WINDOW`.
  4. `const radius = getKillFlashBonusRadius(getKillFlashBaseRadius(sizeIndex), killComboBonus)`.
  5. `spawnKillFlashRing(x, y, radius, color)`.
  6. `spawnAfterimageLines(x, y, angle, verts, color)`.
  7. `playKillFlashPing()`.

### 7. Update functions — add after `updateExplosionRings(dt)`
- [x] `updateKillFlashVFX(dt)`:
  - `killComboTimer = Math.max(0, killComboTimer - dt)`.
  - `if (killComboTimer === 0) killComboBonus = 0`.
  - Iterate `killFlashRings` backwards: `ring.elapsed += dt`; splice if `ring.elapsed >= KILL_FLASH_RING_DURATION`.
  - Iterate `afterimageLines` backwards: `line.timer += dt`; splice if `line.timer >= AFTERIMAGE_HOLD + AFTERIMAGE_SHRINK`.

### 8. Draw functions — add after `drawExplosionRings()`
- [x] `drawKillFlashRings()`: For each ring:
  - `const t = ring.elapsed / ring_duration` (use `KILL_FLASH_RING_DURATION`).
  - `ctx.globalAlpha = Math.max(0, 1.0 - t)`.
  - `ctx.strokeStyle = ring.color`.
  - `ctx.lineWidth = KILL_FLASH_LINE_WIDTH_START + (KILL_FLASH_LINE_WIDTH_END - KILL_FLASH_LINE_WIDTH_START) * t`.
  - `ctx.beginPath(); ctx.arc(ring.x, ring.y, Math.max(0.1, ring.maxRadius * t), 0, Math.PI * 2); ctx.stroke()`.
  - Reset `ctx.globalAlpha = 1`.
- [x] `drawAfterimageLines()`: For each line:
  - If `line.timer < AFTERIMAGE_HOLD`: draw endpoints `(x1,y1)→(x2,y2)` at alpha `AFTERIMAGE_ALPHA_START`.
  - Else: `const shrinkT = Math.min(1, (line.timer - AFTERIMAGE_HOLD) / AFTERIMAGE_SHRINK)`. Lerp each endpoint toward `(cx,cy)` by `shrinkT`. Alpha = `AFTERIMAGE_ALPHA_START * (1 - shrinkT)`.
  - Draw with `lineWidth 2`, `strokeStyle line.color`, using `ctx.globalAlpha`.
  - Reset `ctx.globalAlpha = 1`.

### 9. Destruction hooks — `checkCollisions()`
- [x] **Normal asteroid branch**: After `spawnAsteroidTrail(...)`, add `spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle)`.
- [x] **Crystal asteroid branch**: After `spawnAsteroidTrail(...)`, add `spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle)`.
- [x] **Iron asteroid final-hit branch**: After `spawnAsteroidTrail(...)`, add `spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle)`.
- [x] **Volatile asteroid branch**: After `spawnVolatileExplosionVFX(...)`, add `spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle)`.
- [x] **UFO kill branch** (ship bullet → UFO): After `spawnUFODestructionTrail(...)`, add `spawnKillFlashVFX(ufo.x, ufo.y, null, makeUFOVerts(), 0)`.

### 10. Destruction hooks — `handleVolatileChainExplosion()`
- [x] For each chained asteroid `a` inside the `while` loop: After `spawnAsteroidTrail(a.x, a.y, a.sizeIndex)`, add `spawnKillFlashVFX(a.x, a.y, a.sizeIndex, a.verts, a.angle)`.
- [x] For the UFO inside the AOE check: After `spawnUFODestructionTrail(...)`, add `spawnKillFlashVFX(ufo.x, ufo.y, null, makeUFOVerts(), 0)`.

### 11. `update()` — insert after `updateExplosionRings(dt)`
- [x] Add `updateKillFlashVFX(dt);`.

### 12. `drawGame()` — insert just before `drawHUD()`
- [x] Add `drawKillFlashRings();` and `drawAfterimageLines();`.

### 13. `startGame()` — reset new state
- [x] Add `killFlashRings = []; afterimageLines = []; killComboTimer = 0; killComboBonus = 0;`.

### 14. `resetAttract()` — reset new state
- [x] Add `killFlashRings = []; afterimageLines = []; killComboTimer = 0; killComboBonus = 0;`.

### 15. `module.exports` — add new pure functions
- [x] Append `getKillFlashColor`, `getKillFlashBaseRadius`, `getKillFlashBonusRadius`, `getNextComboBonus` to the exports object.
