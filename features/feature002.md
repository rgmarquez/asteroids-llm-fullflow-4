# Feature: Hyperspace Jump

**New Entities**
- None

**Modified Entities**
- Ship: add hyperspace state (active/inactive/cooldown), hyperspace timer, and random velocity on re-entry

**Behaviors & Interactions**
- Add keyboard control: 'h' key (case-insensitive) triggers hyperspace if ship is alive and not already in hyperspace
- On activation: ship instantly disappears for 1.5 seconds, then reappears at a random screen position with a random velocity (preserving wrap-screen rules)
- Re-entry has a 15% chance of instant self-explosion if overlapping any asteroid or UFO (risk/reward)
- 8-second cooldown after successful use; cannot activate while thrusting or during explosion

**Visual / Audio**
- Visual: ship and thrust flame fade out via particle burst (existing particle system, 20–30 short vector lines radiating outward); on re-entry, same particles converge and fade in the ship triangle
- Audio: on activation – low-frequency descending whoosh (sine wave oscillator starting at 120 Hz dropping to 60 Hz over 300 ms); on re-entry – sharp high-pitch re-entry chirp (square wave 800–1200 Hz rising over 150 ms)

**Additional Instructions**
- Classic Asteroids risk/reward mechanic missing from the current spec; encourages bold escapes in crowded screens and creates addictive “just one more jump” tension while chasing high scores

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.