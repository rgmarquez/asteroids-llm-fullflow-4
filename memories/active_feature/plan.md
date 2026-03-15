# Feature 004: Particle Trails and Enhanced Explosions — Implementation Plan

## asteroids.js

### Constants section (after existing PARTICLE_* constants)
- [x] Add `const TRAIL_POOL_SIZE = 300;`
- [x] Add `const TRAIL_SHIP_COLORS = ['#FF6600', '#FF9900', '#FFCC00'];`
- [x] Add `const TRAIL_SHIP_LIFE_MIN = 0.3;` and `const TRAIL_SHIP_LIFE_MAX = 0.5;`
- [x] Add `const TRAIL_SHIP_SPEED_MIN = 40;` and `const TRAIL_SHIP_SPEED_MAX = 80;`
- [x] Add `const TRAIL_SHIP_CONE = Math.PI / 6;` // 30 deg half-angle, cone opposite thrust
- [x] Add `const TRAIL_SHIP_COUNT = 3;`
- [x] Add `const TRAIL_BULLET_LIFE = 0.15;`
- [x] Add `const TRAIL_ASTEROID_COUNTS = [30, 20, 10];` // indexed by sizeIndex (large/med/small)
- [x] Add `const TRAIL_ASTEROID_SPEED_MIN = 20;` and `const TRAIL_ASTEROID_SPEED_MAX = 100;`
- [x] Add `const TRAIL_ASTEROID_LIFE_MIN = 0.3;` and `const TRAIL_ASTEROID_LIFE_MAX = 0.8;`
- [x] Add `const TRAIL_UFO_COUNT = 25;`
- [x] Add `const EXPLOSION_RING_EXPAND = 200;` // px/s radius growth
- [x] Add `const EXPLOSION_RING_LIFE = 0.4;`

### State section (after existing `let particles`)
- [x] Add `let trailPool = [];` (pre-allocated in init())
- [x] Add `let trailPoolHead = 0;`
- [x] Add `let explosionRings = [];`
- [x] Add `let bulletTrailTick = 0;`

### Pure functions section — new exported function
- [x] Add `function getAsteroidTrailCount(sizeIndex) { return TRAIL_ASTEROID_COUNTS[sizeIndex]; }`

### Particle helpers section — new private helper functions
- [x] Add `function allocTrailParticle(x, y, vx, vy, color, life)` — writes into `trailPool[trailPoolHead % TRAIL_POOL_SIZE]`, sets all fields, increments `trailPoolHead`
- [x] Add `function spawnShipTrail(s)` — computes rear-vertex position (ship angle + Math.PI, ~SHIP_SIZE*0.4 back); emits `TRAIL_SHIP_COUNT` particles via `allocTrailParticle`; each velocity = ship.vx/vy + random spread in ±TRAIL_SHIP_CONE at TRAIL_SHIP_SPEED_MIN–MAX; random color from TRAIL_SHIP_COLORS; life TRAIL_SHIP_LIFE_MIN–MAX
- [x] Add `function spawnBulletTrail(b)` — emits 1 particle via `allocTrailParticle` at bullet position; vx/vy ±5 random drift; color `'#ffffff'`; life `TRAIL_BULLET_LIFE`
- [x] Add `function spawnAsteroidTrail(x, y, sizeIndex)` — emits `getAsteroidTrailCount(sizeIndex)` particles via `allocTrailParticle`; radial outward velocity TRAIL_ASTEROID_SPEED_MIN–MAX; color `'#CCCCCC'`; life TRAIL_ASTEROID_LIFE_MIN–MAX; if `sizeIndex === 0` also calls `spawnExplosionRing(x, y, '#ffffff')`
- [x] Add `function spawnUFODestructionTrail(x, y)` — emits `TRAIL_UFO_COUNT` particles; same speed/life ranges; color `'#00FF66'`; also calls `spawnExplosionRing(x, y, '#00FF66')`
- [x] Add `function spawnExplosionRing(x, y, color)` — pushes `{ x, y, radius: 0, color, life: EXPLOSION_RING_LIFE, maxLife: EXPLOSION_RING_LIFE }` into `explosionRings`

### init()
- [x] Pre-allocate `trailPool` to `TRAIL_POOL_SIZE` slot objects: `{ life: 0, maxLife: 1, x: 0, y: 0, vx: 0, vy: 0, color: '#fff' }`
- [x] Reset `trailPoolHead = 0; explosionRings = []; bulletTrailTick = 0;`

### updateShip(dt)
- [x] Inside the `if (ship.thrusting)` block after velocity is applied, add: `spawnShipTrail(ship);`

### updateBulletsInGame(dt)
- [x] Add `bulletTrailTick++;` at start of body
- [x] After `bullets = updateBullets(...)`, if `bulletTrailTick % 2 === 0`, iterate `bullets` and call `spawnBulletTrail(b)` for each

### update(dt) — GAME branch
- [x] Add `updateTrailPool(dt);` alongside existing `updateParticles(dt)` call
- [x] Add `updateExplosionRings(dt);` alongside same

### New update functions
- [x] Add `function updateTrailPool(dt)` — iterates all `TRAIL_POOL_SIZE` slots; for each where `life > 0`: `p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;`
- [x] Add `function updateExplosionRings(dt)` — for each ring: `ring.radius += EXPLOSION_RING_EXPAND * dt; ring.life -= dt;`; filter array removing rings where `life <= 0`

### checkCollisions() — asteroid destroyed by ship bullet
- [x] After existing `spawnAsteroidExplosion(a.x, a.y)` call, add: `spawnAsteroidTrail(a.x, a.y, a.sizeIndex);`

### checkCollisions() — UFO destroyed by ship bullet
- [x] After existing `spawnAsteroidExplosion(ufo.x, ufo.y)` call, add: `spawnUFODestructionTrail(ufo.x, ufo.y);`

### New draw functions
- [x] Add `function drawTrailParticles()` — iterates `trailPool`; skips `life <= 0`; sets `ctx.globalAlpha = p.life / p.maxLife`; `ctx.fillStyle = p.color`; `ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2); ctx.fill()`; resets globalAlpha to 1
- [x] Add `function drawExplosionRings()` — for each ring: `ctx.globalAlpha = (ring.life / ring.maxLife) * 0.8`; `ctx.strokeStyle = ring.color`; `ctx.lineWidth = 1`; `ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2); ctx.stroke()`; reset globalAlpha

### drawGame()
- [x] Add `drawTrailParticles();` and `drawExplosionRings();` before the asteroid/ship/UFO draw calls (renders behind game objects)

### module.exports block
- [x] Add `getAsteroidTrailCount` to the exported object

---

## tests/game.test.js

### Import line
- [x] Add `getAsteroidTrailCount` to the destructured import from `'../asteroids.js'`

### New section heading + tests
- [x] Add `console.log('\n--- getAsteroidTrailCount ---');`
- [x] `test('sizeIndex=0 (large) → 30', () => { assert.strictEqual(getAsteroidTrailCount(0), 30); });`
- [x] `test('sizeIndex=1 (medium) → 20', () => { assert.strictEqual(getAsteroidTrailCount(1), 20); });`
- [x] `test('sizeIndex=2 (small) → 10', () => { assert.strictEqual(getAsteroidTrailCount(2), 10); });`
