# Feature: Asteroid Fracture Lines and Stress Cracks

**New Entities**
- **FractureLine**: A thin colored line drawn across the interior of an asteroid, visible only when the asteroid has been weakened or is about to split. Creates a visual telegraph that the asteroid is "cracking."
- **ShatterFragment**: On asteroid destruction, instead of child asteroids simply appearing, the parent asteroid visually cracks along its FractureLines and the fragments slide apart before becoming independent child asteroids.
- **DustCloud**: A cluster of very small, slow-moving, dim particles that linger at the destruction site after an asteroid splits, simulating rock dust.

**Modified Entities**
- **Asteroid**: Each asteroid is assigned 1-3 random FractureLines at creation (stored as vertex-index pairs or random chord endpoints within the polygon). FractureLines are invisible until the asteroid is hit by a bullet (for IronAsteroid from Feature 07, they appear on each hit; for normal asteroids, they flash for 0.3s on the killing hit before the split occurs).
- **Asteroid destruction sequence**: A 0.15s "crack" animation is inserted before the child asteroids appear. During this window, the parent asteroid renders with visible FractureLines widening, then the two halves visually separate by 4px along the primary FractureLine axis before being replaced by the actual child asteroid objects.
- **Renderer**: Must handle the brief crack animation state for asteroids mid-destruction.

**Behaviors & Interactions**
- FractureLine generation: at asteroid creation, generate 1 line for small, 2 for medium, 3 for large. Each line is a chord connecting two random points on the asteroid polygon perimeter (interpolated between two adjacent vertices).
- On lethal hit, the asteroid enters a "cracking" state for 0.15s:
  - FractureLines become visible, colored bright white, lineWidth 1px, alpha flashing from 0 to 1.0 over the first 0.05s.
  - The asteroid polygon visually splits along the primary (longest) FractureLine: the two halves translate 4px apart along the line's normal vector over 0.1s.
  - At 0.15s, the cracking state ends: the parent asteroid is removed and child asteroids spawn at the two half-positions.
- For small asteroids (which do not split), the crack animation plays but ends with the asteroid simply shattering into DustCloud particles instead of sliding apart.
- DustCloud: 8-15 tiny particles per destruction, velocity 5-20px/s in random directions, color #888888 at alpha 0.3, lifespan 0.8-1.5s, fading linearly. They drift and fade, adding a lingering atmospheric haze.
- FractureLines on IronAsteroid (Feature 07, if present): lines become visible on first hit and remain visible, growing brighter with each subsequent hit (alpha 0.3 on first hit, 0.6 on second, 1.0 on third/lethal).

**Visual / Audio**
- FractureLines: rendered as simple lineTo paths inside the asteroid polygon. Color white (#FFFFFF) when revealed. LineWidth 1px.
- ShatterFragment animation: the two polygon halves are drawn by splitting the asteroid vertex array along the FractureLine chord. Each half is a filled or stroked polygon that translates apart. This is a brief cosmetic interpolation, not a physics simulation.
- DustCloud particles: 1px filled circles, color #888888, alpha as described.
- Crack sound: a short, sharp snap — white noise burst, 40ms, bandpass filtered at 1500Hz, amplitude 0.07. Plays at the moment FractureLines become visible.
- Split sound: a lower crunch — white noise burst, 80ms, bandpass filtered at 400Hz, amplitude 0.06. Plays when the halves separate.
- DustCloud has no sound.

**Additional Instructions**
- The 0.15s crack animation delays child asteroid spawning by that amount. During this window, the cracking asteroid is non-interactive (no further collisions).
- DustCloud particles share the general particle pool (Feature 03 if present, otherwise a dedicated pool, max 100).
- Inactive during attract mode.
- The visual crack/split is cosmetic; child asteroid positions and velocities are determined by the same logic as the base game, just offset by the visual split displacement.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.