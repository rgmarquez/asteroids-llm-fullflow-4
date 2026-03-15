# Feature: Bullet Ricochet Trails and Impact Sparks

**New Entities**
- **BulletTrailSegment**: A fading line segment that persists behind each bullet as it travels, creating a colored comet-tail. Each segment records a start point, end point, color, alpha, and age.
- **ImpactSpark**: A bright, short-lived particle burst spawned at the exact point where a bullet strikes an asteroid or UFO. Sparks are tiny lines radiating outward from the impact point.
- **GrazeGlow**: A visual reward effect triggered when an asteroid passes very close to the ship without hitting it. A brief flash of color surrounds the near-miss asteroid and the ship simultaneously.

**Modified Entities**
- **Bullet**: Each bullet continuously records its previous position each frame. The trail renderer uses the last N positions to draw BulletTrailSegments.
- **Asteroid**: On being hit, spawn ImpactSparks at the collision point. Must calculate approximate collision surface normal for spark directionality.
- **UFO**: On being hit, spawn ImpactSparks (green-tinted).
- **Ship**: Each frame, check distance to all asteroids. If any asteroid center is within 1.5x its collision radius but does not actually collide, trigger GrazeGlow.
- **Collision system**: Must provide the approximate impact point (midpoint between bullet and target centers) to the ImpactSpark spawner.

**Behaviors & Interactions**
- BulletTrailSegment: each frame, a new segment is created from the bullet's previous position to its current position. Segments persist for 0.2 seconds, fading alpha linearly from 0.6 to 0. Max 8 segments per bullet (older ones age out). Color: player bullets are white fading to cyan (#00CCFF); UFO bullets are white fading to red (#FF4444).
- ImpactSpark: on bullet-asteroid collision, 8 spark lines spawn at the impact point. Each spark is a 6-12px line oriented radially away from the impact, biased opposite the bullet's incoming direction (+/-60 degree cone). Velocity 100-200px/s. Lifespan 0.15s. Color: bright white for 1 frame, then yellow (#FFD700), fading. On bullet-UFO collision, same behavior but sparks are green (#44FF88).
- GrazeGlow: when an asteroid center is within 1.5x collision radius of the ship center but no actual collision occurs, a brief colored flash renders:
  - A ring around the asteroid: white, radius = asteroid collision radius + 10px, alpha 0.5, fading over 0.2s.
  - A ring around the ship: white, radius 25px, alpha 0.3, fading over 0.2s.
  - GrazeGlow has a per-asteroid cooldown of 1 second to prevent repeated triggers from the same asteroid hovering nearby.
- All elements are non-interactive and purely decorative.

**Visual / Audio**
- BulletTrailSegments: rendered as single line segments (moveTo/lineTo). LineWidth 1.5px. Color interpolates from white (newest) to the target color (oldest segment) using linear RGB interpolation. Alpha as described.
- ImpactSparks: rendered as line segments (moveTo at spark position, lineTo at spark position + direction * length). LineWidth 1px. Color transitions as described.
- GrazeGlow rings: strokeStyle arcs, lineWidth 1px, color and alpha as described.
- Impact sound (bullet hits asteroid): layer a very short bright "tick" on top of the existing destruction sound — triangle wave 1800Hz, 15ms, amplitude 0.05. This adds a percussive sharpness to hits.
- Impact sound (bullet hits UFO): same tick but at 2200Hz.
- Graze sound: a quick quiet "zing" — sine wave pitch sweep from 1000Hz to 2000Hz over 60ms, amplitude 0.04. Satisfying near-miss audio feedback.
- No other audio changes.

**Additional Instructions**
- BulletTrailSegments should use a ring buffer per bullet (size 8) to avoid allocations. When the bullet is destroyed, its remaining segments continue to age out and fade naturally.
- GrazeGlow is inactive during attract mode and during ship respawn invulnerability.
- ImpactSparks share the particle pool with Feature 03 (if implemented). If Feature 03 is not present, create a small dedicated pool (max 80).
- Performance: BulletTrailSegments are simple line draws. With max 4 bullets * 8 segments = 32 line calls, this is negligible.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.