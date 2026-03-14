# Asteroids Clone

A browser-based clone of the Atari Asteroids (1979) arcade game, implemented in vanilla JavaScript with Web Audio API.

## How to Run

```bash
python3 -m http.server 8100
```

Then open [http://localhost:8100](http://localhost:8100) in your browser.

## Controls

| Key         | Action          |
|-------------|-----------------|
| Left Arrow  | Rotate left     |
| Right Arrow | Rotate right    |
| Up Arrow    | Thrust          |
| Space       | Fire            |
| C           | Insert coin     |
| 1           | Start game      |

## Gameplay

- **Attract Mode**: The game runs a demo loop when no credits are inserted.
- **Lives**: Each game starts with 3 lives.
- **Asteroids**: Three sizes — large, medium, and small. Larger asteroids split into smaller ones when shot.
- **UFOs**: Two types — large (inaccurate) and small (accurate/dangerous).
- **Scoring**: Points are awarded for destroying asteroids and UFOs. Higher scores are rewarded for smaller targets.

## Running Tests

```bash
node tests/game.test.js
```

## File Structure

| File                  | Description                                  |
|-----------------------|----------------------------------------------|
| `index.html`          | Entry point; sets up the canvas and loads the game |
| `asteroids.js`        | All game logic, rendering, and audio         |
| `tests/game.test.js`  | Automated test suite (60 tests)              |
