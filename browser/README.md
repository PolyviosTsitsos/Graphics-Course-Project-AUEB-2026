# Astronaut Orb Collector - Browser Version

**Polyvios Tsitsos - 3170163**

## Run locally

Install Node.js, then run these commands from this directory:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. To create a production browser build, run
`npm run build`.

## How to play

- Move with **WASD** or the **arrow keys**.
- Drag the game view to orbit the camera; use the mouse wheel to zoom.
- Collect 10 orbs, then reach the portal at the arena center before time runs
  out. Each level starts with 30 seconds; each orb adds 2 seconds.
- Red **Spiky Balls** patrol the arena and slow movement for 2 seconds on
  contact. Their count grows by one per level, up to 20, and they disappear
  after collecting all 10 orbs.
- Mustard-yellow **Border Cones** teleport the astronaut to a safe place far
  from remaining orbs and slow movement for 2 seconds. They stop teleporting
  after all 10 orbs are collected.
- Collidable cargo crates and relay outposts reposition each level.
- Each orb adds 1 point; completing a level adds a 10-point bonus. The top ten
  scores and reached levels are saved in the browser.
- Click **HIGH SCORE** to pause and view the leaderboard.
- Use **Avatar Lab** to select a teal, red, pink, or white suit. Drag the
  preview to orbit the separate avatar camera.
- Use **Show metrics** to display FPS, frame time, and draw calls. Toggle
  **Instancing** to compare the live draw-call count.

## Credits

- Floor texture: [Metal Plates 009](https://ambientcg.com/view?id=MetalPlates009)
  from ambientCG, CC0 1.0.
- Other game geometry and visual effects are generated in code.
- Built with [Three.js](https://threejs.org/) and [Vite](https://vite.dev/).
- Project implementation was developed with GitHub Copilot assistance.
