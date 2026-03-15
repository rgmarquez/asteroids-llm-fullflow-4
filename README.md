# Asteroids Clone

A browser-based clone of the Atari Asteroids (1979) arcade game, implemented in vanilla JavaScript with Web Audio API.

## How to Run

```bash
python3 -m http.server 8100
```

Then open [http://localhost:8100](http://localhost:8100) in your browser.

## Controls

| Key         | Action          |
|-------------|-----------------|
| Left Arrow  | Rotate left     |
| Right Arrow | Rotate right    |
| Up Arrow    | Thrust          |
| Space       | Fire            |
| C           | Insert coin     |
| 1           | Start game      |
| E           | Fire Chain Lightning (requires full charge) |
> **Power-up collection**: Fly your ship over a floating icon to collect it.
## Gameplay

- **Attract Mode**: The game runs a demo loop when no credits are inserted.
- **Lives**: Each game starts with 3 lives.
- **Asteroids**: Three sizes — large, medium, and small. Larger asteroids split into smaller ones when shot.
- **UFOs**: Two types — large (inaccurate) and small (accurate/dangerous).
- **Scoring**: Points are awarded for destroying asteroids and UFOs. Higher scores are rewarded for smaller targets.

## Special Asteroid Types

Starting from wave 3, asteroids may spawn as one of three special subtypes with unique behaviors and scoring multipliers.

| Type              | Color     | Spawn Chance | Behavior                                                                                     | Score    |
|-------------------|-----------|--------------|----------------------------------------------------------------------------------------------|----------|
| **CrystalAsteroid** | Cyan `#00FFFF` | 10% per wave asteroid | 20% faster than normal; **guaranteed PowerUp drop** on destruction; crystal shatter VFX + sound. | 1.5× base |
| **VolatileAsteroid** | Orange-red `#FF4400` | 10% per wave asteroid | Pulses in brightness; **AOE explosion (120 px radius)** on bullet hit; triggers chain reactions with nearby volatiles; destroys ship and UFO in radius; explosive VFX + sound. | 2× base |
| **IronAsteroid** | Olive `#AAAA44` | 5% per wave asteroid | **3-hit health** — white flash + yellow sparks on non-lethal hits; 20% slower than normal; metallic clang sound on impact. **Progressive fracture reveal**: fracture lines appear dim at hp=2, brighter at hp=1, and fully lit on lethal hit. | 2× base |

### Notes
- Special asteroids only begin spawning from wave 3 onward; waves 1–2 are standard.
- A VolatileAsteroid explosion can chain-detonate adjacent VolatileAsteroids within range.
- The VolatileAsteroid AOE affects both the player's ship and active UFOs.
- CrystalAsteroid power-up drops are in addition to the normal 5% drop chance from medium/small asteroids.
- IronAsteroid fracture lines intensify with each hit, providing a clear visual health indicator without a numeric HUD.

## Particle Trails & Explosion Effects

A pooled particle system (300-particle cap) adds visual feedback throughout gameplay:

- **Ship Thrust Trail**: 3 orange/yellow particles emitted per frame while thrusting.
- **Bullet Trails**: A comet-tail of colored trail segments follows each bullet (see [Bullet Ricochet Trails & Impact Sparks](#bullet-ricochet-trails--impact-sparks)).
- **Asteroid Destruction Burst**: Grey-white particles on split/destroy — 10 (small), 20 (medium), 30 (large).
- **Dust Cloud**: 8–15 dim grey particles linger at every asteroid destruction site, fading out over ~0.5 s.
- **UFO Destruction Burst**: 25 green particles on UFO kill.
- **Explosion Ring**: An expanding circle overlay fires on large asteroid and UFO destruction events.

All effects are purely visual and have no impact on collision detection, scoring, or audio.

## Asteroid Fracture System

Every asteroid is assigned fracture lines at spawn. When struck lethally, a 0.15 s crack animation plays before the asteroid splits.

### Fracture Lines

| Asteroid Size | Fracture Line Count |
|---------------|---------------------|
| Small         | 1                   |
| Medium        | 2                   |
| Large         | 3                   |

- Lines are generated procedurally at creation and remain consistent throughout the asteroid's lifetime.
- During normal flight the lines are rendered at low opacity in the asteroid's base color.

### Crack Animation (0.15 s)

On a lethal hit:
1. Fracture lines flash white.
2. The two polygon halves translate **4 px apart** along the fracture axis.
3. The asteroid becomes **non-interactive** for the duration — bullets pass through it.
4. After 0.15 s the asteroid splits as normal.

### IronAsteroid Progressive Fracture

IronAsteroids reveal their fracture lines progressively as they take damage:

| HP State | Fracture Line Appearance |
|----------|--------------------------|
| hp = 3 (full) | Hidden                |
| hp = 2       | Dim (low opacity)     |
| hp = 1       | Bright (high opacity) |
| Lethal hit   | Full white flash      |

### Fracture Audio

| Event            | Sound                                               |
|------------------|-----------------------------------------------------|
| Crack animation  | Bandpass-filtered snap at **1500 Hz** (0.15 s)      |
| Asteroid split   | Low-frequency crunch at **400 Hz** (0.2 s)          |

---

## Kill Flash & Combo VFX

Every asteroid and UFO destruction triggers a layered visual and audio feedback burst. All effects are active during gameplay only — suppressed in attract mode.

### KillFlashRing

An expanding colored ring appears at the destruction point and vanishes over 0.35 s.

| Target              | Ring Diameter |
|---------------------|---------------|
| Large asteroid      | 160 px        |
| Medium asteroid     | 120 px        |
| Small asteroid      | 80 px         |
| UFO                 | 100 px        |

- Color is chosen from an 8-color palette, cycling per kill.
- Maximum 30 simultaneous rings.

### Combo Multiplier

Rapid kills within a **0.3 s** window stack a size bonus on each subsequent `KillFlashRing`:

- Each chained kill adds **+10%** to the ring's base radius.
- Bonus caps at **+50%** (5 consecutive rapid kills).

### AfterimageLine

On destruction, each polygon vertex of the asteroid emits a short line segment that holds for 0.1 s then shrinks and fades over 0.25 s. Maximum 60 simultaneous lines.

### Kill Ping (Audio)

Each kill plays a sine-wave ping at a random frequency between **800–1600 Hz**, lasting **35 ms** at amplitude **0.08**. The pitch varies per kill for auditory variety.

---

## Ship Reactive Glow & Aura

The player's ship emits layered visual and audio effects that react to its state in real time. All effects are suppressed during attract mode.

### ShipAura

A soft, pulsing glow ring drawn around the ship at all times during gameplay.

- Color shifts between blue and white based on current power-up state.
- Radius and opacity pulse at a low frequency for a living, breathing look.
- No gameplay effect; purely cosmetic.

### ThrustFlare

When the ship is thrusting, a bright radial flare blooms from the engine nozzle in addition to the existing particle trail.

- Flare size scales with thrust duration (ramps up over ~0.3 s, decays instantly when thrust is released).
- Color: warm orange core with a yellow-white halo.

### MuzzleFlash

A brief flash appears at the ship's nose on every bullet fired.

- Duration: ~60 ms.
- Color: white-yellow, radius ~8 px.
- Independent of fire rate; each shot produces its own flash.

### Audio Layers

| Event         | Sound                                         |
|---------------|-----------------------------------------------|
| Thrust active | Low-frequency engine drone (looped, 80 Hz)    |
| Thrust end    | Short engine cut-off transient                |
| Bullet fired  | High-pitched muzzle crack (2 kHz, 20 ms)      |

---

## Screen Shake & Impact Effects

Collisions and explosions produce physical feedback:

- **Screen Shake**: The canvas jolts on impact. Intensity (px) per event: large asteroid = 6, medium = 3, small = 1, UFO = 5, ship death = 10. Concurrent events use the higher value; shake decays 15 %/frame and stops below 0.5 px.
- **Impact Flash**: A full-screen white flash (opacity 0.3 → 0, 150 ms) fires when the player's ship is destroyed.
- Shake is suppressed during attract mode.

## Power-Ups

Destroying a medium or small asteroid has a 5% chance to drop a power-up at the destruction point. Power-ups drift across the screen and despawn after 8 seconds if not collected.

| Power-Up       | Icon                  | Color   | Effect                                                                  | Duration |
|----------------|-----------------------|---------|-------------------------------------------------------------------------|----------|
| **Shield**     | Cyan hexagon          | Cyan    | Wraps the ship in a protective bubble that absorbs one hit, then breaks. | 10 s     |
| **Rapid Fire** | Orange double-triangle | Orange  | Doubles fire rate; raises max simultaneous bullets from 4 to 8.         | 10 s     |
| **Spread Shot**| Magenta triple-dot    | Magenta | Each trigger press fires 3 bullets in a −10°/0°/+10° fan.              | 10 s     |
| **Extra Life** | Green plus sign       | Green   | Grants one extra life immediately; does not replace an active power-up. | Instant  |

### Notes
- Only one timed power-up (Shield, Rapid Fire, Spread Shot) can be active at a time; collecting a new one replaces the current one and resets the timer.
- The active power-up type and a shrinking timer bar are shown in the HUD below the score.
- The Shield bubble pulses visually; when it breaks it emits a cyan particle burst.
- Power-ups do not appear during attract mode.

## Bullet Ricochet Trails & Impact Sparks

Bullets now carry persistent visual history and produce reactive effects on contact.

### Bullet Comet Trails

Each active bullet renders a series of fading trail segments behind it, producing a comet-tail effect.

- Trail length scales with bullet velocity; older segments shrink and fade toward transparency.
- Trail color is determined by `getBulletTrailColor()` (exported pure function) and varies by bullet source (ship vs. UFO).
- Trails are purely visual and have no collision footprint.

### Impact Sparks

When a bullet destroys an asteroid or UFO, a directional spark burst fires at the point of contact.

| Target            | Spark Count | Color          |
|-------------------|-------------|----------------|
| Small asteroid    | 6           | White/grey     |
| Medium asteroid   | 10          | White/grey     |
| Large asteroid    | 14          | White/grey     |
| UFO               | 12          | Green/white    |

- Sparks radiate outward from the impact normal, then fade and shrink over ~0.2 s.
- Governed by the existing 300-particle pool; sparks share capacity with other particle effects.

### Graze Glow

When an asteroid passes within the graze threshold of the ship without making contact, a brief glow pulses around the ship.

- Detected by `checkGraze()` (exported pure function); triggers once per asteroid pass.
- Glow color: amber/yellow, radius ~20 px beyond the ship hull, duration ~0.25 s.
- Purely cosmetic; does not affect shield state or scoring.

### Audio

| Event               | Sound                                                      |
|---------------------|------------------------------------------------------------|
| Bullet impact       | Short tick at **3 kHz**, 15 ms — fires on every asteroid/UFO hit |
| Graze               | Rising zing sweep (**400→1200 Hz**, 80 ms) — fires once per graze event |

---

## Chain Lightning Weapon

A charge-based special weapon that chains electrical bolts across multiple targets simultaneously.

### Charge Meter

- A **LightningCharge** meter (0–100) is tracked during gameplay.
- Each enemy kill grants **+10 charge**, capped at 100.
- A vertical charge bar is displayed on the right side of the HUD.
- The bar pulses cyan when charge reaches 100 (ready to fire).

### Firing

- Press **E** when charge is at 100 to release the lightning bolt.
- The bolt chains up to **5 targets**: initial acquisition range **250 px**, subsequent chain range **150 px**.
- Each struck object is **instantly destroyed** — asteroids (all sizes/types), UFOs, and volatile asteroids.
- Destruction grants normal score and triggers standard VFX/particles for each target.
- If no targets are in range, a harmless arc discharge fires and consumes the charge.

### Visuals

- Bolt segments are rendered as **jagged cyan polylines** with forking branches.
- Bolts flicker and animate for their brief display duration.
- A bright **node flash** appears at each struck target's position.

### Audio

| Event                  | Sound                                  |
|------------------------|----------------------------------------|
| Bolt fired (hits)      | Electrical crackle + sharp snap        |
| Harmless arc discharge | Soft electrical crackle                |

### Exported Pure Functions

| Function                    | Description                                              |
|-----------------------------|----------------------------------------------------------|
| `getLightningChargeAfterKill` | Returns new charge value after a kill (+10, capped 100) |
| `calcLightningJaggedVerts`   | Generates jagged vertex array for a bolt segment         |
| `canFireLightning`           | Returns true if charge === 100                           |
| `findLightningTargets`       | Resolves chain target list from a candidate array        |

---

## Asteroid Swarm Waves

Starting from wave 4, there is a 30% chance per wave that a **SwarmFormation** spawns mid-wave. At most one swarm is active at a time; swarms do not spawn during boss waves or attract mode.

### Formation

A SwarmFormation consists of 8–12 SwarmAsteroids plus a single SwarmLeader, entering from a random screen edge and traveling in a straight line at 100–140 px/s. Three patterns are chosen at random:

| Pattern    | Layout                                                                  |
|------------|-------------------------------------------------------------------------|
| **Line**   | Leader at front; all others single-file behind, 25 px apart             |
| **V**      | Leader at front; pairs of members trail on left/right wings at 30°      |
| **Circle** | Leader at center; members orbit at 40 px radius, rotating at 120°/s    |

### Scoring

| Event                        | Points |
|------------------------------|--------|
| SwarmAsteroid destroyed      | 150    |
| SwarmLeader destroyed        | 500    |
| Entire swarm cleared (bonus) | +2000  |

### Behaviors

- **Leader destroyed →** all remaining members scatter into independent random trajectories (60–120 px/s), wrap the screen, and persist until destroyed.
- **Whole swarm cleared →** a floating "SWARM CLEARED" text (orange, drifts up, 1.5 s fade) plus a 2000-point bonus appear at the formation's last center.
- **Swarm exits screen →** remaining members despawn silently; no penalty.
- **Normal asteroid/swarm collision →** both destroyed; no score awarded for the swarm asteroid.

### Visuals

- **SwarmAsteroid**: compact 5-vertex polygon, ~8 px radius, orange stroke (`#FF8800`), 1 px lineWidth, faint outer glow (alpha 0.15).
- **SwarmLeader**: same shape but 12 px radius, red stroke (`#FF2200`), 1.5 px lineWidth, brighter glow (alpha 0.25).
- All members pulse in unison (alpha 0.7 → 1.0, 2 Hz) while in formation.
- On scatter: each member emits 3 orange trail particles for 0.5 s.

### Audio

| Event                 | Sound                                                                          |
|-----------------------|--------------------------------------------------------------------------------|
| Swarm on screen       | 3 detuned sawtooth oscillators (150/155/160 Hz), amplitude 0.03, fades in/out |
| SwarmLeader destroyed | White-noise crack (60 ms, 2500 Hz bandpass) + descending sine sweep 1000→200 Hz |
| Swarm cleared         | Ascending 5-note scale C5–D5–E5–G5–C6, 40 ms per note                         |

### Exported Pure Functions

| Function                     | Description                                                          |
|------------------------------|----------------------------------------------------------------------|
| `generateSwarmAsteroidVerts` | Generates a 5-vertex polygon for a swarm asteroid at given radius    |
| `calcSwarmMemberOffsets`     | Computes per-member offset vectors for a given formation pattern     |
| `getSwarmMemberScore`        | Returns 500 for leader, 150 for member                              |
| `shouldSpawnSwarm`           | Returns true when all spawn conditions are satisfied                 |

---

## Running Tests

```bash
node tests/game.test.js
```

340 tests across all gameplay systems.

## File Structure

| File                  | Description                                  |
|-----------------------|----------------------------------------------|
| `index.html`          | Entry point; sets up the canvas and loads the game |
| `asteroids.js`        | All game logic, rendering, and audio         |
| `tests/game.test.js`  | Automated test suite                         |
