# Astronaut Orb Collector

**Polyvios Tsitsos — 3170163**

A small Three.js collection game created for the AUEB Computer Graphics final assignment.

## Assignment reference

The original course brief is included at [docs/AUEB Computer Graphics Project Assignment 2026-27.pdf](<docs/AUEB Computer Graphics Project Assignment 2026-27.pdf>).

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To make a production build, run `npm run build`.

## Windows portable executable

Install dependencies with `npm install`, then run `npm run package:portable`. The portable app is created at `release\Astronaut Orb Collector-portable.exe`; copy and run that executable on a 64-bit Windows PC. To launch the desktop app directly from the project during development, use `npm run desktop`.

## Code layout

- `src/main.js` creates the Three.js scene and coordinates input, game state, and the render loop.
- `electron/main.cjs` opens the built game in a secure Electron desktop window.
- `src/player.js` builds the avatar and applies suit-color changes.
- `src/collisions.js` handles arena bounds and obstacle response.
- `src/levels.js` defines level palettes and generates collectible positions.
- `src/hazards.js` creates and patrols Spiky Balls and handles their contact state.
- `src/shaders.js` creates the orb and portal shader materials.
- `src/scoring.js` defines scoring values, formats run time, and loads/saves the high score.
- `src/ui.js` updates the HUD and connects interface actions.
- `src/constants.js` contains shared game and arena settings.
- `src/style.css` contains the game and HUD styles.

## How to play

- Move with **WASD** or the **arrow keys**.
- Drag the main view to orbit the camera; use the mouse wheel to zoom.
- **Goal:** Each level starts with 30 seconds. Collect 10 orbs, then reach the portal at the arena center before time runs out to advance. Every orb adds 2 seconds.
- **Spiky Balls:** These red hazards patrol horizontally or vertically at increased speed. There are 6 in the first level, one more appears each level up to 20, and contact slows movement for 2 seconds. All disappear once you collect 10 orbs.
- **Border Cones:** Before all 10 orbs are collected, touching a mustard-yellow cone teleports you to a safe spot far from the remaining orbs and slows movement for 2 seconds. They stop teleporting you after all 10 are collected.
- **Cargo crates and relay outposts:** These are collidable and randomly repositioned each level. Relays have satellite dishes, solar panels, oxygen tanks, and beacon lights.
- Reaching the portal starts the next level with new orb positions and a matching arena palette.
- The five hand-designed level themes are followed by procedurally generated palettes that continue changing as levels advance.
- Each orb adds 1 point; entering the next level adds a 10-point bonus. The best score and top 10 completed runs (including the level reached) persist in the browser. Click **HIGH SCORE** to pause and view the leaderboard.
- Use **Avatar Lab** to choose a teal, red, pink, or white player suit. Drag its preview to orbit the separate avatar camera.
- Use **Restart mission** to start over.
- Select **Show metrics** to reveal FPS, frame time, and draw calls. Toggle **Instancing** to compare live draw calls with individual meshes.

## Computer graphics elements

- Procedural Three.js arena, player, obstacles, collectibles, portal, and render/update loop.
- Orbit-controlled game camera and an independent orbit camera for the real-time customization preview.
- Collectible and portal interactions with arena-boundary and obstacle collision response.
- Procedurally generated, consecutive levels with orb placements that avoid obstacles and the portal spawn area.
- Hemisphere, directional, and point lights; directional-light shadows.
- Two authored GLSL effects: animated orb surfaces and a rippling portal.
- 64 repeated perimeter decorations rendered either as one `InstancedMesh` or as individual meshes. The **Show metrics** button reveals FPS, smoothed frame time, and draw calls while toggling between the two modes.

### Optimization measurement

Measured in Microsoft Edge 159 on Windows at a 716 × 1064 CSS-pixel viewport (device pixel ratio 1.25), in level 1 with the player stationary and the default camera view. I compared the two modes in two short paired runs, allowing a brief settling period after each toggle and sampling the HUD for 2.4 seconds per mode. The order was reversed in the second run.

| Mode | Draw calls, run 1 | Draw calls, run 2 | Mean draw calls | Mean FPS | Mean frame time |
|---|---:|---:|---:|---:|---:|
| Instancing on | 85 | 89 | 87 | 165 | 6.1 ms |
| Instancing off | 111 | 107 | 109 | 165 | 6.1 ms |

In these captures, instancing reduced the measured draw calls by 22 per frame on average (about 20%). FPS and frame time did not measurably improve: both modes stayed at the observed 165 FPS and about 6.1 ms per frame. This demonstrates fewer draw calls in this browser and scene, not a general FPS improvement; results can vary with hardware, browser, viewport, and scene state.

## Credits

- Floor texture: [Metal Plates 009](https://ambientcg.com/view?id=MetalPlates009) from ambientCG, CC0 1.0.
- Other game geometry and visual effects are generated in code.
- Built with [Three.js](https://threejs.org/) and [Vite](https://vite.dev/).
- Project implementation was developed with GitHub Copilot assistance.

