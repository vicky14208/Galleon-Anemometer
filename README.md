# Galleon Anemometer

A 2D HTML5 Canvas puzzle game set aboard a sunken pirate galleon, built with HTML5 Canvas, CSS3, and Vanilla JavaScript (ES Modules).

## Objective

Balance all three anemometer tower wind gauges (**Fore Tower**, **Main Tower**, and **Mizzen Tower**) simultaneously within the target range of **73–77 knots**.

## Controls

- **Mouse:**
  - Click and drag rigging handles to adjust rope tension.
  - Click an anemometer tower to select it; drag on deck to aim.
  - Drag the cannon ballast carriage (Level 1 manual mode).
  - Click HUD buttons (`SOUND: ON/OFF`, `REPLAY LEVEL`, `CONTINUE`, `START LEVEL 2`).
- **Keyboard:**
  - `Tab` or `1` / `2`: Switch selected rigging link.
  - `Q` / `E`: Loosen or tighten selected rigging.
  - `Arrow Keys` / `WASD`: Adjust aim angle and power.
  - `Z` / `C` (or `[` / `]`): Shift cannon ballast manually (Level 1).
  - `P`: Pause / Resume.
  - `R`: Restart current level.
  - `M`: Toggle Sound ON / OFF.
  - `Enter` / `Space`: Confirm / Continue.

## Levels

- **Level 1 – First Wind (Tutorial):** Adjust the rigging connections and hold all three wind gauges within **73–77 kt** for **3 continuous seconds**.
- **Level 2 – Galleon Finale:** Manage shifting automatic cannon ballast and **conveyor reversals** (every 3rd ballast activation) while holding all three gauges within **73–77 kt** for **5 continuous seconds** before the **60-second** timer expires.

## Running Locally

Because the game uses ES Modules (`<script type="module">`), serve the folder over a local HTTP server:

```bash
npx serve .
# or
python -m http.server 8080
```

Then open `http://localhost:8080` in a modern desktop browser.

## Project Structure

- `index.html` — Entry point and accessible 1024×640 canvas shell
- `css/style.css` — Responsive layout, maritime styling, and focus indicators
- `js/main.js` — `requestAnimationFrame` loop, delta-time, and system orchestration
- `js/canvas.js` — Responsive 1024×640 logical canvas with DPR scaling
- `js/input.js` — Keyboard and mouse input manager
- `js/collision.js` — Reusable 2D collision utilities (`pointVsRect`, `pointVsCircle`, `rectVsRect`, `circleVsCircle`)
- `js/environment.js` — Sunken galleon backdrop, wooden deck, railings, and particles
- `js/anemometer.js` — Three animated anemometer towers with rotating cup rotors
- `js/windGauge.js` — Wind-speed gauges (0–100 kt) with 73–77 kt target band
- `js/rigging.js` — Interactive rigging ropes, pulleys, and tension handles
- `js/ballast.js` — Cannon ballast carriage (manual in Level 1, automatic in Level 2)
- `js/conveyor.js` — Deck conveyors that reverse every 3rd ballast activation
- `js/level1.js` & `js/level2.js` — Level state machines, objectives, win/lose logic, and results modals
- `js/sound.js` — Web Audio API sound effects with ON/OFF toggle
- `js/renderer.js` — Scene and HUD renderer
- `js/validate.js` — Gameplay validation helper
