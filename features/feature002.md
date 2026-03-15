# Feature: Power-Ups

**New Entities**
- **PowerUp**: A small, slowly rotating geometric icon that drifts across the screen. Each power-up type has a distinct shape and color:
  - **Shield** (cyan hexagon): Grants a temporary protective barrier around the ship.
  - **Rapid Fire** (orange double-triangle): Increases fire rate and allows 8 simultaneous bullets on screen (up from 4).
  - **Spread Shot** (magenta triple-dot): Fires 3 bullets in a narrow fan pattern per trigger press.
  - **Extra Life** (green plus sign): Awards one additional life.
- **ShieldBubble**: A pulsing, translucent circle rendered around the ship while the shield power-up is active. Absorbs one collision, then breaks.

**Modified Entities**
- **Ship**: Must track active power-up state (type, remaining duration). Rendering must layer the ShieldBubble when active. Fire logic must branch for Rapid Fire and Spread Shot modes.
- **Bullet**: Max on-screen count becomes dynamic (4 default, 8 during Rapid Fire). Spread Shot creates 3 Bullet instances per fire event with slightly diverging angles (-10, 0, +10 degrees).
- **HUD**: Must display an active power-up icon and a shrinking timer bar beneath the score area.

**Behaviors & Interactions**
- A PowerUp spawns with a 5% chance each time a medium or small asteroid is destroyed. It appears at the asteroid's destruction point.
- PowerUp drifts in a random direction at 30px/s, wrapping screen edges. It rotates slowly (60 deg/s). It despawns after 8 seconds if not collected.
- Ship collides with a PowerUp to collect it. Collection replaces any currently active timed power-up (Shield, Rapid Fire, Spread Shot). Extra Life applies immediately with no timer.
- Shield, Rapid Fire, and Spread Shot last 10 seconds. When the timer expires, ship reverts to default behavior.
- ShieldBubble absorbs exactly one asteroid or UFO bullet collision, then shatters (particle burst) and the shield ends early.
- UFO bullets and asteroids can destroy an uncollected PowerUp, producing a small spark effect.

**Visual / Audio**
- Each PowerUp icon is drawn with colored vector lines matching its designated color, outlined with a faint white outer glow (second slightly larger shape at 30% opacity).
- PowerUp pulses in brightness (sinusoidal alpha oscillation, 2 Hz).
- ShieldBubble: cyan circle with 2px stroke, radius oscillates between 18px and 22px (1 Hz sine wave). On break, 12 cyan line fragments fly outward.
- Collection sound: ascending three-note arpeggio (C5-E5-G5, 50ms per note, square wave, quick decay).
- Shield break sound: short harsh noise burst (white noise, 100ms, fast decay).
- HUD timer bar: thin horizontal bar (same color as active power-up) that linearly shrinks left-to-right over the power-up duration.

**Additional Instructions**
- Only one timed power-up can be active at a time. Collecting a new one replaces the old one and resets the timer.
- Extra Life has no timer and does not replace an active timed power-up.
- Power-ups do not spawn during attract mode.
- The type of power-up spawned is chosen randomly with equal weight among the four types.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.