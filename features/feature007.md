# Feature: Ship Reactive Glow and Aura

**New Entities**
- **ShipAura**: A soft outer glow rendered behind the ship that changes color and intensity based on the ship's current state (idle, thrusting, firing, invulnerable, damaged).
- **ThrustFlare**: An elongated, tapered flame shape drawn behind the ship when thrusting, replacing or supplementing the original single-frame thrust flicker with a smooth, multi-segment, colored vector flame that animates fluidly.
- **MuzzleFlash**: A brief, bright point-burst rendered at the ship's nose each time a bullet is fired. Lasts 2 frames.

**Modified Entities**
- **Ship**: Must track a smoothed "activity level" value (0.0 to 1.0) that rises when thrusting or firing and decays when idle. This drives aura intensity. Must render the ShipAura, ThrustFlare, and MuzzleFlash as part of its draw call.
- **Renderer**: ShipAura must be drawn before the ship polygon so it appears behind it.

**Behaviors & Interactions**
- ShipAura is always present during gameplay. Its radius and alpha are driven by activity level:
  - Idle (activity 0.0): radius 20px, alpha 0.04, color white.
  - Thrusting (activity rises by 0.05/frame toward 1.0): radius interpolates to 35px, alpha to 0.12, color shifts to cyan (#00CCFF).
  - Firing (each shot adds 0.15 to activity, capped at 1.0): color blends toward orange (#FF8800) proportionally to fire frequency.
  - Activity decays by 0.02/frame toward 0 when not thrusting or firing.
- During respawn invulnerability, the aura pulses rapidly (8Hz) between white and transparent regardless of activity, signaling invincibility.
- ThrustFlare: 4-segment tapered polyline extending from the ship rear, each segment vertex offset randomly by +/-2px per frame, creating a flickering animated flame. Segments colored in gradient: innermost is white (#FFFFFF), then yellow (#FFDD00), then orange (#FF6600), outermost tip is red (#FF2200). Total flame length is 12-20px (randomly varies per frame). Drawn only while thrust key is held.
- MuzzleFlash: a small 4-pointed star shape (two overlapping thin diamonds) at the ship's nose vertex, white (#FFFFFF) at alpha 1.0, shrinking and fading over 2 frames (roughly 33ms).
- All elements are purely decorative and do not affect gameplay or hitboxes.

**Visual / Audio**
- ShipAura: rendered as 3 concentric circles (filled) at decreasing alpha (outermost is full radius at 30% of stated alpha, middle is 66% radius at 60% alpha, innermost is 33% radius at 100% alpha). All use the current aura color. This simulates a soft radial glow without using gradients for performance.
- ThrustFlare: drawn as a filled polygon (4 vertices forming a tapered shape) or 4 connected line segments with decreasing lineWidth (3px to 1px). Colors as specified.
- MuzzleFlash: 4-pointed star, drawn as two overlapping thin filled triangles (like a plus sign rotated 45 degrees). Width/height 8px frame 1, 4px frame 2, then gone.
- Thrust audio enhancement: layer a quiet, continuous filtered noise (white noise through a bandpass at 300Hz, amplitude 0.03) on top of the existing thrust sound while thrusting, giving a richer rumble.
- Firing audio enhancement: add a very short high click (triangle wave, 2000Hz, 10ms, amplitude 0.04) layered on top of the existing fire sound, giving shots a sharper "snap."

**Additional Instructions**
- The aura, flare, and flash are inactive during attract mode.
- Performance: the 3-circle aura uses simple arc fills. Avoid creating new Path2D objects each frame; reuse or use direct arc calls.
- ThrustFlare vertex randomization must use a cheap random (e.g., Math.random), not a seeded PRNG.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.