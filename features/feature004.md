# Feature: Particle Trails and Enhanced Explosions

**New Entities**
- **TrailParticle**: A tiny colored point or short line segment emitted behind moving objects. Each has a position, velocity, color, alpha, and lifespan.
- **ExplosionRing**: A rapidly expanding circle rendered as a thin colored ring that fades out, used for large destruction events.

**Modified Entities**
- **Ship**: Emits orange/yellow TrailParticles from its rear when thrusting.
- **Bullet**: Emits faint white TrailParticles along its path (1 particle every 2 frames).
- **Asteroid**: On destruction, emits 10/20/30 TrailParticles (small/med/large) in the asteroid's approximate color (grey-white) plus an ExplosionRing for large asteroids.
- **UFO**: On destruction, emits 25 green TrailParticles and an ExplosionRing.
- **Particle system**: A pooled array of TrailParticles, max 300 active at once. Oldest particles are recycled when the pool is full.

**Behaviors & Interactions**
- Ship thrust particles: emitted from the rear vertex of the ship, velocity is ship velocity plus a random spread (cone 30 degrees opposite thrust direction), speed 40-80px/s. Color randomly chosen from [#FF6600, #FF9900, #FFCC00]. Lifespan 0.3-0.5s. 3 particles per frame while thrusting.
- Bullet trail particles: emitted at the bullet's current position, velocity is near-zero (slight random drift, +/-5px/s), color white at alpha 0.4. Lifespan 0.15s. 1 particle every 2 frames.
- Asteroid destruction particles: emitted from the asteroid center, velocity is radial outward at 20-100px/s with random spread. Color #CCCCCC. Lifespan 0.3-0.8s.
- ExplosionRing: spawned at destruction point, starts at radius 0, expands at 200px/s, alpha starts at 0.8 and decays to 0 over 0.4s. Stroke color: white for asteroids, green (#00FF66) for UFOs. Stroke width 1px.
- All TrailParticles linearly fade alpha to 0 over their lifespan.

**Visual / Audio**
- TrailParticles are rendered as 1-2px filled circles or 3px line segments in the direction of their velocity.
- ExplosionRing is rendered as a strokeStyle circle (arc 0 to 2*PI), no fill.
- No new audio. This feature is purely visual.

**Additional Instructions**
- Use an object pool to avoid garbage collection pressure. Pre-allocate the particle array.
- Particles do not collide with anything. They are purely decorative.
- Particles do not wrap around the screen; they simply fade and die.
- During attract mode, drifting asteroids should not emit particles, but asteroid-asteroid collisions (if any) are excluded since asteroids do not collide with each other in the base game.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.