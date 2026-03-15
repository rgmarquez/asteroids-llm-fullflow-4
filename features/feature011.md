# Feature: Asteroid Swarm Waves

**New Entities**
- **SwarmAsteroid**: A small, fast asteroid that travels in formation with other SwarmAsteroids. Visually distinct: rendered as a compact, angular shape in orange (#FF8800) with a faint pulsing glow.
- **SwarmFormation**: A logical controller that manages a group of 8-12 SwarmAsteroids moving in a defined pattern (V-formation, line, circle) across the screen.
- **SwarmLeader**: A slightly larger SwarmAsteroid at the head of the formation, rendered in bright red (#FF2200). If destroyed, the remaining swarm scatters into independent random trajectories.

**Modified Entities**
- **Asteroid spawner / wave system**: Swarm waves occur as mid-wave events. Starting from wave 4, there is a 30% chance per wave that a SwarmFormation spawns 15 seconds into the wave (or 10 seconds after the previous swarm ends).
- **Collision system**: SwarmAsteroids behave like small asteroids for collision purposes (destroy the ship, destroyed by bullets). They do not split; they are simply destroyed.
- **Score system**: SwarmAsteroids award 150 points each. The SwarmLeader awards 500 points.

**Behaviors & Interactions**
- A SwarmFormation enters from a random screen edge, traveling in a straight line toward the opposite edge.
- Formation patterns (randomly chosen):
  - **V-formation**: SwarmLeader at the front, 4-6 SwarmAsteroids on each trailing side, angled 30 degrees back.
  - **Line**: SwarmLeader at the front, all others in a single-file line behind, spaced 25px apart.
  - **Circle**: SwarmLeader at the center, 8-12 others orbiting at 40px radius, rotating at 120 deg/s as the group travels.
- Formation speed: 100-140px/s (faster than normal asteroids).
- SwarmAsteroids maintain their formation positions relative to the SwarmLeader via offset vectors. They do not independently navigate.
- If the SwarmLeader is destroyed, all remaining SwarmAsteroids scatter: each picks a random new direction and speed (60-120px/s) and becomes an independent entity. Scattered SwarmAsteroids wrap the screen and persist until destroyed.
- If the player destroys the entire swarm (all members including leader) before it exits the screen, a "SWARM CLEARED" bonus of 2000 points is awarded with a FloatingScoreText (Feature 04, if present) at the formation's last center position.
- If the swarm exits the opposite edge without being fully destroyed, remaining members simply despawn. No penalty.
- SwarmAsteroids can collide with and be destroyed by normal asteroids (both are destroyed, no points for the swarm asteroid in this case).

**Visual / Audio**
- SwarmAsteroid: a compact 5-vertex polygon (smaller than normal small asteroids, ~8px radius), rendered with orange (#FF8800) stroke, lineWidth 1px. A faint outer glow (same shape drawn at +2px size, alpha 0.15, same color).
- SwarmLeader: same shape but 12px radius, red (#FF2200) stroke, lineWidth 1.5px. Glow is brighter (alpha 0.25).
- All SwarmAsteroids pulse in unison while in formation: brightness oscillates (alpha 0.7 to 1.0, 2Hz, all members synchronized).
- On scatter (leader destroyed): each scattered asteroid emits 3 orange trail particles (velocity matching the asteroid, lifespan 0.2s) for 0.5 seconds, creating brief tails that emphasize the chaotic breakup.
- "SWARM CLEARED" text: large, orange (#FF8800), 2x HUD font size, drifts upward and fades over 1.5s.
- Swarm entrance sound: a rising swarm buzz — 3 detuned sawtooth oscillators at 150Hz, 155Hz, 160Hz, amplitude 0.03, fading in over 0.5s. Continuous while the swarm is on screen. Fades out over 0.3s when the swarm is fully destroyed or exits.
- SwarmLeader destruction sound: a sharp high crack — white noise 60ms, bandpass 2500Hz, amplitude 0.07, followed by a descending sine sweep 1000Hz to 200Hz over 200ms, amplitude 0.05.
- "SWARM CLEARED" bonus sound: a rapid ascending 5-note scale — sine wave C5, D5, E5, G5, C6, 40ms each, amplitude 0.06.

**Additional Instructions**
- Maximum one SwarmFormation active at a time.
- Swarms do not spawn during boss waves (Feature 10, if present).
- Swarms do not appear during attract mode.
- The SwarmLeader is always index 0 in the formation array; destroying it triggers the scatter logic.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.