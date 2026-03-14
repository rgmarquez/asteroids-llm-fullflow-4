# Feature: Power-Up Collectibles

**New Entities**
- PowerUp: floating vector object with one of three subtypes (Shield, RapidFire, BonusPoints); drifts slowly, wraps screen, despawns after 20 seconds

**Modified Entities**
- Asteroid (all sizes): 8% chance to spawn one PowerUp on final destruction (large/medium also spawn on split)
- Ship: collision detection with PowerUp; temporary effect timers and state flags

**Behaviors & Interactions**
- PowerUps move at 0.5× asteroid speed in random initial direction
- Ship overlap instantly collects and removes the PowerUp, applying:
  - Shield: 10 seconds invulnerability (ship ignores collisions, flashes faintly)
  - RapidFire: 10 seconds doubled fire rate (minimum 80 ms between shots)
  - BonusPoints: immediate +500 score (no duration)
- UFO bullets can destroy floating PowerUps (adds tension)

**Visual / Audio**
- Visual: Shield = small circle with 4 radial spokes (rotates 2° per frame); RapidFire = vector gun icon (two parallel barrels with muzzle flash lines, rotates); BonusPoints = 5-point star (pulsates size ±10%, rotates); all drawn with existing line thickness, bright white, slight opacity pulse
- Audio: on collection – distinct rising chime (Shield: 400→800 Hz triangle wave; RapidFire: 600→1100 Hz sawtooth; BonusPoints: quick 3-note arpeggio 500-700-900 Hz); PowerUp spawns with soft descending “drop” tone (200 Hz sine, 200 ms)

**Additional Instructions**
- Three distinct power-ups keep gameplay fresh without breaking the 1979 vector aesthetic; rare drops reward skilled play and create “must grab that one” moments that drive replayability and higher scores

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.