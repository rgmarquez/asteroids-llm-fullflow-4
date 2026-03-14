# Feature: Golden Asteroids

**New Entities**
- GoldenAsteroid: special large-size variant (identical physics to regular large asteroid)

**Modified Entities**
- Asteroid spawning logic: 1 in 12 newly spawned large asteroids is Golden (only appears in game mode, never attract mode)

**Behaviors & Interactions**
- Behaves identically to regular large asteroid (split → 2 med → 2 small) but awards 5× base points (5000 total on full chain) and always drops one PowerUp on final small-asteroid destruction
- No change to collision or wrapping

**Visual / Audio**
- Visual: same large irregular polygon shape but with internal cross-hatch lines (4–6 short intersecting vectors inside the outline) and slightly thicker border lines to make it stand out in pure B&W; rotates at same speed
- Audio: destruction explosion uses the regular sound but starts at higher base frequency (600 Hz) and adds a metallic “ring” overtone (short 1200 Hz sine burst layered on explosion)

**Additional Instructions**
- Rare, visually distinct “jackpot” asteroid creates excitement and priority targeting; guarantees a power-up on full destruction, giving players a clear high-value target that rewards observation and skillful shooting

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.