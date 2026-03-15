# Feature 009 — Bullet Ricochet Trails and Impact Sparks
## Implementation Plan

---

### `asteroids.js` — Constants

- [x] Add `// Feature 009 — Bullet Trail and Impact Sparks` block comment after Feature 008 constants.
- [x] `BULLET_TRAIL_SEG_LIFE = 0.2`
- [x] `BULLET_TRAIL_SEG_MAX = 8`
- [x] `BULLET_TRAIL_SEG_ALPHA_START = 0.6`
- [x] `BULLET_TRAIL_LINE_WIDTH = 1.5`
- [x] `BULLET_TRAIL_COLOR_PLAYER = '#00CCFF'`
- [x] `BULLET_TRAIL_COLOR_UFO = '#FF4444'`
- [x] `IMPACT_SPARK_COUNT = 8`
- [x] `IMPACT_SPARK_LIFE = 0.15`
- [x] `IMPACT_SPARK_SPEED_MIN = 100`
- [x] `IMPACT_SPARK_SPEED_MAX = 200`
- [x] `IMPACT_SPARK_LEN_MIN = 6`
- [x] `IMPACT_SPARK_LEN_MAX = 12`
- [x] `IMPACT_SPARK_CONE = Math.PI / 3`
- [x] `IMPACT_SPARK_COLOR_ASTEROID = '#FFD700'`
- [x] `IMPACT_SPARK_COLOR_UFO = '#44FF88'`
- [x] `IMPACT_SPARK_POOL_SIZE = 80`
- [x] `IMPACT_SPARK_WHITE_THRESHOLD = 0.016`
- [x] `IMPACT_TICK_DURATION = 0.015`
- [x] `IMPACT_TICK_GAIN = 0.05`
- [x] `IMPACT_TICK_FREQ_ASTEROID = 1800`
- [x] `IMPACT_TICK_FREQ_UFO = 2200`
- [x] `GRAZE_CHECK_MULT = 1.5`
- [x] `GRAZE_RING_LIFE = 0.2`
- [x] `GRAZE_RING_ASTEROID_EXTRA = 10`
- [x] `GRAZE_RING_SHIP_RADIUS = 25`
- [x] `GRAZE_RING_ASTEROID_ALPHA = 0.5`
- [x] `GRAZE_RING_SHIP_ALPHA = 0.3`
- [x] `GRAZE_COOLDOWN = 1.0`
- [x] `GRAZE_ZING_FREQ_START = 1000`
- [x] `GRAZE_ZING_FREQ_END = 2000`
- [x] `GRAZE_ZING_DURATION = 0.06`
- [x] `GRAZE_ZING_GAIN = 0.04`

---

### `asteroids.js` — Mutable State (add after `killComboBonus`)

- [x] `let impactSparks = [];`
- [x] `let impactSparksHead = 0;`
- [x] `let grazeGlows = [];`
- [x] `let grazeAsteroidCooldowns = new Map();`
- [x] `let orphanedBulletTrailSegs = [];`

---

### `asteroids.js` — Audio (add after `playSplitSound`)

- [x] Add `playImpactTick(freq)`: calls `playTone(freq, 'triangle', IMPACT_TICK_DURATION, IMPACT_TICK_GAIN)`.
- [x] Add `playGrazeZing()`: oscillator sweep from `GRAZE_ZING_FREQ_START` to `GRAZE_ZING_FREQ_END` over `GRAZE_ZING_DURATION` seconds at gain `GRAZE_ZING_GAIN`. Use `setValueAtTime` + `linearRampToValueAtTime` on `osc.frequency`.

---

### `asteroids.js` — Pure Functions (add after `getIronFractureAlpha`)

- [x] Add `getBulletTrailColor(isUFO, t)`:
  - Target hex: `isUFO ? '#FF4444' : '#00CCFF'`
  - Parse target into channel integers `{tr, tg, tb}`.
  - `r = Math.round(255 + (tr - 255) * t)` (same for g, b).
  - Return `'#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')`
  - **Export this function.**
- [x] Add `checkGraze(shipX, shipY, shipR, ax, ay, ar)`:
  - `const dist2 = (shipX - ax) ** 2 + (shipY - ay) ** 2`
  - Return `dist2 < (GRAZE_CHECK_MULT * ar) ** 2 && dist2 >= (shipR + ar) ** 2`
  - **Export this function.**

---

### `asteroids.js` — `init()` (extend existing)

- [x] Pre-allocate `impactSparks` pool: 80 objects `{x:0, y:0, vx:0, vy:0, life:0, maxLife:IMPACT_SPARK_LIFE, len:0, angle:0, isUFO:false}`.
- [x] Reset `impactSparksHead = 0`, `grazeGlows = []`, `grazeAsteroidCooldowns = new Map()`, `orphanedBulletTrailSegs = []`.

---

### `asteroids.js` — `startGame()` and `resetAttract()` (reset new state, both functions)

- [x] `impactSparks.forEach(s => { s.life = 0; })`
- [x] `impactSparksHead = 0`
- [x] `grazeGlows = []`
- [x] `grazeAsteroidCooldowns = new Map()`
- [x] `orphanedBulletTrailSegs = []`

---

### `asteroids.js` — `makeBulletTrailSegs()` (new helper, add before bullet-creation sites)

- [x] Returns array of 8 pre-allocated objects: `{x1:0, y1:0, x2:0, y2:0, life:0, maxLife:BULLET_TRAIL_SEG_LIFE, isUFO:false}`.

---

### `asteroids.js` — Bullet Creation Sites (add trail state to each new bullet)

- [x] Single-shot bullet (in `updateShip`): add `prevX: ship.x, prevY: ship.y, isUFO: false, trailSegs: makeBulletTrailSegs(), trailSegHead: 0` to the bullet object literal.
- [x] Spread-shot bullets: after `getSpreadShotBullets(...)` returns, map over result adding the same 5 fields. **Do NOT modify `getSpreadShotBullets` (pure, exported, tested).**
- [x] UFO bullet (in `updateUFO`): same 5 fields with `isUFO: true`.

---

### `asteroids.js` — `spawnImpactSparks(x, y, bvx, bvy, isUFO)` (new function)

- [x] `const baseAngle = Math.atan2(-bvy, -bvx)` (back-scatter direction from bullet velocity).
- [x] Loop `IMPACT_SPARK_COUNT` (8) times:
  - `const angle = baseAngle + (Math.random() - 0.5) * 2 * IMPACT_SPARK_CONE`
  - `const speed = IMPACT_SPARK_SPEED_MIN + Math.random() * (IMPACT_SPARK_SPEED_MAX - IMPACT_SPARK_SPEED_MIN)`
  - `const len = IMPACT_SPARK_LEN_MIN + Math.random() * (IMPACT_SPARK_LEN_MAX - IMPACT_SPARK_LEN_MIN)`
  - Ring-allocate: `const s = impactSparks[impactSparksHead % IMPACT_SPARK_POOL_SIZE]; impactSparksHead++;`
  - Set: `s.x=x; s.y=y; s.vx=Math.cos(angle)*speed; s.vy=Math.sin(angle)*speed; s.life=IMPACT_SPARK_LIFE; s.maxLife=IMPACT_SPARK_LIFE; s.len=len; s.angle=angle; s.isUFO=isUFO;`

---

### `asteroids.js` — `spawnGrazeGlow(ax, ay, ar, sx, sy)` (new function)

- [x] Push two descriptors into `grazeGlows[]`:
  - Asteroid ring: `{x:ax, y:ay, radius:ar+GRAZE_RING_ASTEROID_EXTRA, life:GRAZE_RING_LIFE, maxLife:GRAZE_RING_LIFE, maxAlpha:GRAZE_RING_ASTEROID_ALPHA}`
  - Ship ring: `{x:sx, y:sy, radius:GRAZE_RING_SHIP_RADIUS, life:GRAZE_RING_LIFE, maxLife:GRAZE_RING_LIFE, maxAlpha:GRAZE_RING_SHIP_ALPHA}`

---

### `asteroids.js` — `updateBulletsInGame(dt)` (extend existing)

- [x] BEFORE `bullets = updateBullets(bullets, dt)`: iterate `bullets`; for any `b` where `b.life - dt <= 0` (expiring this frame), push all segs with `seg.life > 0` into `orphanedBulletTrailSegs` (copy `isUFO` onto each seg).
- [x] AFTER `bullets = updateBullets(bullets, dt)`: for each surviving bullet `b`:
  - Write new segment: `const seg = b.trailSegs[b.trailSegHead % 8]; seg.x1=b.prevX; seg.y1=b.prevY; seg.x2=b.x; seg.y2=b.y; seg.life=BULLET_TRAIL_SEG_LIFE; seg.maxLife=BULLET_TRAIL_SEG_LIFE; seg.isUFO=b.isUFO; b.trailSegHead++;`
  - Update carry: `b.prevX = b.x; b.prevY = b.y;`
  - Age segs: `b.trailSegs.forEach(s => { if (s.life > 0) s.life -= dt; })`
- [x] Age orphans: `orphanedBulletTrailSegs = orphanedBulletTrailSegs.filter(s => { s.life -= dt; return s.life > 0; })`

---

### `asteroids.js` — `updateUFO(dt)` (extend, mirror of above for UFO bullets)

- [x] Apply orphan-collection, segment-write, prevX/prevY update, and trail-aging logic around `ufo.bullets = updateBullets(ufo.bullets, dt)`.

---

### `asteroids.js` — `updateImpactSparks(dt)` (new function)

- [x] For each `s` in `impactSparks` where `s.life > 0`: `s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;`

---

### `asteroids.js` — `updateGrazeGlows(dt)` (new function)

- [x] `grazeGlows.forEach(g => { g.life -= dt; })`
- [x] `grazeGlows = grazeGlows.filter(g => g.life > 0);`

---

### `asteroids.js` — `checkShipGraze(dt)` (new function)

- [x] Guard: return immediately if `!ship || ship.dead || ship.invincibleTimer > 0 || attractMode`.
- [x] Tick cooldowns: `grazeAsteroidCooldowns.forEach((t, id) => { const next = t - dt; if (next <= 0) grazeAsteroidCooldowns.delete(id); else grazeAsteroidCooldowns.set(id, next); })`
- [x] For each `a` in `asteroids`:
  - Skip if `a.cracking` or `grazeAsteroidCooldowns.has(a.id)`.
  - `if (checkGraze(ship.x, ship.y, SHIP_SIZE * 0.5, a.x, a.y, a.radius * 0.85))`:
    - `spawnGrazeGlow(a.x, a.y, a.radius, ship.x, ship.y)`
    - `playGrazeZing()`
    - `grazeAsteroidCooldowns.set(a.id, GRAZE_COOLDOWN)`

---

### `asteroids.js` — `update(dt)` (extend)

- [x] After `updateKillFlashVFX(dt)`, add: `updateImpactSparks(dt); updateGrazeGlows(dt); checkShipGraze(dt);`

---

### `asteroids.js` — `checkCollisions()` (extend all 6 bullet-hit branches)

For each of the 5 asteroid branches (volatile, iron-partial, iron-final, crystal, normal) and the UFO branch:
- [x] Compute impact midpoint before the splice: `const impX = (b.x + a.x) / 2; const impY = (b.y + a.y) / 2;` (use `ufo.x`/`ufo.y` in UFO branch).
- [x] Call `spawnImpactSparks(impX, impY, b.vx, b.vy, false)` for asteroid branches; `spawnImpactSparks(impX, impY, b.vx, b.vy, true)` for UFO branch.
- [x] Call `playImpactTick(IMPACT_TICK_FREQ_ASTEROID)` for asteroid branches; `playImpactTick(IMPACT_TICK_FREQ_UFO)` for UFO branch.
- [x] Both calls go BEFORE `bullets.splice(bi, 1)`.

---

### `asteroids.js` — `drawGame()` (insert new draw calls)

- [x] Call `drawBulletTrailSegs()` after `drawExplosionRings()`, before the asteroid `for` loop.
- [x] Call `drawGrazeGlows()` after UFO bullets are drawn, before `drawParticles()`.
- [x] Call `drawImpactSparks()` after `drawParticles()`, before the powerups `for` loop.

---

### `asteroids.js` — `drawBulletTrailSegs()` (new draw function)

- [x] Collect all segments: iterate `bullets`, `(ufo ? ufo.bullets : [])`, and `orphanedBulletTrailSegs`; for each source, iterate `.trailSegs` (or direct array for orphans).
- [x] Save/restore `ctx` around the whole function.
- [x] For each seg where `seg.life > 0`:
  - `const t = 1 - (seg.life / seg.maxLife)` (0 = fresh/white, 1 = full target color)
  - `const color = getBulletTrailColor(seg.isUFO, t)`
  - `ctx.globalAlpha = (seg.life / seg.maxLife) * BULLET_TRAIL_SEG_ALPHA_START`
  - `ctx.strokeStyle = color; ctx.lineWidth = BULLET_TRAIL_LINE_WIDTH`
  - `ctx.beginPath(); ctx.moveTo(seg.x1, seg.y1); ctx.lineTo(seg.x2, seg.y2); ctx.stroke()`

---

### `asteroids.js` — `drawImpactSparks()` (new draw function)

- [x] `ctx.save(); ctx.lineWidth = 1;`
- [x] For each `s` in `impactSparks` where `s.life > 0`:
  - `const isWhite = s.life >= s.maxLife - IMPACT_SPARK_WHITE_THRESHOLD`
  - `ctx.strokeStyle = isWhite ? '#FFFFFF' : (s.isUFO ? IMPACT_SPARK_COLOR_UFO : IMPACT_SPARK_COLOR_ASTEROID)`
  - `ctx.globalAlpha = s.life / s.maxLife`
  - `ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(s.angle)*s.len, s.y + Math.sin(s.angle)*s.len); ctx.stroke()`
- [x] `ctx.restore()`

---

### `asteroids.js` — `drawGrazeGlows()` (new draw function)

- [x] `ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = '#FFFFFF';`
- [x] For each `g` in `grazeGlows`:
  - `ctx.globalAlpha = g.maxAlpha * (g.life / g.maxLife)`
  - `ctx.beginPath(); ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2); ctx.stroke()`
- [x] `ctx.restore()`

---

### `asteroids.js` — `module.exports`

- [x] Add `getBulletTrailColor` to `module.exports`.
- [x] Add `checkGraze` to `module.exports`.

---

### `tests/game.test.js` — Destructured Require

- [x] Add `getBulletTrailColor` and `checkGraze` to the destructured `require('./asteroids')` at the top of the test file.

---

### `tests/game.test.js` — New Test Sections

Add both sections before the FINAL `// ===== Final Summary =====` block (there are two summary blocks; insert before the last one only).

- [x] **Section 34: `getBulletTrailColor`**
  - `assert.strictEqual(getBulletTrailColor(false, 0), '#ffffff')` — t=0: always white
  - `assert.strictEqual(getBulletTrailColor(false, 1), '#00ccff')` — player full target color
  - `assert.strictEqual(getBulletTrailColor(true, 0), '#ffffff')` — t=0: always white
  - `assert.strictEqual(getBulletTrailColor(true, 1), '#ff4444')` — UFO full target color
  - `assert.strictEqual(getBulletTrailColor(false, 0.5), '#80e6ff')` — player midpoint (r=128, g=230, b=255)
  - `assert.strictEqual(getBulletTrailColor(true, 0.5), '#ffa2a2')` — UFO midpoint (r=255, g=162, b=162)
  - `assert.strictEqual(getBulletTrailColor(false, 0.5).length, 7)` — format: 7-char string
  - `assert.strictEqual(getBulletTrailColor(false, 0.5)[0], '#')` — format: starts with '#'

- [x] **Section 35: `checkGraze`** (all cases; GRAZE_CHECK_MULT=1.5 from module constants)
  - `assert.strictEqual(checkGraze(0,0,10, 100,0,50), false)` — dist=100 >= grazeR=75: too far
  - `assert.strictEqual(checkGraze(0,0,10, 70,0,50), true)` — dist=70 in [60, 75): graze zone
  - `assert.strictEqual(checkGraze(0,0,10, 60,0,50), true)` — dist=60 == collR=60: boundary included (dist2>=collR2: 3600>=3600)
  - `assert.strictEqual(checkGraze(0,0,10, 55,0,50), false)` — dist=55 < collR=60: inside collision
  - `assert.strictEqual(checkGraze(0,0,10, 0,0,50), false)` — dist=0: same position (inside)
  - `assert.strictEqual(checkGraze(0,0,10, 76,0,50), false)` — dist=76 >= grazeR=75: outside graze
  - `assert.strictEqual(checkGraze(0,0,10, 50,50,60), true)` — diagonal: dist2=5000, grazeR2=8100, collR2=4900: in zone

---
