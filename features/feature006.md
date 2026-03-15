# Feature: Chromatic Kill Flash

**New Entities**
- **KillFlashRing**: A thin, brightly colored ring that rapidly expands outward from the point where any asteroid or UFO is destroyed. Each kill randomly selects a vivid hue from a curated palette.
- **AfterimageLine**: Short line segments that persist momentarily at the destroyed object's last vertex positions, colored to match the KillFlashRing, shrinking inward toward the center and fading.

**Modified Entities**
- **Asteroid**: On destruction, spawn a KillFlashRing and AfterimageLine set at the asteroid's position using the asteroid's vertex list.
- **UFO**: On destruction, spawn a KillFlashRing and AfterimageLine set.
- **Renderer**: Must draw KillFlashRings and AfterimageLines above the starfield layer but below HUD elements.

**Behaviors & Interactions**
- On any object destruction, a KillFlashRing spawns at the object center. It expands from radius 0 to 80px (small asteroid), 120px (medium asteroid), 160px (large asteroid), or 100px (UFO) over 0.35 seconds, then disappears.
- Color is randomly selected per kill from: [#FF004D, #00FFCE, #FFD700, #FF6EFF, #29ADFF, #00FF44, #FF7744, #FFFFFF].
- AfterimageLines are created from the destroyed object's polygon vertices. Each line connects a vertex to the next vertex (same as the original shape outline). They hold position for 0.1s, then each line simultaneously shrinks toward the object center over 0.25s while fading alpha from 0.9 to 0.
- If multiple kills happen in rapid succession (within 0.3s), each subsequent KillFlashRing is 10% larger than baseline, stacking up to 50% bonus size, creating a visual crescendo during combos.
- KillFlashRings and AfterimageLines are non-interactive and purely decorative.

**Visual / Audio**
- KillFlashRing: strokeStyle arc (0 to 2*PI), lineWidth starts at 3px and tapers to 0.5px as it expands. Alpha starts at 1.0 and decays linearly to 0 over the expansion duration. Color as selected above.
- AfterimageLines: drawn with the same color as the associated KillFlashRing, lineWidth 2px, alpha fading as described.
- On each kill, play a very short bright "ping" — sine wave, frequency randomly chosen between 800Hz and 1600Hz, duration 35ms, sharp attack, fast exponential decay, amplitude 0.08. The random frequency gives each kill a slightly different musical tone, creating an organic feel during rapid kills.
- No other audio changes.

**Additional Instructions**
- Active during gameplay only, not attract mode.
- Cap at 30 simultaneous KillFlashRings and 60 simultaneous AfterimageLines. Oldest are removed if exceeded.
- Colors are selected uniformly at random from the palette. Two consecutive kills may share a color; this is acceptable.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.