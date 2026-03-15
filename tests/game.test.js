'use strict';

const assert = require('assert');
const {
    wrapPosition,
    circleCollide,
    splitAsteroid,
    getAsteroidScore,
    getUFOScore,
    updateBullets,
    rotateShip,
    applyThrust,
    canFire,
    getNextGameState,
    decrementLives,
    nextLevelAsteroidCount,
    isSafeSpawnPosition,
    aimAngle,
    makePowerUp,
    updatePowerUps,
    shouldSpawnPowerUp,
    getMaxBullets,
    getSpreadShotBullets,
    decayShakeIntensity,
    calcShakeOffset,
    getAsteroidTrailCount,
    assignAsteroidType,
    getTypedAsteroidScore,
    getKillFlashColor,
    getKillFlashBaseRadius,
    getKillFlashBonusRadius,
    getNextComboBonus,
    updateShipActivity,
    addFireActivity,
    generateFractureLines,
    getFractureLineCount,
    getIronFractureAlpha,
    getBulletTrailColor,
    checkGraze,
    getLightningChargeAfterKill,
    calcLightningJaggedVerts,
    canFireLightning,
    findLightningTargets,
    generateSwarmAsteroidVerts,
    calcSwarmMemberOffsets,
    getSwarmMemberScore,
    shouldSpawnSwarm,
} = require('../asteroids.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`  PASS  ${name}`);
        passed++;
    } catch (e) {
        console.log(`  FAIL  ${name}: ${e.message}`);
        failed++;
    }
}

// ===== 1. wrapPosition =====
console.log('\n--- wrapPosition ---');

test('x < 0 wraps to width', () => {
    const r = wrapPosition(-1, 100, 800, 600);
    assert.strictEqual(r.x, 800);
    assert.strictEqual(r.y, 100);
});

test('x > width wraps to 0', () => {
    const r = wrapPosition(801, 100, 800, 600);
    assert.strictEqual(r.x, 0);
    assert.strictEqual(r.y, 100);
});

test('y < 0 wraps to height', () => {
    const r = wrapPosition(100, -1, 800, 600);
    assert.strictEqual(r.x, 100);
    assert.strictEqual(r.y, 600);
});

test('y > height wraps to 0', () => {
    const r = wrapPosition(100, 601, 800, 600);
    assert.strictEqual(r.x, 100);
    assert.strictEqual(r.y, 0);
});

test('inside bounds: no wrap', () => {
    const r = wrapPosition(400, 300, 800, 600);
    assert.strictEqual(r.x, 400);
    assert.strictEqual(r.y, 300);
});

test('boundary (0,0): no wrap', () => {
    const r = wrapPosition(0, 0, 800, 600);
    assert.strictEqual(r.x, 0);
    assert.strictEqual(r.y, 0);
});

test('boundary (800,600): wraps to (0,0)', () => {
    const r = wrapPosition(800, 600, 800, 600);
    assert.strictEqual(r.x, 0);
    assert.strictEqual(r.y, 0);
});

// ===== 2. circleCollide =====
console.log('\n--- circleCollide ---');

test('same center: collides', () => {
    assert.strictEqual(circleCollide(0, 0, 10, 0, 0, 10), true);
});

test('overlapping dist=15 < r1+r2=20: collides', () => {
    assert.strictEqual(circleCollide(0, 0, 10, 15, 0, 10), true);
});

test('dist=25 > r1+r2=20: no collision', () => {
    assert.strictEqual(circleCollide(0, 0, 10, 25, 0, 10), false);
});

test('dist=20 === r1+r2=20: no collision (strictly <)', () => {
    assert.strictEqual(circleCollide(0, 0, 10, 20, 0, 10), false);
});

test('far apart: no collision', () => {
    assert.strictEqual(circleCollide(0, 0, 5, 100, 100, 5), false);
});

test('point on boundary (dist=5 === r1+r2=5): no collision (strictly <)', () => {
    assert.strictEqual(circleCollide(3, 4, 0, 0, 0, 5), false);
});

// ===== 3. splitAsteroid =====
console.log('\n--- splitAsteroid ---');

function makeTestAsteroid(x, y, sizeIndex) {
    const SIZES = [80, 40, 20];
    return {
        x, y,
        sizeIndex,
        radius: SIZES[sizeIndex],
        vx: 0, vy: 0,
        verts: [],
        angle: 0,
        rotSpeed: 0
    };
}

test('large (sizeIndex=0) → 2 medium (sizeIndex=1, radius=40)', () => {
    const a = makeTestAsteroid(100, 100, 0);
    const result = splitAsteroid(a, [a]);
    assert.strictEqual(result.length, 2);
    assert.ok(result.every(r => r.sizeIndex === 1 && r.radius === 40),
        `expected sizeIndex=1,radius=40 but got ${JSON.stringify(result.map(r => ({sizeIndex: r.sizeIndex, radius: r.radius})))}`);
});

test('medium (sizeIndex=1) → 2 small (sizeIndex=2, radius=20)', () => {
    const a = makeTestAsteroid(100, 100, 1);
    const result = splitAsteroid(a, [a]);
    assert.strictEqual(result.length, 2);
    assert.ok(result.every(r => r.sizeIndex === 2 && r.radius === 20),
        `expected sizeIndex=2,radius=20 but got ${JSON.stringify(result.map(r => ({sizeIndex: r.sizeIndex, radius: r.radius})))}`);
});

test('small (sizeIndex=2) → removed, length=0', () => {
    const a = makeTestAsteroid(100, 100, 2);
    const result = splitAsteroid(a, [a]);
    assert.strictEqual(result.length, 0);
});

test('split children position within ±5 of parent', () => {
    const a = makeTestAsteroid(100, 100, 0);
    const result = splitAsteroid(a, [a]);
    for (const child of result) {
        assert.ok(Math.abs(child.x - 100) <= 5, `child.x=${child.x} not within ±5 of 100`);
        assert.ok(Math.abs(child.y - 100) <= 5, `child.y=${child.y} not within ±5 of 100`);
    }
});

test('split children have diverging velocities', () => {
    const a = makeTestAsteroid(100, 100, 0);
    const result = splitAsteroid(a, [a]);
    assert.strictEqual(result.length, 2);
    const same = result[0].vx === result[1].vx && result[0].vy === result[1].vy;
    assert.ok(!same, 'children should have diverging velocities');
});

test('split preserves unrelated asteroids in array', () => {
    const a = makeTestAsteroid(100, 100, 1);
    const b = makeTestAsteroid(400, 400, 0);
    const result = splitAsteroid(a, [a, b]);
    // 'a' removed + 2 children + b = 3
    assert.strictEqual(result.length, 3);
    assert.ok(result.includes(b), 'unrelated asteroid should remain');
});

// ===== 4. Scoring =====
console.log('\n--- scoring ---');

test('asteroid large score = 20', () => assert.strictEqual(getAsteroidScore(0), 20));
test('asteroid medium score = 50', () => assert.strictEqual(getAsteroidScore(1), 50));
test('asteroid small score = 100', () => assert.strictEqual(getAsteroidScore(2), 100));
test('UFO large score = 200', () => assert.strictEqual(getUFOScore('large'), 200));
test('UFO small score = 1000', () => assert.strictEqual(getUFOScore('small'), 1000));

// ===== 5. updateBullets =====
console.log('\n--- updateBullets ---');

test('life > dt: bullet persists, life reduced', () => {
    const bs = [{ x: 100, y: 100, vx: 0, vy: 0, life: 1.0 }];
    const result = updateBullets(bs, 0.5, 800, 600);
    assert.strictEqual(result.length, 1);
    assert.ok(Math.abs(result[0].life - 0.5) < 1e-9, `life=${result[0].life}`);
});

test('life <= dt: bullet removed', () => {
    const bs = [{ x: 100, y: 100, vx: 0, vy: 0, life: 0.1 }];
    const result = updateBullets(bs, 0.1, 800, 600);
    assert.strictEqual(result.length, 0);
});

test('bullet at x=-1 wraps to width', () => {
    const bs = [{ x: -1, y: 100, vx: 0, vy: 0, life: 2.0 }];
    const result = updateBullets(bs, 0.016, 800, 600);
    assert.strictEqual(result[0].x, 800);
});

test('bullet position updates per vx*dt, vy*dt', () => {
    const bs = [{ x: 100, y: 200, vx: 50, vy: 30, life: 2.0 }];
    const result = updateBullets(bs, 1.0, 800, 600);
    assert.ok(Math.abs(result[0].x - 150) < 1e-9, `x=${result[0].x}`);
    assert.ok(Math.abs(result[0].y - 230) < 1e-9, `y=${result[0].y}`);
});

test('empty array input: returns []', () => {
    const result = updateBullets([], 1.0, 800, 600);
    assert.strictEqual(result.length, 0);
});

test('multiple bullets: only expired removed', () => {
    const bs = [
        { x: 100, y: 100, vx: 0, vy: 0, life: 1.0 },
        { x: 200, y: 200, vx: 0, vy: 0, life: 0.05 },
        { x: 300, y: 300, vx: 0, vy: 0, life: 2.0 }
    ];
    const result = updateBullets(bs, 0.1, 800, 600);
    assert.strictEqual(result.length, 2);
});

// ===== 6. rotateShip =====
console.log('\n--- rotateShip ---');

const TURN = Math.PI;

test('rotate left: angle decreases', () => {
    const result = rotateShip(1.0, 'left', TURN, 0.1);
    assert.ok(Math.abs(result - (1.0 - Math.PI * 0.1)) < 1e-9, `got ${result}`);
});

test('rotate right: angle increases', () => {
    const result = rotateShip(1.0, 'right', TURN, 0.1);
    assert.ok(Math.abs(result - (1.0 + Math.PI * 0.1)) < 1e-9, `got ${result}`);
});

test('no rotation: angle unchanged', () => {
    const result = rotateShip(1.5, 'none', TURN, 0.1);
    assert.strictEqual(result, 1.5);
});

// ===== 7. applyThrust =====
console.log('\n--- applyThrust ---');

test('angle=0: vx increases, vy unchanged', () => {
    const r = applyThrust(0, 0, 0, 100, 1.0);
    assert.ok(Math.abs(r.vx - 100) < 1e-9, `vx=${r.vx}`);
    assert.ok(Math.abs(r.vy) < 1e-9, `vy=${r.vy}`);
});

test('angle=PI/2: vy increases, vx unchanged', () => {
    const r = applyThrust(0, 0, Math.PI / 2, 100, 1.0);
    assert.ok(Math.abs(r.vx) < 1e-9, `vx=${r.vx}`);
    assert.ok(Math.abs(r.vy - 100) < 1e-9, `vy=${r.vy}`);
});

test('dt=0: velocity unchanged', () => {
    const r = applyThrust(50, 75, 0, 100, 0);
    assert.strictEqual(r.vx, 50);
    assert.strictEqual(r.vy, 75);
});

test('velocity accumulates over two calls (no friction)', () => {
    const r1 = applyThrust(0, 0, 0, 100, 1.0);
    const r2 = applyThrust(r1.vx, r1.vy, 0, 100, 1.0);
    assert.ok(Math.abs(r2.vx - 200) < 1e-9, `vx=${r2.vx}`);
});

// ===== 8. canFire =====
console.log('\n--- canFire ---');

test('0 < 4: can fire', () => assert.strictEqual(canFire([], 4), true));
test('4 === 4: cannot fire', () => assert.strictEqual(canFire([1, 2, 3, 4], 4), false));
test('3 < 4: can fire', () => assert.strictEqual(canFire([1, 2, 3], 4), true));
test('5 > 4: cannot fire', () => assert.strictEqual(canFire([1, 2, 3, 4, 5], 4), false));

// ===== 9. getNextGameState =====
console.log('\n--- getNextGameState ---');

test('ATTRACT + coin event → ATTRACT (state unchanged)', () => {
    assert.strictEqual(getNextGameState('ATTRACT', 'coin', false), 'ATTRACT');
});

test('ATTRACT + start + coinInserted=true → GAME', () => {
    assert.strictEqual(getNextGameState('ATTRACT', 'start', true), 'GAME');
});

test('ATTRACT + start + coinInserted=false → ATTRACT', () => {
    assert.strictEqual(getNextGameState('ATTRACT', 'start', false), 'ATTRACT');
});

test('GAME + lives_zero → GAME_OVER', () => {
    assert.strictEqual(getNextGameState('GAME', 'lives_zero', false), 'GAME_OVER');
});

test('GAME_OVER + timeout → ATTRACT', () => {
    assert.strictEqual(getNextGameState('GAME_OVER', 'timeout', false), 'ATTRACT');
});

test('GAME + coin → GAME (ignored during play)', () => {
    assert.strictEqual(getNextGameState('GAME', 'coin', false), 'GAME');
});

// ===== 10. decrementLives =====
console.log('\n--- decrementLives ---');

test('3 → {lives:2, gameOver:false}', () => {
    const r = decrementLives(3);
    assert.strictEqual(r.lives, 2);
    assert.strictEqual(r.gameOver, false);
});

test('1 → {lives:0, gameOver:true}', () => {
    const r = decrementLives(1);
    assert.strictEqual(r.lives, 0);
    assert.strictEqual(r.gameOver, true);
});

test('0 → {lives:0, gameOver:true} (clamped)', () => {
    const r = decrementLives(0);
    assert.strictEqual(r.lives, 0);
    assert.strictEqual(r.gameOver, true);
});

// ===== 11. nextLevelAsteroidCount =====
console.log('\n--- nextLevelAsteroidCount ---');

test('level=1 → 4', () => assert.strictEqual(nextLevelAsteroidCount(1), 4));
test('level=2 → 5', () => assert.strictEqual(nextLevelAsteroidCount(2), 5));
test('level=5 → 8', () => assert.strictEqual(nextLevelAsteroidCount(5), 8));

// ===== 12. isSafeSpawnPosition =====
console.log('\n--- isSafeSpawnPosition ---');

test('dist=0 < minDist=100: unsafe', () => {
    assert.strictEqual(isSafeSpawnPosition(400, 300, 400, 300, 100), false);
});

test('dist=50 < minDist=100: unsafe', () => {
    assert.strictEqual(isSafeSpawnPosition(450, 300, 400, 300, 100), false);
});

test('dist=200 >= minDist=100: safe', () => {
    assert.strictEqual(isSafeSpawnPosition(600, 300, 400, 300, 100), true);
});

// ===== 13. aimAngle =====
console.log('\n--- aimAngle ---');

test('(0,0) → (1,0): angle=0 (right)', () => {
    assert.ok(Math.abs(aimAngle(0, 0, 1, 0)) < 1e-9, `got ${aimAngle(0, 0, 1, 0)}`);
});

test('(0,0) → (0,1): angle=PI/2 (down)', () => {
    assert.ok(Math.abs(aimAngle(0, 0, 0, 1) - Math.PI / 2) < 1e-9, `got ${aimAngle(0, 0, 0, 1)}`);
});

test('(0,0) → (-1,0): angle=PI (left)', () => {
    const result = aimAngle(0, 0, -1, 0);
    assert.ok(Math.abs(Math.abs(result) - Math.PI) < 1e-9, `got ${result}`);
});

test('same point (5,5) → (5,5): degenerate, angle=0', () => {
    const result = aimAngle(5, 5, 5, 5);
    assert.strictEqual(result, 0);
});

// ===== 14. makePowerUp =====
console.log('\n--- makePowerUp ---');

test('makePowerUp returns correct x, y, type', () => {
    const p = makePowerUp(100, 200, 'shield');
    assert.ok(p.x === 100 && p.y === 200 && p.type === 'shield');
});

test('life initialized to 8', () => {
    const p = makePowerUp(100, 200, 'shield');
    assert.strictEqual(p.life, 8);
});

test('angle initialized to 0', () => {
    const p = makePowerUp(100, 200, 'shield');
    assert.strictEqual(p.angle, 0);
});

test('rotSpeed initialized to Math.PI/3', () => {
    const p = makePowerUp(100, 200, 'shield');
    assert.ok(Math.abs(p.rotSpeed - Math.PI / 3) < 1e-9);
});

test('vx and vy are finite numbers', () => {
    const p = makePowerUp(100, 200, 'shield');
    assert.ok(Number.isFinite(p.vx) && Number.isFinite(p.vy));
});

test('drift speed is 30 px/s', () => {
    const p = makePowerUp(100, 200, 'shield');
    assert.ok(Math.abs(Math.hypot(p.vx, p.vy) - 30) < 0.01);
});

test('all four types produce valid objects', () => {
    assert.ok(['shield', 'rapidfire', 'spreadshot', 'extralife'].every(t => makePowerUp(0, 0, t).type === t));
});

// ===== 15. updatePowerUps =====
console.log('\n--- updatePowerUps ---');

function makePU(x, y, life, vx = 30, vy = 0) {
    return { x, y, vx, vy, life, angle: 0, rotSpeed: Math.PI / 3 };
}

test('empty array returns []', () => {
    const result = updatePowerUps([], 0.1, 800, 600);
    assert.strictEqual(result.length, 0);
});

test('life > dt: persists with decremented life', () => {
    const result = updatePowerUps([makePU(100, 100, 8)], 0.1, 800, 600);
    assert.ok(result.length === 1 && Math.abs(result[0].life - 7.9) < 1e-9);
});

test('life === dt: power-up removed', () => {
    const result = updatePowerUps([makePU(100, 100, 0.1)], 0.1, 800, 600);
    assert.strictEqual(result.length, 0);
});

test('life < dt: power-up removed', () => {
    const result = updatePowerUps([makePU(100, 100, 0.05)], 0.1, 800, 600);
    assert.strictEqual(result.length, 0);
});

test('position updates by vx*dt, vy*dt', () => {
    const result = updatePowerUps([makePU(100, 200, 8, 30, 0)], 1.0, 800, 600);
    assert.ok(Math.abs(result[0].x - 130) < 1e-9 && Math.abs(result[0].y - 200) < 1e-9);
});

test('x<0 wraps to width', () => {
    const result = updatePowerUps([makePU(-1, 100, 8, 0, 0)], 0.016, 800, 600);
    assert.strictEqual(result[0].x, 800);
});

test('y<0 wraps to height', () => {
    const result = updatePowerUps([makePU(100, -1, 8, 0, 0)], 0.016, 800, 600);
    assert.strictEqual(result[0].y, 600);
});

test('angle updates by rotSpeed*dt', () => {
    const result = updatePowerUps([makePU(100, 100, 8)], 0.1, 800, 600);
    assert.ok(Math.abs(result[0].angle - (Math.PI / 3 * 0.1)) < 1e-9);
});

test('only expired entries removed from multi-element array', () => {
    const pu1 = makePU(100, 100, 8);
    const pu2 = makePU(200, 200, 0.05);
    const result = updatePowerUps([pu1, pu2], 0.1, 800, 600);
    assert.strictEqual(result.length, 1);
    assert.ok(Math.abs(result[0].x - (100 + 30 * 0.1)) < 1e-9);
});

// ===== 16. shouldSpawnPowerUp =====
console.log('\n--- shouldSpawnPowerUp ---');

test('large asteroid (sizeIndex=0) never spawns', () => {
    assert.strictEqual(shouldSpawnPowerUp(0, 0.03), false);
});

test('large asteroid with roll=0.0 never spawns', () => {
    assert.strictEqual(shouldSpawnPowerUp(0, 0.0), false);
});

test('medium (sizeIndex=1) roll below threshold -> true', () => {
    assert.strictEqual(shouldSpawnPowerUp(1, 0.049), true);
});

test('small (sizeIndex=2) roll below threshold -> true', () => {
    assert.strictEqual(shouldSpawnPowerUp(2, 0.001), true);
});

test('medium roll exactly at threshold (0.05) -> false (strict <)', () => {
    assert.strictEqual(shouldSpawnPowerUp(1, 0.05), false);
});

test('medium roll above threshold -> false', () => {
    assert.strictEqual(shouldSpawnPowerUp(1, 0.06), false);
});

test('small roll=0.0 -> true', () => {
    assert.strictEqual(shouldSpawnPowerUp(2, 0.0), true);
});

// ===== 17. getMaxBullets =====
console.log('\n--- getMaxBullets ---');

test('null -> MAX_BULLETS (4)', () => {
    assert.strictEqual(getMaxBullets(null), 4);
});

test('undefined -> 4', () => {
    assert.strictEqual(getMaxBullets(undefined), 4);
});

test('{type:shield} -> 4', () => {
    assert.strictEqual(getMaxBullets({ type: 'shield' }), 4);
});

test('{type:rapidfire} -> 8', () => {
    assert.strictEqual(getMaxBullets({ type: 'rapidfire' }), 8);
});

test('{type:spreadshot} -> 4', () => {
    assert.strictEqual(getMaxBullets({ type: 'spreadshot' }), 4);
});

test('{type:extralife} -> 4', () => {
    assert.strictEqual(getMaxBullets({ type: 'extralife' }), 4);
});

// ===== 18. getSpreadShotBullets =====
console.log('\n--- getSpreadShotBullets ---');

test('returns exactly 3 bullets', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.strictEqual(result.length, 3);
});

test('all bullets have required fields', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.ok(result.every(b => 'x' in b && 'y' in b && 'vx' in b && 'vy' in b && 'life' in b));
});

test('all bullets have life === 1.4', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.ok(result.every(b => b.life === 1.4));
});

test('center bullet (index 1) travels along ship angle', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.ok(Math.abs(Math.atan2(result[1].vy, result[1].vx)) < 1e-9);
});

test('left bullet (index 0) travels at angle -PI/18 from ship angle', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.ok(Math.abs(Math.atan2(result[0].vy, result[0].vx) - (-Math.PI / 18)) < 1e-6);
});

test('right bullet (index 2) travels at angle +PI/18 from ship angle', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.ok(Math.abs(Math.atan2(result[2].vy, result[2].vx) - (Math.PI / 18)) < 1e-6);
});

test('all bullets originate at ship nose (x + cos(angle)*20)', () => {
    const result = getSpreadShotBullets(400, 300, 0, 0, 0);
    assert.ok(result.every(b => Math.abs(b.x - 420) < 1e-9 && Math.abs(b.y - 300) < 1e-9));
});

test('ship velocity is added to bullet velocity', () => {
    const result = getSpreadShotBullets(400, 300, 50, 25, 0);
    assert.ok(Math.abs(result[1].vx - (50 + 550)) < 1e-9 && Math.abs(result[1].vy - 25) < 1e-9);
});

// ===== Summary =====
console.log('\n=============================');
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

// ===== 19. decayShakeIntensity =====
console.log('\n--- decayShakeIntensity ---');

test('intensity=10 → 8.5', () => {
    assert.ok(Math.abs(decayShakeIntensity(10) - 8.5) < 1e-9, `got ${decayShakeIntensity(10)}`);
});

test('intensity=0 → 0 exactly', () => {
    assert.strictEqual(decayShakeIntensity(0), 0);
});

test('intensity=1 → 0.85', () => {
    assert.ok(Math.abs(decayShakeIntensity(1) - 0.85) < 1e-9, `got ${decayShakeIntensity(1)}`);
});

test('intensity=0.59 → > 0 (0.5015 > SHAKE_MIN)', () => {
    assert.ok(decayShakeIntensity(0.59) > 0, `got ${decayShakeIntensity(0.59)}`);
});

test('intensity=0.588 → exactly 0 (0.4998 < SHAKE_MIN)', () => {
    assert.strictEqual(decayShakeIntensity(0.588), 0);
});

test('intensity=0.5 → exactly 0 (0.425 < SHAKE_MIN)', () => {
    assert.strictEqual(decayShakeIntensity(0.5), 0);
});

test('intensity=20 → 17', () => {
    assert.ok(Math.abs(decayShakeIntensity(20) - 17) < 1e-9, `got ${decayShakeIntensity(20)}`);
});

test('30 successive decays from 10 converge to 0', () => {
    let v = 10;
    for (let i = 0; i < 30; i++) v = decayShakeIntensity(v);
    assert.strictEqual(v, 0);
});

test('intensity=-5 → exactly 0', () => {
    assert.strictEqual(decayShakeIntensity(-5), 0);
});

// ===== 20. calcShakeOffset =====
console.log('\n--- calcShakeOffset ---');

test('intensity=0 → {ox:0, oy:0}', () => {
    const r = calcShakeOffset(0);
    assert.strictEqual(r.ox, 0);
    assert.strictEqual(r.oy, 0);
});

test('intensity=-5 → {ox:0, oy:0}', () => {
    const r = calcShakeOffset(-5);
    assert.strictEqual(r.ox, 0);
    assert.strictEqual(r.oy, 0);
});

test('intensity=5, 100 iterations: |ox| ≤ 5 and |oy| ≤ 5', () => {
    for (let i = 0; i < 100; i++) {
        const r = calcShakeOffset(5);
        assert.ok(Math.abs(r.ox) <= 5, `ox=${r.ox} out of range`);
        assert.ok(Math.abs(r.oy) <= 5, `oy=${r.oy} out of range`);
    }
});

test('intensity=10, 50 iterations: |ox| ≤ 10 and |oy| ≤ 10', () => {
    for (let i = 0; i < 50; i++) {
        const r = calcShakeOffset(10);
        assert.ok(Math.abs(r.ox) <= 10, `ox=${r.ox} out of range`);
        assert.ok(Math.abs(r.oy) <= 10, `oy=${r.oy} out of range`);
    }
});

test('intensity=5 result has ox and oy properties', () => {
    const r = calcShakeOffset(5);
    assert.ok('ox' in r && 'oy' in r);
});

test('intensity=NaN → {ox:0, oy:0}', () => {
    const r = calcShakeOffset(NaN);
    assert.strictEqual(r.ox, 0);
    assert.strictEqual(r.oy, 0);
});

test('intensity=undefined → {ox:0, oy:0}', () => {
    const r = calcShakeOffset(undefined);
    assert.strictEqual(r.ox, 0);
    assert.strictEqual(r.oy, 0);
});

// ===== 21. getAsteroidTrailCount =====
console.log('\n--- getAsteroidTrailCount ---');

test('sizeIndex=0 (large) → 30', () => {
    assert.strictEqual(getAsteroidTrailCount(0), 30);
});

test('sizeIndex=1 (medium) → 20', () => {
    assert.strictEqual(getAsteroidTrailCount(1), 20);
});

test('sizeIndex=2 (small) → 10', () => {
    assert.strictEqual(getAsteroidTrailCount(2), 10);
});

test('sizeIndex=-1 (out-of-bounds low) → undefined', () => {
    assert.strictEqual(getAsteroidTrailCount(-1), undefined);
});

test('sizeIndex=3 (out-of-bounds high) → undefined', () => {
    assert.strictEqual(getAsteroidTrailCount(3), undefined);
});

test('sizeIndex=null (null coercion) → undefined', () => {
    assert.strictEqual(getAsteroidTrailCount(null), undefined);
});

// ===== 22. assignAsteroidType =====
console.log('\n--- assignAsteroidType ---');

test("roll=0.00 → 'crystal'", () => {
    assert.strictEqual(assignAsteroidType(0.00), 'crystal');
});

test("roll=0.09 → 'crystal'", () => {
    assert.strictEqual(assignAsteroidType(0.09), 'crystal');
});

test("roll=0.10 → 'volatile' (exact lower boundary)", () => {
    assert.strictEqual(assignAsteroidType(0.10), 'volatile');
});

test("roll=0.19 → 'volatile'", () => {
    assert.strictEqual(assignAsteroidType(0.19), 'volatile');
});

test("roll=0.20 → 'iron' (exact lower boundary)", () => {
    assert.strictEqual(assignAsteroidType(0.20), 'iron');
});

test("roll=0.24 → 'iron'", () => {
    assert.strictEqual(assignAsteroidType(0.24), 'iron');
});

test("roll=0.25 → 'normal' (exact lower boundary)", () => {
    assert.strictEqual(assignAsteroidType(0.25), 'normal');
});

test("roll=0.50 → 'normal'", () => {
    assert.strictEqual(assignAsteroidType(0.50), 'normal');
});

test("roll=0.999 → 'normal'", () => {
    assert.strictEqual(assignAsteroidType(0.999), 'normal');
});

test("roll=null (coerces to 0) → 'crystal'", () => {
    assert.strictEqual(assignAsteroidType(null), 'crystal');
});

test("roll=undefined (all comparisons false) → 'normal'", () => {
    assert.strictEqual(assignAsteroidType(undefined), 'normal');
});

test("roll=-1 (below all thresholds) → 'crystal'", () => {
    assert.strictEqual(assignAsteroidType(-1), 'crystal');
});

test("roll=1.0 (above all thresholds) → 'normal'", () => {
    assert.strictEqual(assignAsteroidType(1.0), 'normal');
});

// ===== 23. getTypedAsteroidScore =====
console.log('\n--- getTypedAsteroidScore ---');

test('normal large → 20', () => {
    assert.strictEqual(getTypedAsteroidScore(0, 'normal'), 20);
});

test('normal medium → 50', () => {
    assert.strictEqual(getTypedAsteroidScore(1, 'normal'), 50);
});

test('normal small → 100', () => {
    assert.strictEqual(getTypedAsteroidScore(2, 'normal'), 100);
});

test('crystal large → 30', () => {
    assert.strictEqual(getTypedAsteroidScore(0, 'crystal'), 30);
});

test('crystal medium → 75', () => {
    assert.strictEqual(getTypedAsteroidScore(1, 'crystal'), 75);
});

test('crystal small → 150', () => {
    assert.strictEqual(getTypedAsteroidScore(2, 'crystal'), 150);
});

test('volatile large → 40', () => {
    assert.strictEqual(getTypedAsteroidScore(0, 'volatile'), 40);
});

test('volatile medium → 100', () => {
    assert.strictEqual(getTypedAsteroidScore(1, 'volatile'), 100);
});

test('volatile small → 200', () => {
    assert.strictEqual(getTypedAsteroidScore(2, 'volatile'), 200);
});

test('iron large → 40', () => {
    assert.strictEqual(getTypedAsteroidScore(0, 'iron'), 40);
});

test('iron medium → 100', () => {
    assert.strictEqual(getTypedAsteroidScore(1, 'iron'), 100);
});

test('iron small → 200', () => {
    assert.strictEqual(getTypedAsteroidScore(2, 'iron'), 200);
});

test('sizeIndex=-1 (out-of-bounds low) → undefined', () => {
    assert.strictEqual(getTypedAsteroidScore(-1, 'normal'), undefined);
});

test('sizeIndex=3 (out-of-bounds high) → undefined', () => {
    assert.strictEqual(getTypedAsteroidScore(3, 'normal'), undefined);
});

test("type=null (default branch) → normal large score 20", () => {
    assert.strictEqual(getTypedAsteroidScore(0, null), 20);
});

test("type=undefined (default branch) → normal large score 20", () => {
    assert.strictEqual(getTypedAsteroidScore(0, undefined), 20);
});

test("type='unknown' (default branch) → normal large score 20", () => {
    assert.strictEqual(getTypedAsteroidScore(0, 'unknown'), 20);
});

// ===== 24. getKillFlashColor =====
console.log('\n--- getKillFlashColor ---');

test("roll=0.0 → '#FF004D'", () => {
    assert.strictEqual(getKillFlashColor(0.0), '#FF004D');
});

test("roll=0.125 → '#00FFCE'", () => {
    assert.strictEqual(getKillFlashColor(0.125), '#00FFCE');
});

test("roll=0.25 → '#FFD700'", () => {
    assert.strictEqual(getKillFlashColor(0.25), '#FFD700');
});

test("roll=0.5 → '#29ADFF'", () => {
    assert.strictEqual(getKillFlashColor(0.5), '#29ADFF');
});

test("roll=0.999 → '#FFFFFF'", () => {
    assert.strictEqual(getKillFlashColor(0.999), '#FFFFFF');
});

test("roll=0.375 → '#FF6EFF'", () => {
    assert.strictEqual(getKillFlashColor(0.375), '#FF6EFF');
});

test("roll=0.625 → '#00FF44'", () => {
    assert.strictEqual(getKillFlashColor(0.625), '#00FF44');
});

test("roll=0.750 → '#FF7744'", () => {
    assert.strictEqual(getKillFlashColor(0.750), '#FF7744');
});

// Edge: null coerces to 0 → palette[0]
test("roll=null → '#FF004D' (null coerces to 0)", () => {
    assert.strictEqual(getKillFlashColor(null), '#FF004D');
});

// Edge: roll=1.0 → palette[8] → undefined (out-of-bounds)
test("roll=1.0 → undefined (out-of-bounds index 8)", () => {
    assert.strictEqual(getKillFlashColor(1.0), undefined);
});

// ===== 25. getKillFlashBaseRadius =====
console.log('\n--- getKillFlashBaseRadius ---');

test('sizeIndex=0 → 160', () => {
    assert.strictEqual(getKillFlashBaseRadius(0), 160);
});

test('sizeIndex=1 → 120', () => {
    assert.strictEqual(getKillFlashBaseRadius(1), 120);
});

test('sizeIndex=2 → 80', () => {
    assert.strictEqual(getKillFlashBaseRadius(2), 80);
});

test('sizeIndex=null → 100 (UFO fallback)', () => {
    assert.strictEqual(getKillFlashBaseRadius(null), 100);
});

test('sizeIndex=undefined → 100 (UFO fallback)', () => {
    assert.strictEqual(getKillFlashBaseRadius(undefined), 100);
});

test("sizeIndex='ufo' → 100 (UFO fallback)", () => {
    assert.strictEqual(getKillFlashBaseRadius('ufo'), 100);
});

// ===== 26. getKillFlashBonusRadius =====
console.log('\n--- getKillFlashBonusRadius ---');

test('baseRadius=160, comboBonus=0 → 160', () => {
    const result = getKillFlashBonusRadius(160, 0);
    assert.ok(Math.abs(result - 160) < 1e-9, `got ${result}`);
});

test('baseRadius=160, comboBonus=0.10 → 176', () => {
    const result = getKillFlashBonusRadius(160, 0.10);
    assert.ok(Math.abs(result - 176) < 1e-9, `got ${result}`);
});

test('baseRadius=160, comboBonus=0.50 → 240', () => {
    const result = getKillFlashBonusRadius(160, 0.50);
    assert.ok(Math.abs(result - 240) < 1e-9, `got ${result}`);
});

test('baseRadius=160, comboBonus=0.99 → 240 (capped)', () => {
    const result = getKillFlashBonusRadius(160, 0.99);
    assert.ok(Math.abs(result - 240) < 1e-9, `got ${result}`);
});

test('baseRadius=100, comboBonus=0 → 100', () => {
    const result = getKillFlashBonusRadius(100, 0);
    assert.ok(Math.abs(result - 100) < 1e-9, `got ${result}`);
});

test('baseRadius=100, comboBonus=0.20 → 120', () => {
    const result = getKillFlashBonusRadius(100, 0.20);
    assert.ok(Math.abs(result - 120) < 1e-9, `got ${result}`);
});

test('baseRadius=80, comboBonus=0.30 → 104', () => {
    const result = getKillFlashBonusRadius(80, 0.30);
    assert.ok(Math.abs(result - 104) < 1e-9, `got ${result}`);
});

// ===== 27. getNextComboBonus =====
console.log('\n--- getNextComboBonus ---');

test('currentBonus=0, comboTimer=0 → 0', () => {
    assert.strictEqual(getNextComboBonus(0, 0), 0);
});

test('currentBonus=0, comboTimer=0.15 → 0.10', () => {
    const result = getNextComboBonus(0, 0.15);
    assert.ok(Math.abs(result - 0.10) < 1e-9, `got ${result}`);
});

test('currentBonus=0.10, comboTimer=0.15 → 0.20', () => {
    const result = getNextComboBonus(0.10, 0.15);
    assert.ok(Math.abs(result - 0.20) < 1e-9, `got ${result}`);
});

test('currentBonus=0.20, comboTimer=0.15 → 0.30', () => {
    const result = getNextComboBonus(0.20, 0.15);
    assert.ok(Math.abs(result - 0.30) < 1e-9, `got ${result}`);
});

test('currentBonus=0.40, comboTimer=0.15 → 0.50 (hits cap)', () => {
    const result = getNextComboBonus(0.40, 0.15);
    assert.ok(Math.abs(result - 0.50) < 1e-9, `got ${result}`);
});

test('currentBonus=0.50, comboTimer=0.15 → 0.50 (already at cap)', () => {
    const result = getNextComboBonus(0.50, 0.15);
    assert.ok(Math.abs(result - 0.50) < 1e-9, `got ${result}`);
});

test('currentBonus=0.50, comboTimer=0 → 0 (window expired, reset)', () => {
    assert.strictEqual(getNextComboBonus(0.50, 0), 0);
});

test('currentBonus=0.30, comboTimer=0 → 0 (window expired, reset)', () => {
    assert.strictEqual(getNextComboBonus(0.30, 0), 0);
});

// ===== 28. updateShipActivity =====
console.log('\n--- updateShipActivity ---');

test('thrusting=true, activity=0.0, dt=1/60: ≈ 0.05', () => {
    const result = updateShipActivity(0.0, true, 1 / 60);
    assert.ok(Math.abs(result - 0.05) < 1e-6, `got ${result}`);
});

test('thrusting=true, activity=0.0, dt=1.0: clamped to 1.0', () => {
    assert.strictEqual(updateShipActivity(0.0, true, 1.0), 1.0);
});

test('thrusting=false, activity=1.0, dt=1/60: ≈ 0.98', () => {
    const result = updateShipActivity(1.0, false, 1 / 60);
    assert.ok(Math.abs(result - 0.98) < 1e-6, `got ${result}`);
});

test('thrusting=false, activity=0.0, dt=1/60: === 0.0 (no underflow)', () => {
    assert.strictEqual(updateShipActivity(0.0, false, 1 / 60), 0.0);
});

test('thrusting=true, activity=1.0, dt=1.0: === 1.0 (clamped at max)', () => {
    assert.strictEqual(updateShipActivity(1.0, true, 1.0), 1.0);
});

test('thrusting=false, activity=0.01, dt=1.0: === 0.0 (clamped at floor)', () => {
    assert.strictEqual(updateShipActivity(0.01, false, 1.0), 0.0);
});

test('thrusting=false, activity=0.5, dt=0: === 0.5 (zero dt, no change)', () => {
    assert.strictEqual(updateShipActivity(0.5, false, 0), 0.5);
});

test('thrusting=true, activity=0.5, dt=0: === 0.5 (zero dt, no change)', () => {
    assert.strictEqual(updateShipActivity(0.5, true, 0), 0.5);
});

test('result always in [0.0, 1.0] for 1000 random inputs', () => {
    for (let i = 0; i < 1000; i++) {
        const activity  = Math.random();
        const dt        = Math.random() * 10;
        const thrusting = Math.random() < 0.5;
        const result    = updateShipActivity(activity, thrusting, dt);
        assert.ok(result >= 0.0 && result <= 1.0,
            `out of range: result=${result}, activity=${activity}, thrusting=${thrusting}, dt=${dt}`);
    }
});

test('activity=-0.5 (OOB low), thrusting=false, dt=0.1: result >= 0.0', () => {
    assert.ok(updateShipActivity(-0.5, false, 0.1) >= 0.0,
        `got ${updateShipActivity(-0.5, false, 0.1)}`);
});

test('activity=1.5 (OOB high), thrusting=true, dt=0.1: result <= 1.0', () => {
    assert.ok(updateShipActivity(1.5, true, 0.1) <= 1.0,
        `got ${updateShipActivity(1.5, true, 0.1)}`);
});

test('activity=null, thrusting=true, dt=0.1: result is a finite number', () => {
    const result = updateShipActivity(null, true, 0.1);
    assert.ok(Number.isFinite(result), `got ${result}`);
});

test('activity=undefined, thrusting=false, dt=0.1: result is a finite number', () => {
    const result = updateShipActivity(undefined, false, 0.1);
    assert.ok(Number.isFinite(result), `got ${result}`);
});

test('activity=0.5, thrusting=true, dt=-0.1 (negative dt): result in [0.0, 1.0]', () => {
    const result = updateShipActivity(0.5, true, -0.1);
    assert.ok(result >= 0.0 && result <= 1.0, `got ${result}`);
});

// ===== 29. addFireActivity =====
console.log('\n--- addFireActivity ---');

test('activity=0.0: returns exactly 0.15', () => {
    assert.strictEqual(addFireActivity(0.0), 0.15);
});

test('activity=0.5: returns ≈ 0.65', () => {
    assert.ok(Math.abs(addFireActivity(0.5) - 0.65) < 1e-9, `got ${addFireActivity(0.5)}`);
});

test('activity=0.85: returns exactly 1.0 (0.85+0.15=1.0)', () => {
    assert.strictEqual(addFireActivity(0.85), 1.0);
});

test('activity=0.9: returns exactly 1.0 (clamped)', () => {
    assert.strictEqual(addFireActivity(0.9), 1.0);
});

test('activity=1.0: returns exactly 1.0 (already at cap)', () => {
    assert.strictEqual(addFireActivity(1.0), 1.0);
});

test('activity=0.86: returns 1.0 (0.86+0.15=1.01, clamped)', () => {
    assert.strictEqual(addFireActivity(0.86), 1.0);
});

test('result is always ≤ 1.0', () => {
    for (let i = 0; i <= 10; i++) {
        const activity = i / 10;
        assert.ok(addFireActivity(activity) <= 1.0, `exceeded 1.0 for activity=${activity}`);
    }
});

test('result is always ≥ input (never decreases activity)', () => {
    for (let i = 0; i <= 10; i++) {
        const activity = i / 10;
        assert.ok(addFireActivity(activity) >= activity, `decreased for activity=${activity}`);
    }
});

test('activity=null: result is a finite number', () => {
    const result = addFireActivity(null);
    assert.ok(Number.isFinite(result), `got ${result}`);
});

test('activity=undefined: result is a finite number', () => {
    const result = addFireActivity(undefined);
    assert.ok(Number.isFinite(result), `got ${result}`);
});

test('activity=-0.5 (OOB low): result >= 0.0', () => {
    assert.ok(addFireActivity(-0.5) >= 0.0, `got ${addFireActivity(-0.5)}`);
});

test('activity=2.0 (OOB high): result === 1.0', () => {
    assert.strictEqual(addFireActivity(2.0), 1.0);
});

// --- 30. getFractureLineCount ---
console.log('\n--- 30. getFractureLineCount ---');

test('large (sizeIndex=0) returns 3', () => {
    assert.strictEqual(getFractureLineCount(0), 3);
});

test('medium (sizeIndex=1) returns 2', () => {
    assert.strictEqual(getFractureLineCount(1), 2);
});

test('small (sizeIndex=2) returns 1', () => {
    assert.strictEqual(getFractureLineCount(2), 1);
});

test('out-of-bounds low returns undefined', () => {
    assert.strictEqual(getFractureLineCount(-1), undefined);
});

test('out-of-bounds high returns undefined', () => {
    assert.strictEqual(getFractureLineCount(3), undefined);
});

test('null coerces to array[0]=3 OR undefined', () => {
    const result = getFractureLineCount(null);
    assert.ok(Number.isFinite(result) || result === undefined, `got ${result}`);
});

// --- 31. generateFractureLines ---
console.log('\n--- 31. generateFractureLines ---');

function makeSquareVerts(r) {
    return [
        { x:  r, y:  0 },
        { x:  0, y:  r },
        { x: -r, y:  0 },
        { x:  0, y: -r }
    ];
}
const SQ = makeSquareVerts(50);

// Length tests
test('count=0, verts=SQ → returns array of length 0 (empty)', () => {
    assert.strictEqual(generateFractureLines(SQ, 0).length, 0);
});

test('count=1, verts=SQ → returns array of length 1', () => {
    assert.strictEqual(generateFractureLines(SQ, 1).length, 1);
});

test('count=2, verts=SQ → returns array of length 2', () => {
    assert.strictEqual(generateFractureLines(SQ, 2).length, 2);
});

test('count=3, verts=SQ → returns array of length 3', () => {
    assert.strictEqual(generateFractureLines(SQ, 3).length, 3);
});

// Structure tests
test('element 0 has property p1', () => {
    const line = generateFractureLines(SQ, 1)[0];
    assert.ok('p1' in line);
});

test('element 0 has property p2', () => {
    const line = generateFractureLines(SQ, 1)[0];
    assert.ok('p2' in line);
});

test('p1 has numeric x', () => {
    const line = generateFractureLines(SQ, 1)[0];
    assert.ok(Number.isFinite(line.p1.x));
});

test('p1 has numeric y', () => {
    const line = generateFractureLines(SQ, 1)[0];
    assert.ok(Number.isFinite(line.p1.y));
});

test('p2 has numeric x', () => {
    const line = generateFractureLines(SQ, 1)[0];
    assert.ok(Number.isFinite(line.p2.x));
});

test('p2 has numeric y', () => {
    const line = generateFractureLines(SQ, 1)[0];
    assert.ok(Number.isFinite(line.p2.y));
});

// Bounds test
test('coords within [-50, 50] for count=3, SQ(r=50), 30 iterations', () => {
    for (let iter = 0; iter < 30; iter++) {
        const lines = generateFractureLines(SQ, 3);
        for (const line of lines) {
            assert.ok(line.p1.x >= -50 && line.p1.x <= 50, `iter=${iter} p1.x=${line.p1.x}`);
            assert.ok(line.p1.y >= -50 && line.p1.y <= 50, `iter=${iter} p1.y=${line.p1.y}`);
            assert.ok(line.p2.x >= -50 && line.p2.x <= 50, `iter=${iter} p2.x=${line.p2.x}`);
            assert.ok(line.p2.y >= -50 && line.p2.y <= 50, `iter=${iter} p2.y=${line.p2.y}`);
        }
    }
});

// Edge cases
test('count=0, verts=[] → []', () => {
    assert.strictEqual(generateFractureLines([], 0).length, 0);
});

test('count=2, verts=[] → [] (empty verts guard)', () => {
    assert.strictEqual(generateFractureLines([], 2).length, 0);
});

test('count=-1, verts=SQ → [] (negative count treated as 0)', () => {
    assert.strictEqual(generateFractureLines(SQ, -1).length, 0);
});

test('count=1, single-vertex polygon: must NOT throw; returns length 1 with finite coords', () => {
    let result;
    assert.doesNotThrow(() => { result = generateFractureLines([{ x: 10, y: 20 }], 1); });
    assert.strictEqual(result.length, 1);
    assert.ok(Number.isFinite(result[0].p1.x), 'p1.x should be finite');
    assert.ok(Number.isFinite(result[0].p1.y), 'p1.y should be finite');
    assert.ok(Number.isFinite(result[0].p2.x), 'p2.x should be finite');
    assert.ok(Number.isFinite(result[0].p2.y), 'p2.y should be finite');
});

test('count=1, verts=null → must NOT throw; returns []', () => {
    let result;
    assert.doesNotThrow(() => { result = generateFractureLines(null, 1); });
    assert.strictEqual(result.length, 0);
});

// --- 32. getIronFractureAlpha ---
console.log('\n--- 32. getIronFractureAlpha ---');

test('full health (IRON_HP=3, no hits) → 0', () => {
    assert.strictEqual(getIronFractureAlpha(3), 0);
});

test('one hit taken (hp=2) → 0.3 exactly', () => {
    assert.strictEqual(getIronFractureAlpha(2), 0.3);
});

test('two hits taken (hp=1) → 0.6 exactly', () => {
    assert.strictEqual(getIronFractureAlpha(1), 0.6);
});

test('destroyed/zero (edge) → 0', () => {
    assert.strictEqual(getIronFractureAlpha(0), 0);
});

test('negative (invalid) → 0', () => {
    assert.strictEqual(getIronFractureAlpha(-1), 0);
});

test('above max (hp=4) → 0', () => {
    assert.strictEqual(getIronFractureAlpha(4), 0);
});

test('null → 0', () => {
    assert.strictEqual(getIronFractureAlpha(null), 0);
});

test('undefined → 0', () => {
    assert.strictEqual(getIronFractureAlpha(undefined), 0);
});

test('for all integer inputs 0..3: result is in [0.0, 1.0]', () => {
    for (let hp = 0; hp <= 3; hp++) {
        const r = getIronFractureAlpha(hp);
        assert.ok(r >= 0 && r <= 1, `hp=${hp} result=${r} out of range`);
    }
});

// --- 33. generateFractureLines integration with getFractureLineCount ---
console.log('\n--- 33. generateFractureLines integration with getFractureLineCount ---');

function makeRegularNGon(n, r) {
    const verts = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return verts;
}
const verts12 = makeRegularNGon(12, 80);

test('sizeIndex=0: generateFractureLines returns exactly 3 lines', () => {
    const result = generateFractureLines(verts12, getFractureLineCount(0));
    assert.strictEqual(result.length, 3);
});

test('sizeIndex=1: generateFractureLines returns exactly 2 lines', () => {
    const result = generateFractureLines(verts12, getFractureLineCount(1));
    assert.strictEqual(result.length, 2);
});

test('sizeIndex=2: generateFractureLines returns exactly 1 line', () => {
    const result = generateFractureLines(verts12, getFractureLineCount(2));
    assert.strictEqual(result.length, 1);
});

test('all coords are finite numbers', () => {
    for (let si = 0; si < 3; si++) {
        const lines = generateFractureLines(verts12, getFractureLineCount(si));
        for (const line of lines) {
            assert.ok(Number.isFinite(line.p1.x), `si=${si} p1.x not finite`);
            assert.ok(Number.isFinite(line.p1.y), `si=${si} p1.y not finite`);
            assert.ok(Number.isFinite(line.p2.x), `si=${si} p2.x not finite`);
            assert.ok(Number.isFinite(line.p2.y), `si=${si} p2.y not finite`);
        }
    }
});

// ===== 34. getBulletTrailColor =====
console.log('\n--- 34. getBulletTrailColor ---');

test('player t=0 → #ffffff', () => {
    assert.strictEqual(getBulletTrailColor(false, 0), '#ffffff');
});

test('player t=1 → #00ccff', () => {
    assert.strictEqual(getBulletTrailColor(false, 1), '#00ccff');
});

test('UFO t=0 → #ffffff', () => {
    assert.strictEqual(getBulletTrailColor(true, 0), '#ffffff');
});

test('UFO t=1 → #ff4444', () => {
    assert.strictEqual(getBulletTrailColor(true, 1), '#ff4444');
});

test('player t=0.5 → #80e6ff', () => {
    assert.strictEqual(getBulletTrailColor(false, 0.5), '#80e6ff');
});

test('UFO t=0.5 → #ffa2a2', () => {
    assert.strictEqual(getBulletTrailColor(true, 0.5), '#ffa2a2');
});

test('format: length 7 and starts with #', () => {
    const r = getBulletTrailColor(false, 0.25);
    assert.strictEqual(r.length, 7);
    assert.strictEqual(r[0], '#');
});

test('PDA: t=-0.5 (below range) → length 7 and starts with #', () => {
    const r = getBulletTrailColor(false, -0.5);
    assert.strictEqual(r.length, 7);
    assert.strictEqual(r[0], '#');
});

test('PDA: t=1.5 (above range) → length 7 and starts with #', () => {
    const r = getBulletTrailColor(false, 1.5);
    assert.strictEqual(r.length, 7);
    assert.strictEqual(r[0], '#');
});

test('PDA: t=NaN → length 7 and starts with #', () => {
    const r = getBulletTrailColor(false, NaN);
    assert.strictEqual(r.length, 7);
    assert.strictEqual(r[0], '#');
});

// ===== 35. checkGraze =====
console.log('\n--- 35. checkGraze ---');

test('too far: dist=100, grazeR=75 → false', () => {
    assert.strictEqual(checkGraze(0, 0, 10, 100, 0, 50), false);
});

test('in graze zone: dist=70, grazeR=75, collR=60 → true', () => {
    assert.strictEqual(checkGraze(0, 0, 10, 70, 0, 50), true);
});

test('exact collision boundary: dist=60, collR=60 → true (inclusive >=)', () => {
    assert.strictEqual(checkGraze(0, 0, 10, 60, 0, 50), true);
});

test('inside collision: dist=55, collR=60 → false', () => {
    assert.strictEqual(checkGraze(0, 0, 10, 55, 0, 50), false);
});

test('same position: dist=0 → false', () => {
    assert.strictEqual(checkGraze(0, 0, 10, 0, 0, 50), false);
});

test('just outside graze: dist=76, grazeR=75 → false', () => {
    assert.strictEqual(checkGraze(0, 0, 10, 76, 0, 50), false);
});

test('diagonal in zone: (50,50), ar=60, shipR=10 → true', () => {
    // dist ≈ 70.71, collR=70, grazeR=90 → in graze zone
    assert.strictEqual(checkGraze(0, 0, 10, 50, 50, 60), true);
});

test('PDA: ar=0 (zero-radius asteroid) → false', () => {
    // grazeR = 1.5*0 = 0; guard rejects immediately
    assert.strictEqual(checkGraze(0, 0, 10, 1, 0, 0), false);
});

test('PDA: shipR=0 (zero-radius ship), dist=70, ar=50 → true', () => {
    // grazeR=75, collR=50, dist=70 → in graze zone
    assert.strictEqual(checkGraze(0, 0, 0, 70, 0, 50), true);
});

test('PDA: ar=-50 (negative radius) → false', () => {
    // Negative asteroid radius is nonsensical; guard must return false
    assert.strictEqual(checkGraze(0, 0, 10, 55, 0, -50), false);
});

// ===== 36. getLightningChargeAfterKill =====
console.log('\n--- 36. getLightningChargeAfterKill ---');

test('(0, true) → 10', () => {
    assert.strictEqual(getLightningChargeAfterKill(0, true), 10);
});

test('(50, true) → 60', () => {
    assert.strictEqual(getLightningChargeAfterKill(50, true), 60);
});

test('(90, true) → 100 (capped at max)', () => {
    assert.strictEqual(getLightningChargeAfterKill(90, true), 100);
});

test('(100, true) → 100 (already at max, no overflow)', () => {
    assert.strictEqual(getLightningChargeAfterKill(100, true), 100);
});

test('(99, true) → 100 (ceiling clamp)', () => {
    assert.strictEqual(getLightningChargeAfterKill(99, true), 100);
});

test('(0, false) → 0 (attract mode: charge unchanged)', () => {
    assert.strictEqual(getLightningChargeAfterKill(0, false), 0);
});

test('(50, false) → 50 (attract mode: no change)', () => {
    assert.strictEqual(getLightningChargeAfterKill(50, false), 50);
});

test('(100, false) → 100 (attract mode: no change)', () => {
    assert.strictEqual(getLightningChargeAfterKill(100, false), 100);
});

test('result is always finite for numeric input with inGame=true', () => {
    const result = getLightningChargeAfterKill(42, true);
    assert.ok(Number.isFinite(result), `expected finite number, got ${result}`);
});

test('result never exceeds 100 for any starting value >= 0 with inGame=true', () => {
    for (const v of [0, 10, 50, 90, 95, 99, 100, 200]) {
        const result = getLightningChargeAfterKill(v, true);
        assert.ok(result <= 100, `expected <= 100, got ${result} for input ${v}`);
    }
});

test('(null, true) → returns a finite number (null coerces to 0, result is 10)', () => {
    const result = getLightningChargeAfterKill(null, true);
    assert.ok(Number.isFinite(result), `expected finite number, got ${result}`);
});

test('(undefined, true) → returns a finite number (guard replaces undefined with 0)', () => {
    const result = getLightningChargeAfterKill(undefined, true);
    assert.ok(Number.isFinite(result), `expected finite number, got ${result}`);
});

// ===== 37. calcLightningJaggedVerts =====
console.log('\n--- 37. calcLightningJaggedVerts ---');

test('count=6 → returned array has exactly 6 elements', () => {
    const v = calcLightningJaggedVerts(0, 0, 100, 0, 6);
    assert.strictEqual(v.length, 6);
});

test('count=10 → returned array has exactly 10 elements', () => {
    const v = calcLightningJaggedVerts(0, 0, 100, 0, 10);
    assert.strictEqual(v.length, 10);
});

test('count=1 → returned array has exactly 1 element', () => {
    const v = calcLightningJaggedVerts(0, 0, 100, 0, 1);
    assert.strictEqual(v.length, 1);
});

test('all elements have finite x and y properties', () => {
    const v = calcLightningJaggedVerts(0, 0, 100, 50, 6);
    for (const pt of v) {
        assert.ok(Number.isFinite(pt.x), `x not finite: ${pt.x}`);
        assert.ok(Number.isFinite(pt.y), `y not finite: ${pt.y}`);
    }
});

test('horizontal segment: x in (-10, 110), y in [-12, 12]', () => {
    // Run multiple times to account for randomness
    for (let trial = 0; trial < 20; trial++) {
        const v = calcLightningJaggedVerts(0, 0, 100, 0, 6);
        for (const pt of v) {
            assert.ok(pt.x > -10 && pt.x < 110, `x=${pt.x} out of range (-10, 110)`);
            assert.ok(pt.y >= -12 && pt.y <= 12, `y=${pt.y} out of range [-12, 12]`);
        }
    }
});

test('vertical segment: y in (-10, 110), x in [-12, 12]', () => {
    for (let trial = 0; trial < 20; trial++) {
        const v = calcLightningJaggedVerts(0, 0, 0, 100, 6);
        for (const pt of v) {
            assert.ok(pt.y > -10 && pt.y < 110, `y=${pt.y} out of range (-10, 110)`);
            assert.ok(pt.x >= -12 && pt.x <= 12, `x=${pt.x} out of range [-12, 12]`);
        }
    }
});

test('count=0 → returns empty array []', () => {
    const v = calcLightningJaggedVerts(0, 0, 100, 0, 0);
    assert.deepStrictEqual(v, []);
});

test('null coordinates (treated as 0) → all verts have finite x and y', () => {
    const v = calcLightningJaggedVerts(null, null, 100, 0, 4);
    assert.strictEqual(v.length, 4, `expected 4 verts, got ${v.length}`);
    for (const pt of v) {
        assert.ok(Number.isFinite(pt.x), `x not finite: ${pt.x}`);
        assert.ok(Number.isFinite(pt.y), `y not finite: ${pt.y}`);
    }
});

// ===== 38. canFireLightning =====
console.log('\n--- 38. canFireLightning ---');

test('(100, false, true) → true', () => {
    assert.strictEqual(canFireLightning(100, false, true), true);
});

test('(99, false, true) → false (charge one below threshold)', () => {
    assert.strictEqual(canFireLightning(99, false, true), false);
});

test('(100, true, true) → false (ship is dead)', () => {
    assert.strictEqual(canFireLightning(100, true, true), false);
});

test('(100, false, false) → false (not in GAME state)', () => {
    assert.strictEqual(canFireLightning(100, false, false), false);
});

test('(0, false, true) → false (zero charge)', () => {
    assert.strictEqual(canFireLightning(0, false, true), false);
});

test('(0, false, false) → false', () => {
    assert.strictEqual(canFireLightning(0, false, false), false);
});

test('(100, true, false) → false (dead + wrong state)', () => {
    assert.strictEqual(canFireLightning(100, true, false), false);
});

test('result is a boolean for all inputs', () => {
    assert.strictEqual(typeof canFireLightning(100, false, true), 'boolean');
    assert.strictEqual(typeof canFireLightning(0, true, false), 'boolean');
});

test('(null, false, true) → returns a boolean (null charge < threshold)', () => {
    const result = canFireLightning(null, false, true);
    assert.strictEqual(typeof result, 'boolean');
});

test('(undefined, false, true) → returns a boolean (undefined charge < threshold)', () => {
    const result = canFireLightning(undefined, false, true);
    assert.strictEqual(typeof result, 'boolean');
});

// ===== 39. findLightningTargets =====
console.log('\n--- 39. findLightningTargets ---');

function makeLitAsteroid(x, y, id) {
    return { x, y, radius: 20, isUFO: false, id, sizeIndex: 0, type: 'normal' };
}

test('empty asteroid array, no UFO → returns []', () => {
    const result = findLightningTargets(0, 0, [], null, 250, 150, 5);
    assert.deepStrictEqual(result, []);
});

test('single asteroid at dist 200 (within firstRange=250) → length 1 with correct ref', () => {
    const a = makeLitAsteroid(200, 0, 1);
    const result = findLightningTargets(0, 0, [a], null, 250, 150, 5);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].ref, a);
});

test('single asteroid at dist 300 (outside firstRange=250) → []', () => {
    const a = makeLitAsteroid(300, 0, 1);
    const result = findLightningTargets(0, 0, [a], null, 250, 150, 5);
    assert.deepStrictEqual(result, []);
});

test('single asteroid at exactly firstRange distance → [] (exclusive <)', () => {
    const a = makeLitAsteroid(250, 0, 1);
    const result = findLightningTargets(0, 0, [a], null, 250, 150, 5);
    assert.deepStrictEqual(result, []);
});

test('two asteroids A(dist 100) and B(dist 50 from A, dist 150 from ship) → [A, B]', () => {
    const A = makeLitAsteroid(100, 0, 1);
    const B = makeLitAsteroid(150, 0, 2); // dist from ship=150, dist from A=50
    const result = findLightningTargets(0, 0, [A, B], null, 250, 150, 5);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0].ref, A);
    assert.strictEqual(result[1].ref, B);
});

test('greedy: nearer asteroid (dist 80) selected first', () => {
    const near = makeLitAsteroid(80, 0, 1);
    const far  = makeLitAsteroid(200, 0, 2);
    const result = findLightningTargets(0, 0, [far, near], null, 250, 150, 5);
    assert.strictEqual(result[0].ref, near);
});

test('UFO only, within firstRange → length 1, isUFO === true', () => {
    const ufoObj = { x: 100, y: 0, size: 'large' };
    const result = findLightningTargets(0, 0, [], ufoObj, 250, 150, 5);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].isUFO, true);
});

test('both asteroid and UFO within firstRange, UFO nearer → first target is UFO', () => {
    const a   = makeLitAsteroid(200, 0, 1);
    const ufoObj = { x: 100, y: 0, size: 'large' };
    const result = findLightningTargets(0, 0, [a], ufoObj, 250, 150, 5);
    assert.strictEqual(result[0].isUFO, true);
});

test('chain capped at maxChains=5: 7 asteroids in chain → length <= 5', () => {
    // 7 asteroids in a line, each 100px apart (within chainRange=150)
    const chain = [];
    for (let i = 0; i < 7; i++) {
        chain.push(makeLitAsteroid(i * 100, 0, i + 1));
    }
    const result = findLightningTargets(0, 0, chain, null, 250, 150, 5);
    assert.ok(result.length <= 5, `expected <= 5, got ${result.length}`);
});

test('no duplicate refs in returned array', () => {
    const chain = [];
    for (let i = 0; i < 6; i++) {
        chain.push(makeLitAsteroid(i * 100, 0, i + 1));
    }
    const result = findLightningTargets(0, 0, chain, null, 250, 150, 5);
    const refs = result.map(r => r.ref);
    const unique = new Set(refs);
    assert.strictEqual(unique.size, refs.length, 'duplicate refs found in result');
});

test('integration: getLightningChargeAfterKill accumulates charge correctly over 10 sequential kills', () => {
    let charge = 0;
    for (let kill = 1; kill <= 10; kill++) {
        charge = getLightningChargeAfterKill(charge, true);
        const expected = Math.min(kill * 10, 100);
        assert.strictEqual(charge, expected, `after kill ${kill}: expected ${expected}, got ${charge}`);
    }
    // 11th kill: already at max, charge must remain capped
    charge = getLightningChargeAfterKill(charge, true);
    assert.strictEqual(charge, 100, 'charge must remain capped at 100 after 11th kill');
});

// ===== Feature 011 — Asteroid Swarm Waves =====
console.log('\n--- generateSwarmAsteroidVerts ---');

test('member radius 8: returns 5 vertices', () => {
    const v = generateSwarmAsteroidVerts(8);
    assert.strictEqual(v.length, 5);
});

test('leader radius 12: returns 5 vertices', () => {
    const v = generateSwarmAsteroidVerts(12);
    assert.strictEqual(v.length, 5);
});

test('vertices have numeric x and y', () => {
    const v = generateSwarmAsteroidVerts(8);
    for (const vert of v) {
        assert.ok(typeof vert.x === 'number' && typeof vert.y === 'number');
    }
});

test('vertex radii near 8 (within ±10%)', () => {
    const v = generateSwarmAsteroidVerts(8);
    for (const vert of v) {
        const r = Math.hypot(vert.x, vert.y);
        assert.ok(r >= 7.2 && r <= 8.8, `radius=${r} not in [7.2,8.8]`);
    }
});

test('vertex radii near 12 (within ±10%)', () => {
    const v = generateSwarmAsteroidVerts(12);
    for (const vert of v) {
        const r = Math.hypot(vert.x, vert.y);
        assert.ok(r >= 10.8 && r <= 13.2, `radius=${r} not in [10.8,13.2]`);
    }
});

console.log('\n--- calcSwarmMemberOffsets ---');

test('returns count elements', () => {
    assert.strictEqual(calcSwarmMemberOffsets('line', 8, 0).length, 8);
    assert.strictEqual(calcSwarmMemberOffsets('v', 9, 0).length, 9);
    assert.strictEqual(calcSwarmMemberOffsets('circle', 10, 0).length, 10);
});

test('index 0 always at (0,0) for all patterns', () => {
    for (const p of ['line', 'v', 'circle']) {
        const offsets = calcSwarmMemberOffsets(p, 8, 0);
        assert.ok(Math.abs(offsets[0].x) < 1e-9 && Math.abs(offsets[0].y) < 1e-9,
            `${p}: leader offset should be (0,0), got (${offsets[0].x},${offsets[0].y})`);
    }
});

test('line pattern travelAngle=0: index 1 x≈-25, y≈0', () => {
    const offsets = calcSwarmMemberOffsets('line', 5, 0);
    assert.ok(Math.abs(offsets[1].x - (-25)) < 0.01, `x=${offsets[1].x}`);
    assert.ok(Math.abs(offsets[1].y) < 0.01, `y=${offsets[1].y}`);
});

test('line pattern travelAngle=0: index 2 x≈-50, y≈0', () => {
    const offsets = calcSwarmMemberOffsets('line', 5, 0);
    assert.ok(Math.abs(offsets[2].x - (-50)) < 0.01, `x=${offsets[2].x}`);
    assert.ok(Math.abs(offsets[2].y) < 0.01, `y=${offsets[2].y}`);
});

test('circle pattern: non-leader offsets have radius≈40', () => {
    const offsets = calcSwarmMemberOffsets('circle', 9, 0);
    for (let i = 1; i < offsets.length; i++) {
        const r = Math.hypot(offsets[i].x, offsets[i].y);
        assert.ok(Math.abs(r - 40) < 0.01, `member ${i} radius=${r}`);
    }
});

test('v-formation: non-leader members are behind leader (negative x when travelAngle=0)', () => {
    const offsets = calcSwarmMemberOffsets('v', 7, 0);
    for (let i = 1; i < offsets.length; i++) {
        assert.ok(offsets[i].x < 0, `member ${i} x=${offsets[i].x} should be negative (trailing) when travelAngle=0`);
    }
});

console.log('\n--- getSwarmMemberScore ---');

test('leader score = 500', () => {
    assert.strictEqual(getSwarmMemberScore(true), 500);
});

test('member score = 150', () => {
    assert.strictEqual(getSwarmMemberScore(false), 150);
});

console.log('\n--- shouldSpawnSwarm ---');

test('all conditions met: returns true', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.10, false, false, true), true);
});

test('level 3 (below min 4): returns false', () => {
    assert.strictEqual(shouldSpawnSwarm(3, 0.10, false, false, true), false);
});

test('has active swarm: returns false', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.10, true, false, true), false);
});

test('boss wave active: returns false', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.10, false, true, true), false);
});

test('timer not ready: returns false', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.10, false, false, false), false);
});

test('roll 0.35 >= 0.30: returns false', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.35, false, false, true), false);
});

test('roll exactly 0.30: returns false (strict <)', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.30, false, false, true), false);
});

test('roll 0.299: returns true', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.299, false, false, true), true);
});

test('high level 10 with valid conditions: returns true', () => {
    assert.strictEqual(shouldSpawnSwarm(10, 0.10, false, false, true), true);
});

// --- generateSwarmAsteroidVerts additional ---
test('vertices angularly distributed ~2π/5 apart', () => {
    const v = generateSwarmAsteroidVerts(8);
    for (let i = 0; i < v.length; i++) {
        const a1 = Math.atan2(v[i].y, v[i].x);
        const a2 = Math.atan2(v[(i + 1) % v.length].y, v[(i + 1) % v.length].x);
        let diff = a2 - a1;
        if (diff < 0) diff += 2 * Math.PI;
        assert.ok(Math.abs(diff - 2 * Math.PI / 5) < 0.05, `angle diff=${diff}`);
    }
});

test('radius=0: still returns 5 vertices', () => {
    assert.strictEqual(generateSwarmAsteroidVerts(0).length, 5);
});

test('negative radius: still returns 5 vertices', () => {
    assert.strictEqual(generateSwarmAsteroidVerts(-1).length, 5);
});

test('null radius: still returns 5 vertices', () => {
    assert.strictEqual(generateSwarmAsteroidVerts(null).length, 5);
});

// --- calcSwarmMemberOffsets additional ---
test('line pattern travelAngle=PI/2: index 1 x≈0, y≈-25', () => {
    const o = calcSwarmMemberOffsets('line', 3, Math.PI / 2);
    assert.ok(Math.abs(o[1].x) < 0.01, `x=${o[1].x}`);
    assert.ok(Math.abs(o[1].y - (-25)) < 0.01, `y=${o[1].y}`);
});

test('v-formation: paired wing members mirror y offsets', () => {
    const o = calcSwarmMemberOffsets('v', 5, 0);
    assert.ok(Math.abs(Math.abs(o[1].y) - Math.abs(o[2].y)) < 0.01,
        `|o[1].y|=${Math.abs(o[1].y)} vs |o[2].y|=${Math.abs(o[2].y)}`);
});

test('circle pattern count=9: members evenly spaced (2π/8 apart)', () => {
    const o = calcSwarmMemberOffsets('circle', 9, 0);
    for (let i = 1; i < 8; i++) {
        const a1 = Math.atan2(o[i].y, o[i].x);
        const a2 = Math.atan2(o[i + 1].y, o[i + 1].x);
        let diff = a2 - a1;
        if (diff < 0) diff += 2 * Math.PI;
        assert.ok(Math.abs(diff - 2 * Math.PI / 8) < 0.01, `step ${i} diff=${diff}`);
    }
});

test('count=0: returns empty array', () => {
    assert.strictEqual(calcSwarmMemberOffsets('line', 0, 0).length, 0);
});

test('count=1: returns only leader at (0,0)', () => {
    const o = calcSwarmMemberOffsets('line', 1, 0);
    assert.strictEqual(o.length, 1);
    assert.ok(Math.abs(o[0].x) < 1e-9 && Math.abs(o[0].y) < 1e-9);
});

test('unknown pattern: falls through to circle behavior (non-leader at radius≈40)', () => {
    const o = calcSwarmMemberOffsets('unknown', 3, 0);
    assert.strictEqual(o.length, 3);
    const r = Math.hypot(o[1].x, o[1].y);
    assert.ok(Math.abs(r - 40) < 0.01, `radius=${r}`);
});

// --- getSwarmMemberScore additional ---
test('null input: returns member score (150)', () => {
    assert.strictEqual(getSwarmMemberScore(null), 150);
});

test('undefined input: returns member score (150)', () => {
    assert.strictEqual(getSwarmMemberScore(undefined), 150);
});

test('0 input: returns member score (150)', () => {
    assert.strictEqual(getSwarmMemberScore(0), 150);
});

// --- shouldSpawnSwarm additional ---
test('roll=0.0: returns true', () => {
    assert.strictEqual(shouldSpawnSwarm(4, 0.00, false, false, true), true);
});

test('roll < 0: returns true (below threshold)', () => {
    assert.strictEqual(shouldSpawnSwarm(4, -0.01, false, false, true), true);
});

test('NaN level: returns false', () => {
    assert.strictEqual(shouldSpawnSwarm(NaN, 0.10, false, false, true), false);
});

// ===== Final Summary =====
console.log('\n=============================');
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
