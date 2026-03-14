Task: Initialize the project, and implement a Browser-based Asteroids (1979) clone.

Files: index.html, asteroids.js

Graphics: B&W vectors (lines/polygons), black bg. All elements vector (text, objects).

Audio: Web Audio API monophonic synth (thrust, fire, saucer, explosions).

Objects: ship, asteroids, shots, UFO.

Controls:
- Left/Right: rotate
- Up: thrust
- Space: fire
- 'c': coin
- '1': start

Ship: triangular, vector flame on thrust, no auto-slow, wraps screen.

Asteroids: 3 sizes, split on hit (large→2 med→2 small), wrap screen.

Collisions: approximate (ship/bullets/asteroids/UFOs).

Lives: 3, icons top-left under score.

Explosions: particles (objects), disassembly (ship).

HUD: score (top-left), high score (top-center), lives (under score).

UFO:
- Large: slow, horizontal, random fire, 200pts
- Small: fast, erratic, aimed fire, 1000pts
- Bullets hit asteroids
- Destroyed by asteroids/player bullets

Modes:
- Attract: asteroids drift, "INSERT COIN 'C'" + "PRESS '1'" messages
- Game: play until game over

Implementation: Canvas 2D, minimal efficient code, complete working files, 100% in browser JavaScript, no back end, index.html + asteroids.js, test and run using `python3 -m http.server 8100` to serve to browser on port 8100.
