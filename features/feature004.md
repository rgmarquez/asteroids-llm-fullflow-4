# Feature: Destruction Combos

**New Entities**
- ComboIndicator: temporary on-screen vector text object (shows current multiplier)

**Modified Entities**
- Score logic and asteroid/UFO destruction handling; add combo timer and multiplier variable

**Behaviors & Interactions**
- Every asteroid or UFO destruction starts/resets a 2.0-second combo window
- Consecutive destructions within the window increase multiplier (×2 → ×3 → ×4 → ×5 max); score awarded = base points × current multiplier
- Window expires after 2 seconds of no destructions; multiplier resets to ×1
- ComboIndicator appears near last explosion location and follows briefly before fading

**Visual / Audio**
- Visual: large vector text “×2”, “×3”, etc. in bright white (scale grows with multiplier, fades over 1.5 s); small particle burst on each multiplier increase
- Audio: each chain destruction plays the existing explosion but with pitch raised by 150 Hz per multiplier level (max 5 levels); bonus “combo ding” (quick 700-900 Hz square wave) on multiplier increase

**Additional Instructions**
- Turns routine asteroid clearing into a skill-based chaining game; players will intentionally herd asteroids together for massive multipliers, creating addictive high-score runs and satisfying “perfect wave” moments

**Acceptance Criteria**
The feature is implemented as communicated, passes any unit tests, compiles or lints correctly, and has no runtime errors.