# Feature: Mother Saucer

**New Entities**
- MotherSaucer: new large UFO subtype (twice the diameter of regular large UFO)

**Modified Entities**
- UFO spawning logic: after score > 20,000 or every 45 seconds (whichever first), 20% chance the next UFO is a MotherSaucer instead of regular large/small

**Behaviors & Interactions**
- Moves slowly horizontal like regular large UFO but occasionally changes direction slightly
- Fires 3 shots in a spread every 1.2 seconds (instead of single random shot)
- Every 8 seconds spawns one regular Small UFO at its current position (new small UFO behaves exactly as existing small UFO)
- Destroying the MotherSaucer awards 5000 points and instantly destroys any active spawned Small UFOs it created
- Can be hit by asteroids or player shots; destroyed by collisions same as regular UFOs

**Visual / Audio**
- Visual: larger saucer outline (double size) with two small “dome” circles on top and bottom plus 6 short “antenna” lines; same vector style, no color
- Audio: deeper engine hum (60 Hz square wave, louder than regular UFO); spawning a small UFO triggers a quick electronic “birth” tone (400→800 Hz rising sawtooth, 250 ms); destruction uses regular explosion but with extra low-frequency rumble (40 Hz sine layered for 400 ms)

**Additional Instructions**
- Introduces a multi-phase threat that rewards prioritization and creates satisfying “take down the big one and its escorts” moments; appears late enough to feel like a boss encounter while staying within the original vector/synth aesthetic

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.