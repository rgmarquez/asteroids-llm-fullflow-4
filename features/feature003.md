# Feature: Screen Shake and Impact Effects

**New Entities**
- **ScreenShake controller**: A logical (non-rendered) object that applies a temporary translational offset to the entire canvas rendering context. It tracks current shake intensity and decay rate.
- **ImpactFlash**: A brief, full-screen flash overlay rendered as a semi-transparent colored rectangle that fades out rapidly.

**Modified Entities**
- **Renderer / main draw loop**: Must apply the ScreenShake offset (translate) before drawing all game objects each frame, and reset it afterward.
- **Asteroid**: Destruction of a large asteroid triggers a strong shake. Medium triggers a moderate shake. Small triggers a light shake.
- **Ship**: Ship death triggers the strongest shake and a white ImpactFlash.
- **UFO**: UFO destruction triggers a moderate shake.

**Behaviors & Interactions**
- When a shake-triggering event occurs, the ScreenShake controller is activated with an intensity value (pixels of max displacement):
  - Large asteroid destroyed: intensity 6px
  - Medium asteroid destroyed: intensity 3px
  - Small asteroid destroyed: intensity 1px
  - UFO destroyed: intensity 5px
  - Ship destroyed: intensity 10px
- Each frame, a random offset (x, y) is generated within [-intensity, +intensity]. Intensity decays by 15% per frame until below 0.5px, then stops.
- If a new shake event occurs while one is active, use the higher intensity value.
- ImpactFlash is triggered only on ship death: a white rectangle at 30% opacity covering the canvas, fading to 0% over 150ms (linear).

**Visual / Audio**
- Screen shake is purely a canvas context translate; no objects change their logical positions.
- ImpactFlash: filled rectangle covering the entire canvas, color white (#FFFFFF), starting at alpha 0.3, linearly decaying to 0 over 150ms.
- No new audio for this feature; it amplifies the feel of existing explosion sounds.

**Additional Instructions**
- Screen shake must not cause objects to visually leave the canvas bounds; clamp the offset so that the total translation never exceeds the shake intensity.
- Screen shake must not be active during attract mode.
- Performance: the shake offset is two simple random numbers per frame; do not use expensive operations.

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.