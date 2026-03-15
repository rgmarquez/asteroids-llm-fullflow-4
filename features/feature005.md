# Feature: Special Asteroid Types

**New Entities**
- **CrystalAsteroid**: A distinctly shaped asteroid with sharper, more angular vertices, rendered in cyan (#00FFFF) lines. When destroyed, it always drops a PowerUp (see Feature 01) and splits into fast-moving fragments instead of normal child asteroids.
- **VolatileAsteroid**: An asteroid rendered in red/orange (#FF4400) lines that pulses in brightness. When hit by a bullet, it does not split. Instead, it explodes violently, destroying all other asteroids within a 120px radius (chain reaction possible).
- **IronAsteroid**: A heavy asteroid rendered in dull yellow (#AAAA44) with thicker lines (3px stroke). Requires 3 hits to destroy (does not split until fully destroyed, then splits normally). Each hit produces a spark shower and the asteroid flashes white briefly.

**Modified Entities**
- **Asteroid spawner**: When generating asteroids for a new wave, there is a 10% chance per asteroid (applied independently) that it becomes a CrystalAsteroid, a 10% chance it becomes a VolatileAsteroid, and a 5% chance it becomes an IronAsteroid. The remainder are normal asteroids. Special types only appear from wave 3 onward.
- **Asteroid**: The base asteroid object must support a `type` property and type-specific rendering, health, and destruction behavior.
- **Collision system**: Must handle IronAsteroid multi-hit logic and VolatileAsteroid area-of-effect destruction.

**Behaviors & Interactions**
- **CrystalAsteroid**: Moves 20% faster than a normal asteroid of the same size. On destruction, spawns a guaranteed PowerUp at its location. Child asteroids from splitting are always normal type.
- **VolatileAsteroid**: Moves at normal speed. On hit, produces a large ExplosionRing (radius 120px, orange color). Any asteroid whose center is within 120px is instantly destroyed (scoring points for the player and potentially triggering chain reactions if another VolatileAsteroid is caught). UFOs within the radius are also destroyed. The player ship within the radius is also destroyed. Does not split; it is fully consumed.
- **IronAsteroid**: Has 3 hit points. Each bullet hit reduces HP by 1 and produces a white flash (the asteroid renders fully white for 50ms) and 8 spark particles (yellow, short-lived). At 0 HP, it splits normally into standard child asteroids. Moves 20% slower than a normal asteroid of the same size.
- Scoring: CrystalAsteroid awards 1.5x the normal points for its size. VolatileAsteroid awards 2x the normal points. IronAsteroid awards 2x the normal points (on final destruction only). Chain-reaction kills from VolatileAsteroid award normal points.

**Visual / Audio**
- CrystalAsteroid: drawn with #00FFFF stroke, vertices are more jagged (use smaller random offsets from the base polygon, creating sharper points). A subtle inner glow effect: draw the shape a second time at 50% scale and 20% opacity, centered.
- VolatileAsteroid: drawn with #FF4400 stroke. Brightness pulses using a sinusoidal alpha modulation (0.6 to 1.0, 3Hz). On explosion, produce a large orange (#FF6600) ExplosionRing and 40 orange/red particles.
- IronAsteroid: drawn with #AAAA44 stroke, lineWidth 3. On each hit, flash white for 50ms and emit 8 yellow (#FFFF00) spark particles (velocity 80-150px/s, lifespan 0.2s).
- CrystalAsteroid destruction sound: high-pitched crystalline shatter. White noise filtered through a high band (2000-4000Hz), 200ms, fast decay.
- VolatileAsteroid explosion sound: deep boom. Sine wave starting at 80Hz, 400ms duration, high initial amplitude, slow decay. Layer with white noise burst at 100ms.
- IronAsteroid hit sound (non-lethal): metallic clang. Square wave at 800Hz, 50ms, sharp attack and decay.

**Additional Instructions**
- Special asteroid types do not appear during attract mode. Attract mode uses only normal asteroids.
- When a large special asteroid splits, its children are always normal asteroids of the appropriate size.
- VolatileAsteroid chain reactions are processed in the same frame. Use a queue or iterative approach to avoid infinite loops (a destroyed VolatileAsteroid cannot trigger itself).

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.