# BAZWORLD — Project Conversation History

_Last updated: 14 December 2026 — mobile, camera, combat and goal update_

This file is the persistent handover for future development chats. Read it at the start of a new chat before making changes, so the project can continue without the user having to repeat its history.

## Project identity

- **Project name:** BAZWORLD (always use this spelling; not GAZWORLD).
- **Repository:** https://github.com/bazzarn123-coder/Bazz-world
- **Default branch:** `main`
- **Genre:** Original 2D side-scrolling platform adventure.
- **Current level/world:** The Lost Meadows.
- **Goal:** Build a polished, playable platform game with its own identity. It may take broad inspiration from classic platformers, but must not copy Mario/Nintendo characters, art, music, names, levels, or distinctive expression.

## Current repository structure

- `index.html` — game page, title/branding, HUD, start/win/game-over screens, touch controls.
- `style.css` — responsive presentation and game UI styling.
- `game.js` — Canvas game logic, player, platforms, gems, enemies, scenery, and controls.
- `README.md` — overview, local run instructions, controls, prototype features, and milestones.
- `PROJECT_HISTORY.md` — this persistent project handover.
- `PLAY.md` — quick-start and browser publishing instructions.

## Work completed

1. Rebranded the initial prototype from GAZWORLD to BAZWORLD.
2. Replaced the earlier 3D Three.js prototype with an original 2D Canvas side-scrolling platformer.
3. Implemented the first playable level, The Lost Meadows, including:
   - A custom-drawn original hero.
   - Side-scrolling camera and platform movement.
   - Jumping, gravity, and landing/collision handling.
   - Collectible gems.
   - Roaming enemies.
   - Three lives and a gem counter.
   - A level-ending flag and win state.
   - Start, game-over, and retry screens.
   - Keyboard and mobile touch controls.
6. Improved first-level controls and camera after playtesting feedback:
   - Taller flagpole, flag-grab animation, and completion triggered by reaching the pole; gems are optional.
   - Camera follows the player horizontally and vertically to keep jumps in view.
   - Fixed the stage to a 16:9 aspect ratio and added a compact landscape-mobile layout.
   - Added fire projectiles on F / X and a dedicated mobile fire button.
   - Expanded mobile controls for simultaneous multi-touch (movement, jump, and fire).
4. Completed a visual polish pass:
   - Pixel-style rendering with image smoothing disabled.
   - Trees and flowers.
   - More detailed grassy platform tops and soil.
5. The visual polish changes were committed with the message: “Polish Lost Meadows with richer pixel-art scenery”.

## Controls

- A / D or Left / Right arrows: move.
- Space, W, or Up arrow: jump.
- F or X: fire a projectile.
- R: restart.
- Mobile: left/right, jump and fire controls; multiple controls can be held simultaneously.

## How to run the current game locally

From the repository root, run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in a browser. Opening `index.html` directly may also work in a modern browser.

## Publishing status

A public, verified playable web URL has **not yet been confirmed**. Added `.github/workflows/deploy-pages.yml` to deploy the repository root to GitHub Pages on pushes to `main` and on manual workflow dispatch. The initial commit did not yet show a workflow run, so deployment still needs to be confirmed in the Actions tab / Pages settings. The intended GitHub Pages address is:

https://bazzarn123-coder.github.io/Bazz-world/

Do not claim this address is live until GitHub Pages has been enabled and the deployed site has been checked. The repository's GitHub Pages settings may need to be configured to deploy from the `main` branch and the repository root (or via GitHub Actions).

## Next priorities

1. Test the revised first level on desktop and mobile, especially multi-touch, vertical camera tracking, projectile collisions, and flag grabbing.
2. Add a second level with a distinct biome and new platform challenges.
3. Consider checkpoints, moving platforms, hidden areas, secret rewards, improved animation, original audio, more enemy types, boss encounters, a level map, saved progress, controller support, and accessibility options.

## Working agreements for future chats

- Always spell the title **BAZWORLD**.
- Treat the existing repository as the source of truth; inspect the current files and recent commits before editing.
- Preserve working gameplay and controls when making visual or structural changes.
- Keep all characters, environments, names, level designs, art, audio, and story elements original.
- Do not describe the game as finished; it is currently a first-level prototype.
- Update this history file whenever meaningful decisions, features, fixes, or milestones are completed.
- At the start of a new development chat, read this file and the README before asking the user to repeat project context.
