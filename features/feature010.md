# Feature: Chain Lightning Weapon

**New Entities**
- **LightningCharge**: A meter (0 to 100) that fills as the player destroys objects. Displayed as a vertical bar on the right edge of the HUD.
- **LightningBolt**: A branching, animated electrical arc that leaps from the ship to the nearest asteroid, then chains to additional nearby asteroids. Rendered as jagged, bright colored line segments with secondary dimmer forks.
- **LightningNode**: A brief bright flash rendered at each object struck by the bolt (the impact point on each chain link).

**Modified Entities**
- **Ship**: Must track the LightningCharge meter. Must handle the 'E' key (or other unmapped key) as the lightning trigger.
- **Asteroid**: Can be struck and destroyed by LightningBolt chain links.
- **UFO**: Can be struck and destroyed by a chain link.
- **Score system**: Each object destroyed by lightning awards normal points (affected by combo multiplier from Feature 04, if present).
- **HUD**: Must render the LightningCharge bar.

**Behaviors & Interactions**
- Each object destroyed by any means adds 10 charge to the LightningCharge meter (capped at 100).
- Pressing 'E' when charge is at 100 fires the LightningBolt:
  1. The bolt originates from the ship's nose vertex.
  2. It strikes the nearest asteroid or UFO within 250px. If none are within range, the bolt discharges harmlessly (short arc into empty space, 80px, charge is still consumed).
  3. From the first target, the bolt chains to the next nearest asteroid/UFO within 150px of that target. This repeats for up to 5 total chain links.
  4. Each struck object is instantly destroyed (with full destruction effects: particles, score, kill flash from Feature 11 if present).
  5. Chain targets are selected greedily (nearest unchained object each step).
- The entire chain resolves visually over 0.3s: the first link appears at 0s, each subsequent link appears 0.05s after the previous.
- After firing, the charge resets to 0.
- Charge does not accumulate during attract mode.

**Visual / Audio**
- LightningBolt: each chain link is a jagged polyline from source to target. Generate 6-10 intermediate vertices between source and target, each displaced perpendicular to the line by a random offset of +/-12px. Regenerate offsets every 2 frames during the 0.3s display time, creating a flickering, unstable arc.
- Primary bolt: lineWidth 2px, color bright cyan (#00FFFF), alpha 1.0.
- Secondary fork: for each primary bolt segment, a 40% chance of a short branching fork (3 vertices, length 15-25px, angled 30-60 degrees off the main bolt). LineWidth 1px, color (#4488FF), alpha 0.5.
- LightningNode: at each struck target, render a bright white filled circle (radius 6px, alpha 1.0) that shrinks to 0 and fades over 0.15s.
- The entire bolt fades out over the last 0.1s of its 0.3s lifetime (alpha ramps to 0).
- LightningCharge HUD bar: vertical bar, right side of screen, 8px wide, 80px tall. Border: white 1px. Fill: dark blue (#002244) when low, transitions through cyan (#00CCFF) to bright white (#FFFFFF) as charge approaches 100. At 100, the bar pulses (alpha oscillation 0.7-1.0, 3Hz) to signal readiness.
- Firing sound: a harsh electrical crackle — white noise burst, 200ms, amplitude 0.08, with a simultaneous high sine sweep from 3000Hz to 800Hz over 200ms at amplitude 0.05. This creates a satisfying "zap."
- Each chain link hit produces a short sharp snap — square wave 2000Hz, 15ms, amplitude 0.04, staggered by 0.05s per link (matching the visual chain timing).
- Harmless discharge sound: shorter, quieter version of the firing sound — white noise 80ms, amplitude 0.04.

**Additional Instructions**
- The LightningBolt does not damage the player ship (it originates from the ship).
- If the BlackHole (Feature 26) is present and within chain range, the bolt visually arcs toward it but does not damage it; the chain link is wasted.
- The lightning cannot hit the same object twice in one chain.
- Chain lightning kills count toward combo (Feature 04, if present) — all 5 kills within the 0.3s window can rapidly escalate the combo.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.