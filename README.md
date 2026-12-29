# Astronaut Orb Collector

A small Three.js collection game created for the AUEB Computer Graphics final assignment.

## Assignment reference

The original course brief is included at [docs/AUEB Computer Graphics Project Assignment 2026-27.pdf](<docs/AUEB Computer Graphics Project Assignment 2026-27.pdf>).

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To make a production build, run `npm run build`.

## Code layout

- `src/main.js` creates the Three.js scene and coordinates input, game state, and the render loop.
- `src/player.js` builds the avatar and applies suit-color changes.
- `src/collisions.js` handles arena bounds and obstacle response.
- `src/levels.js` defines level palettes and generates collectible positions.
- `src/hazards.js` creates and patrols spiky hazards and handles their contact state.
- `src/shaders.js` creates the orb and portal shader materials.
- `src/scoring.js` defines scoring values, formats run time, and loads/saves the high score.
- `src/ui.js` updates the HUD and connects interface actions.
- `src/constants.js` contains shared game and arena settings.
- `src/style.css` contains the game and HUD styles.

## How to play

- Move with **WASD** or the **arrow keys**.
- Drag the main view to orbit the camera; use the mouse wheel to zoom.
- Avoid the red spiky orbs; they patrol horizontally or vertically, and contact slows movement for 2 seconds. Touching the larger mustard-yellow cones along the arena border teleports you to the center and slows you for 2 seconds. Each new level adds one orb hazard, and all orb hazards disappear after collecting the 10 orbs.
- The cargo crates and four collidable orbital relay outposts—with satellite dishes, solar panels, oxygen tanks, and beacon lights—are randomly repositioned each level.
- Each level starts with 30 seconds. Collect all 10 energy orbs and reach the portal; each orb adds 2 seconds.
- Reaching the portal starts the next level with new orb positions, a different orb color, and a matching arena palette.
- Each orb adds 1 point; entering the next level adds a 10-point bonus. The best score and top 10 completed runs persist in the browser. Click **HIGH SCORE** to pause and view the leaderboard.
- Use **Avatar Lab** to choose a teal, red, pink, or white player suit. Drag its preview to orbit the separate avatar camera.
- Use **Restart mission** to start over.
- Toggle **Instancing** to compare the live draw-call count with individual meshes. FPS and frame time are displayed in the top bar.

## Computer graphics elements

- Procedural Three.js arena, player, obstacles, collectibles, portal, and render/update loop.
- Orbit-controlled game camera and an independent orbit camera for the real-time customization preview.
- Collectible and portal interactions with arena-boundary and obstacle collision response.
- Procedurally generated, consecutive levels with orb placements that avoid obstacles and the portal spawn area.
- Hemisphere, directional, and point lights; directional-light shadows.
- Two authored GLSL effects: animated orb surfaces and a rippling portal.
- 64 repeated perimeter decorations rendered either as one `InstancedMesh` or as individual meshes. The HUD reports FPS, smoothed frame time, and draw calls while toggling between the two modes.

## Credits

- Floor texture: [Metal Plates 009](https://ambientcg.com/view?id=MetalPlates009) from ambientCG, CC0 1.0.
- Other game geometry and visual effects are generated in code.
- Built with [Three.js](https://threejs.org/) and [Vite](https://vite.dev/).
- Project implementation was developed with GitHub Copilot assistance.

## Team

Polyvios Tsitsos
