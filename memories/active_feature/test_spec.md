# Feature 006 — Chromatic Kill Flash — Test Spec

## `tests/game.test.js`

### Additions to `require` destructuring at top
Add to the existing destructuring import:
```
getKillFlashColor,
getKillFlashBaseRadius,
getKillFlashBonusRadius,
getNextComboBonus,
```

---

### Test group: `getKillFlashColor(roll)`
Console label: `--- getKillFlashColor ---`

The palette is `['#FF004D','#00FFCE','#FFD700','#FF6EFF','#29ADFF','#00FF44','#FF7744','#FFFFFF']` (8 entries). Index = `Math.floor(roll * 8)`.

| Input `roll` | Expected index | Expected return |
|---|---|---|
| `0.0` | 0 | `'#FF004D'` |
| `0.125` | 1 | `'#00FFCE'` |
| `0.25` | 2 | `'#FFD700'` |
| `0.5` | 4 | `'#29ADFF'` |
| `0.999` | 7 | `'#FFFFFF'` |
| `0.875` | 7 | `'#FFFFFF'` |

- DO NOT mock `Math.random` or the palette. Use literal roll values.
- Use `assert.strictEqual` for all.

---

### Test group: `getKillFlashBaseRadius(sizeIndex)`
Console label: `--- getKillFlashBaseRadius ---`

| Input | Expected |
|---|---|
| `0` | `160` |
| `1` | `120` |
| `2` | `80` |
| `null` | `100` (UFO fallback) |
| `undefined` | `100` (UFO fallback) |
| `'ufo'` | `100` (UFO fallback) |

- Use `assert.strictEqual` for all.

---

### Test group: `getKillFlashBonusRadius(baseRadius, comboBonus)`
Console label: `--- getKillFlashBonusRadius ---`

| `baseRadius` | `comboBonus` | Expected |
|---|---|---|
| `160` | `0` | `160` |
| `160` | `0.10` | `176` |
| `160` | `0.50` | `240` |
| `160` | `0.99` | `240` (capped at 50%; `1.5 * 160 = 240`) |
| `100` | `0` | `100` |
| `100` | `0.20` | `120` |
| `80` | `0.30` | `104` |

- Use `assert.ok(Math.abs(result - expected) < 1e-9)` for floating-point comparisons.
- DO NOT mock anything.

---

### Test group: `getNextComboBonus(currentBonus, comboTimer)`
Console label: `--- getNextComboBonus ---`

Semantics: if `comboTimer > 0` (within combo window), increment bonus by 0.10, capped at 0.50. If `comboTimer <= 0`, return 0 (first kill or window expired).

| `currentBonus` | `comboTimer` | Expected |
|---|---|---|
| `0` | `0` | `0` (first kill, no bonus) |
| `0` | `0.15` | `0.10` (combo active, first increment) |
| `0.10` | `0.15` | `0.20` (second consecutive) |
| `0.20` | `0.15` | `0.30` |
| `0.40` | `0.15` | `0.50` (hits cap) |
| `0.50` | `0.15` | `0.50` (already at cap) |
| `0.50` | `0` | `0` (window expired, reset) |
| `0.30` | `0` | `0` (window expired, reset) |

- Use `assert.ok(Math.abs(result - expected) < 1e-9)` for values, `assert.strictEqual` where result is expected to be exactly `0`.
- DO NOT mock timers or state.

---

### Constraints
- All tests use `assert.strictEqual` or `assert.ok(Math.abs(...) < 1e-9)` — no custom assertions.
- DO NOT test rendering functions (`drawKillFlashRings`, `drawAfterimageLines`) — they require `ctx`.
- DO NOT test audio functions — they require `AudioContext`.
- DO NOT test `spawnKillFlashVFX`, `spawnKillFlashRing`, or `spawnAfterimageLines` — they mutate module-level state and require integration testing.
- DO NOT mock `Math.random` unless the test explicitly constructs a deterministic roll.
- Follow existing test file formatting: `test('description', () => { ... })` calls grouped under `console.log('\n--- group ---')`.
