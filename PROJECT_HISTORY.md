# BAZWORLD — Project Conversation History

_Last updated: 15 December 2026 — mandatory full-history read before every development task_

This file is the persistent handover for future development chats. Read it at the start of a new chat before making changes.

## Mandatory rule for every development task

**Before starting any task, resuming interrupted work, or making any repository change, fetch and read the entire current `PROJECT_HISTORY.md` from beginning to end. Do this every time—not only at the start of a new chat, and not by relying on a previous summary, remembered context, or the most recent entry.** Then inspect the current relevant source files and assets in the repository before editing. Follow the documented constraints, preserve unrelated working features, and record completed changes, validation, deployment status, and outstanding work in this history. Never claim a change is deployed or tested unless the current workflow or actual test confirms it.

## Project identity

- **Project name:** BAZWORLD (always use this spelling; not GAZWORLD).
- **Repository:** https://github.com/bazzarn123-coder/Bazz-world
- **Default branch:** \`main\`
- **Genre:** Original 2D side-scrolling platform adventure.
- **Creative reference:** The user loves the original Super Mario Bros. (1985) and wants BAZWORLD to evoke the accessible, direct, side-scrolling feel and progression of early platform games. Do not copy Nintendo characters, sprites, music, level layouts, names, or distinctive expression.
- **Goal:** A polished, original, substantial platform adventure with its own identity.

## Current repository structure

- \`index.html\` — game page, HUD, start/win/game-over/map screens, touch controls.
- \`style.css\` — responsive presentation, game UI, and world-map layout.
- \`game.js\` — Canvas game logic, 32 level definitions/generation, player, platforms, gems, enemies, scenery, camera, combat, and progression.
- \`README.md\` — overview, world list, controls, and features.
- \`PROJECT_HISTORY.md\` — persistent project handover.
- \`PLAY.md\` — quick-start and browser publishing instructions.
- \`.github/workflows/deploy-pages.yml\` — GitHub Pages deployment workflow.

## Work completed

1. Rebranded the initial prototype from GAZWORLD to BAZWORLD.
2. Replaced the earlier 3D prototype with an original 2D Canvas side-scrolling platformer.
3. Built the first Lost Meadows prototype with a custom hero, jumping, gems, enemies, lives, flag finish, and keyboard/touch controls.
4. Added richer pixel-style scenery, trees, flowers, and platform details.
5. Improved the camera to track horizontal and vertical player movement; added a taller flag, flag-grab pose, projectile combat, and simultaneous multi-touch controls.
6. Enabled GitHub Pages. Public URL: https://bazzarn123-coder.github.io/Bazz-world/
7. Expanded the game into **eight worlds and 32 levels**:
   - World 1: Lost Meadows
   - World 2: Sunscorch Sands
   - World 3: Frostpeak Ridge
   - World 4: Whispering Woods
   - World 5: Crystal Caverns
   - World 6: Cloudbreak Isles
   - World 7: Emberfall Peaks
   - World 8: Nightfall Citadel
   - Four levels per world, 1-1 through 8-4.
8. Levels are now long-form side-scrolling stages, generated with varied platform heights, gaps, raised paths, gems, enemies, and a finish flag. Each world has its own palette.
9. Added a world map, sequential unlocking, and browser-local progress saving. Each level has a separate completion and next-level flow.

## Controls

- A / D or Left / Right arrows: move.
- Space, W, or Up arrow: jump.
- F or X: fire.
- R: restart current level.
- Escape: open world map.
- Mobile: movement, jump, and fire buttons support simultaneous touch.

## Publishing

GitHub Pages publishes the repository root on pushes to \`main\` using \`.github/workflows/deploy-pages.yml\`. Public game URL:

https://bazzarn123-coder.github.io/Bazz-world/

Check the latest GitHub Actions run after changes. Do not claim a new version is live until its deployment has succeeded.


## Latest start-button fix — 14 December 2026

- User reported that the World Map button opened its menu but **START WORLD 1-1** did nothing on their phone.
- Replaced delegated document-level start-button handling with a direct listener on the actual start button.
- Added a touch-pointer activation path and a short duplicate-click guard, plus visible error reporting if level initialization throws.
- Commit: `72646e53b0e0c74f6c8b5c0b288663fb78c87f79`.
- Verify the GitHub Pages deployment before asking the user to retest.


## Visual identity and biome pass — 14 December 2026

- Added four distinct route-height patterns so levels have different platform rhythms.
- Reworked scenery silhouettes and foreground props for all eight biomes, with matching platform surface details.
- Added a custom BAZ explorer look, gold BAZ tokens, and eight themed enemy designs.
- Updated menus, HUD, and stage framing with brighter arcade-style colours and chunky borders. All art is procedural and original.
- Main game visual commit: `9709872fc753286b53e0e3401d60bf53c062e366`; themed tokens/enemies: `739cc1c882d6fe5d7a1fb99e8a088b65a41ef2d9`; UI: `b020d182ee8d569965f6de3a7b90af730e21c935`.

## Current testing priorities

- Test all four levels in each world for progression and finish triggers.
- Test the world map unlock state and browser-local save.
- Check that long-stage gaps are jumpable and platforms are reachable.
- Test touch multi-input and landscape layout on a real phone.
- Tune level lengths, enemy placement, difficulty curve, checkpoints, and boss encounters based on play feedback.

## Working agreements

- Always spell the title **BAZWORLD**.
- Treat the repository as the source of truth; inspect current files and recent commits before editing.
- Preserve working controls and gameplay when changing the project.
- Keep all characters, environments, names, level designs, art, audio, and story elements original.
- Do not describe the game as finished; this is a major playable expansion and still needs playtesting and balancing.
- Update this history after meaningful decisions, features, and fixes.


## World identity, difficulty curve, and camera zoom — 14 December 2026

- User correctly noted that the first redesign changed palettes and decorative art but left level structure and challenge too repetitive.
- Rebuilt procedural route generation around eight world-specific profiles. Lost Meadows now uses longer, lower, forgiving grassy shelves; Sunscorch Sands uses narrower, stepped ruin routes and more raised stone ledges.
- Difficulty now scales across all 32 levels using a world-plus-stage index: later levels progressively increase gaps and enemy speed, reduce platform widths, add more elevated routes, and increase enemy frequency. Height changes are bounded to remain jumpable.
- Added a modest 1.14x camera zoom and adjusted camera tracking bounds for the smaller visible world area.
- Game source passes a JavaScript syntax check. This is a procedural generation pass and still requires real-device playtesting, especially later-stage jump distances and phone framing.
- Level-generation commit: `424eeae9201f0ab6fcbfe731ed2c3155f454d513`; camera render-transform follow-up: `ed7aeeb5650f534dbdd94dd13a1bba0f7dee11aa`.


## BAZ character sprite integration — 14 December 2026

- Confirmed repository asset `Bazz.png` is a 2496 × 416 RGBA sprite sheet with six 416 × 416 horizontal frames.
- Integrated the six-frame sheet as the playable character: frame 1 is idle; frames 2–6 cycle during running; sprite mirrors when facing left.
- Sprite draws at 76 pixels high while existing collision body and movement physics remain unchanged. A procedural fallback remains until the image loads.
- Game commit: 21030e5a369847080c02054dbd6ab921761b2af6.


## BAZ sprite ground alignment — 14 December 2026

- Lowered the six-frame character sprite by 16 game pixels (approximately half the rendered head width) so the boots align with the player's ground collision position instead of appearing to float.
- Left movement, collision dimensions, camera zoom, and animation frames unchanged.
- JavaScript syntax check passed; needs visual confirmation in the live game.
- Code commit: 67bab25c2cc86195b169de022e734deec37df339.


## Biome-specific level artwork expansion — 14 December 2026

- User requested that all level artwork match its environment, not just use a different palette. Explicit example: Sunscorch Sands should have cacti and desert plants, not woodland trees.
- Reworked distant backgrounds and parallax scenery across all eight worlds: meadow trees and flowers; desert saguaro cacti, scrub and rocks; snowy firs and icy boulders; layered Whispering Woods trees, trunks, branches, vines and ferns; glowing Crystal Cavern formations; floating cloud-island plants; Emberfall scorched stumps, volcanic rocks and lava vents; Nightfall Citadel ruins, battlements and lit windows.
- Added deterministic variations in prop scale, shape and spacing. Desert ground accents are pebbles/dry tufts rather than grass/flowers. Existing world-specific platform textures, enemies, tokens and level generation are retained.
- This is procedural Canvas artwork; no upload is needed. Requires visual playtesting across all eight worlds and mobile framing.


## Uploaded World 1-1 panorama integration — 14 December 2026

- User uploaded `world 1.1.jpg` to the repository. Confirmed it is a JPEG, 343,774 bytes (approximately 344 KB). The panorama depicts the Lost Meadows scenery and includes the visible grassy terrain, raised shelves, steps, trees and clouds.
- Integrated this image as the World 1-1 (The Long Meadow) background. It scrolls with the level and repeats horizontally across a 6,144-unit stage; the other 31 levels retain their existing generated artwork.
- Replaced World 1-1's generic platform generation with a dedicated walkable surface profile aligned to the terrain and ledges in the uploaded image. Collision platforms are sampled along the profile, and grounded movement snaps to the sampled terrain surface while descending or running across the sloped sections. The image itself supplies the visible platform artwork, avoiding duplicate procedural platforms and scenery.
- Added World 1-1-specific gem and enemy placement, aligned to the image's walkable route. Spawn and vertical camera framing are adjusted for the image's ground height.
- Game source passed a JavaScript syntax check. Visual alignment, image loading on mobile, and the repeated panorama seams still require in-game playtesting.
- Integration commit: `5ce5538f1e798a8a830fbb10b362ec96bce5879c`.


## World 1-1 camera and BAZ vertical framing correction — 14 December 2026

- User identified that the camera framing was too high: the panorama appeared low in the play area, leaving a large empty dark region above it, and BAZ was so low that only the top of his head could be seen during jumps.
- Shifted the World 1-1 panorama to the top of the game canvas and aligned the meadow collision profile to the same vertical origin (removed the previous +260px offset).
- Added a sky fill behind the panorama so any area below the image remains part of the meadow sky rather than exposing the page background.
- Changed the World 1-1 spawn height to derive from the terrain profile, ensuring BAZ starts on the visible ground. Other levels' spawn positions and camera behavior remain unchanged.
- JavaScript syntax check passed. Requires visual confirmation on the user's phone; if terrain and painted ledges do not line up, refine the profile against the screenshot.
- Game commit: 11ff1961e7d35798eb09ef9519b818c854b4ced5.


## World 1-1 terrain-following collision correction — 14 December 2026

- User tested World 1-1 in an incognito browser and reported that BAZ walked downhill while appearing detached from the painted path; he seemed to follow an old platform instead of the visible terrain.
- Root cause in the movement code: World 1-1 was still running the generic generated-platform collision loop before an approximate 60px terrain snap. That allowed stale sampled platform surfaces to compete with the panorama's terrain profile. The broad snap could also pull an airborne jumper back toward the ground.
- Changed World 1-1 to bypass generic platform collision completely. While grounded, BAZ now follows the current panorama terrain profile directly each frame. While airborne, he only lands when descending across the terrain surface from above; jumping no longer triggers a proximity snap. Other 31 levels retain their existing platform collision behavior.
- World 1-1 now starts with its grounded state set so the first movement frame follows the terrain contour immediately.
- JavaScript syntax check passed with `new Function(gameJs)`. This corrects the collision logic, but the profile's exact match to every painted slope still needs user playtesting and possible point-by-point tuning.
- Game commit: `907f7d19c2487ff7c2f75f9b81ead93d3d828dbe`.


## World 1-1 terrain and stair platform collision pass — 14 December 2026

- User asked to revise the World 1-1 platform-terrain collision so BAZ follows the visible route and can land reliably on the flat tops of the painted steps.
- Corrected a mismatch in the existing implementation: World 1-1 generated invisible collision-platform samples, but its collision branch bypassed the platform list entirely. The new setup creates dedicated invisible colliders across the broad flat ledges in the panorama and uses them when BAZ descends onto a step.
- Kept the continuous interpolated meadow profile for grounded movement and sloped terrain, so BAZ still follows hills and dips rather than being forced onto a flat baseline. Airborne movement is not snapped to the ground; landing only occurs while descending across the terrain or a step collider.
- The panorama remains unchanged, and no duplicate visible platform art is drawn over it. Other 31 levels retain their existing platform generation and collision behavior.
- JavaScript syntax validation passed with `new Function(gameJs)`. Requires live playtesting to confirm exact alignment against the painted route and stair edges.
- Game code commit: `78955e4c38e8d2b3d99e727af97dc28e53aa2a6c`.


## World 1-1 terrain collision revision (2026-12-14)
- World 1-1 background is still the original 2048×256 panorama, rendered as four adjacent 512px source-rectangle sprite sections. The artwork is not resized or modified.
- Replaced the guessed terrain profile and guessed flat ledge colliders with a pixel-derived surface map. On image load, the game scans each panorama column for the grass edge with earth pixels beneath it, fills isolated missed columns from nearby samples, and applies a small median filter to suppress pixel noise.
- World 1-1 player grounding now reads this image-derived map; other levels retain their existing collision handling.
- The collision map is initialized both on image load and immediately if the browser has already completed loading the image. JavaScript syntax was checked before commit.
- This is a code-level implementation; live gameplay still requires player testing after Pages deployment.


## World 1-1 reset: flat ground and theme-matched test platforms — 14 December 2026

- User deleted the previous World 1-1 background asset and replaced it with the new repository image `w1.1.jpg`. The new W 1.1 scene is intended to have a straight, completely flat ground line; it has no inclines for the game to detect.
- **Explicitly abandon the previous World 1-1 terrain-detection work.** Do not continue, repair, tune, or build on the meadow contour profile, image/pixel scanning, surface-map generation, interpolation, terrain-following snaps, guessed slope colliders, or the old panorama-specific stair collision approach. Those were for the deleted background and are no longer the design.
- New W 1.1 collision model: one continuous flat ground collider along the whole level, plus separate simple flat-top raised platform colliders. No image-based ground detection and no slope logic.
- Add visible raised platforms whose materials, colours, shapes, and decoration are matched to the new W 1.1 background theme. Platform tops must align with their collision surfaces.
- Place BAZ on the flat ground near the beginning so the user can run along the level and jump onto/over the new platforms. This is an initial test layout: the user will judge whether each platform's height is correct and give feedback for adjustment. Do not assume the first heights are final.
- **Scope boundary:** for this pass, change World 1-1 only. Leave the other 31 levels and their gameplay, layouts, artwork, and collision untouched.
- The above is the agreed design and next implementation task; it is not a claim that the code has already been changed or that the level has been tested/deployed. Before implementation, inspect current `game.js` and the current `w1.1.jpg` asset. After implementation, run syntax checks, update this history, and verify the GitHub Pages Actions deployment before saying the live game is updated.
- Important reversibility note: keep this World 1-1 work isolated behind the level-0-specific code path. The previous terrain-detection implementation is obsolete and should not be restored unless the user explicitly requests it. Other-level code should remain unchanged.

## Project handover and record-keeping rule — 14 December 2026

- User explicitly requested a persistent record of what has been discussed, what decisions were made, what was changed, and what can be undone.
- At the beginning of every BAZWORLD conversation, read this entire `PROJECT_HISTORY.md` before planning or editing. The README also directs future ChatGPT sessions here.
- After each meaningful session, append a dated entry distinguishing: (1) user decisions/requirements, (2) files and code actually changed, (3) commit SHA, (4) checks and playtests actually completed, (5) deployment status, (6) outstanding work, and (7) what is isolated/reversible versus intentionally obsolete.
- Never record a planned change as completed. Keep previous entries as historical context, but clearly mark superseded approaches as obsolete so they are not mistakenly revived.


## World 1-1 finish flag and completion behaviour — 14 December 2026

- User added a requirement to the pending World 1-1 flat-ground redesign: place a clearly visible **chequered finish flag at the very end of the level**.
- When BAZ reaches/touches the flag, trigger level completion and stop his movement so he remains standing at the finish. The trigger should be tied to reaching the flag, not merely reaching the screen edge or camera boundary.
- This requirement belongs to the World 1-1 redesign only for now; do not change finish behaviour in the other 31 levels.
- **Status: planned, not implemented or tested.** No game code was changed in this session. Implement together with the flat ground and theme-matched test platforms, then syntax-check, playtest, update history, and verify Pages deployment.


## World 1-1 flat-ground redesign and chequered finish implementation — 14 December 2026

- Implemented the agreed World 1-1-only redesign in `game.js`.
- Replaced the stale `world 1.1.jpg` reference with the current `w1.1.jpg` asset. The replacement panorama is now scenery only; removed the old fallback contour, image pixel scanning, surface-map construction, interpolation, and terrain-following collision.
- World 1-1 now has one continuous flat ground collider at the shared ground height and 12 separate raised platform colliders. Visible platform artwork uses the Lost Meadows grass/earth styling and aligns its flat tops with the colliders.
- BAZ now spawns on the flat ground near the beginning. Added a first-pass gem layout on the raised platforms; removed the old terrain-dependent enemy placements so the initial platform test is unobstructed. Platform heights and spacing are provisional and should be adjusted from the user's playtest feedback.
- Added a black-and-white chequered flag at the end of World 1-1. On reaching the flag, BAZ is positioned standing on the ground beside the pole, movement stops, and the existing level-completion screen follows.
- Kept changes behind World 1-1-specific conditions. The commit diff changes only `game.js`; the other 31 levels' layouts, artwork, and gameplay generation are not intentionally altered.
- JavaScript syntax check passed using `new Function(gameJs)`. No live browser/device playtest has been performed yet.
- Game code commit: `05d5c5d5b71a84903ac3e053b22e9bf6395b2402`.
- GitHub Pages deployment status: not yet confirmed at the time of this entry. Do not ask the user to test the live site until the Actions deployment succeeds.
- Reversibility: this is isolated to the level-0 branch and can be reverted by reverting the game code commit. The old image-contour collision code has been removed and must not be restored as part of further tuning.


## World 1-1 background scale correction — 14 December 2026

- User reported the new meadow background was far too large vertically/zoomed in, with BAZ correctly positioned on the ground but visually appearing partway up the first tree.
- Updated the World 1-1 background renderer to calculate scale from the source image's natural height and fit it to the 540px game viewport. Horizontal panorama tiling is retained so the scenery continues across the level.
- No player coordinates, ground height, platform positions/colliders, goal position, or other-level code was changed in this correction.
- JavaScript syntax check passed. Code commit: `7b653fbd79a4194bf76027690dc5ef9ccbed5eaf`.
- Deployment status must be checked before asking the user to retest.


## World 1-1 BAZ and platform 30px adjustment — 14 December 2026

- User approved an initial 30px upward adjustment to BAZ and the raised platforms, with further visual feedback to follow if needed.
- Updated only the World 1-1 branch in `game.js`: shifted the BAZ rendering upward by 30 game pixels while retaining the ground/player collision baseline, and raised each of the 12 separate raised platform colliders and their matching artwork by 30 pixels. Gem placement follows the adjusted platform tops. The flat continuous ground, background image/scale, finish flag, and other 31 levels remain unchanged.
- JavaScript syntax check passed using `new Function(gameJs)`.
- Game code commit: `45d24b62d9b4110d8b1529152547b40206914f7a`.
- No browser/device playtest has been performed in this session. GitHub Pages deployment status is pending verification.
- Outstanding: user to inspect the live W 1-1 positioning and report whether BAZ or platform heights need further adjustment.
- Reversibility: the 30px offsets are isolated to the World 1-1 player rendering and raised-platform definitions; revert the game code commit or adjust the single 30px offset/expressions. No other level code or the background asset was changed.


## World 1-1 raised-platform character alignment correction — 14 December 2026

- User confirmed the 30px character adjustment now places BAZ correctly on the continuous ground, but reported that BAZ appears to float by that amount above the raised platforms.
- Updated `drawPlayer()` in `game.js` so the 30px visual correction remains active on the main ground and while airborne, but is omitted when the World 1-1 player is grounded on one of the raised platform tops. Platform colliders/artwork, player physics, ground baseline, background, and all other levels are unchanged.
- JavaScript syntax check passed using `new Function(gameJs)`.
- Game code commit: `436480c8694904c17adaec120e4c66b331531d79`.
- No browser/device playtest has been performed for this correction. GitHub Pages deployment status pending verification.
- Outstanding: confirm on the live site that BAZ's shoes now meet the raised platform tops without disturbing his correct ground position.
- Reversibility: the change is isolated to the World 1-1 player drawing offset; revert this commit to restore the previous uniform 30px visual offset.


## World 1-1 background vertical alignment revision — 14 December 2026

- User proposed the simpler alignment solution: restore BAZ and the raised platforms to their prior positions, then move the World 1-1 background down 30 pixels so the artwork aligns with the existing ground and platform geometry.
- Updated only the World 1-1 presentation/layout in `game.js`: removed the 30px upward adjustment from all 12 raised platform colliders/artwork; removed the World 1-1-only 30px player render offset and its raised-platform special case; shifted the fitted/tiled World 1-1 background image down by 30 pixels. The flat ground collider, player physics, flag, platform spacing, and other 31 levels remain unchanged.
- JavaScript syntax check passed with `new Function(gameJs)` before commit.
- Game code commit: `a6c176e0babc0ed66e8a048f73ee898c3a740dca`.
- No browser/device playtest has been performed yet. GitHub Pages deployment must be confirmed through Actions before asking the user to test.
- Outstanding: user to check whether the original BAZ/platform alignment is restored by the 30px background shift; adjust only from feedback.
- Reversibility: the change is isolated to the World 1-1 branch and background renderer; revert this game commit to restore the immediately previous layout. The obsolete image-contour collision system remains removed and must not be revived.


## Fullscreen entry and opening-screen button simplification — 14 December 2026

- User clarified the desired flow: either of the two opening actions — starting the selected/default level (initially World 1-1) or opening the World Map — should enter fullscreen. The separate fullscreen toggle is not wanted. The opening screen should show only WORLD MAP and START WORLD 1-1.
- Removed the standalone FULL SCREEN PLAY button from `index.html`.
- Updated `game.js` so both START WORLD 1-1 and WORLD MAP request browser fullscreen directly from the user's click/touch gesture. If native fullscreen is unavailable or denied, a fixed full-viewport fallback is applied. No in-game exit-fullscreen control is provided. The map's level selection remains inside fullscreen.
- Updated `style.css` so the complete game shell (HUD, stage, touch controls and control legend) fills the viewport in fullscreen/fallback mode, rather than fullscreening only the canvas stage.
- JavaScript syntax check passed with `new Function(gameJs)`. Markup/CSS were checked for the intended button removal and fullscreen selectors; no real browser/device test was performed.
- Commits: game `5f71f17d1739fe8c0e63ed9c8494e9e48f735109`; HTML `ae8cdc1f4b75dd0adb796e3ffface8f4af757fbd`; CSS `4605d2ccf533ee87abdaeefb5e49c8a2d967098a`.
- Deployment status: pending GitHub Actions verification. Outstanding: test both entry buttons on a phone and desktop; verify the browser grants fullscreen from both gestures and the layout fits the viewport. Browsers may still expose their own system/browser exit-fullscreen controls; a webpage cannot disable those.
- Reversibility: isolated to opening-screen markup, fullscreen entry handlers, and presentation CSS. Revert these commits to restore the separate fullscreen toggle and previous page layout. Core gameplay and all level data are unchanged.


## Mobile fullscreen viewport correction — 14 December 2026

- User reported that the fullscreen presentation did not fill the phone screen and asked whether a new game was needed. Decision: retain the existing BAZWORLD project; no new game or restart is required.
- Root cause addressed in the entry/layout approach: the prior CSS expanded the whole shell as a column, reserving vertical space for the header and footer, and the fallback was only applied after a native fullscreen request failed. On mobile, that could leave the actual playfield visibly smaller than the available viewport.
- Updated `game.js` so the full-viewport CSS mode is applied immediately from either opening action, before attempting native fullscreen on the document root. If the browser refuses or lacks the Fullscreen API, the viewport layout remains active.
- Updated `style.css` so immersive mode makes the stage/canvas occupy the full viewport, removes the footer and brand block from the play area, overlays a compact HUD, and keeps touch controls visible within safe-area insets. Canvas is stretched to the viewport in this mode so the playfield covers the entire screen; slight aspect-ratio distortion is possible on unusually wide/tall screens.
- JavaScript syntax check passed with `new Function(gameJs)`. No real phone/browser test has yet been performed.
- Commits: CSS `285a929212c75f40b0218ce760b24d44c9c24593`; game code `052d04f27c4675c1a6f42834b6c56442b70b3cf8`.
- Deployment status: pending GitHub Actions verification.
- Outstanding: user must retest on the phone after deployment; verify both START WORLD 1-1 and WORLD MAP fill the available screen and touch controls remain accessible.
- Reversibility: changes are limited to immersive-mode CSS and the fullscreen entry helper. Reverting these two commits restores the prior shell-column layout; gameplay, levels, controls, and saved progress are unchanged.


## Portrait rotation prompt — 14 December 2026

- User specified that BAZWORLD must not be playable in portrait phone orientation and should display a rotate-to-play prompt instead.
- Added a dedicated `#rotate-screen` status overlay to `index.html` and portrait-only CSS in `style.css`. On narrow portrait screens after immersive mode is entered, the playfield and HUD are hidden behind a full-screen **ROTATE TO PLAY** prompt; switching to landscape removes the prompt and restores the game. No gameplay logic, controls, level data, or save data changed.
- Changes are CSS/markup only. No JavaScript change was required. No physical phone orientation test has been performed.
- Commits: HTML `40edbeeef9901f900808fa097550546b43b0b1b0`; CSS `391b89a8c4ce2bb9478dc16fd242e407a3110802`.
- Deployment status: pending GitHub Actions verification.
- Outstanding: test portrait prompt and landscape return on a real phone after deployment. This gate applies to narrow phone-sized viewports; desktop/tablet layouts are not intentionally blocked.
- Reversibility: revert the two markup/CSS commits to remove the prompt and restore portrait layout; gameplay code remains untouched.


## World 1-1 hedgehogs and flying wasps — 14 December 2026

- User requested seven hedgehogs walking along the bottom of World 1-1, three wasps flying through figure-eight paths, and a few smaller decorative wasps. Cactuses were explicitly deferred and are not added in this pass.
- Confirmed uploaded repository assets are present: `hedgehog .png` (filename contains a space) and `wasp.png`. Both are loaded by the game using the encoded hedgehog filename.
- Updated only the level-0 branch in `game.js`: added seven ground-patrol hedgehog hazards, three aerial wasp hazards following figure-eight paths, and nine small decorative wasps orbiting near the larger wasps. Main hazards use the uploaded sprites when loaded, with simple fallback silhouettes. Existing stomping, projectile defeat, and player-damage behavior is integrated for these enemies.
- Other 31 levels' enemy generation, level layouts, and scenery were not intentionally changed. No cactus art or cactus hazards were added.
- JavaScript syntax validation passed using `new Function(gameJs)` before commit. No browser/device playtest or sprite-sheet visual inspection was possible in this session; the sprite renderer assumes horizontal animation frames and uses a safe first-frame fallback if an image cannot load.
- Game code commit: `3bc9f959639848c37dce8b194115c293c32fd6fb`.
- GitHub Pages deployment status: pending Actions verification.
- Outstanding: verify actual sprite frame layout, relative sprite scale, patrol spacing, wasp flight heights, and collision fairness in World 1-1 on desktop and phone. Adjust only from playtest feedback.
- Reversibility: the wildlife setup, update paths, and sprite rendering are isolated to World 1-1; revert the game code commit to remove the new wildlife without changing other levels. The older obsolete World 1-1 image-terrain collision approaches remain obsolete.


## GitHub Pages duplicate-artifact recovery — 14 December 2026

- Investigated failed Pages workflow run 94 (ID `49366175588`). The upload step succeeded and created a `github-pages` artifact, but repeated retries of the same run created duplicate artifacts. On attempt 4, the deploy action reported four artifacts with the expected name and failed because it requires exactly one.
- Confirmed run 94 is completed with failure. Re-running the failed deployment job is not a valid recovery because it creates another artifact under the same workflow run.
- Recovery action: create a new commit containing this operational history entry to trigger a completely fresh push workflow run. No game source, image assets, or workflow configuration are changed.
- Individual jobs cannot be deleted using the available GitHub connection. The old failed run is left as historical evidence; the new run has its own clean artifact scope.
- Verification remains pending: check the new run's upload step and ensure Deploy site succeeds before treating the wildlife update as live. If a fresh run also fails, inspect its new deploy log before changing workflow configuration.



## World 1-2 first wildlife and platform layout — 14 December 2026

- User approved starting World 1-2 using the uploaded `w1.2.jpg` background, the existing hedgehog and wasp sprites, paired hedgehog hazards, and only occasional wasps flying around raised platforms.
- Added a dedicated World 1-2 branch in `game.js`: the `w1.2.jpg` panorama is fitted to the game viewport and tiled horizontally; the level has a continuous flat ground collider, 12 separate raised meadow platforms, and gems above those platforms.
- Added six pairs of walking hedgehogs (12 total) spaced along the ground, plus three wasps flying in looping paths around selected raised platforms. The existing uploaded sprite assets and their animation renderer are reused. Tiny decorative wasps remain exclusive to World 1-1.
- Updated typed hedgehog/wasp rendering, movement, and collision handling so those same enemy types can operate in World 1-2. Untyped enemies and the generic procedural levels retain their previous movement/rendering behaviour. World 1-1 layout and wildlife placement are unchanged.
- World 1-2 starts BAZ on the ground and finishes with him standing at the ground-level flag. Other levels' layouts and background rendering are not intentionally changed.
- JavaScript syntax validation passed using `new Function(gameJs)`. No browser/device playtest has been performed; background-to-ground alignment, platform spacing/heights, and paired-enemy fairness still need user feedback.
- Game code commit: `7dc5e99c68ea4e7114cff1c847b17006e9902189`.
- GitHub Pages workflow run 96 (ID `49370402303`) was queued immediately after the game commit. Deployment is not yet confirmed. Verify the latest Actions run succeeds before asking the user to test the live level.
- Reversibility: the W1.2 layout, background selection, enemy placements, and spawn/finish adjustments are isolated to level index 1. The shared typed-enemy handling is additive; generic untyped enemy behaviour is preserved. Revert the game commit to remove this pass. No image assets, HTML, CSS, or other level layouts were changed.


## World 1-2 vertical camera correction — 14 December 2026

- User reported that BAZ appeared not to rise when jumping in World 1-2, while the platforms and level scenery moved down.
- Inspected the shared update and render path. Root cause: vertical camera tracking was enabled for every level except index 0. As BAZ jumped upward, `cameraY` followed him, translating the entire platform/enemy/goal layer down on screen and largely cancelling his visible upward movement. The W1.2 background was drawn outside that translated layer, making the relative motion especially noticeable.
- Changed the vertical camera rule so both World 1-1 (index 0) and World 1-2 (index 1) keep `cameraY=0`. BAZ now visibly rises against a stationary background and platforms during a jump. Vertical camera tracking remains unchanged for levels 1-3 through 8-4.
- Only `game.js` changed for the fix; platform positions, collision, hedgehogs, wasps, background artwork, and all other levels' generation are unchanged.
- JavaScript syntax validation passed using `new Function(updatedGameJs)` before commit. No browser/device playtest was performed in this session.
- Game code commit: `64d4555850f8d20645e59954d411bccd6fe0e196`.
- GitHub Pages deployment status: pending verification. Do not treat the fix as live until the new Actions run completes successfully.
- Reversibility: revert this single camera-rule change to restore vertical tracking in World 1-2; later levels retain their prior camera behavior.


## Universal finish flags, hedgehog damage, and three-heart HUD — 14 December 2026

- User requirements: every level should end with a black-and-white chequered flag; hedgehogs/porcupines must hurt BAZ on contact even if he lands on them from above (no stomping them); show three hearts at the top, remove one heart per hit, and end the run when all three are gone. A hidden heart was explicitly deferred and is not part of this change.
- Updated `game.js`: replaced the single-level chequered flag special case and generic waving flags with the same six-by-four chequered flag on every level. Kept existing flag pole, goal location, and level-completion trigger.
- Changed enemy collision resolution so hedgehogs are never defeated by jumping onto them; any overlap causes damage subject to the existing temporary invulnerability window. Other enemy types retain their existing stomp behaviour.
- Hardened the heart count to clamp at zero, update the visible heart icons after each accepted hit, and show game over at zero hearts. The existing start/reset path restores three hearts.
- Updated `index.html` HUD label from LIVES to HEARTS; the existing three-heart display remains at the top of the screen.
- No hidden heart/pickup added. Existing level layouts, backgrounds, platforms, wasp behaviour, movement, and controls were not intentionally changed.
- JavaScript syntax check passed using `new Function(code)` before commit. No browser/device playtest performed in this session.
- Game code commit: `62754431991038a0717e251e0b296aa5aa957e37`; HUD markup commit: `c51b6e668c352771d4468a48640650a677330a5b`.
- Deployment status: pending GitHub Actions verification. Do not claim the changes are live until the latest deployment succeeds.
- Reversibility: revert the game code commit to restore prior flags and collision rules; revert the HTML commit to restore the LIVES label. Hidden-heart feature remains deferred.



## World 1-3 longer meadow panorama and wildlife — 14 December 2026

- User requested a longer World 1-3 stage using their uploaded background placed next to itself again, making the level approximately twice as long, with wasps and hedgehogs. The user will decide on another feature later; no extra feature or hidden pickup was added.
- Confirmed the existing repository asset `w1.3.jpg` is present and visually inspected it. Reused that asset without modifying it.
- Updated only the dedicated level-index-2 branch in `game.js`: World 1-3 now uses an 8,640-unit stage, with the fitted `w1.3.jpg` panorama tiled exactly twice side-by-side. Added a continuous flat ground collider, 16 separate raised platforms with gems, ten ground-patrolling hedgehogs, and five looping figure-eight wasps.
- The level starts BAZ on the ground, keeps vertical camera tracking locked like World 1-1 and 1-2, and places the existing universal chequered finish flag at the far end. Shared sprite rendering, hedgehog damage rules, wasp movement, hearts, controls, and other 31 levels were retained.
- JavaScript syntax validation passed using `new Function(code)` before commit. No browser/device playtest has been performed; background/ground alignment, exact two-panel seam, platform spacing, wildlife placement, and collision fairness still require user feedback.
- Game code commit: `0a57a24831847928fa55f10d79d6a117bf61cbf1`.
- The preceding universal flag/heart update's GitHub Pages run 102 (ID `49374243302`) was checked and its Deploy site step succeeded. This new World 1-3 change has just been committed; its own Pages deployment is pending verification.
- Outstanding: verify the latest Actions deployment succeeds, then ask the user to inspect the longer level and give feedback before adding their next feature.
- Reversibility: revert the World 1-3 game commit to remove this level-specific layout and restore the prior generated level 1-3. The `w1.3.jpg` asset and all other level definitions remain untouched.


## World 1-2 and World 1-3 background ground-art overlay correction — 14 December 2026

- User reported that in levels 1-2 and 1-3 the old generic platform/soil artwork appears low on screen in front of their uploaded panorama, hiding the panorama's own pebble/earth texture beneath the grass.
- Inspected the renderer. The continuous ground collider is also included in `platforms`; `drawPlatforms()` was painting a generic brown soil slab for that collider after the uploaded background had already been drawn. This generic art obscured the pebble strip in the user's images.
- Changed the existing base-platform artwork skip condition from World 1-1 only to level indices 0–2. The continuous ground collider remains active for physics, player support, hedgehog placement, and falling detection; raised platforms continue to draw normally. The uploaded `w1.1.jpg`, `w1.2.jpg`, and `w1.3.jpg` ground textures are now visible without the generic soil slab painted over them.
- Only `game.js` changed for this correction; no background assets, collider heights, player positions, platforms, enemy placement, or other-world generation were changed.
- JavaScript syntax validation passed using `new Function(code)`. No browser/device visual playtest has yet been performed.
- Game code commit: `1895b2b5bbddb26ad97f1ad16a78bd3602bb4308`.
- Pages deployment pending verification; check the workflow for this commit before asking the user to retest.
- Reversibility: revert this one-line renderer condition to restore generic ground-platform artwork.


## World 1-4 wasp gauntlet and boss encounter — 14 December 2026

- User requested World 1-4 to follow the same meadow/platform style, with more wasps to fight through, and a large wasp at the end that must be defeated before BAZ can reach the finish flag.
- Added a dedicated level-index-3 branch in `game.js`, with a 7,800-unit meadow stage, continuous flat ground, 15 raised platforms and gems, 11 ground-patrolling hedgehogs, and nine looping regular wasps.
- Added a large animated boss wasp at the far end. It has 12 hit points, a visible health bar, and a looping flight path. Player projectiles reduce its health; it cannot be stomped and contact damages BAZ.
- Added a boss gate: while the boss is alive, BAZ is held outside the boss arena and the finish trigger is disabled. Defeating the boss removes the gate so the player can proceed to the existing chequered flag.
- Renamed level 1-4 to `The Wasp Queen`. Other levels' layouts, background assets, collision, controls, and general enemy behavior were not intentionally changed. The existing universal three-heart damage system is reused.
- JavaScript syntax validation passed using `new Function(code)`. No browser/device playtest has been performed; boss hit registration, sprite scale, health-bar visibility, gate behavior, and difficulty need live playtesting and balancing.
- Game code commit: `78f99b8fe34bc04a0f210c082c73c295e376a4c4`.
- Previous ground-art overlay correction was verified deployed successfully in GitHub Pages run 105 (ID `49396184311`). Deployment for this new World 1-4 change is pending; verify the new Actions run before calling it live.
- Reversibility: revert this game commit to restore the generated World 1-4 level. The boss implementation is isolated behind level index 3; shared rendering/collision code only adds handling for the new `bossWasp` enemy type.


## Temporary all-level test selection — 14 December 2026

- User requested direct access to every stage so any of the 32 levels can be inspected without completing the earlier levels.
- Added a clearly marked temporary QA switch in `game.js` (`TEST_LEVEL_SELECT=true`). The world map now enables all 32 level buttons regardless of the browser's saved unlock value.
- Test access does not overwrite or advance the user's saved sequential unlock progress when a level is completed. Existing saved progress is preserved. Normal unlock enforcement and saving can be restored by setting the single test switch to `false`.
- Updated the world-map explanation in `index.html` so the temporary access and its effect on saved progress are explicit.
- JavaScript syntax validation passed using `new Function(gameJs)`. No browser/device playtest has been performed.
- Game code commit: `ba8db2fb1b9c85c2f72d5bfe7743cfb309c96616`; map copy commit: `5df87f8be3b981be8cd770d923bca66c643faefc`.
- Project history update follows in this commit. GitHub Pages deployment is pending; verify the latest Actions run and its Deploy site step before calling this available on the live site.
- Reversibility: set `TEST_LEVEL_SELECT=false` to restore the existing sequential lock behavior without changing saved progress, or revert the game and HTML commits. No level layouts, physics, enemies, controls, or assets were changed.


## World 1-4 uploaded panorama integration — 14 December 2026

- User asked to connect the existing repository asset `w1.4.jpg` to World 1-4 so they can playtest the level.
- Confirmed `w1.4.jpg` already exists in the repository (411,596 bytes; blob SHA `dc6fc229447290224401097fb5fa068c7cfe0d26`). The previous inspection missed it because the game code did not yet reference it.
- Updated `game.js` to load `w1.4.jpg` and render it only when level index 3 (World 1-4) is active. It uses the same height-fit, horizontally tiled panorama treatment as W1-2 and W1-3, including the existing 30px vertical image offset.
- Suppressed the generated distant meadow scenery and generic full-width ground artwork for level index 3, as is already done for W1-1 through W1-3. The continuous ground collider remains active; raised platforms, gems, hedgehogs, regular wasps, Wasp Queen boss, boss gate, finish flag, hearts, controls, and level length are unchanged.
- JavaScript syntax validation passed using `new Function(game.js)`.
- No browser or phone playtest has been performed yet. User will test the deployed level; panorama scale/alignment and any visual mismatch remain open to feedback.
- Game commit: `52f18aaa42181842e2538b5413c1b4cd363b007f`.
- Deployment: pending GitHub Actions verification; do not describe this change as live until the latest deployment run succeeds.
- Reversibility: the new image load and level-3 rendering branch are isolated; removing those additions restores the generated World 1-4 backdrop. Ground-collider and gameplay logic are unchanged.


## World 1-4 vertical camera correction — 14 December 2026

- User reported the same jump/camera symptom previously corrected in World 1-2: BAZ stayed at nearly the same screen height while the platform beneath him moved downward during a jump.
- Inspected the shared update loop. The vertical camera lock covered level indices 0–2 only; level index 3 still tracked BAZ vertically. This translated platforms and other world objects opposite to the jump, visually cancelling BAZ's upward movement.
- Extended the existing fixed-vertical-camera rule from `level<=2` to `level<=3`. World 1-4 now keeps `cameraY=0`, so BAZ visibly rises relative to stationary platforms and scenery. Later levels retain their existing vertical camera tracking.
- No platform coordinates, colliders, jump physics, enemy placement, boss movement/health, background image, goal, or controls were changed.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/device playtest was performed; user will verify the live jump behavior.
- Game commit: `6501ffd0098fd90b38de555ef02bb6682f220f41`.
- Deployment pending GitHub Actions verification; do not call this live until the latest Deploy site step succeeds.
- Reversibility: restore the previous `level<=2` condition to re-enable vertical camera tracking in World 1-4.


## Universal firepower pickups and Wasp Queen swoop attack — 14 December 2026

- User requirements: BAZ starts every level without firing ability; each of the 32 levels contains exactly two firepower pickups at randomized locations; collecting one enables F/X projectile fire; any accepted hit removes firepower. World 1-4 must have one firepower pickup immediately before the Wasp Queen encounter. The boss should telegraph its intended direction with a slight body lean, rise above BAZ, then dive diagonally toward his earlier position so BAZ can dodge and continue firing.
- Updated `game.js` with a shared two-pickup placement system. Meadow levels use two randomized ground positions; generated levels select two randomized walkable platform tops. World 1-4 reserves one pickup just before the boss gate and randomizes the second earlier in the level.
- Added a visible animated firepower pickup and a compact on-canvas `FIREPOWER READY` / `NO FIREPOWER` indicator. F/X input creates projectiles only while powered. Collecting a pickup enables firing; taking damage clears active firepower and any projectiles. Starting or restarting any level resets firepower.
- Replaced the Wasp Queen's simple looping flight with a repeating patrol, short telegraph/lean, upward reposition, diagonal dive toward BAZ's telegraphed location, and recovery. The target is locked at the warning stage, allowing BAZ to dodge the committed dive. Boss health, projectile damage, collision damage, and the boss gate remain in place.
- Scope: shared pickup/firepower behavior applies to all 32 levels; the swoop state machine and fixed pre-boss pickup are limited to World 1-4. No other level layouts, controls, hearts, camera rules, backgrounds, or assets were intentionally changed.
- JavaScript syntax validation: passed with `new Function(game.js)` before commit. No browser/device playtest has been performed. Verify that pickups sit on reachable surfaces in generated levels, that each stage displays exactly two, that taking damage removes firepower, and that the boss telegraph/dive is readable and dodgeable.
- Game and history commits and GitHub Pages deployment status will be recorded after committing. Reversibility: revert this game commit to remove the shared firepower system and W1-4 swoop; all prior level definitions and progression code remain available.


## World 1-4 phantom-hit and boss warning correction — 14 December 2026

- User reported a World 1-4 glitch: a line appears to lift from the ground, followed by BAZ taking damage when no hazard seems to be touching him.
- Inspected the current `game.js` and full project history. Found the Wasp Queen telegraph was drawn as a long line from the boss to the aimed-at player position; because the boss rises during the warning, this line visibly swept upward and could be mistaken for a ground hazard. Also found boss damage used a broad, unrotated rectangular hitbox during every attack phase, including telegraph, rise, and recovery, even though the rendered boss is an oval and the dive is the intended damaging move.
- Replaced the sweeping line with a fixed ground-level target marker during the telegraph, so the intended danger area is clear and does not look like a lifting ground line.
- Changed Wasp Queen collision to an oval/ellipse-vs-player-rectangle test. Boss contact can damage BAZ during normal patrol or the committed dive only; telegraph, upward reposition, and recovery phases cannot cause contact damage. Other enemies and their collision rules are unchanged.
- Scope: World 1-4 boss rendering/collision only. No level terrain, platform geometry, enemy placements, boss health, firepower, player movement, or other levels changed.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device playtest has been performed; user should verify the warning marker and that damage only occurs when the Queen visibly overlaps BAZ during patrol/dive.
- Game code commit: `21f78964e50bf735fea57e4bdb3c0a92fe61d662`.
- Project history commit: `11d7ebc71de51c734a06eb1046b83b5e06f0eb55`.
- JavaScript syntax check passed before commit. GitHub Pages run `49403043033` (run #119, history commit) is queued; run `49403035461` for the game commit was cancelled because the history commit superseded it. Deployment is not yet confirmed. Reversibility: revert game commit `21f78964` to restore the prior telegraph line and boss collision check.


## World 1-4 Wasp Queen screen-visibility gating — 14 December 2026

- User tested the preceding phantom-hit correction and reported that it did not resolve the problem. User then explicitly approved the alternative: keep the Wasp Queen paused until she enters BAZ's visible game frame near the end of World 1-4.
- Updated only the World 1-4 boss logic in `game.js`. The Queen's patrol movement, telegraph, rise, dive, recovery, and attack timers now advance only while her sprite overlaps the horizontal viewport currently visible to BAZ. If she moves off-screen, her state and timers pause and resume when she re-enters the frame. Her initial attack delay now starts at zero, so the full patrol delay runs after she first becomes visible.
- Existing boss health, damage collision, boss gate, finish flag, projectiles, player movement, and all other levels remain unchanged.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/device playtest has been performed. The user must verify that the Queen remains stationary/off-screen until BAZ approaches the end, then only moves and attacks while visible.
- Game code commit: `4e26241bfcc67aef577a888edf363018a5699ebb`.
- Project history update and GitHub Pages deployment are being committed/verified separately. Do not treat this change as live until the latest Actions run's `Deploy site` step succeeds.
- Reversibility: revert game commit `4e26241b` to restore the previous always-running Wasp Queen state machine. This visibility gate is isolated to the `bossWasp` update branch in World 1-4; it does not change any other enemy or level.


## Empty-heart HUD, retry pickups, and invisible movement joystick — 14 December 2026

- User requested that the three heart positions remain visible after BAZ loses all health, that firepower pickups return when restarting the level, and that mobile left/right buttons be replaced by a large, nearly invisible joystick.
- Updated `game.js`: the HUD now always displays three heart slots. Remaining health uses filled hearts and lost health uses hollow hearts, including three hollow hearts on the game-over screen.
- Inspected the retry path: `RESTART LEVEL` calls `resetCurrent()`, which calls `startLevel(level)`; `startLevel()` rebuilds the level, and each level's build path calls `placeFirepowerPickups()` to create its two pickups again. This already provides the requested pickup reset, so no additional retry logic was necessary. The reset also restores three filled hearts and clears active firepower.
- Replaced the separate mobile left/right buttons in `index.html` with a large transparent movement zone. Added pointer-based horizontal steering in `game.js`: touching left or right of the zone's centre moves in that direction, dragging across the centre changes direction, and releasing the touch stops movement. Jump and fire buttons remain separate and can still be pressed simultaneously.
- Updated `style.css` to size the invisible joystick area across the lower-left portion of the mobile controls without drawing a visible joystick graphic. Keyboard controls and desktop movement remain unchanged.
- JavaScript syntax validation passed using `new Function(game.js)`. Code inspection confirmed the retry path rebuilds two pickups per level. No browser, phone, or touch-device playtest has been performed.
- Game code commit: `1b5bff3c55d398615f68e0b74a00a20a99c5f9b4`; HTML commit: `047bf5af330e7a20ad4019277207f3ddf3cb5c5c`; CSS commit: `a806c9db03628ca80d2424a58f2e60d3e5b2c79c`.
- The preceding Wasp Queen visibility-gating change was confirmed deployed successfully in Actions run `49404100011`, including its `Deploy site` step. This new set of commits has not yet been deployment-verified; check the latest Actions run after this history update before describing the changes as live.
- Reversibility: revert the game commit to restore disappearing hearts and remove the joystick steering handler; revert the HTML commit to restore the separate left/right touch buttons; revert the CSS commit to remove the transparent joystick layout. The existing retry/pickup regeneration behavior is retained.


## Mid-screen visible mobile controls — 14 December 2026

- User requested a more visible movement joystick, positioned on the left side around halfway up the screen, with JUMP and FIRE also moved to approximately halfway up the screen.
- Updated `index.html` to add directional arrow markings and a centre knob inside the existing joystick interaction area. The joystick remains controlled by the existing pointer-drag handler; no movement logic changed.
- Updated `style.css`: the joystick is now a clearly visible circular directional pad at the vertical centre on the left. JUMP and FIRE are larger circular buttons grouped at the vertical centre on the right. Both controls account for screen safe-area insets and scale down in short landscape viewports. The controls remain touch-only; desktop keyboard controls are unchanged.
- The prior change's deployment was still being checked when this layout request arrived; this new layout is committed separately and supersedes its lower-edge invisible joystick styling.
- HTML commit: `d0e2d0489d2ee816e2905958abd099f22684ed88`; CSS commit: `9787d82ef432c79876a0430b1509b59a3a37c374`.
- No JavaScript was changed; no syntax check was needed for this CSS/HTML-only adjustment. No browser or physical-device test has been performed.
- Deployment status: pending GitHub Actions verification for this latest history commit. Do not tell the user the new control layout is live until its `Deploy site` step succeeds.
- Reversibility: revert the CSS commit to restore the previous bottom-edge transparent control layout; revert the HTML commit to remove the visible arrow/centre markings while retaining the joystick interaction zone.


## Mobile jump buffering and phone-style joystick revision — 14 December 2026

- User reported intermittent missed jumps when steering and jumping simultaneously, and requested the joystick be moved slightly lower, changed to a phone-style thumbstick without directional arrows, and the JUMP and FIRE buttons be stacked vertically with JUMP above FIRE at the joystick's height.
- Inspected the current touch handlers and player update loop. Jump input was checked only on the exact frame BAZ was grounded; a brief press during the final part of a landing could expire before the next grounded update.
- Added a 200ms jump-input buffer for touch and keyboard input. A jump pressed shortly before landing is now queued and consumed on the first grounded update. The buffer is reset when a level starts. Existing jump strength, movement speed, fire handling, and simultaneous pointer capture remain unchanged.
- Changed the joystick markup to remove left/right arrows and add a circular recessed track with a movable central thumb knob. The knob follows horizontal pointer movement and returns to centre on release; left/right movement remains controlled by the existing dead-zone logic.
- Lowered the joystick and action-button group from 50% to 54% of the game frame. The action buttons now form a vertical stack, with JUMP above FIRE.
- Files changed: `game.js`, `index.html`, and `style.css`.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser, phone, or physical multi-touch playtest has been performed.
- Game commits: `0481f06625f7bd4ed9dc4efe51f654faa14269be` and `9dd8683d582390cc2d9d909b70be5744d6e49e9c`; HTML commit: `c5adbb552c33083daa0768ef2faed2799ca23b50`; CSS commit: `18fa3b6ed50224be59d615ee1f80c771baf11ec6`.
- GitHub Pages deployment is not yet verified. Check the latest Actions run and confirm its `Deploy site` job succeeds before describing the update as live.
- Reversibility: revert the jump-buffer game commits to restore immediate grounded-frame-only jump handling; revert the HTML and CSS commits to restore the arrow-marked joystick and side-by-side action controls. All changes are confined to input handling and mobile control presentation.


## Restore separate mobile movement buttons — 14 December 2026

- User disliked the phone-style joystick and asked to restore the two separate movement buttons for another test.
- Replaced the joystick element with distinct left and right touch buttons in `index.html`, using the existing generic `data-key` pointer handlers for `ArrowLeft` and `ArrowRight`.
- Removed the joystick-specific pointer-drag and steering handlers from `game.js`. The existing 200ms jump buffer remains in place, as do the separate JUMP and FIRE controls.
- Updated `style.css` to show the two movement buttons side by side on the left. JUMP remains above FIRE on the right, retaining the previous vertical alignment.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser or physical-phone test has been performed.
- Commits: game `54db51d931856d45ee4d28e90815ba71f6af1b19`; HTML `c3f1d207082d396470f25ec6a13380b5308fb320`; CSS `9cf7861dda3c66ebec1066097cccaf2c1f372b81`.
- GitHub Pages deployment is pending verification for the latest history commit. Do not describe this control revision as live until its Actions `Deploy site` step succeeds.
- Reversibility: revert these HTML/CSS commits to restore the joystick appearance; reverting the game commit restores the joystick-specific steering handlers. The jump-buffer logic is retained independently.


## World 1-1 through 1-4 platform detail and tiered routes — 14 December 2026

- User asked to remove the repeated dot-like marks beneath the raised platforms in all four Lost Meadows stages, and to introduce multi-height platform routes that require landing and jumping again to reach higher gems or firepower.
- Updated `game.js`:
  - Suppressed the repeated brown/tan inset platform marks for the meadow levels 1-1 through 1-4. Platform tops, collision surfaces, base ground, and other biome platform textures remain unchanged.
  - Added staggered upper ledges to each of the four meadow stages, with additional gems placed above those ledges. The upper ledges sit above existing platforms so the player can land, then jump again to reach the next height.
  - Changed the two firepower pickups in levels 1-1 through 1-3 to spawn on separate elevated ledges. In level 1-4, one pickup is placed on the elevated ledge nearest the Wasp Queen approach; the second is randomized among the other elevated ledges. Other 28 levels' pickup placement is unchanged.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser, gameplay, or physical-phone playtest has been performed; verify ledge reachability, collision/landing, gem collection, and both pickup positions in each of the four stages.
- Game commit: `699fbdd290851da1f4a10a59615137623a1b691c`.
- The preceding mobile movement-button workflow run 137 (`49407672161`) was cancelled by a subsequent push; it did not deploy. This new game commit and the following history commit require their own GitHub Actions verification. Do not describe either change as live until the latest history commit's `Deploy site` step succeeds.
- Reversibility: revert the game commit to restore the prior meadow platform texture, single-height ledge layouts, and ground-level firepower placement. Changes are scoped to the first four levels plus their shared pickup-placement branch; later levels and controls are unchanged.


## Automatic level progression with no advance button — 14 December 2026

- User requested that reaching the end of a level should advance automatically, without requiring or displaying a NEXT LEVEL button. They plan to create a GIF transition between levels later.
- Updated `game.js`:
  - Kept the existing short finish/flag-grab sequence and LEVEL COMPLETE overlay.
  - After the completion overlay appears, wait 1.6 seconds, then automatically call `startLevel(level+1)`. The overlay copy now indicates that the next level is loading.
  - Preserve the existing unlock/save update before advancing. After level 8-4 (index 31), automatic progression loops to level 1-1, matching the previous PLAY AGAIN button behaviour.
  - Reset the transition timer whenever a level starts, including retry and map selection.
- Updated `index.html`: removed the manual NEXT LEVEL / PLAY AGAIN button from the completion panel and replaced it with a non-interactive NEXT LEVEL LOADING note.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/gameplay/phone playtest has been performed.
- Game commit: `fbdbe3381d9cd92f9dd86f525b98932d358893d2`; HTML commit: `7d30c498b9666c30828c95b2ee6e1b0dbf24b849`.
- GitHub Pages deployment verification is pending; verify the latest history commit's Actions run and its `Deploy site` step before saying this is live.
- GIF transition is intentionally not implemented; the 1.6-second completion overlay is a temporary transition point that can later be replaced or extended with the user's GIF.
- Reversibility: revert the game and HTML commits to restore the manual advance button and click-to-advance behaviour. No level layouts, controls, collision, enemy logic, or gameplay physics were changed.


## Automatic progression startup fix — 14 December 2026

- After the automatic-progression deployment, source inspection found a leftover click listener for the removed `#next-button`. Because the element no longer exists, registering the listener would throw during startup and prevent the game script from initializing.
- Removed the obsolete listener from `game.js`. Automatic progression remains driven by the completion timer; no manual advance button is required.
- Validated the full updated JavaScript with `new Function(game.js)` and confirmed no `#next-button` references remain.
- Game fix commit: `a3ccedd5c0a4f2d86539e541fc2e897f14180261`.
- No browser or phone playtest has been performed. GitHub Pages deployment for this correction must be verified before calling the fixed version live.
- Reversibility: revert the game fix commit to restore the obsolete listener (not recommended); the intended automatic progression implementation is otherwise unchanged.


## BAZ sprite run-off level transition — 15 December 2026

- User clarified that the actual BAZ PNG sprite (`Bazz.png`) should run off the right side after each level, rather than showing a level-complete/next-level screen.
- Updated `game.js`: after the finish sequence, hide the win overlay, face BAZ right, set horizontal run speed to 420, advance the run animation, and move him right until he is fully beyond the viewport. Then automatically load the next level; level 8-4 loops to level 1-1.
- The run-off phase bypasses normal player movement/collision updates so the exit animation is uninterrupted. Existing sprite animation uses the running frames while horizontal velocity is nonzero.
- Game commit: `b76d29f5858f5d4cf4866ad14a02b47cd2f8183b`.
- JavaScript syntax validated with `new Function(game.js)`. No browser, gameplay, or phone playtest performed.
- GitHub Pages deployment for this change must be checked before calling it live.
- Reversibility: revert the game commit to restore the prior timed transition/completion overlay.


## World 1-4 finish run-off ground alignment — 15 December 2026

- User reported that in World 1-4 BAZ reaches the flag roughly ten pixels above it and then continues the run-off at that elevated height. Requirement: BAZ must be at the normal ground-running height when he reaches the flag and during the exit.
- Root cause: the meadow finish handler placed levels 1-1 through 1-3 at `GROUND-player.h`, but placed World 1-4 at `goal.y+58`, an elevated position tied to the flag artwork. The subsequent run-off preserves that Y coordinate.
- Updated `game.js` so all four Lost Meadows levels, including World 1-4, position BAZ at `GROUND-player.h` and mark him grounded when the finish flag is reached. The existing rightward run-off and automatic next-level transition are unchanged. Other worlds retain their existing finish positioning.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/gameplay/phone playtest has been performed yet.
- Game commit: `23f8e2c97fe1fe9c3042bb3fb7925cce21efc5ca`.
- GitHub Pages deployment must be verified before asking the user to test the live change.
- Reversibility: revert the game commit to restore the previous elevated World 1-4 finish position. The adjustment is scoped to the finish-position branch for levels 1-1 through 1-4.


## World 1-4 Wasp Queen arena boundary and persistence correction — 15 December 2026

- User confirmed the Wasp Queen disappeared while still alive after BAZ retreated off-screen and returned; she had damaged BAZ but had not been defeated. User also reported that the Queen was pursuing BAZ outside the intended boss battle area.
- Root cause: the Queen's rise position was bounded near her home position, but the committed dive used the unbounded telegraph target captured from BAZ's world position. If BAZ retreated far away, the Queen could dive out of the arena; the existing off-screen visibility gate then paused her at that displaced position, making her appear to have vanished when BAZ returned to the battle area.
- Updated only the World 1-4 boss branch in `game.js`: clamp the telegraphed target and dive target to 135 game units either side of the Queen's home position, and enforce a 150-unit horizontal arena boundary during boss state updates. The existing off-screen pause remains, but the Queen can no longer follow BAZ across the level and should remain in/return within the encounter area when BAZ comes back.
- JavaScript syntax validation passed using `new Function(game.js)`. Source inspection confirms the dive target is bounded and the Queen remains an alive enemy unless defeated by projectiles. No browser/gameplay/phone playtest has been performed.
- Game commit: `8988586685ab57996e0f0339e8ec92c1043d62bf`.
- Project history update and GitHub Pages deployment verification are pending. Do not describe this fix as live until the latest Actions run's deployment job succeeds.
- Reversibility: revert the game commit to restore the prior unbounded dive target. The change is isolated to the World 1-4 `bossWasp` update branch; other enemies, levels, damage, boss health, and controls are unchanged.


## Recoverable firepower drops and visible heart HUD — 15 December 2026

- User reported that losing firepower to a Wasp Queen hit left no clear way to regain it, and that the three-heart display was not visible at the top of the screen.
- Updated `game.js`: when BAZ is hit while powered and survives the hit, the lost firepower now drops as a glowing pickup near his knockback position on the ground. Collecting it restores firing. This also works if the original level pickups have already been collected; it does not grant firepower automatically. Existing lives decrement, invulnerability, restart reset, and zero-hearts game-over behavior remain intact.
- Updated `style.css`: strengthened the top HUD heart counter with larger, red, high-contrast, non-wrapping hearts and a wider HEARTS item; added phone/fullscreen sizing so the three heart slots remain readable.
- JavaScript syntax validation passed using `new Function(game.js)`. Source inspection confirms a dropped pickup is created only when firepower is lost and BAZ survives the hit; lives are still decremented on every accepted hit and the HUD continues to show filled hearts plus hollow lost-heart slots. No browser/gameplay/phone playtest has been performed.
- Game commit: `742a5f37c50a166c5114efbc08364b4ef787c072`; CSS commit: `038949614c44b009e08d5324faa0702c6597b462`.
- GitHub Pages deployment verification is pending. Do not describe these changes as live until the latest Actions run's deployment job succeeds.
- Reversibility: revert the game commit to restore firepower loss without a recovery drop; revert the CSS commit to restore the previous smaller heart-counter styling. No enemy AI, boss damage, movement, or level layouts were changed.


## World 2-1 through 2-4 uploaded background integration — 15 December 2026

- User uploaded four Sunscorch Sands background images to the repository for World 2 levels 2-1 through 2-4 and asked whether they could be used before creating enemies.
- Confirmed the repository contains `w2.1.jpg`, `w2.2.jpg`, `w2.3.jpg`, and `w2.4.jpg` at the repository root. All four files are present and have non-zero file sizes.
- Updated `game.js` to load those four assets and render the matching image only for level indices 4-7 (World 2-1 through 2-4). Each panorama is fitted to the game canvas height, tiled horizontally as the camera scrolls, and drawn with the same 30px vertical offset used by the existing World 1 panoramas. Until an image finishes loading, the existing generated desert background remains as fallback.
- Suppressed procedural foreground scenery for level indices 4-7 so the uploaded desert scenes are not covered by duplicate generated cactus/prop scenery. Existing generated platforms, collision, gems, firepower pickups, enemy generation, world labels, and progression are unchanged; no new enemies were added. User plans to create enemies separately.
- JavaScript syntax validation passed using `new Function(game.js)`. Repository presence and filenames were confirmed; image dimensions, visual fit/seams, and live rendering have not been visually tested in a browser or on a phone.
- Game commit: `5871693dc37363bf4db4235e9ab395d2eb95828c`.
- Project history update and GitHub Pages deployment verification are pending. Do not describe the new backgrounds as live until the latest Actions run's deployment job succeeds.
- Reversibility: revert this game commit to restore the generated Sunscorch Sands backgrounds and procedural scenery for World 2-1 through 2-4. Uploaded image files are retained in the repository.

## World 2 ice presentation and snow enemies — 15 December 2026

- User reported that the uploaded ice panoramas were covered by the old desert/platform artwork and that World 2 had no enemies. User also requested invisible collision platforms so BAZ appears to jump on visible ice blocks in the panorama.
- Changed World 2 identity from Sunscorch Sands to Frostbound Expanse and renamed its four stages Snowbound Trail, Glacier Pass, Frozen Ruins, and Icebound Gate. Updated the README world name.
- `drawPlatforms()` now suppresses all visible procedural platform artwork for level indices 4–7 while leaving the platform collision arrays active. The ice panorama remains the visible foreground/background art; the existing generated platform surfaces are therefore invisible colliders. This is a first pass: exact collider-to-cube alignment still needs browser playtesting against the supplied panoramas.
- Replaced the desert panorama loader name with the ice panorama loader and changed its loading fallback sky to icy blue. Removed the desert sun from the World 2 fallback rendering.
- Added World 2 enemy types using uploaded `snowman walking.png`, `snowman throwing.png`, `owl.png`, and `penguin.png`. The generated World 2 enemy slots now cycle through walking snowmen, penguins, snowman throwers, and flying owls. Snowmen and penguins patrol, owls fly in loops, and throwers launch white snowballs with gravity and player collision. Existing BAZ bullets can defeat these enemies.
- Added snowball drawing, movement, expiry, player collision, and reset on level start. World 2 starts BAZ on the fixed snow-floor line and keeps the vertical camera stable. Other worlds' platform drawing, enemy types, and camera behavior remain unchanged.
- JavaScript syntax validation passed with `new Function(game.js)` before commit. No browser or phone playtest has been performed. In particular, verify that invisible collider tops align with the visible ice cubes and are jumpable; adjust their positions after visual playtest if required.
- Game commit: `a1fe64d55a7d2f8ac01df856dfe798d71f967c77`; README commit: `197989a2ffda6aa80d356060e6216ee4979d8cb2`.
- GitHub Pages deployment must be verified from the latest history commit's Actions run and successful `Deploy site` step before the update is described as live.
- Outstanding: verify all four panoramas, collider alignment, enemy sprite framing/scaling, spawn spacing, snowball difficulty, and no regressions in other worlds. Not physically playtested.
- Reversibility: revert the game commit to restore the desert world label, visible desert-style procedural platform art, old generic World 2 enemy generation, and prior camera framing. Revert the README commit to restore the prior world name. Uploaded image assets are retained.

## World 2 cache refresh and snow-enemy visibility correction — 15 December 2026

- User reported that World 2 still displayed the old terrain/platform artwork and original small enemies instead of the supplied ice panoramas and snow enemies.
- Source inspection confirmed that the World 2 code already suppresses procedural platform drawing and creates snow enemy types, but the HTML loaded `game.js` without a version query and the replacement World 2 panoramas reused the same filenames as the previous desert images. Browsers could therefore continue serving cached JavaScript and cached background files. The snow enemy render branches also returned without a visible fallback if an uploaded sprite failed to load.
- Updated `index.html` to version the game script URL. Updated World 2 panorama and snow-enemy image URLs with a shared version query so browsers request the current files rather than stale cached assets.
- Updated `game.js` to draw original snowman, penguin, and owl fallback artwork if an uploaded sprite cannot be loaded. The uploaded sprites remain the preferred artwork when available. Enemy AI and controls are unchanged.
- JavaScript syntax validation passed using `new Function(game.js)` before commit. No browser/device playtest has been performed. Exact invisible platform alignment with the painted ice cubes remains outstanding; this cache/render fix does not claim to solve that alignment.
- Code and HTML commit SHAs: pending. GitHub Pages deployment: pending verification.
- Reversibility: revert this game/index change to restore unversioned asset URLs and sprite-only rendering. No other world is intentionally changed.


## World 2 guaranteed snow roster and ice-only fallback — 15 December 2026

- Follow-up source correction after the user reported that World 2 still showed legacy terrain and generic enemies.
- World 2 now spawns a guaranteed snow enemy every second generated platform segment, cycling through the four supplied enemy types with stage variation. It no longer relies on the lower-frequency generic enemy chance for World 2; other worlds retain their existing spawn logic.
- If an ice panorama has not loaded, World 2 now displays only an icy fallback sky rather than falling through to the old desert mountain/cactus background. Procedural platform artwork remains suppressed for all four World 2 stages.
- Bumped the cache version on the game script, four ice panoramas, and four snow enemy images so clients request the newest assets.
- JavaScript syntax validation passed using `new Function(game.js)`. Browser/device playtest and exact ice-cube collider alignment remain unverified.
- Game commit: 9001017acaf5d3381e6f8adb5bf6527058b49bf4; HTML commit: cd482eefc657a73098a96845c7787f8bc30eb456. Deployment status pending GitHub Actions verification.
- Reversibility: revert this change to restore the previous probabilistic World 2 enemy spawning and desert fallback behavior. Other worlds' enemy spawning is unchanged.

## World 2 continuous snow-floor collision fix — 15 December 2026

- User reported that BAZ fell through sections of visually continuous snow because the generated World 2 route only had separated platform colliders; the initial ground collider covered only the first 560 units and the generated shelves left unsupported horizontal gaps.
- Updated `game.js` so all four Frostbound Expanse levels receive one invisible, full-level-width ground collider at the existing `GROUND` height, underneath the generated shelves. This provides continuous support wherever the panorama depicts uninterrupted snow while retaining the higher generated collision shelves and the four supplied panoramas/enemy assets.
- Bumped the World 2 asset/script cache version to `20261215-w2fix3` in `game.js` and `index.html` so browsers request the corrected build.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser or phone playtest has been performed; confirm the visible snow baseline aligns with the existing GROUND height. If it does not, tune that single World 2 floor height after a screenshot/playtest. Other worlds' collision generation is unchanged.
- Game commit: 18b4df93c4d28964ef30b5956fb528e491b50144; HTML commit: d031aaaf67e20f1b07f185ccb2b938d25390d0f7. History commit and Pages deployment verification pending.
- Reversibility: revert the World 2 conditional full-width collider and cache-version changes. The change is scoped to `info.world===1`; other seven worlds are untouched.


## World 2 penguin sprite correction — 15 December 2026

- Inspected the supplied `penguin.png`: it is a six-frame horizontal sprite sheet (537 × 302 pixels). The renderer had been asked to infer the frame count from the overall sheet aspect ratio, which incorrectly selected two frames, and it drew the sprite into a small 54 × 58 box.
- Updated the penguin renderer in `game.js` to use the confirmed six frames explicitly and draw the sprite at 76 × 94 game pixels, aligned to the snow surface. Increased the penguin's collision width and upper collision bound to match the larger visible character. No penguin asset replacement or user-side editing is needed.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device playtest has been performed.
- Game commit: `f124ef1ee4f23fa6af1f49ae9a443e5068273b74`.
- Outstanding: the World 2 invisible platform-to-ice-cube alignment is still not corrected or verified. The existing continuous snow-floor collider and flat terrain remain unchanged. Do not call World 2 ready until the platform layout is aligned, tested, and the Pages deployment succeeds.
- Reversibility: revert this game commit to restore the previous inferred two-frame penguin crop and smaller render/collision dimensions. Other enemies, controls, terrain, and worlds are unchanged.


## World 2 penguin sprite-sheet animation correction — 15 December 2026

- User identified that the penguins appeared as a still strip/group rather than one animated penguin. Inspection of the actual 537 × 302 PNG confirmed six individual horizontal frames.
- Root cause: the shared sprite helper overrode explicit frame counts by inferring a count from the full sheet's width-to-height ratio. The penguin branch therefore selected two crops, each containing three penguins, rather than six individual frames. The earlier attempted six-frame setting did not fix this helper-level override.
- Corrected the helper so an explicit frame count is honoured. The penguin renderer now advances through all six frames at 10 frames per second and draws a single penguin at 90 × 210 game pixels. Collision width and upper collision bounds were adjusted to the larger visible penguin.
- JavaScript syntax validation passed using `new Function(game.js)`. This is a code-level correction; no browser/device playtest has yet confirmed the animation or final on-screen scale.
- Game commits: `bad0cf2243e90b456790897386e94f4d1fcbe287` (initial scale/frame branch update) and `7dd5e94f271170a2d48d7f51504d6af7b129b8ab` (corrected explicit frame-count handling).
- Outstanding: invisible platform heights/positions still do not match the painted ice blocks and remain the primary World 2 gameplay defect. Do not change the user's continuous flat snow terrain. Deployment must be verified from the latest Pages workflow run.
- Reversibility: revert the two game commits to restore the previous penguin rendering. Other enemy types, movement controls, terrain, and worlds are not intentionally changed.


## World 2 walking snowman sprite scale correction — 15 December 2026

- User clarified that the penguins are already full size; the tiny characters are the walking snowmen. Do not change penguin scale based on that earlier misunderstanding.
- Inspected the supplied `snowman walking.png`: it is a six-frame horizontal sprite sheet with substantial transparent space above the character in each frame. The prior renderer both inferred the wrong frame count from the sheet's overall aspect ratio and scaled the full transparent canvas into a small 58 × 62 box, leaving the visible snowman very small.
- Updated the shared sprite drawing helper to support a vertical source crop. The walking snowman now uses six explicit frames, crops away the transparent top padding, animates at 9 frames per second, and renders at 76 × 84 game pixels. Its collision bounds were increased to match. The snowman thrower now also uses six explicit frames and a larger 76 × 76 render box; its projectile behaviour is unchanged. Penguin size/rendering is unchanged.
- Bumped the game script and World 2 asset cache version to `20261215-w2fix4`.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser or phone playtest has been performed; actual on-screen size and animation still need confirmation after deployment.
- Game commit: `fa75f1d111dea234f903ae73a59224ab483a0110`. Index cache-bust update and this history entry are being committed separately.
- Outstanding: invisible platform heights/positions still do not match the painted ice blocks. Preserve the user's continuous flat snow floor; platform alignment is not fixed by this sprite change. Do not call World 2 ready until collider mapping, deployment, and a real playtest are complete.
- Reversibility: revert the game and index commits to restore the previous snowman frame selection, transparent-canvas rendering, and sprite dimensions. Penguin rendering, enemy movement, snowball physics, terrain, and other worlds are otherwise unchanged.


## World 2 penguin movement direction — 15 December 2026

- User clarified penguins should continuously walk from right to left, pass the ice formations, and keep going; they should not reverse direction at patrol boundaries.
- Changed World 2 penguin spawn velocity to a constant negative horizontal speed. Separated penguin movement from the bounded patrol logic used by walking snowmen/hedgehogs, so penguins simply continue left and do not bounce or clamp at their spawn segment bounds.
- Penguin sprite scale and frame rendering were not changed. Snowmen, snowballs, terrain, and ice collider geometry were not changed in this commit.
- JavaScript syntax validation passed. No browser/device playtest performed.
- Game commit: `2700908e06cfe8c0f212ed2776b7cce578f92e7b`. Cache-bust update and this history note are committed separately.
- Outstanding: ice platform alignment and walking snowman sprite appearance still require correction/verification. This movement change alone does not make World 2 ready.
- Reversibility: revert this game commit to restore the previous penguin patrol/reversal behaviour.


## World 2 six-by-one sprite-sheet rendering correction — 15 December 2026

- Reaffirmed the supplied character sheets are arranged six frames across by one row. The shared renderer now takes the explicit frame count and always crops exactly one of six equal horizontal cells; it no longer infers a two-frame count from the sheet's overall width-to-height ratio.
- Fixed the earlier walking-snowman crop implementation: the helper previously accepted only eight parameters, so the attempted source crop arguments were silently ignored. It now supports an explicit source Y and source height. The walking snowman uses the six-cell sheet with a vertical crop to remove transparent padding; the throwing snowman uses six explicit frames without the walking-sheet crop.
- Owls now use six explicit frames rather than the old inferred count, and their render size has been increased from 66 × 58 to 104 × 100 game pixels.
- JavaScript syntax validation passed. No browser/device playtest has been performed, so rendered scale and positioning still require confirmation.
- Game commit: `c1b8371faffd38360231c5e51009bb9a5de5bcfa`. Index cache-bust update and this history note are being committed separately.
- Outstanding: World 2 ground/platform alignment and BAZ's apparent vertical offset are not addressed by this sprite-sheet change. Penguin movement behaviour remains as in the previous commit and still needs an in-game check. Do not mark World 2 ready until those issues are resolved and deployment/playtest are confirmed.
- Reversibility: revert this game commit to restore the previous inferred sprite-frame count, ignored crop arguments, and small owl rendering.


## World 2 perched owl behaviour — 15 December 2026

- User requested approximately four owls per Frostbound level, perched in trees until BAZ approaches; each then flies continuously from right to left and leaves the level. Some, but not all, should dive toward BAZ.
- Removed owls from the procedural repeating enemy-type cycle. Added exactly four owl entities to each World 2 level (levels 2-1 through 2-4), spaced across the level and initially stationary at a treeline perch height.
- On BAZ approaching the owl's viewport, it launches left at a steady speed. Alternating owls perform a brief downward tracking dive toward BAZ's position at launch; the others maintain their flight height. Owls are removed after passing behind the camera.
- Perched owls hold a single sprite frame; flying owls animate through the six horizontal frames. Render size increased slightly to 112 × 108 game pixels. The owl sprite crop remains the configured source region pending visual playtest.
- JavaScript syntax validation passed. No browser/device playtest performed. The exact visual perch positions and dive timing need confirmation in the live level.
- Game commit: `919d9df537c0e8d80a5759a9bc81491c66717027`. Index cache-bust update and this history entry are committed separately.
- Outstanding: ground/collider alignment, BAZ vertical offset, snowman rendering, and visual verification of all enemy sprites remain open. Do not call World 2 ready until those are fixed, deployed, and playtested.
- Reversibility: revert the game commit to restore the previous periodically oscillating owl placement and remove the four-owl-per-level perch/launch behaviour.


## World 2 enemy grounding and full-body sprite correction — 15 December 2026

- User reported penguins and walking snowmen floating, with only part of a penguin visible.
- Found the cause of floating enemies: World 2 enemy instances inherited the procedural shelf height `y`, even though World 2 also has a continuous snow-floor collider. All World 2 snowman and penguin spawn Y positions now use the actual continuous floor baseline (`GROUND-3`), not the unrelated generated shelf height.
- Found the walking snowman source crop ended at source row 218, cutting off the lower half of the 302-pixel-tall sheet. Corrected it to source rows 132–302 and increased its render box to 96 × 112. Throwing snowman render box increased to 96 × 104.
- Increased penguin render box from 90 × 210 to 108 × 224 and anchored its bottom to the World 2 floor. Six-frame horizontal animation remains intact.
- JavaScript syntax validation passed. No browser/device playtest performed; visual grounding and full-body display still require confirmation in the deployed build.
- Game commit: `dac30d2dff08239b87c43c795d720d2a7877d0fa`. Index cache-bust update and this history entry are committed separately.
- Outstanding: BAZ's own apparent vertical alignment and ice-block collider mapping remain unverified/unfixed. Do not call World 2 ready until deployment and live testing confirm all alignments.
- Reversibility: revert this game commit to restore procedural-height enemy spawns, truncated walking-snowman crop, and previous snowman/penguin dimensions.


## World 2 all-level floor, ice collision and sprite correction — 15 December 2026

- Scope explicitly covers all four Frostbound stages: 2-1 Snowbound Trail, 2-2 Glacier Pass, 2-3 Frozen Ruins, and 2-4 Icebound Gate.
- Replaced World 2's procedural variable-height terrain shelves and random floating ledges with a single continuous snow-floor collider plus explicit invisible top-surface colliders mapped to the visible ice formations in each of the four supplied panoramas. Collider widths follow the visible one-block and multi-block group widths. Existing panorama artwork and the flat floor presentation are unchanged.
- Added a World 2-specific floor baseline at game Y=510 (other worlds retain Y=468) and applied it to player spawn/landing, enemy placement, goal flag, fall checks, snowball cleanup and dropped powerups. This corrects the old 42-pixel mismatch between the World 2 collision floor and the painted snow surface.
- All World 2 ground enemies now spawn at the same snow-floor baseline. Walking snowmen use a full-body crop (source rows 132–302) and a larger 96 × 112 draw box; throwing snowmen use a 96 × 112 draw box. Penguins use six horizontal frames with the full-body source crop and continue left until they leave the camera view.
- Added four perched owls per Frostbound level. They wait in the treeline, launch left when BAZ approaches, and alternating owls perform a downward dive. Owl flight uses the six-frame horizontal strip.
- JavaScript syntax validation passed. No browser/device playtest has been performed. Ice collider coordinates and the 510-pixel floor baseline are initial measured alignments from the supplied panorama artwork and must be visually confirmed in the deployed build.
- Game commit: `3a134e0f93ddb1f91fd1732ce0afd4eef99640c2`. Index cache-bust and this history entry are separate follow-up commits.
- Outstanding: confirm all four stages in browser; adjust any remaining per-background collider coordinates based on live play; verify owl perch locations, dives, snowman full-body rendering, and BAZ landing. Do not mark World 2 ready until deployed and tested.
- Reversibility: revert the game commit to restore procedural World 2 platforms, old floor baseline, and previous sprite framing/roster.


## Follow-up from 15 December 2026 mobile recording

- Reviewed the user's 14.47-second mobile gameplay recording. It shows World 2 sprites visually sitting too low in the play area; the snowmen and penguin render boxes were vertically centered around the enemy foot anchor instead of being bottom-aligned to it. Corrected both snowman render origins from y-56 to y-112 for 112px-high frames, and penguin origin from y-90 to y-180 for 180px-high frames. This keeps the six-frame strips intact and places the sprite bottoms on their ground anchor.
- Lowered the Frostbound floor baseline from Y=510 to Y=490 to bring BAZ and ground-enemy feet up onto the visible snow surface in the recording. Other worlds are unchanged.
- JavaScript syntax check passed. No browser/device playtest yet; ice-top collider coordinates and owl tree-perch positions remain to be visually verified. The recording still shows the prior build's ice/collision alignment needs further validation; do not mark World 2 complete.
- Game commit: `74661fb4aa1be15aaf56ed230137e7f37c846501`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## Frostbound BAZ-only ground alignment test — 15 December 2026

- User explicitly requested pausing enemy work and making BAZ stand on the ground as the first isolated correction.
- Temporarily disabled all World 2 enemy spawns (snowmen, penguins and owls) in all four Frostbound stages. Other worlds' enemy rosters are unchanged.
- Reset the Frostbound continuous snow-floor collision baseline to the shared game ground coordinate Y=468 rather than the previous experimental 490. BAZ's existing player renderer anchors the bottom of its 76px sprite to the player collision-box bottom, so this isolates the floor coordinate without changing BAZ art, size, animation, movement or jump mechanics.
- Ice-block platforms are left untouched for this test; no enemy or ice-platform alignment claims are made.
- JavaScript syntax check passed. No live browser/device playtest has yet been performed.
- Game commit: `bd51c95a4b58f31acd984dfef3e6b4941d9659be`; index cache-bust and history are separate commits.
- Next validation is only whether BAZ's feet align with the painted snow floor on all four World 2 levels. Enemy work stays paused until that is confirmed.
- Reversible by reverting the game commit; World 2 enemy spawning and the previous floor coordinate return.


## Frostbound visible and invisible ice platforms — 15 December 2026

- User confirmed the BAZ-only ground alignment test worked and requested visible ice-coloured platforms with matching invisible collision surfaces on top of the painted ice blocks.
- Kept the existing per-stage ice-block collision geometry in `addFrostIcePlatforms` unchanged. The visible ice cubes are now drawn from those exact same platform x/y/width values, so their top edges coincide with the invisible collider top surfaces. Each cube uses a pale cyan/blue gradient, bright top lip, icy highlights and darker side shading. The continuous snow-floor collider remains separate and unchanged.
- No new image upload is needed: the existing World 2 panorama assets and the in-code ice styling are used. No enemies were re-enabled; the BAZ-only test remains isolated.
- JavaScript syntax validation passed. No browser/device playtest has yet been performed; the user must confirm visual overlap against the background ice art and whether the jumpable tops feel correct.
- Game commit: `f2cd1d21f60cce5088e800b8bfdc4277eef08b15`; index cache-bust and history are follow-up commits.
- Outstanding: verify all four stages; adjust any per-level block coordinates or widths if the visible cubes do not sit exactly over the panorama's ice formations. Enemy work remains paused.
- Reversible by reverting the game commit; this restores invisible-only Frostbound platforms.


## Corrected Frostbound platform coordinate scale and pickup height — 15 December 2026

- User reported no visible or collision platforms and firepower pickups buried in snow. Root cause found: the supplied panorama asset is 2496 × 416 pixels, but platform geometry had been scaled as if it were 2048 × 256. This made platform X positions, tile repeat width and Y positions inconsistent with the actual background render scale.
- Corrected the platform layout scale to `H/416` and panorama tile width to `2496*scale`, matching `drawBackground()` which uses the image's actual natural dimensions and height-fit scale. Visible ice blocks continue to be drawn from the same collision-platform coordinates, so their top edges and collision surfaces coincide.
- Increased visible ice block height from 36 to 42 source pixels at the corrected scale.
- World 2 firepower pickups now have two fixed, clearly raised positions at Y=`FROST_GROUND-72` rather than being selected from the full-width snow-floor collider and rendered partly inside the painted snow.
- World 2 enemies remain disabled. BAZ ground baseline remains unchanged.
- JavaScript syntax validation passed. No live browser/device test has yet been performed; user confirmation is still required for platform overlap and jumpability on all four stages.
- Game commit: `74ff51eec514721c3b393722add33d71791b964a`; index cache-bust and history are separate commits.
- Reversible by reverting the game commit.


## Frostbound uploaded ice platform sprites — 15 December 2026

- User requested using the three newly uploaded repository assets `ice 2 block.png`, `ice 3 block.png`, and `ice 4 block.png` as the visible platforms, with invisible collision surfaces directly on top.
- Verified the assets exist in the repository and inspected them. Dimensions: 1028×504 (2-block), 742×250 (3-block), and 844×220 (4-block). Added image loaders with URL-encoded filenames and a new asset cache version.
- Replaced the previous generated gradient rectangles with the supplied PNG sprites. Each platform record now creates both a sprite draw record and a collision rectangle from the same x/y/width values. The invisible collision strip is at the visible top edge; the sprite's transparent headroom is accounted for when drawing.
- Reworked the Frostbound placement coordinates to the panorama preview coordinate system and converted them using the actual background draw scale (2496×416 panorama shown as 2048×341 preview). This corrects the earlier missing 2496/2048 horizontal and 416/341 vertical conversion.
- BAZ's verified ground baseline remains unchanged; enemies remain disabled. No other worlds changed.
- JavaScript syntax check passed. No live gameplay/browser test has yet been performed; user must confirm that the PNG blocks line up with the background and that BAZ lands on their top surfaces.
- Game commit: `29c36765687667d7fb4915f9d484f5000a8ecdf5`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## Frostbound stepping stones, reachable coins and four scene-triggered owls — 15 December 2026

- User reported that some ice platforms were too high to jump to, coins were out of reach, and requested four owls per World 2 level flying left-to-right only while in BAZ's scene.
- Added one smaller visible ice stepping-stone platform beside every main ice stack in each of the four World 2 layouts. Each stepping stone has a matching collision surface; its top is halfway between the snow floor and the main stack top, splitting the climb into two smaller jumps. Stepping stones reuse the uploaded two-block ice artwork at a reduced size.
- Added coins above the top of each main ice stack. Removed the generic high-floating coin placements from World 2; other worlds retain their existing coin layout.
- Added exactly four owl entities to each World 2 level. They remain still while outside the current camera scene, activate only when they enter BAZ's viewport, then animate and fly from left to right at 360 world units/second. They are removed after leaving the scene. Increased rendered owl size and adjusted collision bounds to match.
- Kept BAZ's snow-floor alignment, the uploaded 2/3/4-block platform sprites, and the World 2 enemy pause (only owls enabled) otherwise unchanged.
- JavaScript syntax validation passed. No live browser/device playtest has been performed; user confirmation is required for jump reachability, coin pickup height, and owl direction/activation.
- Game commits: `c518300e97e6f332a21e5bb29e47e479af9ff117` (stepping stones, coins, four owls), `7e3170c2e9bd016997b65c2827484c1b58cdadea` (owl direction/speed and off-screen cleanup). Index cache-bust and history are follow-up commits.
- Reversible by reverting those two game commits.


## Correct Frostbound owl direction — 15 December 2026

- User clarified that World 2 owls must fly from right to left, not left to right.
- Reversed owl horizontal velocity to `-360`, mirrored the six-frame owl sprite, and changed despawn logic so owls leave at the left edge of the scene.
- Four-owl count and viewport-triggered activation remain unchanged.
- JavaScript syntax validation passed. No live gameplay test performed.
- Game commit: `b0d68b30d231e46fc225a5fd8a027a6ab61091be`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## Replacement owl sprite-sheet animation fit — 15 December 2026

- User replaced `owl.png` with a new six-frame horizontal sprite sheet (asset verified in repository; 1308×736 pixels, six 218-pixel-wide frames).
- Kept the six-frame animation and existing right-to-left flight/scene activation. Corrected the source crop: previous renderer used Y=88 and height=166, which cut across the upper part of this new artwork. New crop uses Y=210 and height=310 to include the owl body and wing poses within each 218×736 frame.
- Corrected destination dimensions to 112×159 to preserve the new frame's approximate aspect ratio rather than stretching it into the previous 132×122 box. Updated owl collision bounds to match the taller rendering.
- JavaScript syntax validation passed. No browser/device playtest performed; user confirmation still needed for visual animation and frame alignment.
- Game commit: `5b3a494a19ce3a7c4ce3aaea28adb1464e1eacdc`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## Owl replacement crop and run-through finish trigger — 15 December 2026

- Inspected the current repository `owl.png`: it is 784×166 pixels, consistent with six horizontal frames of about 130.7×166 each. The prior crop requested Y=210 and height=310, which clamped to a one-pixel strip at the bottom of the 166-pixel image; this explains the wing-tip slivers. Updated the six-frame renderer to use the full frame (source Y=0, height=166), with 105×134 destination dimensions preserving the frame aspect ratio. The owl continues to animate six frames and face/fly right-to-left.
- Changed finish behavior: when BAZ's leading edge reaches/passes the finish post, the level completes immediately. BAZ is not snapped onto the flag, stopped, or required to touch/grab it; he continues running right as the transition begins. Existing boss-gate condition for the first-world boss stage is retained. Level unlock progress is saved at completion.
- JavaScript syntax validation passed. No live browser/device playtest performed. Confirm visually that the resized owl sheet has six clean poses and the finish transition feels right.
- Game commit: `60a5c3525615d107617ff892caffb842aa32e75f`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## Owl sprite inspection and flagpost pass-through — 15 December 2026

- Inspected the current replacement `owl.png` directly from the repository. It is a transparent horizontal strip, 784×166 px, containing six owl poses. The six equal animation cells are 130 px wide; 4 trailing pixels remain outside the six cells.
- The shared sprite helper previously used a fractional frame width (784/6 = 130.666… px). Sampling fractional source rectangles can bleed edge pixels from the adjacent pose, explaining stray wing tips appearing on another frame. Changed source slicing to integer 130 px cells, using x offsets 0, 130, 260, 390, 520 and 650. Kept the full 166 px image height; no vertical crop is applied to the owl.
- Changed level completion detection to trigger only after BAZ's right edge passes 80 px beyond the flagpole, so he visibly runs past the post rather than ending the level at the pole. Existing run-through transition remains in place; no flag-grab animation is used by this finish condition.
- JavaScript syntax validation passed. No live browser/device visual test performed.
- Game commit: `77b4c73094b4882d0dc459bd4ec26486edadf445`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## New owl sheet, nine-FPS animation and swoop passes — 15 December 2026

- Inspected the replacement `owl.png` from the repository: 1126×140 pixels, six poses arranged horizontally. The width is not evenly divisible by six (1126/6 = 187.666…), so simple fixed-width integer crops drift across the strip.
- Updated the shared sprite-sheet renderer to calculate each frame's left and right source boundaries independently using rounded proportional boundaries. This covers the full 1126-pixel strip without cumulative drift and keeps each frame in its own cell.
- Updated owl animation to 9 frames per second. Render size is 150×112, matching the approximately 1.34:1 frame aspect ratio, with the full 140-pixel source height and no vertical crop. Kept right-to-left travel.
- Added a smooth 1.55-second swoop arc to alternating owls: they descend by up to 118 world pixels, then rise back to their original flight height while continuing left. The other two owls maintain their normal flight path, preserving occasional rather than constant dives. Four owls remain assigned to each World 2 level.
- Adjusted owl collision bounds to better match the new rendered size.
- JavaScript syntax validation passed. No live browser/device playtest performed; user should verify frame cleanliness, apparent size, swoop depth and collision feel.
- Game commit: `a9b118b46f51100586528c3625b12c95518f6b70`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## World 1 wasp sprite visibility and animation fix — 15 December 2026

- Inspected the repository's `wasp.png`: 896×179 pixels, a horizontal strip of five square animation frames (about 179×179 each).
- Found the cause of the tiny/blip rendering: World 1 renderers passed a frame count of 99 to the sprite helper. Since the helper caps frame count against image width, it sliced the strip into roughly nine-pixel slivers instead of five full wasp poses. This affected regular wasps, the World 1-4 boss wasp, and the decorative mini-wasp swarm.
- Corrected all wasp sheet references to five frames. Main wasps now animate at 9 FPS and render at 82×82 rather than 48×42. The boss wasp uses the correct five-frame sheet and a 116×116 render. Mini-wasp decorative effects also use the correct five-frame crop and 9 FPS.
- Increased regular wasp collision bounds to match the larger visible sprite and bullet hit area.
- Kept all World 1 wasp enemy placements and hedgehogs unchanged. No enemies were removed.
- JavaScript syntax validation passed. No live browser/device playtest performed; user confirmation is still needed for sprite appearance and gameplay collision feel.
- Game commit: `c3b465f0a70659235ada0e51e0a202f12972f71d`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## World 1 hedgehog visibility fix — 15 December 2026

- Inspected the repository asset `hedgehog .png`: 563×281 pixels, two side-by-side animation frames.
- Found the invisible-hazard cause: hedgehog drawing passed frameCount=99 to the sprite helper, despite the asset having only two frames. The helper therefore divided the 563-pixel strip into 99 slivers while collision remained active.
- Changed the hedgehog renderer to use exactly two frames at 9 FPS. Increased the rendered sprite to 84×84 pixels and adjusted the collision bounds to match the larger visible body.
- Kept all hedgehog placements and enemy counts unchanged.
- JavaScript syntax validation passed. No live browser/device playtest performed.
- Game commit: `b34e4e4e0abf457949412ade14e24b641c0ac07b`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## World 1 hedgehog four-pixel ground alignment — 15 December 2026

- User requested lowering the hedgehog sprites by four pixels after the two-frame visibility correction.
- Changed only the hedgehog draw anchor from `y-43` to `y-39`, moving the 84×84 sprite down exactly four game pixels. This aligns the bottom of the sprite with the existing ground collision baseline. Enemy positions, movement, animation, damage bounds, counts, and all other sprites remain unchanged.
- JavaScript syntax validation passed. No live browser/device test performed.
- Game commit: `1effad2fc36b56868ff118a986777a37e2544b5a`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## World 1 hedgehog 10-percent size and hitbox reduction — 15 December 2026

- User reported continued contact with hedgehogs and that the newly corrected sprites looked too large; requested a 10% reduction.
- Reduced the hedgehog render box from 84×84 to 76×76 game pixels (approximately 9.5% smaller). Shifted the vertical draw centre from `y-39` to `y-35` to preserve the sprite's bottom alignment with the ground.
- Reduced the matching damage hitbox from 76×78 (half-width 38, height 78) to 68×70 (half-width 34, height 70), keeping the lower edge at the ground. This reduces both visible size and the area that can damage BAZ; enemy placement, patrol movement, frame count, animation rate, and enemy count are unchanged.
- JavaScript syntax validation passed. No browser/device playtest performed; verify the new visual scale and contact distance in World 1.
- Game commit: `2e3e489d94a2de9abf2c8491e03b691cc73e5d6c`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## World 1 hedgehog collision tightened for raised ledges — 15 December 2026

- User reported that BAZ was still taking damage while standing on a ledge approximately four pixels above a hedgehog. The visible sprite size was not requested to change in this pass; this is a collision-only adjustment.
- Reduced the hedgehog damage hitbox half-width from 34 to 26 game pixels (68px to 52px total). Reduced its vertical span from 70px to 48px and raised its bottom edge 4px above the ground line (`top=GROUND-52`, `bottom=GROUND-4`). The visible 76×76 sprite, two-frame animation, patrol speed, enemy placement, and count remain unchanged.
- JavaScript syntax validation passed. No browser/device playtest performed. User must verify that standing on the nearby raised ledge no longer causes damage, while genuine contact with the hedgehog's body still does.
- Game commit: `eff3f81595296fbb7b666105f5cfed5e640b6278`; index cache-bust and history are follow-up commits.
- Reversible by reverting the game commit.


## Frostbound penguins re-enabled — 15 December 2026

- User confirmed the owl behaviour is now correct and requested that penguins be added next.
- Re-enabled only the penguin enemy type in all four Frostbound Expanse stages (2-1 through 2-4): four penguins per stage, 16 total across World 2. They spawn on the continuous snow-floor baseline, use the existing six-frame penguin sprite renderer and collision handling, and walk continuously right-to-left at 86 world units/second until they pass behind the camera. They do not patrol or reverse direction.
- Kept the four existing owls per stage and their current scene-triggered, right-to-left flight/swoop behaviour unchanged. Snowmen and snowball throwers remain disabled. Ice backgrounds, platforms, gems, BAZ's floor alignment, and all other worlds are unchanged.
- Updated the World 2 asset cache key and index.html game-script query so browsers request the new build and penguin asset.
- JavaScript syntax validation passed with new Function(game.js). Source checks confirmed the new penguin spawn branch is limited to info.world===1; no browser/device playtest has been performed yet.
- Game commit: 172bd0b7dbe6f5b4922f190e3a3d04090dee766c. Index cache-bust commit: caf7d7da17985bc781d000565e1ad78b345d832a.
- GitHub Pages deployment status: pending; verify the latest Actions run and its Deploy site job before calling the change live.
- Reversible by reverting the game commit and the cache-bust commit. The owl setup and all non-Frostbound levels remain unchanged.


## Frostbound penguin size and ground alignment — 15 December 2026

- User requested that the penguin be smaller and stand at the same ground height as BAZ.
- Updated only the penguin draw dimensions and vertical anchor in `game.js`: changed its render box from 104×180 to 68×160 game pixels, making it substantially narrower and smaller while preserving a taller silhouette. Corrected the draw centre so the bottom of the sprite now aligns with the penguin's ground anchor (`FROST_GROUND-3`) instead of floating above it.
- Reduced the penguin collision half-width from 45 to 29 and adjusted its collision top to match the new 160px sprite height. Penguin count, movement speed/direction, six-frame animation, source crop, owl setup, snow floor, and all other enemy/world behaviour remain unchanged.
- Bumped the World 2 asset/script cache version to `20261215-w2penguins2` and updated the script query in `index.html`.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/device visual playtest has been performed; confirm the smaller silhouette and foot-to-ground alignment in the live game after deployment.
- Game commit: `ccd9a716574477a7e8313489c30590d44764a247`; index cache-bust commit: `eb48e3d36b0ac2fcdc7a1dfbe8d5214bc64fffaf`.
- GitHub Pages deployment status: pending verification for the history commit. Do not describe this update as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. The owl code and all non-penguin behaviour are unchanged.


## Frostbound penguin lowered by 162 pixels — 15 December 2026

- User explicitly instructed lowering the current penguin position by 162 game pixels.
- Updated the penguin sprite's vertical draw centre from `y-80` to `y+82`, moving the complete 160px render box down exactly 162 game pixels. Shifted the penguin's collision rectangle down by the same amount so visual and damage bounds remain aligned. Penguin count, horizontal movement, animation frames/rate, source crop, owls, floor geometry, and other worlds are unchanged.
- Bumped the World 2 asset/script cache version to `20261215-w2penguins3` in `game.js` and `index.html`.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/device playtest has been performed. Note: with the penguin's ground anchor at the snow-floor line, this literal 162px downward offset places nearly all of its body below that line; check the result and request a smaller offset if that is not the intended appearance.
- Game commit: dd7a77b0f50345db9d24286033d8b4efe7023bc2; index cache-bust commit: e91454d79fb4f1359820918cd01bd4894d3573fe.
- GitHub Pages deployment must be verified from the latest Actions run and successful Deploy site job before calling this live.
- Reversible by restoring the previous penguin draw/collision offsets and cache version. Owl code and all non-penguin behaviour are unchanged.


## Frostbound penguin foot-to-floor alignment correction — 15 December 2026

- User clarified that the intended 162px adjustment was to bring the previously floating penguin down to the snow floor; the prior change instead shifted a ground-anchored sprite centre down by 162px, burying the penguin.
- Corrected the sprite placement using its actual centred draw geometry: the 160px-high render box is centred at `e.y-80`, so its bottom edge lands at the enemy's floor anchor. Set the penguin spawn anchor to exactly `FROST_GROUND` (rather than three pixels above it).
- Restored the collision rectangle to the same visible 160px vertical extent, from `e.y-160` to `e.y`. Penguin width, six-frame animation, movement speed/direction, owl behaviour, floor geometry, and other worlds remain unchanged.
- Updated the World 2 asset/script version to `20261215-w2penguins4` in `game.js` and `index.html`.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/device visual playtest has been performed; verify that penguin feet now meet the snow surface.
- Game and index commits are recorded in GitHub. Pages deployment must be verified before describing this correction as live.
- Reversible by restoring the previous penguin draw/spawn/collision offsets and cache version. Owl code and all non-penguin behaviour are unchanged.


## Frostbound penguin lowered by BAZ's rendered height — 15 December 2026

- User clarified the visual reference: the penguin's feet were level with the top of BAZ's head, so the required downward adjustment is BAZ's full rendered sprite height, not the penguin's height.
- BAZ is rendered in a 76×76 game-pixel sprite box in `drawPlayer()`. Lowered the penguin draw centre by exactly 76 game pixels, from `y-80` to `y-4`. Shifted its collision rectangle down by the same 76 pixels to retain visual/collision alignment. Penguin size, animation, movement, spawn count, and floor coordinates are unchanged.
- Bumped the World 2 asset/script cache version to `20261215-w2penguins5` in `game.js` and `index.html`.
- JavaScript syntax validation passed using `new Function(game.js)`. No browser/device visual playtest has been performed; verify that the penguin's feet now meet the snow surface. The collision rectangle follows the full shifted render box and may need trimming if the transparent sprite margins make it larger than the visible body.
- Game and index commits recorded in GitHub. GitHub Pages deployment must be verified before describing this as live.
- Reversible by restoring the previous penguin draw/collision offsets and cache version. Owl code, BAZ rendering, floor geometry, and other worlds are unchanged.


## Frostbound snowmen reintroduced — 15 December 2026

- User approved the corrected penguin height/feet placement and requested the snowmen be added back: approximately four walking snowmen patrolling defined sections, plus one or two snowball throwers positioned on raised ice platforms.
- Re-enabled snowmen in all four Frostbound Expanse stages (2-1 through 2-4). Each stage now receives exactly four walking snowmen, each patrolling its own bounded section of the continuous snow floor and turning around at its patrol limits.
- Added two stationary snowball-throwing snowmen per stage, placed on separate existing main ice platforms (not the small stepping stones). Their feet are anchored to the exact platform top/collision height. They use the existing snowball trajectory, gravity, player-hit handling, and projectile defeat logic.
- Corrected the snowman sprite draw centre from `y-112` to `y-56` for the existing 96×112 render box. The renderer uses centre coordinates, so this puts the sprite's bottom edge on its ground/platform anchor and aligns the visible body with its existing collision rectangle. Existing walking/throwing sprite sheets and frame crops are retained.
- Kept all four penguins and four owls per stage unchanged, including penguin height/feet placement, penguin leftward travel, owl activation/dive behaviour, and the continuous snow floor. Ice platform geometry, panoramas, pickups, controls, and other worlds are unchanged.
- Updated the World 2 asset/script cache key to `20261215-w2snowmen1` in `game.js` and `index.html`.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test has been performed; verify the four walking patrols, two throwers per stage, sprite grounding, snowball aim/trajectory, and platform placement in all four Frostbound levels.
- Game commit: `71c772e54a6985a0183b99f3628a78e019829a85`; index cache-bust commit: `3aa015b8606256a30953f25c404acb16cf5e9e41`.
- GitHub Pages deployment: pending verification. Do not describe the changes as live until the latest Actions run's Deploy site job succeeds.
- Reversible by reverting the game commit and cache-bust commit. Penguins, owls, ice platform definitions, and non-Frostbound worlds remain unchanged.


## Frost King boss encounter added to World 2-4 — 15 December 2026

- User uploaded `w2 boss.png` and requested it be used as the final boss in World 2-4 (Icebound Gate), at twice the normal penguin's size. The first four sprite frames are the attack/shooting phase; the last two are the reaction animation when BAZ stomps and bounces off. The boss requires 50 successful shots followed by three successful stomps. Defeating it must release the finish and progress to World 3.
- Confirmed `w2 boss.png` exists in the repository (998×166 pixels; six horizontal frames). Added a versioned loader using the URL-encoded filename. The first four frames cycle for the attack phase; frames five and six animate the brief stomp reaction.
- Added one Frost King boss only to level index 7 (World 2-4). It patrols a bounded arena near the end of the stage. Its visible render box is 136×160 game pixels (double the normal penguin's 68px width and twice its rendered pixel area); its bottom is anchored to the existing Frostbound floor. A visible shot counter/health bar tracks 50 successful hits.
- After the fiftieth projectile hit, the boss switches to stomp mode and its speed increases slightly. BAZ must descend onto the boss's upper stomp surface three times; each successful stomp bounces BAZ upward and plays the last two sprite frames. A three-hit counter is shown. Side contact remains hazardous; the boss is explicitly excluded from the generic one-jump enemy defeat rule so it cannot be accidentally defeated in one stomp.
- Added a World 2-4 boss gate: the finish trigger remains disabled while the Frost King is alive, and BAZ is held before the finish area. On the third stomp the boss is removed, the gate opens, and running through the existing flag trigger starts World 3-1 automatically. Existing temporary all-level QA access remains enabled, so normal saved unlock progression is still not being written while that switch is true.
- Updated the World 2 asset/script version to `20261215-w2boss1` in `game.js` and the script query in `index.html`. Existing penguins, owls, four walking snowmen, two platform throwers, snowballs, ice platforms, pickups, and other stages remain unchanged.
- JavaScript syntax validation passed using `new Function(game.js)`. Source checks confirmed the boss loader, index-7-only spawn, first-four/last-two frame selection, 50-shot transition, three-stomp defeat, exclusion from generic stomp handling, finish lock, and HTML cache-bust. No browser/device gameplay test has been performed; verify sprite size, 50-hit registration, stomp reachability/timing, bounce, and progression in a real playthrough.
- Game commits: `633bb967ecc09d87cbb5391fcec4f453841ad8e4` (boss implementation) and `479f6c4227ce9231e10417fe3f8bf6f2c92158be` (render-size and stomp-collision correction). Index cache-bust commit: `f81a93f92b14ae367a32ba687f144f75d55c5e34`.
- GitHub Pages deployment: pending verification. Do not say the boss is live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the two game commits and index cache-bust commit. The boss is isolated to level index 7; other worlds and the other three Frostbound stages are unchanged.


## Frost King slide timing and reliable stomp bounce — 15 December 2026

- User clarified the World 2-4 Frost King attack animation: hold the standing first pose for approximately 3–4 seconds, then perform one deliberate slide toward BAZ, recover upright on the other side, pause, and perform a second deliberate slide. The sprite must not rapidly cycle through the first four images continuously. Use the individual poses only for their corresponding attack/recovery moments.
- Replaced the boss's continuous patrol/animation with a discrete attack sequence during the 50-shot phase: 3.5-second initial stand, brief crouch/anticipation, one 0.72-second slide toward BAZ, a prone recovery pose followed by standing, a short pause, then a second slide and stand. The two-slide sequence then waits 3.5 seconds before repeating. The first four sheet frames are selected by state rather than continuously cycled; the final two frames remain reserved for stomp reaction.
- Corrected boss top-contact handling. A downward crossing of the boss's stomp surface now always positions BAZ on the surface and bounces him upward, including before the 50-shot phase; before stomp mode it does not count as a hit or cause damage. Once the 50 shots are complete, the same clean top landing increments the three-stomp counter and plays the final two reaction frames. Side/body contact remains hazardous.
- Kept the 50-shot requirement, three-stomp defeat, boss gate, World 3 progression, sprite dimensions, enemy roster, other Frostbound levels, and all other worlds unchanged.
- Updated the World 2 asset/script cache version to `20261215-w2boss2` and refreshed the `index.html` script query.
- JavaScript syntax validation passed with `new Function(game.js)`. Static source checks passed for the initial pause, two-slide sequence, state-selected poses, top-contact bounce, stomp-only counting, final two reaction frames, and HTML cache-bust. No browser/device gameplay test has been performed; verify the timing, slide direction/spacing, collision fairness, and stomp count in a real World 2-4 playthrough.
- Game commits: `a05613d0b665c1c9baf9f97ef6a9ddcf239431b9` (attack sequence and bounce logic) and `d06e2dbd369aeb204f095d5b049183c386bfcec0` (recovery pose timing). Index cache-bust commit: `36ceb454dbcbe16cd410531fe3d559b1879eb4bc`.
- GitHub Pages deployment: pending verification for this update. Do not describe it as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the two game commits and the index cache-bust commit. The change is limited to the Frost King branch and World 2 asset version; other enemy/world behaviour is unchanged.


- Follow-up: added an explicit facing direction to the Frost King so each slide sprite faces the direction of BAZ rather than remaining fixed facing right. Bumped the cache version to `20261215-w2boss3`. JavaScript syntax and facing/cache source checks passed. Game commit: `aaf144d2d4adbb86b0947efd44cfaf91f717ede8`; index commit: `9a5e8c0083b1405d56112d82aa182a159dba9485`. Deployment verification remains pending.


## Frost King red-faced stomp reactions and third-stomp defeat — 16 December 2026

- User clarified that every successful BAZ stomp should make the Frost King show the red-faced reaction pose from the final sprite-sheet frame. Three successful stomps must defeat the boss; after the third stomp he should vanish (the chosen defeat outcome), then BAZ continues to the next level.
- Changed the Frost King renderer so every stomp reaction holds the red-faced final frame (frame index 5) rather than alternating between the last two frames.
- On the third stomp, the boss now remains visible in the red-faced pose for the full 0.42-second reaction, then is removed. This avoids making the third stomp appear to skip its reaction. The existing boss gate checks whether the boss is alive, so it releases after the reaction ends; the existing finish/run-through flow then advances BAZ to World 3-1.
- Preserved the 50-shot phase, first/second stomp counter, BAZ's upward bounce, slide attack sequence, boss position/size, and all other levels/worlds.
- Bumped the World 2 script/cache version to `20261216-w2boss4` in `game.js` and `index.html`.
- JavaScript syntax validation passed with `new Function(game.js)`. Static checks passed for red-frame selection, delayed third-stomp removal, upward bounce, boss-gate release condition, automatic run-through to the next level, and HTML cache-bust. No browser/device gameplay test has been performed; verify all three red-faced reactions, the final disappearance, and the run-through to World 3-1 in a real playthrough.
- Game commit: `2755930c2fa21644a0adee5135ef53fe141cd48b`; index cache-bust commit: `1f852ed947f71ca0b974f1b6bff15d134af79057`.
- GitHub Pages deployment: pending verification. Do not say this change is live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. The change is limited to the Frost King reaction/defeat timing and World 2 asset cache version; other enemy and level behaviour is unchanged.


## Frost King either-or defeat route, belly-slide attack, and safe stomp collision — 16 December 2026

- User corrected the encounter design: defeating the Frost King must be a choice — **50 successful shots OR three successful stomps**, not 50 shots followed by three stomps. User also reported that the boss did not perform the belly-slide attack and BAZ lost hearts when attempting to jump onto him.
- Changed the fight so the stomp counter is active from the start. Three clean top-down stomps defeat the boss independently of the shot counter. Alternatively, the fiftieth successful projectile hit defeats the boss immediately. The boss HUD now displays both choices and the remaining stomp pips while the shot bar counts down.
- Kept the boss in the active attack phase until defeated, so the existing timed two-slide sequence continues whether BAZ is shooting or attempting stomps. The slide uses sprite frame 2 (the clear belly-slide pose); crouch, prone recovery, and standing frames remain state-selected rather than continuously cycled. Stomp reaction continues to hold the red-faced final frame.
- Corrected the stomp surface from `e.y-112` to `e.y-160`, matching the actual top of the 160px-high rendered boss sprite. Expanded the swept downward landing window to tolerate frame-to-frame movement. This fixes the prior 48px mismatch between the visible top of the sprite and the collision surface.
- Prevented side/body contact from damaging BAZ while he is airborne, allowing him to jump past the side and land on the top. Grounded side contact remains hazardous. A successful top landing always snaps BAZ onto the boss and bounces him upward; it increments the stomp counter regardless of how many shots have been fired.
- Updated the level instruction to state the either-or choice and bumped the script/asset cache version to `20261216-w2boss5`.
- JavaScript syntax validation passed using `new Function(game.js)`. Static checks passed for either-or defeat, stomp counting before shots, corrected visible top, forgiving swept landing, safe airborne side contact, continued slide AI, 50-shot victory, slide frame selection, red-faced stomp reaction, HUD choice, and HTML cache-bust. No browser/device playtest has been performed; confirm the belly-slide reaches BAZ, the jump-on collision no longer removes hearts, either victory route releases the gate, and BAZ runs into World 3-1.
- Game commits: `574e8f2943e02505f5efb81db93524d8d6d06a64` (either-or defeat and corrected top surface) and `fd32cba05373365dc2056450b272fc071d891af5` (visible choice HUD and airborne side-contact protection). Index cache-bust commit: `103310512a3664946e69d1aebbd14a7d746e716f`.
- GitHub Pages deployment: pending verification. Do not say this correction is live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the two game commits and index cache-bust commit. Changes are limited to the Frost King in World 2-4 and its instruction text; the other penguins, snowmen, owls, platforms, and all other worlds are unchanged.


## Frost King flagpole position, approach-triggered belly slide, and 10-percent scale increase — 16 December 2026

- User reported that the Frost King repeatedly bowed when BAZ approached, and only began sliding after BAZ jumped over him. User clarified the intended encounter: boss stationed at the finish flagpole, a clear belly-slide toward BAZ when BAZ approaches, a limited slide that does not travel through the whole arena, each successful stomp adds one of three required marks, and the finish remains blocked until the boss is defeated. User also requested the penguin boss be 10% larger.
- Moved the World 2-4 Frost King spawn to the flagpole area (80 game units left of the goal post). Its bounded arena now extends left from that position. BAZ is held at a staging point before the boss/flag while the boss remains alive; the normal finish trigger is still disabled until the boss is defeated.
- Replaced the timer-led two-slide routine with a proximity-triggered attack. The boss stays upright until BAZ approaches within 410 units, gives only a brief anticipation pose, then uses sprite frame 2 for a belly slide directly toward BAZ. Each slide is capped at 185 units and stops at least 112 units short of BAZ; a short recovery/cooldown follows before another approach-triggered slide. This removes the long idle bowing sequence and prevents the boss crossing the entire arena.
- Increased the boss render dimensions by 10%, from 136×160 to 150×176. Updated the collision width and top/stomp surface to match the larger sprite, and repositioned its HUD elements above the enlarged body. Each successful top-down landing still bounces BAZ, increments the stomp counter by one, and displays the red-faced reaction. Three stomps defeat the boss; the existing alternative of 50 successful shots is retained. The flag gate opens only when the boss is no longer alive.
- Updated World 2 asset/script cache version to `20261216-w2boss6` in `game.js` and `index.html`.
- Validation: JavaScript syntax check passed with `new Function(game.js)`; static checks passed for flagpole spawn, proximity-triggered attack, belly-slide frame, bounded slide distance, 10% render scale, matching stomp surface, flag gate, and retained 50-shot alternative. No browser/device gameplay test has been performed.
- Game commit: `c4854b677753f820c8d402f81c81099a608c59a9`; index cache-bust commit: `57be5acbc608358f1803590af1a88b9f867346c1`.
- GitHub Pages deployment: pending verification for the latest history commit. Do not describe this update as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. Changes are limited to the Frost King encounter in World 2-4; other penguins, snowmen, owls, platforms, and the other 31 levels remain unchanged.


## Frost King final-screen arena lock — 16 December 2026

- User clarified that the World 2-4 fight begins only when BAZ reaches the final visible screen (approximately 842 game-world pixels wide at the current 1.14 zoom). At that point the camera must lock to the end of the level; BAZ must not retreat back through the stage, and the Frost King must remain at the finish flag within that final viewport.
- Reworked the World 2-4 encounter in `game.js`: the boss now spawns centred on the finish-flag X coordinate, with its full 150px sprite inside the level's right edge. The fight activates when the camera reaches its final 842-unit viewport. The camera then remains fixed on that final screen, and BAZ is clamped between its left and right arena boundaries while the boss remains alive.
- Replaced the boss's player-tracking slide with a left-only, fixed-distance 110-unit belly-slide. It triggers only when BAZ approaches from the left within 270 units; the Frost King never turns to chase BAZ after he passes. After each slide, the boss returns to its fixed flagpole position. The boss's horizontal bounds remain inside the final screen. Stomping now sends him through the same return-to-home recovery, while preserving the red reaction pose, clean bounce, three-stomp defeat, 50-shot alternative, and finish lock.
- Corrected the enlarged boss's remaining side-collision top edge to match the 176px rendered height. Other enemies, stages, and worlds were not intentionally changed.
- Updated the World 2 asset/script cache key to `20261216-w2boss7` in `game.js` and `index.html`.
- Validation: JavaScript syntax parsed successfully with `new Function(game.js)`. Static checks passed for final viewport activation/lock, player arena clamp, boss flagpole spawn, left-only fixed slide, return-to-home movement, matching enlarged collision surface, and HTML cache-bust. No browser/device gameplay test has been performed; final-screen transition, arena edges, boss alignment at the flag, slide distance, stomp/shot defeat routes, and progression still require live playtesting.
- Game commit: `ffd1b7c49d7cb0cb02d8647c682926c3d80121b1`; index cache-bust commit: `cabeca3b7f8ae2eca02abc9dd09b9ef3b1a63455`.
- GitHub Pages deployment: pending verification. Do not describe this update as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. Changes are isolated to the World 2-4 Frost King encounter and its cache key; the other 31 levels and other Frostbound enemies remain unchanged.


## Frost King full-arena belly slide and harmless stomp contact — 16 December 2026

- User clarified the battle action: the Frost King must travel all the way from the flagpole end to the opposite side of the locked final-screen arena, sliding underneath BAZ so BAZ can jump onto him as he passes. A successful top landing must bounce BAZ without costing any hearts.
- Updated only the World 2-4 Frost King state machine in `game.js`. On approach from BAZ's left, the boss now commits to a 1.25-second belly slide from his flagpole home position to the arena's left boundary (`e.minX`), covering the full battle width rather than the previous 110-unit short slide. He then returns to the flagpole position over 0.6 seconds and waits before another attack. The camera/player arena lock and boss horizontal bounds remain in place; he does not pursue BAZ outside the final viewport.
- Changed Frost King non-top contact to be harmless. The swept downward top-landing check remains active: it snaps BAZ onto the 176px-high boss surface, applies the upward bounce, and increments the three-stomp counter. The red reaction pose and either 3-stomp or 50-shot defeat routes remain intact.
- Updated World 2 script/asset cache key to `20261216-w2boss8` in `game.js` and `index.html`.
- Validation: JavaScript syntax parsed with `new Function(game.js)`; static checks passed for full-arena target, 1.25-second slide interpolation, return to flagpole, harmless non-top contact, upward stomp bounce, stomp counting, and HTML cache-bust. No browser/device gameplay test has been performed; verify the slide spans the complete visible arena, BAZ can land while the boss passes beneath, no hearts are lost on boss contact, and both defeat routes still work.
- Game commit: `c5bf8c52818e3bfd5fbfaa5e20d11d46f9783377`; index cache-bust commit: `3c4507695c762990c34e48fbbb0bcf472074f43c`.
- GitHub Pages deployment: pending Actions verification. Do not describe this revision as live until the latest run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. Changes are isolated to the World 2-4 Frost King attack/collision and its cache key; the other penguins, enemies, and 31 levels are unchanged.


## Frost King repeat-slide cycle, working stomp, and directional contact damage — 16 December 2026

- User reported that the Frost King only made one full-arena slide before reversing immediately, BAZ's jump-on-back stomp did not register, and contact damage was missing. User specified the intended loop: slide to the left end, wait about two seconds, slide back to the flag end, wait about two seconds, and repeat. BAZ must be safe on the penguin's back but lose a heart when struck beak-first. The Frost King slide should also be slower.
- Replaced the old quick return interpolation with a repeating, endpoint-to-endpoint cycle: 1.7-second slide left, 2-second pause, 1.7-second slide right, 2-second pause, then repeat. The first cycle still begins when BAZ approaches the boss. The boss no longer snaps or glides back immediately after the first pass.
- Fixed stomp reachability: the Frost King top is 176 pixels above the snow floor, while the normal jump only reaches about 120 pixels. During the active World 2-4 boss fight, BAZ now gets a local jump boost when within 360 pixels of the Frost King, sufficient to reach his back without changing jump physics in other levels.
- Fixed moving-target stomp detection by checking the boss's previous and current horizontal positions, then applying a swept downward top-landing test against the visible 176px sprite top. A successful stomp snaps BAZ onto the back, bounces him upward, increments the three-stomp counter, and shows the red reaction pose.
- Restored directional contact damage: collision on the Frost King's back is safe; collision on the beak/front side damages BAZ through the normal heart/invulnerability system. The boss faces the direction of travel, so the front/back side changes correctly on the return slide. The 50-shot alternative, three-stomp defeat, arena lock, and finish gate remain.
- Updated game.js cache version and index.html script query to 20261216-w2boss9.
- Validation: JavaScript syntax parsed with new Function(game.js); source checks confirmed the repeating two-second pause/slide cycle, 1.7-second travel in both directions, local boss-jump boost, swept stomp collision, safe back contact, damaging beak-side contact, and matching HTML cache-bust. No browser/device gameplay test has been performed; verify the cycle, three stomp registrations, heart loss from front contact, safe back contact, and both defeat routes in a live playthrough.
- Game commit: 3fb07570e29729a81a88a1dded1681deabf15912; index cache-bust commit: d2deb2ec2580a2596ded889d8e781ed38f89a239.
- GitHub Pages deployment: pending verification for this history update. Do not describe the changes as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. Changes are limited to the Frost King encounter and World 2 cache key; the regular penguins, owls, snowmen, other 31 levels, and their jump/damage rules are unchanged.


## Frost King stomp spacing and persistent defeat pose — 16 December 2026

- User playtested the repeat-slide revision and confirmed the battle was working well, but reported that BAZ could register three stomps in immediate succession without being meaningfully bounced away. User requested a bounce to a different position between stomps and a defeat outcome where the Frost King remains on the floor with his red face visible; BAZ must be able to walk through him without damage after victory.
- Added a one-stomp-per-airborne-landing lock. A successful stomp now knocks BAZ laterally away from the boss, launches him higher, and prevents another stomp from counting until BAZ has landed on the ground and can jump again. This makes each of the three stomps a separate jump/landing attempt rather than allowing rapid repeat contact.
- Changed both defeat routes to retain the Frost King entity in the scene. On the third stomp, the existing short red-face reaction completes and transitions into a permanent red-face defeated pose. The 50-shot route also changes directly to that same defeated pose. The health bar and boss HUD are hidden after defeat.
- Defeated Frost King collision is disabled, so BAZ can walk through the fallen boss without taking damage. The finish gate is released, while the final-screen camera and arena bounds remain in place so BAZ can continue through the finish normally. The regular active-fight beak/front damage and safe back contact are retained.
- Updated game.js cache version and index.html script query to 20261216-w2boss10.
- Validation: JavaScript syntax parsed with new Function(game.js). Static checks passed for stomp lock reset only after BAZ lands, lateral/upward bounce, persistent third-stomp defeat, persistent 50-shot defeat, permanent red-face rendering, hidden defeated HUD, non-damaging defeated collision, released finish gate, and matching cache key. No browser/device test was performed for this revision; the user has already confirmed the preceding battle version played well. Verify that each stomp now requires landing and jumping again, and that both defeat routes leave a harmless body on the floor that BAZ can pass through.
- Game commits: 2589c124bfb457f63aeeb8b655943d8377f3d4e1 (stomp spacing and defeat state) and 056069a98847e0e45d3e3d2303fa688f71e8fc2e (retain arena bounds after victory). Index cache-bust commit: bdae5a8056e88df062a29c593bb9645ab7cb82ec.
- GitHub Pages deployment: pending verification for this history update. Do not describe this revision as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the two game commits and index cache-bust commit. Changes are limited to the World 2-4 Frost King encounter; regular penguins, owls, snowmen, other levels, and the global player damage system are unchanged.


## Frost King moving-under stomp landing correction — 16 December 2026

- User reported that when BAZ jumps as the Frost King slides underneath him, BAZ is knocked back and loses a heart instead of landing on the boss. The issue was isolated to the swept stomp collision window: it required BAZ's feet on the previous frame to be no more than 48px below the boss's top, so the moving boss could overlap BAZ horizontally only after that narrow vertical window had passed. The collision then fell through to beak-side contact damage.
- Widened the World 2-4 Frost King swept top-landing test to accept BAZ descending through the boss's body while the boss's previous-to-current horizontal sweep overlaps him. A successful descending contact snaps BAZ onto the visible top, applies the existing upward/lateral bounce, and counts one stomp. Grounded/front contact remains damaging; upward side contact and the safe back side are otherwise unchanged. The one-stomp-per-ground-landing lock, three-stomp/50-shot defeat routes, persistent defeated pose, arena lock, and all other enemy/world logic are retained.
- Bumped the World 2 asset/script cache key to `20261216-w2boss11` in `game.js` and `index.html`.
- Validation: full JavaScript syntax parsed with `new Function(game.js)`. Static source inspection confirmed the swept horizontal overlap, descending-only body-crossing stomp window, top snap, bounce, stomp counter, and unchanged beak-side damage branch. No browser/device playtest has been performed for this revision; the user must verify that BAZ now lands safely when the boss slides underneath, and that beak-first contact still costs a heart.
- Game commit: `92c46830948698deb32eb8e1ee9e9d3fbe7d36f9`; index cache-bust commit: `8f5d1bdb95c5b860297574f699719fee2b1c6a49`.
- GitHub Pages deployment: pending verification for this history update. Do not describe the fix as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. The collision adjustment is isolated to the Frost King branch in World 2-4; regular penguins, other enemies, other levels, and global player damage remain unchanged.


## Frost King upper-side collision clearance — 16 December 2026

- User reported that BAZ still appears to lose a heart by touching the Frost King's outer collision box while attempting to land on his back. The requested adjustment is to lower the side-damage collision area without moving the sprite or weakening top-down stomp detection.
- In the World 2-4 Frost King collision branch, retained the full-height swept top-landing test at the visible sprite top (e.y-176) and its existing bounce/stomp counter. Reduced only the side-damage rectangle's vertical span: its top now starts at e.y-148, 28 game pixels lower than before. This gives BAZ clearance around the upper back while preserving the beak-side damage check lower on the body.
- Bumped the World 2 script/cache key to 20261216-w2boss12 in game.js and index.html.
- Validation: JavaScript syntax parsed successfully with new Function(game.js); static inspection confirmed the stomp surface and swept landing test are unchanged, while only the side-damage top moved down by 28px. No browser/device playtest has been performed. The user must verify upper-back contact no longer removes a heart, top landings still count, and lower beak-first contact remains damaging.
- Game commit: 9cf1f3946cfc6a15e5dd3b0d3b28d08ce148781b; index cache-bust commit: 6f06a22060749872fa182a4ac921ea1be1fa9842. Project history commit follows.
- GitHub Pages deployment: pending verification. Do not describe this change as live until the latest Actions run's Deploy site step succeeds.
- Reversible by restoring the Frost King bodyOverlap top from e.y-148 to stompSurface and reverting the cache-key update. Regular penguins, other enemies, and other levels are unchanged.


## Frost King defeated belly-slide pose and dazed stars — 16 December 2026

- User requested that after the third successful stomp, the Frost King should remain lying in his belly-slide position, unable to move, with a small sprinkling/orbit of stars above his head to show he is defeated and dazed. The previous upright red-faced pose was not wanted. Apply the same persistent defeated presentation to the 50-shot route for consistency.
- Updated the World 2-4 Frost King renderer: the permanent defeated state now selects sprite frame 2 (the horizontal belly-slide pose) instead of frame 5 (upright red-faced reaction). The brief red-faced reaction still plays during the 0.42-second stomp response before the third-stomp defeat settles into the prone pose.
- Added three small animated star sprites orbiting/sprinkling above the defeated boss. Removed the remaining stomp-count HUD after defeat. Existing update logic already stops Frost King movement when `e.defeated` is true; defeated collision remains disabled, the body stays in the scene, and the finish gate remains released.
- Updated the World 2 asset/script cache key to `20261216-w2boss13` in `game.js` and `index.html`.
- Validation: JavaScript syntax parsed successfully with `new Function(game.js)`. Source inspection confirms the defeated state selects slide frame 2, the star animation is only drawn after defeat, the defeat HUD is hidden, and the existing defeated-state update/collision handling leaves the boss stationary and harmless. No browser/device playtest has been performed.
- Game commit: `d63a7d17ae727abcb5610ac3b38e7443db799901`; index cache-bust commit: `a2eeaaf53cafe568b44cecd946204f87016d3cce`.
- GitHub Pages deployment status: pending verification. Do not describe this change as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. The change is limited to Frost King defeat rendering/cache version; slide timing, stomp counting, boss movement before defeat, collisions, regular penguins, and other levels remain unchanged.


## BAZ larger, more visible fire projectiles — 16 December 2026

- User requested that BAZ's fired projectiles be a little larger and more visually distinctive, rather than looking like thin/plain bullets.
- Updated only `drawBullets()` in `game.js`: each existing projectile now renders as a larger, glowing, orange-and-gold energy/fireball shape with a bright centre and pointed trailing tail. The shape mirrors with firing direction.
- Projectile creation, muzzle position, horizontal speed, cooldown/fire rate, lifetime, collision detection/radius, and damage are unchanged. No enemy, level, player, or boss gameplay logic was modified.
- Bumped the shared script/World 2 asset cache key to `20261216-shotfx1` in `game.js` and `index.html`.
- Validation: JavaScript syntax parsed successfully with `new Function(game.js)`. Source inspection confirms the change is restricted to projectile rendering and cache busting. No browser/device visual playtest has been performed.
- Game commit: `7da3dfb877e3e69ec672d4f3f7c1c78589b03c26`; index cache-bust commit: `2f9e538bdd846b6fe9d6346808a7bcfbd39e7dd6`.
- GitHub Pages deployment status: pending verification. Do not describe this change as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the projectile renderer change and restoring the prior cache key. Frost King behaviour, enemy collisions, firing mechanics, and all 32 level layouts remain unchanged.


## World 3 uploaded backgrounds and cactus enemy — 16 December 2026

- User requested that the four uploaded World 3 backgrounds be assigned in order: `w3.1.jpg` to World 3-1, `w3.2.jpg` to World 3-2, `w3.3.jpg` to World 3-3, and `w3.4.jpg` to World 3-4. User also identified the uploaded `cactus.png` as one of the World 3 enemies.
- Confirmed all five assets already exist in the repository root. Added a dedicated World 3 asset cache key and image objects without changing the World 2 asset cache key.
- Updated `drawBackground()` to select the matching panorama for level indices 8–11, repeating the selected image horizontally using the existing panorama approach. The background canvas is white behind the image. Uploaded World 3 panoramas now supply their own scenery, so procedural scenery is not drawn over them.
- Added the cactus sprite as a stationary World 3 enemy on generated platforms. It uses the uploaded image with an original procedural fallback, has a dedicated collision footprint, and follows the game's normal enemy stomp/fire defeat behaviour. Other worlds' enemy rosters and World 2's Frost King encounter were left unchanged.
- Updated the script cache key in `index.html` to `20261216-w3backgrounds1`.
- Validation: `game.js` passed a JavaScript syntax parse using `new Function(game.js)`; source inspection confirmed the four-level background mapping, white fallback fill, cactus sprite/collision, and unchanged World 2 background selection. No browser/device playtest has been performed.
- Game commit: `8a37cdcf89cbfad2670e1baa8c65acf489864113`; index cache-bust commit: `76985fcab68f0db2a5aa43c3212c79a785a33a74`.
- GitHub Pages deployment: pending verification. Do not describe this change as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the game and index commits. The implementation is limited to World 3 background selection, World 3 scenery layering, World 3 cactus enemy placement/rendering/collision, and the script cache key.


## World 3 renamed to Desert Plains — 16 December 2026

- User clarified that World 3 should have a desert identity/name rather than the previous frost-themed name. Renamed the World 3 map/world heading from `Frostpeak Ridge` to `Desert Plains` and its compact HUD label from `FROST` to `DESERT`.
- Updated World 3's biome palette to warm desert sky, distant terrain, ground, soil, and accent colours so UI/procedural elements match the uploaded desert backgrounds and cactus enemy.
- World 3 uploaded background-to-level mapping and cactus enemy remain unchanged. World 2's Frostbound Expanse, ice assets, and Frost King encounter are unchanged.
- Updated the World 3 asset cache key to `20261216-desertplains1` in `game.js` and `index.html`.
- Validation: JavaScript syntax parsed successfully with `new Function(game.js)`; source inspection confirms World 3 name/short label/palette and cache key. No browser/device playtest performed.
- Game commit: `70fbac13761e33d8e9df372a1fffd6518a196be5`; index cache-bust commit: `699d2f377da4b805263451c1410434003fefcbae`.
- GitHub Pages deployment: pending verification.


## World 3 Desert Plains runtime and platform correction
- Fixed the World 3 cactus enemy renderer: its drawing code had accidentally been placed inside the update loop, where its canvas coordinates were undefined. That raised a runtime error as soon as a cactus was present and stopped the animation/gameplay loop.
- Moved cactus drawing into the enemy rendering function, leaving update logic to handle movement and collisions.
- Corrected World 3's generated platform surface styling from the icy palette to desert sandstone. World 2's dedicated ice platform renderer is unchanged.
- Updated the game.js cache key to `20261216-desertplains2`.
- Scope: World 3 only; World 1 and World 2 level logic, backgrounds, and assets are unchanged.
- Validation: JavaScript syntax parsing passed; GitHub Pages deployment status to be checked after commit. Browser playtest not performed.


## World 3 cache and fallback scenery correction
- Updated the World 3 background/cactus asset query version to `20261216-desertplains3`; the prior runtime fix updated the script cache key but left the image asset query version at the older value, allowing stale cached scenery to persist.
- Replaced the generic World 3 fallback's snowy mountain silhouettes with desert dunes, so failed/late image loads cannot display icy scenery.
- Changed the World 3 platform top highlight from ice-white to sandstone.
- World 1 and World 2 assets and level behavior remain unchanged.
- JavaScript syntax validation passed; deployment status pending.


## World 3 floor reset and cactus removal
- Removed the cactus asset, spawn logic, renderer, and cactus-specific collision handling. Cactus enemies are deferred until the level is stable.
- World 3 and later now use one continuous ground platform instead of the previous procedural raised platforms and extra end platforms.
- World 3 onward starts BAZ at the same ground/feet height used by World 2 (feet at the shared ground line, y=468); World 3 generic ground enemies and gem rows are aligned to that floor.
- World 1 and World 2 level layouts and assets were not changed.
- JavaScript syntax validation passed. GitHub Pages deployment and in-browser playtest still require verification.
- Game commit: f2ed3a5c8d4ae3c0152cd6dfd39dfcfdb554b85f.


## World 3 empty test-level reset
- World 3 (levels 3-1 through 3-4) explicitly clears every generated enemy, raised platform, pickup, gem, and decorative prop after generic level generation.
- The only remaining collision platform is the continuous ground strip at y=468; Baz starts at the same ground-relative position as World 2.
- World 1 and World 2 were not changed.
- JavaScript syntax validation passed; deployment pending.
- Game commit: 766a6565a4e78fa9ffef52a3578d57a6ec3180a5.

## BAZ feet-height reference rule — 16 December 2026

- User's standing rule for future level development: use the established BAZ feet/ground alignment from World 1 and World 2 as the canonical vertical-height reference for every level starting with World 3 and continuing through all later worlds.
- BAZ's visible feet/boot baseline must meet the intended walkable ground or platform surface at the same relative height as in the established World 1 and World 2 presentation. Match the feet, not the top of the sprite or an arbitrary player-body coordinate.
- Apply this rule whenever creating or adjusting a level, spawn position, ground collider, platform collider, or player rendering offset. Check both the visible feet and the collision/landing surface so BAZ does not appear to float or sink.
- Do not change World 1 or World 2 to achieve alignment; treat their existing feet height as the reference standard. Any later-world correction must be scoped to the affected later world/level.
- This is a persistent design constraint for future work, not a request to alter the current World 1 or World 2 levels.

## World 3 empty-level fix and browser cache correction — 16 December 2026

- User reported that World 3 still showed old raised platforms and enemies after the earlier cleanup. Investigation found the published HTML still referenced the stale script URL `game.js?v=20261216-desertplains2`, so browsers could continue using an older cached game script. The earlier World 3 cleanup also ran before the final generic setup steps, which could re-add pickups, gems, and decorative props after the cleanup.
- Added a final World 3-only cleanup at the very end of `buildLevel()`, after all generic setup and pickup placement. For World 3 (level indices 8–11), it now resets platforms to one continuous ground collider at `GROUND`, and clears all enemies, powerups, gems, decorations, and any frost-platform records.
- Updated the `index.html` script URL to `game.js?v=20261216-w3empty2` to force browsers to request the corrected script rather than reuse the stale cached version.
- Scope: World 3 only. World 1 and World 2 code and level layouts were not changed. The shared player rendering and feet-height reference were not changed.
- Validation: `game.js` passed JavaScript syntax parsing with `new Function()`. Static checks confirmed the final cleanup occurs after `placeFirepowerPickups()`, clears every generated object category, leaves only the continuous floor collider, and the HTML references the new cache key. No browser/device playtest has been performed.
- Game commit: `7d8bae259f54624ff2d214fb759efbcf90731b8a`; index cache-bust commit: `8bc442edb56441d498407e380e74ccf154e506dc`.
- GitHub Pages deployment: pending verification. Do not claim the fix is live until the latest Actions deployment succeeds.
- Reversible by reverting the World 3 final cleanup and restoring the previous script cache key. World 1 and World 2 remain untouched.



## World 3 platform artwork removed at renderer level — 16 December 2026

- User reported that the old raised platforms were still visible after the prior World 3 level-data cleanup.
- Added an explicit World 3-only early return to `drawPlatforms()` for level indices 8–11. No generated platform art or platform sprites are rendered in World 3. The single continuous ground collider remains in level setup for movement and landing; the uploaded desert panorama supplies the visible ground.
- World 1 and World 2 platform rendering is unchanged.
- Bumped the script URL cache key in `index.html` to `20261216-w3platforms-hidden1`.
- Validation: JavaScript syntax parsed with `new Function(game.js)`; static check confirms the World 3 render guard precedes all platform drawing branches and is limited to indices 8–11. Browser/device playtest not performed.
- Game commit: c3ddc97fac8c328deef9128f145082acde5bd757; index cache-bust commit: d3894440aa8d52b4740648fb286a280f39d7762d.


## Platform artwork disabled from World 3 onward — 16 December 2026

- Clarified scope: remove visible platform artwork in World 3 and every later world/level; preserve World 1 and World 2 exactly.
- Updated `drawPlatforms()` to return immediately for every level index `>= 8`, rather than only World 3 indices 8–11. This suppresses all generated platform shapes and platform sprites from World 3 onward.
- The single ground collider remains in level setup so BAZ can walk and land; this change removes visible platform artwork, not the ground collision surface.
- World 1 and World 2 (indices 0–7) retain their previous platform rendering.
- Bumped the script URL cache key to `20261216-w3plus-platforms-hidden2`.
- Validation: JavaScript syntax parsed successfully; static check confirms the `level>=8` early return occurs before platform rendering branches. No browser/device playtest performed.
- Game commit: 2a48909dd8bb1a698cfde1832981d1b5e769e893; cache-bust commit: 8a34c5855c873282c3d4aaac388d0d54fecf372b.


## World 3 onward: BAZ feet alignment and buffered jump input
- Lowered BAZ's rendered sprite by 22 pixels in World 3 and every later world so the visible boot soles align with the established World 1/2 ground-height reference. This is conditional on level index 8+, leaving Worlds 1 and 2 unchanged.
- Fixed short jump presses being lost between animation frames. Keyboard and touch jump presses are buffered briefly and consumed when BAZ is grounded; existing jump strength and the World 2 boss-specific jump are preserved.
- Updated the game script cache key. JavaScript syntax validation passed; live deployment still requires verification.


## World 3 ground contact and sprite alignment follow-up — 16 December 2026

- Matched the World 3+ BAZ sprite anchor to the exact same rendering offset used in Worlds 1 and 2; no additional world-specific vertical sprite offset remains.
- Added an explicit World 3+ continuous-floor snap after normal platform collision. When BAZ is descending and reaches the canonical ground line, the physics body is placed on the floor and marked grounded, preserving jump readiness.
- Kept the direct World 3+ keyboard/touch jump handler from the preceding change. Worlds 1 and 2 retain their original input and collision paths.
- Updated the game script cache key to force clients to load the corrected JavaScript.
- JavaScript syntax validation passed with new Function(game.js). Deployment status is checked separately; no browser/device playtest is available in this workflow.


## World 3 starting screen position correction — 16 December 2026

- Matched World 3 and later levels' vertical camera offset to Worlds 1 and 2 by keeping `cameraY` at zero. The previous World 3+ camera-follow calculation shifted BAZ upward immediately after the level started, despite the player physics coordinates matching.
- Kept the canonical player start and ground coordinates unchanged; did not modify World 1 or World 2 gameplay or rendering.
- Updated the game script cache key so browsers load the corrected camera behavior.
- Static validation confirms the World 3+ vertical camera-follow offset is removed. Deployment and in-browser visual verification are pending.


## World 3 moving cactus hazards — 16 December 2026

- Added five cactus hazards across World 3 (two in level 3-1 and one in each of levels 3-2, 3-3 and 3-4), using the existing `cactus.png` asset. Each patrols left and right over a short lane and pauses briefly at each end before reversing.
- Added a fallback cactus drawing, cactus-specific collision bounds, and projectile targeting. A top-down landing or a shot defeats a cactus; side contact is hazardous.
- Cactus placement is applied after the World 3 cleanup. World 1, World 2, and all later worlds are unchanged. Existing World 3 floor and player vertical alignment are unchanged.
- The requested platform assets, `w3 5 block platform` and `w3 4 block platform`, are not present in the current repository tree. They have not been substituted with other artwork; integration is pending the image uploads.
- Updated the game script cache key to `20261216-w3-cactus-patrol1`. JavaScript syntax parsing and static checks passed; no browser/device playtest is claimed.


## World 3 cactus size adjustment — 16 December 2026

- Increased the World 3 cactus artwork to 146 × 185 pixels, just over 2.1 times its previous 68 × 86 display size, matching the larger cactus scale requested from the reference image.
- Scaled the fallback drawing by the same factor and enlarged cactus collision and projectile-hit bounds to match the visible artwork.
- Limited the change to cactus rendering and interactions; World 1 and World 2 remain untouched. Updated the game script cache key.
- JavaScript syntax parsing and static checks passed. No browser/device playtest is claimed.


## World 3 cactus-jump platforms — 16 December 2026

- Integrated the uploaded `w3 4 block platform.png` and `w3 5 block platform.png` assets into World 3 only.
- Added two raised platforms around each of the five moving cactus hazards: one on the approach side and one beyond the cactus. Their positions are offset to the sides, never directly above a cactus, providing jump-up and jump-across footholds while keeping the cactus hazard meaningful.
- Added matching collision surfaces so BAZ can land and jump from the supplied artwork. The existing flat floor remains intact.
- World 1 and World 2 are unchanged; World 4 onward remains without platform artwork. Updated the World 3 asset version and game-script cache key.
- JavaScript syntax parsing passed. No browser/device playtest is claimed.


## World 3 platform collision and layout adjustment — 16 December 2026

- Corrected the collision surfaces for the supplied platform artwork: BAZ now lands on the top edge of each platform rather than its bottom edge.
- Increased the number of raised platforms from two to four around every cactus, with staggered heights to create stepping routes on both sides. No platform is placed directly over a cactus.
- Kept the enlarged cactus size unchanged.
- World 1 and World 2 remain untouched; World 4 onward remains without platform artwork.
- JavaScript syntax parsing passed. No browser/device playtest is claimed.


## World 3 vulture wildlife — 16 December 2026

- Added the existing six-frame `vulture.png` sprite sheet as animated flying wildlife in all four Desert Plains levels (World 3). Four vultures cross at different heights, with alternating left-to-right and right-to-left travel; they wrap around the level and do not alter player collision or hazard behavior.
- Added a distant trio that periodically appears and circles high in the background, using small versions of the same sprite sheet.
- Limited both effects to World 3. World 1, World 2, and Worlds 4–8 are unchanged.
- Updated the game-script cache key. JavaScript syntax parsing passed; no browser/device playtest is claimed.


## World 3 coyotes and cactus vertical adjustment — 16 December 2026

- Lowered the World 3 cactus artwork and matching collision position by 6 pixels; its enlarged dimensions and patrol speed remain unchanged.
- Added the existing six-frame `coyote.png` sprite sheet to all four Desert Plains levels. Two coyotes per level run continuously from right to left at 84 pixels/second, exactly twice the cactus patrol speed of 42 pixels/second. They wrap at the far-left edge to remain in circulation.
- Added six-frame animation and coyote-specific contact bounds. A downward stomp defeats a coyote through the existing enemy stomp behavior.
- World 1, World 2 and Worlds 4–8 are unchanged. Updated the game script cache key.
- JavaScript syntax validation passed. No browser/device playtest is claimed.


## Further Desert Plains cactus and coyote adjustment — 16 December 2026

- Lowered the World 3 cactus position by a further 6 pixels (12 pixels total from its original ground reference); artwork and collision position remain aligned.
- Increased coyote running speed from 84 to 126 pixels/second. Coyotes now run three times as fast as the unchanged 42-pixel/second cactus patrol speed.
- World 1, World 2 and Worlds 4–8 remain unchanged. Updated the game script cache key. JavaScript syntax validation passed; no browser/device playtest is claimed.


## World 3 coyote running speed adjustment — 16 December 2026

- Increased the running coyotes' speed from 126 to 150 pixels/second (about 19% faster). Their running animation, direction, and wraparound behavior are unchanged.
- World 1, World 2 and Worlds 4–8 remain unchanged. JavaScript syntax parsing passed; no browser/device playtest is claimed.


## Replacement coyote sprite sheet recut — 16 December 2026

- Inspected the replacement `coyote.png`: it is a single horizontal strip measuring 1104 × 190 pixels, containing 6 frames. Each frame is sliced at an exact 184 × 190 pixel boundary.
- Kept the six-frame running animation and made the frame count explicit in the renderer so each pose is sampled from its own cell, not adjacent frames.
- Bumped the World 3 asset cache version so browsers request the replacement image rather than a cached copy. No other world gameplay was changed.
- JavaScript syntax parsing passed; no browser/device playtest is claimed.


## World 3 coyote frame-edge cleanup and enlarged wildlife — 16 December 2026

- Added a dedicated coyote frame renderer with a 10-pixel inset on both sides of each 184-pixel frame cell. This trims adjacent-frame bleed at the frame boundaries while retaining the six-frame strip; a replacement sprite sheet should only be needed if the artwork itself still overlaps inside those inset boundaries.
- Increased the coyote render size by 50%, from 92 × 68 to 138 × 102 pixels.
- Increased both the main flying vultures (76 × 54 to 114 × 81) and the tiny distant circling vultures (17 × 12 to 25.5 × 18) by 50%.
- Bumped the World 3 asset cache version. JavaScript syntax parsing passed; no browser/device playtest is claimed.


## World 3 hazard contact and movement tuning — 16 December 2026

- Added contact-damage collision for the four large flying vultures in Desert Plains, using an ellipse matched to their enlarged 114 × 81 pixel render size.
- Kept cactus contact damage active and lowered the cactus anchor by a further 4 pixels (from GROUND + 12 to GROUND + 8).
- Kept coyote contact damage active and expanded its collision bounds to reflect the 50% larger running sprite.
- Increased coyote running speed by 10%, from 150 to 165 pixels/second.
- JavaScript syntax parsing passed. No changes to Worlds 1, 2 or 4–8; no browser/device playtest is claimed.


## Desert circling vultures and cactus shadow — 16 December 2026

- Repositioned the small circling vultures into two world-anchored appearances per Desert Plains level. They fade in as BAZ approaches each location and leave the viewport as the camera moves on, rather than remaining fixed to the screen.
- Added a soft ground shadow beneath each moving cactus so it remains visually grounded while patrolling.
- JavaScript syntax parsing passed; no browser/device playtest is claimed.


## Desert cactus shadow removal — 16 December 2026

- Removed the added ground-shadow ellipse beneath moving World 3 cactuses so the cactus artwork sits visually on the ground without a detached dark oval.
- Left cactus size, position, patrol movement, collision, platforms, and all other worlds unchanged.
- JavaScript syntax parsing passed; no browser/device playtest is claimed.


## Desert Plains coins and elevated routes — 16 December 2026

- Added collectible coins throughout all four Desert Plains levels, with a ground-level trail and additional coins above each raised platform.
- Expanded the cactus-side platform routes into six-step sequences, including high lookout platforms above the flying vultures. The intermediate platforms provide a climbable route to the upper level; no platform is placed directly over a cactus.
- Kept the cactus size, lowered ground anchor, patrol behavior, and shadow removal unchanged. Worlds 1, 2 and 4–8 are unchanged.
- JavaScript syntax parsing passed; no browser/device playtest is claimed.


## 2026-12-16 — World 3 joystick, vertical fire and Desert Vulture finale
- Replaced the separate mobile left/right buttons with an analogue joystick: horizontal movement, upward aiming and downward ducking; the existing jump and fire controls remain separate.
- Added vertical fire direction so holding joystick up while firing sends shots upwards. Ducking slows BAZ and changes the player sprite pose.
- Added two firepower pickups to each of the four Desert Plains stages.
- Added the uploaded `w3 boss.png` six-frame vulture to the end of W3.4. It waits in a still pose until BAZ reaches its scene, then cycles only through the first five attack frames and drops round cactus hazards aimed toward BAZ. Upward fire damages the vulture; the sixth sprite frame is its knocked-down, harmless state. The finish scene locks the camera and prevents BAZ retreating into earlier scenery.
- Added falling-cactus rendering and collision, and prevented boss contact damage; the boss attacks only by dropping cacti.
- No changes to Worlds 1 or 2 gameplay.

- Finalized the vulture's sixth-frame knocked-down pose as its harmless defeated state; the boss remains visible and BAZ can pass to the flag. Down-joystick ducking now reduces BAZ's collision height as well as his movement speed.

- Adjusted the W3.4 vulture trigger so it remains in its still frame after the final scene locks, and only starts attacking when BAZ approaches the bird.

- Corrected projectile movement to use frame time and improved the falling cactus trajectory so it can reach BAZ from the vulture's claws.

- Position the vulture's sixth, knocked-down frame on the ground beside the finish flag rather than leaving the harmless bird hovering.

## 2026-12-16 — Fix upward fire
- Fixed vertical projectile movement to scale by frame delta time, matching horizontal projectile movement. Upward shots now travel smoothly instead of moving hundreds of pixels in a single frame and immediately leaving the play area.

## 2026-12-16 — BAZ 2 eight-frame sprite
- Switched the player sprite to `Bazz 2.png` and divided it into eight equal frames. Frames 1–6 retain the existing idle, running, and jumping animation mapping; frame 7 is used while aiming and firing upwards; frame 8 is used while ducking with the joystick.

## 2026-12-16 — Fire press and joystick direction controls
- Fire now launches one shot per press rather than repeating while the button is held. Releasing and pressing again is required for another shot.
- Joystick up/down actions now activate only when the stick is moved vertically without a left/right component. Diagonal directions continue to control movement only and do not trigger the raised-arm or duck poses.

## 2026-12-16 — Stop movement while crouching
- Crouching now sets BAZ's horizontal velocity to zero, preventing any sliding while the joystick is held down. Horizontal movement resumes when the joystick is released from down.

## 2026-12-16 — BAZ 3 sprite
- Switched the player sprite source from the previous BAZ 2 asset to the newly uploaded `Bazz3.png` asset. Kept the existing eight-frame animation mapping and player positioning so the idle, movement, jump, upward-fire and duck controls retain their established behavior.
- The player renderer does not draw a separate ground shadow; the previous shadow was part of the old sprite artwork. The new shadow-free sprite is now used directly.
- Updated the game script cache key so browsers request the new sprite-rendering code.

## 2026-12-16 — Align BAZ on World 2 and World 3 platforms
- Lowered BAZ's rendered position by six pixels only while grounded on raised platforms in World 2 and World 3 (levels 5–12). Ground-level positioning is unchanged, and the adjustment is visual only; platform collision and jump physics are untouched. World 1 and Worlds 4–8 are unchanged.


## 2026-12-16 — World 2 low ice-block removal and fixed layout
- Removed the low intermediate ice-step blocks from all four Frostbound Expanse stages; the main raised ice platforms remain in their existing authored positions. BAZ's position, collision and movement are unchanged.
- Reset World 2 coin generation before adding the stage's fixed-layout coins, so coins now appear only at deterministic positions above the retained main ice blocks. Platform and coin positions are identical on every reload; power-up behavior is unchanged.
- Updated the game script cache key. JavaScript syntax and static World 2 layout checks passed; no browser/device playtest is claimed.


## 2026-12-16 — Replace World 3.4 boss sprite and hover behavior
- Switched the World 3.4 boss to the newly uploaded `world 3 boss.png` six-frame sprite sheet; removed the reference to the deleted `w3 boss.png` asset.
- Changed the Desert Vulture to activate near BAZ and gently track horizontally above him with a small vertical hover. Removed its swooping/dive behavior and falling-cactus attack; BAZ can defeat it by aiming and firing upwards as before.
- Kept the boss in the World 3.4 finale and retained its health-based defeat and finish-gate progression. Updated the game script cache key.
- JavaScript syntax check passed; no browser/device playtest is claimed.


## 2026-12-16 — World 3.4 boss frame isolation, firepower and stomp route
- Tightened the World 3 boss sprite-sheet source crop by 4.5% per frame edge (capped at 12 source pixels) to prevent adjacent-frame wing artwork bleeding into the displayed cel.
- Added a guaranteed firepower pickup on the approach to the World 3.4 boss arena, plus a fixed raised launch platform directly before the boss for the alternative stomp route.
- Added a three-stomp boss defeat path with a bounce after each successful landing; the existing upward-fire defeat path remains available.
- Increased BAZ's non-ducking rendered sprite height from 76 to 81 pixels while preserving the existing foot baseline and player collision dimensions.
- Updated the game script cache key. JavaScript syntax check passed; no browser/device gameplay test is claimed.

- Preserved the boss's existing horizontal sprite orientation while applying the isolated frame crop.


## 2026-12-16 — Restore BAZ height and add two World 3.4 boss platforms
- Restored BAZ's non-ducking rendered sprite size to 76 pixels and removed the added height-centering adjustment. Existing player collision dimensions and ground-level baseline are unchanged.
- Added a two-step fixed platform approach at the end of World 3.4: a lower platform followed by the upper launch platform, supporting the alternative three-stomp vulture route when BAZ has no firepower.
- Kept the guaranteed boss-approach firepower pickup and all other worlds unchanged. Updated the game cache key. JavaScript syntax validation passed; no browser/device gameplay test is claimed.


## 2026-12-16 — Lower character rendering by three pixels
- Applied a three-pixel downward render-only offset to BAZ, enemies, and ambient flying characters so their feet/visual contact sit lower against the existing ground and platform artwork.
- Left world geometry, collision, movement physics, pickups, projectiles, and BAZ's restored 76-pixel sprite size unchanged. Retained the existing six-pixel grounded-on-raised-platform visual adjustment in Worlds 2 and 3.
- Updated the game cache key. JavaScript syntax validation passed; no browser/device gameplay test is claimed.


## 2026-12-16 — Lower World 3 coyote sprite by four pixels

- Lowered the coyote's six-frame sprite artwork by four additional pixels, including its fallback drawing, without changing its movement, collision bounds, hit detection, or animation.
- Updated the World 3 asset cache version and game script cache key. JavaScript syntax validation passed; no browser/device playtest is claimed.


## 2026-12-16 — Replace BAZ sprite with Baz Fox
- Replaced the image content served as `Bazz3.png` with the uploaded `bazz fox.png` sprite sheet, retaining the existing eight-frame animation and drawing logic.
- Updated the game script cache key. JavaScript syntax validation passed; no browser/device gameplay test is claimed.


## 2026-12-16 — Enlarge Baz Fox by five percent
- Increased the rendered BAZ sprite size by five percent in standing and ducking poses, keeping the sprite's bottom/foot anchor at the same screen position.
- Left player collision dimensions, movement, ground physics, and platform geometry unchanged. Updated the game cache key. JavaScript syntax validation passed; no browser/device gameplay test is claimed.


## 2026-12-16 — Add ascending World 3.4 boss stairs
- Replaced the two widely spaced World 3.4 boss-approach platforms with three fixed ascending platforms, stepping up by 70 pixels each toward the boss.
- Kept the boss position, stomp mechanic, guaranteed firepower pickup, collision physics, and all other levels unchanged. Updated game cache key. JavaScript syntax validation passed; no browser/device playtest is claimed.

## 2026-12-16 — Make World 3.4 boss stairs visible
- Fixed the World 3.4 boss stair setup to add each step to both the collision platform list and the separate World 3 artwork-render list. The three ascending steps now use the supplied desert platform sprites and remain solid at their matching top edges.
- Kept the stair positions, boss, firepower pickup, and other levels unchanged. Updated the game-script cache key. JavaScript syntax validation passed; no browser/device playtest is claimed.


## 2026-12-16 — Integrate World 4 and World 5 background images

- Connected the uploaded `w4.1.png`–`w4.4.png` images to World 4 levels 4.1–4.4 (internal level indices 12–15), and `w5.1.png`–`w5.4.png` to World 5 levels 5.1–5.4 (indices 16–19).
- Added separate background image arrays and panorama rendering for each level, using the existing horizontal camera tiling and height-fit approach. Kept the uploaded PNG filenames and added a dedicated asset cache version.
- Disabled procedural foreground scenery only for levels 12–19 because the uploaded panoramas provide those scenes. Worlds 6–8 retain their procedural scenery. Existing no-platform artwork behavior for Worlds 4–8 remains unchanged.
- No changes to World 1–3, player controls, collision, ground physics, or platform behaviour. Updated the game-script cache key in `index.html`.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed; deployment status is checked against the exact commit separately.


## 2026-12-16 — Align World 4 and World 5 panoramas vertically

- Corrected the World 4 and World 5 panorama draw calls to fit the full 540px game canvas height from y=0 to y=540. The previous y=30 offset placed the bottom 30px outside the canvas and clipped the bottom path area.
- Kept each source image's aspect ratio and horizontal camera tiling; no source image pixels were cropped or altered. World 4 and World 5 only; no changes to Worlds 1–3, gameplay, collision, ground physics, or platform behaviour.
- Updated the `game.js` cache key in `index.html`. JavaScript syntax validation passed with `new Function(game.js)`. No browser gameplay test is claimed.


## 2026-12-16 — Remove enemies from Worlds 4–8 and lower BAZ in Worlds 4–5

- Added a final level-setup guard that clears the enemy roster for Worlds 4–8 (level indices 12–31), after procedural setup has completed. It also clears the separate World 3 vulture and falling-cactus effects so none carry into later worlds.
- Applied a 4px render-only downward offset to BAZ in Worlds 4–5 (level indices 12–19). No player coordinates, collision, movement, ground physics, or other worlds were changed.
- Updated the `game.js` cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser gameplay test is claimed.


## 2026-12-16 — Use replacement World 4 bridge panoramas

- Switched World 4 levels 4.1–4.4 to the newly uploaded `w4.1.jpg`–`w4.4.jpg` assets; World 5 continues using its existing PNG backgrounds.
- Added per-level vertical render offsets to align each painted bridge walkway with BAZ's existing foot line. The images retain their aspect ratio and horizontal camera tiling; only the World 4 background draw position changes.
- Kept BAZ's existing four-pixel World 4–5 render-only drop, player coordinates, collision, ground physics, movement, and all gameplay unchanged. Worlds 1–3 and 5–8 are otherwise unchanged.
- Updated the World 4/5 asset cache version and `index.html` game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Fit World 4 replacement backgrounds to full game height

- Kept the replacement `w4.1.jpg`–`w4.4.jpg` backgrounds for World 4 and rendered each image from y=0 to the full 540px game-view height, preserving its aspect ratio.
- Repeated each panorama horizontally as the camera advances so the background continues across the level. Removed the per-image walkway alignment offsets; BAZ's position and all player, collision, and ground physics remain unchanged for the user to position during play.
- World 5 backgrounds and Worlds 1–3, 6–8 remain unchanged. Updated the asset version and game-script cache key.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Lower BAZ on World 4 to the former chin line

- Applied an additional render-only 35px downward offset to BAZ in World 4 (level indices 12–15), placing the bottom of the sprite around the previous chin line as requested.
- Kept World 5's existing 4px visual offset. Player coordinates, collision, movement, ground physics, and every other world remain unchanged.
- Updated the World 4/5 asset version and the `game.js` cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Raise BAZ by one sprite height on World 4

- Replaced the previous 35px downward World 4 render offset with a -45px offset, moving BAZ upward by 80px (the rendered standing-sprite height) from the prior position. This places the bottom of the sprite at approximately the previous ear-tip line, as requested.
- World 5 and all other worlds remain unchanged. Player coordinates, collision, movement, and ground physics are unchanged.
- Updated the World 4/5 asset version and `game.js` cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Lower BAZ by six pixels on World 4

- Adjusted the World 4 render-only vertical offset from -45px to -39px, moving BAZ down exactly 6px from the previous position.
- World 5 and all other worlds remain unchanged. Player coordinates, collision, movement, and ground physics are unchanged.
- Updated the World 4/5 asset version and the `game.js` cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Align fire projectile origin with BAZ's rendered hand

- Applied BAZ's existing render-only vertical offsets to the projectile spawn position, so shots originate from the hand position on the visible sprite rather than the unshifted player collision coordinates.
- Kept the existing horizontal/vertical aiming, projectile speed, firing cadence, and collision behavior unchanged. No player movement, collision, or ground physics changes.
- Updated the game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Raise World 4 coins with BAZ

- Applied the same 39px upward render-only adjustment to World 4 coin artwork, matching BAZ's current World 4 visual offset. Coin world coordinates, collection range, and gameplay remain unchanged.
- Other worlds are unchanged. Updated the game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Raise World 4 power-up artwork

- Applied the same 39px upward render-only adjustment to World 4 firepower pickups as BAZ and the coins. Pickup world coordinates, collection range, and gameplay remain unchanged.
- Other worlds are unchanged. Updated the World 4/5 asset version and game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Add varied woodland platforms in World 4

- Added fixed, climbable platforms across all four World 4 stages, with different densities and heights: a moderate route in 4.1, a sparse route in 4.2, a fuller stepping route in 4.3, and a higher finale route in 4.4.
- Added matching moss-and-timber artwork and collision surfaces. World 4 only; Worlds 1–3 and 5–8 remain unchanged. Existing player movement, jump physics, ground collision, and BAZ's visual offset are unchanged.
- Updated the World 4/5 asset version and game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — World 4 platform, rock monster, and bat pass

- Replaced the previous procedural World 4 ledge artwork with the uploaded `w4 platform.png` asset. The collision surface is aligned to the top ledge of each thin platform, not halfway down the artwork.
- Reworked the fixed platform route in all four World 4 stages into a closer sequence of 166px-wide ledges, spaced 232px apart, with gentle height changes. The continuous floor remains available beneath the route so BAZ can always continue along the ground.
- Added the uploaded `w4 rock monster.png` as an animated enemy. Three rock monsters per stage walk right-to-left along the floor and loop back at the far end; additional monsters patrol back and forth on selected platform tops.
- Added the uploaded `w4 bat.png` as animated flying enemies. Four separate flights per stage each contain three bats, travelling right-to-left across the route at staggered heights. Bats and rock monsters use the existing enemy damage, stomp, and firepower-hit handling.
- Added a World 4-only asset cache version and refreshed the game script URL. Other worlds' enemy rosters, platform artwork, and gameplay are not intentionally changed.
- JavaScript syntax validation passed with `new Function(game.js)`. Source-level route spacing and enemy counts were checked. No browser/device gameplay test is claimed; visual sprite framing, platform-art alignment, and difficulty still need live playtesting.
- Implementation is on branch `world4-platforms-and-enemies`; it has not been merged into `main`. GitHub Actions deployment status is pending verification.
- Reversibility: revert the World 4-only game/index changes to restore the prior procedural ledges and enemy-free World 4. Uploaded image assets are retained.



## 2026-12-16 — World 4 platform/enemy changes merged and Pages deployment confirmed

- Correction to the preceding World 4 entry: the changes were subsequently merged into `main` via PR #1 (squash merge), commit `bfe8e026180ae93f7ee40e9c30d53e9f8e965285`. The earlier statement that the work remained on branch `world4-platforms-and-enemies` is superseded.
- Confirmed the current `main` version of `index.html` references `game.js?v=20261216-world4-platforms-enemies1`.
- Confirmed `.github/workflows/deploy-pages.yml` deploys the repository root to GitHub Pages on pushes to `main`.
- GitHub Actions Pages deployment run **#493**, run ID `49850960337`, for the merge commit completed with conclusion `success`; the deploy job and its final **Deploy site** step both completed successfully.
- The published game URL remains https://bazzarn123-coder.github.io/Bazz-world/.
- Verification boundary: the GitHub Pages deployment workflow succeeded, but a separate direct browser/HTTP load of the public page could not be completed in this session. No gameplay or device playtest is claimed.
- Reversibility: the World 4-specific changes are isolated by the `WORLD4_ASSET_VERSION` and World 4 level checks (indices 12–15). To reject this pass, revert the World 4 code and `index.html` cache-key changes from the merge commit while retaining the uploaded assets if desired; do not revert unrelated later changes or Worlds 1–3 and 5–8.


## 2026-12-16 — Correct World 4 BAZ platform alignment

- User reported that BAZ visibly floated above the thin World 4 platforms.
- Root cause: the World 4 player-render offset was set to `-39` pixels, moving the sprite upward independently of the player's collision body and platform top surface. The platform collider itself was already aligned to the top ledge.
- Removed the World 4-only `-39px` player sprite offset so the rendered feet use the same baseline as the physics body's feet. Removed the matching World 4 projectile-origin offset so shots continue to originate from the rendered player position.
- Updated the `index.html` game-script cache key to `20261216-world4-platforms-enemies2-alignment1`.
- Files changed: `game.js`, `index.html`. Worlds 1–3 and 5–8, platform positions/thickness, collision geometry, and movement physics were not changed.
- JavaScript syntax validation passed with `new Function(gameJs)`. No browser/device playtest is claimed.
- Commits: game fix `ef006be051412b330ff87f8b618737ef63e05841`; cache-key update `66fcac2ac9e4d9afb36bd8facd0499101582c2cc`.
- Reversibility: restore the two World 4-only `world4VisualDrop` expressions to `level>=12&&level<=15?-39:0` in `game.js`, and restore the prior cache key in `index.html`. This restores the previous floating visual offset without changing platform geometry.
- Deployment status: awaiting GitHub Pages workflow verification; do not ask the user to test until deployment succeeds.



## 2026-12-16 — Revert the last World 4 alignment attempt at user's request

- User asked to put the game back exactly as it was immediately before the latest attempt to remove BAZ's floating offset.
- Restored the previous World 4-only `-39px` render offset for both BAZ and the projectile origin in `game.js`; this intentionally undoes the alignment attempt recorded immediately above.
- Restored the previous `index.html` game-script cache key: `20261216-world4-platforms-enemies1`.
- No platform positions, platform artwork, collision surfaces, jump physics, enemies, or other worlds were changed.
- JavaScript syntax validation passed with `new Function(game.js)`.
- Reversibility: reapply the previous alignment attempt by changing both `world4VisualDrop` expressions back to `0` and updating the script cache key. This revert is isolated to World 4 rendering/projectile origin.
- Commits: game restore `697d2428812d637bc713fbc03b69effe98d4f34a`; cache-key restore `eef9a0f944365b6bad8961d92a645b472c17ca45`.
- Deployment: awaiting GitHub Pages workflow verification; do not ask the user to test until deployment succeeds.


## 2026-12-16 — Raise World 4 platforms and walking rock monsters

- Raised the rendered World 4 platform artwork by 80px (draw position changed from y-2 to y-82) for every platform in levels 4.1–4.4. The platform arrays and collision top coordinates are unchanged; collision remains at the original y value.
- Raised the rendered World 4 walking rock monsters by 50px (sprite draw position changed from y-38 to y-88), covering both floor-patrol and platform-patrol rock monsters. Their world positions, movement, and collision/damage handling are unchanged.
- No bat, player, projectile, platform collision, jump physics, or other-world code was intentionally changed.
- Updated the game.js cache key to 20261216-world4-platforms-enemies-raise1.
- JavaScript syntax validation passed with new Function(game.js). This is source-level validation only; no browser/device playtest is claimed.
- Commits: game artwork adjustment fcfcf6788d3c103e51f34250c5ec712f0a3a1391; cache-key update e2bd789015f4f1439962ab11904a6bb1c4c79d97.
- Reversibility: in game.js, restore the platform draw y-offset from p.y-82 to p.y-2, and restore the rock-monster draw y-offset from y-88 to y-38. Restore the previous index.html game-script cache key 20261216-world4-platforms-enemies1. These changes affect rendering only; collision remains unchanged.
- Deployment: awaiting GitHub Pages workflow verification; do not ask the user to test until deployment succeeds.


## 2026-12-16 — Enlarge and ground World 4 walking rock monsters

- Restored/kept the existing World 4 floor and platform walking patrol spawns.
- Increased rock monster sprite dimensions from 86×76 to 129×114 (150%). The sprite is drawn with its bottom edge on the patrol surface: the ground for floor patrols and platform tops for platform patrols. This aligns floor-patrol feet with BAZ's feet on the ground.
- Expanded the rock monster hitbox to match the larger sprite; other enemy collision and platform logic is unchanged.
- JavaScript syntax validation passed with new Function(game.js); no browser playtest claimed.
- Commits: game change bbdbd24da72f80fd875b8aa8fede781bc72cf758; cache key ec1055d15367fb0685c82491fae648ce22c8a972.
- Reversal: restore game.js from the parent of the game change commit and restore the previous index.html game.js cache key 20261216-world4-platforms-enemies-raise1.
- Deployment: awaiting GitHub Pages workflow verification.


## 2026-12-16 — Raise World 4 floor-walking rock monsters

- Raised the three World 4 floor-patrol rock monsters by 50px, changing their foot baseline from the ground line to 50px above it, matching the elevated visual level of the platform-patrol monsters.
- Platform-patrol rock monsters, platform positions/artwork, enemy size, movement speed, and all other worlds remain unchanged. The floor monsters' collision bounds move with their updated vertical position.
- Updated the game-script cache key in `index.html`.
- JavaScript syntax validation passed with `new Function(game.js)`; no browser/device gameplay test is claimed.
- Reversibility: change the World 4 floor patrol spawn from `y:GROUND-50` back to `y:GROUND` and restore the previous cache key `20261216-world4-rock-monsters-150pct-grounded1`.
- Deployment: awaiting GitHub Pages workflow verification.


## 2026-12-16 — Remove World 4 platforms and platform rock monsters

- Removed World 4's generated woodland platforms from all four stages, including their collision surfaces.
- Removed the platform-patrol rock monster spawns. The three raised floor-patrol rock monsters remain.
- Other worlds and their platforms are unchanged. World 4 remains a continuous-ground route; bat flights are unchanged.
- Updated the game asset cache key in `index.html`.
- JavaScript syntax validation passed with `new Function(game.js)`; no browser/device gameplay test is claimed.
- Reversibility: restore the removed World 4 platform-generation block and platform-rock spawn block from the parent revision; restore the previous cache key `20261216-world4-floor-monsters-raised50`.
- Deployment: awaiting GitHub Pages workflow verification.


## 2026-12-16 — Repair broken game script tag

- Root cause of the game failing to start and the world map not opening: the final `<script src="./game.js?..."` element in `index.html` had been truncated. The closing quote, script close tag, and document closing tags were missing, so the browser did not load `game.js` at all. This disabled both start and map handlers.
- Restored the complete script element and closing `body` / `html` tags. No game logic or level content changed.
- Verified the repaired HTML ends with the correctly closed game script element and document tags. GitHub Pages deployment status to be verified before calling the fix live.
- Reversibility: restore the previous truncated final line of `index.html` (not recommended).


## 2026-12-16 — Lower World 4 walking rock monsters by 4 pixels

- Lowered the three World 4 floor-walking rock monsters by 4 pixels by changing their spawn Y from `GROUND-50` to `GROUND-46`. Their sprite and collision positions move together; no other enemy or world is changed.
- Updated the game-script cache key in `index.html`.
- JavaScript syntax validation passed with `new Function(game.js)`; no browser/device gameplay test is claimed.
- Reversibility: restore the spawn Y to `GROUND-50` and the previous cache key `20261216-world4-no-platforms-floor-rocks1`.
- Deployment: pending GitHub Pages verification.


## 2026-12-16 — Lower World 4 walking rock monsters by another 4 pixels

- Lowered the three World 4 floor-walking rock monsters by a further 4 pixels, changing their spawn Y from `GROUND-46` to `GROUND-42`. Sprite and collision bounds use the same entity Y coordinate.
- Clarification: the monsters' feet were at Y=422 before this change, not Y=468; their feet are now at Y=426. Baz's standard ground baseline remains Y=468.
- Updated the game-script cache key. No other enemies or worlds changed.
- JavaScript syntax validation passed; no browser/device gameplay test is claimed.
- Reversibility: restore `GROUND-46` and cache key `20261216-world4-floor-rocks-lowered4px`.
- Deployment: pending GitHub Pages verification.


## 2026-12-16 — Lower World 4 walking rock monsters by another 4 pixels

- Lowered the three World 4 floor-walking rock monsters by a further 4 pixels, changing their spawn Y from `GROUND-42` to `GROUND-38`. Sprite and collision bounds use the same entity Y coordinate.
- Their feet are now at Y=430; Baz's standard ground baseline remains Y=468.
- Updated the game-script cache key. No other enemies or worlds changed.
- JavaScript syntax validation passed; no browser/device gameplay test is claimed.
- Reversibility: restore `GROUND-42` and cache key `20261216-world4-floor-rocks-lowered8px`.
- Deployment: pending GitHub Pages verification.


## 2026-12-16 — Revert latest World 4 rock monster lowering at user's request

- Reverted only the immediately preceding 4px spawn-position adjustment: World 4 floor-walking rock monsters are restored from `GROUND-38` to `GROUND-42`.
- Restored the matching game-script cache key to `20261216-world4-floor-rocks-lowered8px`.
- Rock monster sprite drawing dimensions and offsets (129×114, draw Y offset -57), animation, and collision sizing were not changed by this revert. No other enemy or world was changed.
- JavaScript syntax validation passed with `new Function(gameJs)`. No browser/device gameplay test is claimed.
- Reversal: reapply the reverted spawn expression `y:GROUND-38` and cache key `20261216-world4-floor-rocks-lowered12px`.
- Deployment: verify the GitHub Pages workflow before calling the revert live.


## 2026-12-16 — Lower World 4 walking rock monster feet by 8 pixels

- Lowered the three World 4 floor-walking rock monsters by 8 pixels by changing only their spawn Y from `GROUND-42` to `GROUND-34`.
- The existing sprite draw size remains exactly `129×114` with the existing `y-57` draw offset. No sprite scaling or frame sizing was changed. The entity collision bounds move with the entity Y; their dimensions are unchanged.
- Updated the game-script cache key. No other enemies or worlds changed.
- JavaScript syntax validation passed with `new Function(gameJs)`; no browser/device gameplay test is claimed.
- Reversibility: restore `GROUND-42` and the previous cache key `20261216-world4-floor-rocks-lowered8px`.
- Deployment: verify GitHub Pages before calling the change live.


## 2026-12-16 — Fix World 4 walking rock monster landing collision

- Preserved the confirmed correct walking-monster spawn height at `GROUND-34` and preserved the `129×114` sprite draw size and `y-57` draw offset.
- Corrected only the `w4RockFloor` collision vertical bounds to match the visible sprite: top `e.y-57`, bottom `e.y+57`. This restores a landing/stomp surface at the visible top and aligns the collision box with the drawn body.
- Left `w4RockPlatform` collision bounds and all other enemy collision rules unchanged.
- JavaScript syntax validation passed; no browser gameplay test is claimed.
- Reversibility: restore the prior `w4RockFloor` bounds `e.y-105` and `e.y` in the collision top/bottom expressions.
- Deployment: verify GitHub Pages before calling the change live.


## 2026-12-16 — Stop adjacent-frame bleed in World 4 rock monster animation

- Added an optional horizontal inset to the shared sprite-sheet drawing helper; default is zero, so all existing callers retain their previous source rectangles.
- Applied a 4.5% inset on each side of each of the six World 4 rock monster animation frames to prevent pixels from neighbouring frames appearing at the frame edges.
- Kept the monster's confirmed height (`GROUND-34`), sprite display size (`129×114`), draw offset (`y-57`), and corrected floor-monster collision bounds unchanged.
- Updated the script cache key. JavaScript syntax validation passed; no browser visual test is claimed.
- Reversibility: remove the final `.045` argument from the World 4 rock monster `drawSheetSprite` call and restore the prior cache key `20261216-world4-floor-rock-feet-lowered8px`.
- Deployment: verify GitHub Pages before calling the change live.

## World 4 woodland platforms and centreline collision
- Restored World 4 platforms for levels 12–15 using the 304 × 48 px `w4 platform.png` artwork.
- Added a three-platform ascending staircase early in each level, followed by four isolated platforms at varied intervals and heights.
- Added one coin above every platform.
- Set each landing/collision height to the exact vertical centreline of the artwork (24 px below its top); platform drawing and physics use the same coordinate.
- Kept the existing bat and rock-monster rosters, and preserved the confirmed walking rock-monster height and collision geometry.



## World 4 platform artwork overlap alignment
- Kept the World 4 platform landing/collision line unchanged.
- Shifted only the World 4 platform artwork so its bottom edge extends 10 px below the top edge of the landing hitbox reference.
- Updated the game script cache key; all other worlds and World 4 enemy collision geometry remain unchanged.
- JavaScript syntax validation passed; no browser gameplay test is claimed.
- Reversibility: restore the platform draw Y expression to `p.y-p.h/2` and the previous cache key `20261216-world4-centreline-steps1`.
- Deployment: verify GitHub Pages before calling the change live.


## 2026-12-16 — Raise World 4 platforms by 10 pixels

- Raised every World 4 platform by 10 px by moving its source top coordinate upward before deriving both the visible artwork position and landing/collision line.
- Moved each platform's associated coin upward by the same 10 px to preserve its position relative to the platform.
- Kept platform width/height, drawing overlap, spacing, enemy positions, confirmed walking rock-monster height, and all other worlds unchanged.
- Updated the game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. GitHub Pages deployment verification is pending.


## 2026-12-16 — Restore World 4 platform hitboxes beneath raised artwork

- Reverted the 10px upward movement of World 4 platform landing hitboxes: collision Y is restored to its prior coordinate.
- Kept the platform artwork at the raised visual position by decoupling its draw coordinate from the restored hitbox coordinate.
- Coin positions remain at their prior coordinates; platform dimensions, spacing, enemies, and other worlds are unchanged.
- Updated the game-script cache key. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-16 — Raise World 4 platform artwork another 10 pixels

- Shifted only the World 4 platform sprite artwork and fallback artwork upward by a further 10 px.
- Kept the platform collision/landing coordinates unchanged, along with coin positions, platform dimensions, spacing, enemies, and all other worlds.
- Updated World 4 asset and game-script cache keys. JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-17 — Raise World Five badgers by 40 pixels

- Raised the World Five badger sprite rendering by 40 px by changing its vertical draw offset from `y-30` to `y-70`; raised the fallback ellipse by the same amount.
- Left badger spawn positions, patrol movement, collision bounds, damage, and all other worlds unchanged.
- Bumped the `index.html` game-script query from `20261217-world5-badgers2` to `20261217-world5-badgers3` to prevent browsers reusing the cached pre-change script.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-17 — Add continuous World Five boars

- Added five wild-boar runners to each of the four World Five levels, using the existing `wild bore.png` sprite sheet.
- Boars run continuously from right to left at 144 px/s, exactly twice the existing badger patrol speed (72 px/s). When a boar exits the left edge, it re-enters from the right to keep the movement continuous.
- Aligned the boar sprite's vertical draw position with the raised World Five badger sprites (same `y-70` centre offset). Added matching ground-level collision bounds.
- Existing six badgers per level remain unchanged. No other worlds were changed.
- Updated the game-script cache key to `20261217-world5-boars1`.
- JavaScript syntax validation passed with `new Function(game.js)`. No browser/device gameplay test is claimed.


## 2026-12-17 — Add a bounded World 5.1 badger patrol by the warp tunnel

- User requested one additional badger immediately in front of the World 5.1 warp tunnel, walking left and right continuously within that local space.
- Added one extra `w4Badger` entity only when World 5.1 (level index 16) is built. Its patrol centre is derived from the existing `world5WarpX()` tunnel position; its left/right limits form a 116px-wide bounded lane just before the tunnel. It uses the existing badger sprite, animation, movement and collision handling.
- The spawn logic checks the six existing World Five badger patrol lanes and shifts the new lane left if needed to avoid overlapping them. The existing six badgers, five boars, tunnel, platform, and all other level content remain unchanged.
- Updated the `index.html` script query to `20261217-world5-warp-badger1`.
- Validation: JavaScript syntax parsing passed with `new Function(game.js)`; static checks passed for World 5.1-only spawning, use of the existing badger type, bounded patrol limits, and overlap avoidance. No browser/device gameplay test has been performed.
- Game commit: `8b42856976ab3006d54562adf96a5fe7955fae75`; index cache-bust commit: `3010639fb4a303e3606af6508f21ecf56bea46eb`.
- GitHub Pages deployment has not been verified. Do not describe this change as live until the latest Actions run's Deploy site step succeeds.
- Reversible by reverting the World 5.1-only spawn block and restoring the previous script query. No other worlds were changed.


## 2026-12-17 — Add random crow flights across World Five

- Added the existing `crow.png` sprite to all four Crystal Caverns levels only (World 5.1–5.4).
- Crows spawn at random intervals (about 2.8–8 seconds apart), choose a random left-to-right or right-to-left direction, and fly across the screen at varied heights and speeds. Each flight begins just outside the relevant screen edge and is retired after it exits the opposite edge.
- Crows are visual wildlife only: they do not collide with BAZ or interact with bullets. Existing badgers, boars, the World 5.1 warp patrol, level layouts, and all other worlds remain unchanged.
- Added a dedicated crow asset cache version and bumped the `index.html` game-script query to `20261217-world5-crows1`.
- Validation: JavaScript syntax parsing passed with `new Function(game.js)`; static checks passed for World Five-only spawning, randomized direction/height/interval, sprite usage, and no player-collision handling. No browser/device gameplay test has been performed.
- Game commit: `2925ce127c09dfdc1671a7286ad91fd150090b61`; index cache-bust commit: `01bdcce843541510ae4a4d843461d986a9f5b2c6`.
- GitHub Pages deployment has not been verified. No other worlds were changed.


## 2026-12-17 — Mirror alternate background tiles across World Five

- Updated the Crystal Caverns background renderer so every other horizontally repeated panorama tile is flipped horizontally in all four World Five levels (5.1–5.4), rather than only in World 5.1.
- Kept the existing tile spacing, scale, camera positioning, and background assets unchanged. No other worlds or gameplay entities were modified.
- Bumped the game-script cache query to `20261217-world5-alt-backgrounds1`.
- JavaScript syntax validation and static scope checks passed. No browser/device gameplay test has been performed.
- Game commit: 8a48173548b23444eb478fa132232e06832d76c1; index cache-bust commit: dabb60dc6e4653835080b6e09d4eb7f38d6b1503.
- GitHub Pages deployment must be checked before describing the change as live.


## 2026-12-17 — Add the World 5.4 giant boar flag-gate finale

- Added one special wild boar boss only to World 5.4 (level index 19), rendered at exactly four times the existing boar sprite dimensions (496 × 448 instead of 124 × 112).
- The boss patrols back and forth between the flagpole side of the arena and the left edge of the locked final viewport.
- The flag route remains blocked until the boss is defeated by either 100 successful firepower hits or four clean top-down stomps. Added an on-screen level-start instruction and progress messages.
- When BAZ enters the final arena, the camera locks to the end-scene viewport and the player cannot backtrack out of it. BAZ cannot pass the flag while the boss is alive; the route opens after the boss is defeated.
- Other World Five levels, their existing boars, badgers, crows, backgrounds, and all other worlds remain unchanged.
- Updated the game-script cache key to `20261217-world54-final-boar1`.
- JavaScript syntax validation passed with `new Function(game.js)`. Static checks confirm the special boss spawn is restricted to level index 19 and both defeat thresholds are present. No browser/device gameplay test has been performed.
- Deployment must be checked through GitHub Pages before describing this change as live.

## 20261217-world54-boss-spawn-order2
- Fixed World 5.4 finale boss spawn ordering. The boss was previously added before the World 5 roster setup, whose enemy reset removed it. The boss is now added at the end of buildLevel after all World 5 enemies are created.
- Updated the game.js cache-busting version in index.html.
- Scope: World 5.4 boss spawn and its game.js asset cache version only. No other world layouts or gameplay rules changed.
- Validation: source-level syntax and spawn-order checks; live gameplay visibility still requires a player retest.


## 2026-12-17 — Reduce the World 5.4 giant boar by 50%

- User confirmed the requested “large ball” referred to the giant boar guarding the World 5.4 finish flag.
- Reduced its rendered sprite dimensions from 496 × 448 to 248 × 224 pixels (50% in both dimensions). Reduced the procedural fallback by the same factor.
- Matched its horizontal collision half-width, vertical collision bounds, stomp surface, patrol limits, and projectile hit area to the new half-size so the smaller artwork and gameplay footprint remain aligned.
- Kept the change isolated to the World 5.4 finale boss. No other worlds or regular World Five boars were changed.
- Updated the game-script cache key to `20261217-world54-boss-half-size1`.
- Validation: JavaScript syntax parsing and targeted static checks for the new render dimensions and collision measurements passed. No browser/device gameplay test has been performed.
- Game commit: `6dc9f67584266864e8fe3c22ba03c57d9babeb64`; cache-bust commit: `84e5bc3bc0eb1f235ba7ab9f7ceb9442bf8649e1`.
- GitHub Pages deployment status must be confirmed from the latest push workflow run before describing this as live.


## 2026-12-17 — Make World 5.4 boar stomps steerable hits

- Changed a successful landing on the giant World 5.4 boar into a counted hit (four stomp hits defeat it) and a vertical bounce.
- Added a short horizontal launch: Baz moves in the direction currently steered, or bounces away from the boar when no direction is held.
- Disabled the mid-air double-jump mechanic in World 5.4, including after a boar bounce. The boar stomp itself is the only jump-based attack.
- Updated the World 5.4 instructions and the game-script cache key. No other worlds or enemy types were changed.
- Validation: JavaScript syntax parsing and exact-match source replacements passed. No browser/device gameplay test has been performed; deployment is not confirmed.
- Game commit: ea9fed65c744b8d53b190ab962950f264c4e8c76; cache-bust commit: 011f1b83111fa61405923b27541eae5fd6c64510.


## 2026-12-17 — Restore blue-coin double jump in World 5.4

- Removed the World 5.4-only restriction that prevented the blue coin's double-jump ability from being used and recharged after landing.
- Blue coins once again grant the normal mid-air second jump, including in World 5.4. The giant boar stomp still registers hits and bounces Baz away; the double jump is now also available when the coin has been collected.
- Updated the World 5.4 instructions and cache key. No other gameplay rules were changed.
- Validation: JavaScript syntax parsing and exact-match source checks passed. No browser/device gameplay test has been performed; deployment is not confirmed.
- Game commit: a141123861aed4b56b5ad6d501e86cef0ec3b2de; cache-bust commit: e492a1d2be4ddea867012583e3d434f2848a8d25.


## 2026-12-17 — Improve World 6 clouds and remove ground after the first scene

- Replaced World 6's repeated flat oval cloud bands with layered, softly contoured cloud silhouettes, including varied sizes, heights, shading, and cloud-shaped foreground props.
- Updated the World 6 platform artwork to use cloud-shaped tops.
- World 6.1 retains its ground runway. World 6.2, 6.3, and 6.4 now have no continuous ground or ground collision; they use spaced, floating cloud platforms across the full level, with the final cloud platform leading to the finish flag.
- Updated the player start position for the later World 6 stages so Baz begins on the first cloud platform. Falling below the course remains a fall/death rather than snapping onto an invisible floor.
- Scope: World 6 scenery, platforms, and floor handling only. No other worlds were intentionally changed.
- Validation: JavaScript syntax parsing and targeted static checks passed. No browser/device gameplay test has been performed; GitHub Pages deployment is not confirmed.
- Game commits: 6ce11f8acb8245b951a266753311b1adc0159863 and 02eeb0020cdb120672433f523d8728dabab89dd1. Cache-bust commit: 3f36d3bf40f6a565bcd86c555f7053a2eea377ff.
- Reversibility: revert the World 6-only cloud helper/rendering and level 21–23 platform/floor blocks, and restore the previous script query key.


## 2026-12-17 — Finish World 6 floating scenery alignment

- Moved World 6.2–6.4 decorative cloud plants to varied elevated positions and removed the ground-level accent strip from those stages, so the lower edge no longer reads as a hidden ground line.
- Kept World 6.1's ground and all non-World-6 scenery unchanged.
- JavaScript syntax parsing passed. No browser/device gameplay test has been performed; deployment remains unverified.
- Game commit: dbf81dbf0c25860b6fc23c0e7b8bb3ebbee54ddb; final cache-bust commit: 894130f2e5769120487d3746ea45b6f2a105e4c5.


## 2026-12-17 — World 6 platforms, blue coins, and ten crows per level

- Added a connected floating cloud-platform route throughout all four World 6 stages. World 6.1 retains its continuous starting ground runway and has cloud platforms above/along the route; World 6.2–6.4 start on a cloud platform and have no continuous ground.
- Added a blue double-jump coin close to the start of each World 6 stage. It uses the existing blue-coin pickup and double-jump unlock behavior.
- Added exactly ten crow enemies to each World 6 stage. They are distributed across the course, use the crow sprite animation, alternate initial flight direction, and follow individual horizontal/vertical flight arcs. They participate in normal enemy collision and stomp behavior.
- No other worlds were intentionally changed. Existing World 6 cloud artwork is reused for the platforms.
- Validation: JavaScript syntax parsing and targeted static checks passed. No browser/device gameplay test has been performed; GitHub Pages deployment is not confirmed.
- Game commits: de58d7b9865e0e457350e0e93f76d0e30f3739bf and a6cd64e5dcd014d088e4aff6f0a195ee187efdf5 (final blue-coin start placement). Cache commit: 84110f72baae4f42312e7f17b959ede1490a886c.


## 2026-12-17 — Increase World 6 platform visibility

- Reworked only the World 6 raised cloud-platform renderer: platforms now have a dark blue underside and outline, saturated cyan body, and bright white cloud lobes/highlight to separate them clearly from the pale sky and decorative clouds.
- Kept platform positions, collision surfaces, blue coins, crows, and all other worlds unchanged.
- JavaScript syntax parsing passed. No browser/device gameplay test has been performed; GitHub Pages deployment is not confirmed.
- Game commits: 009715ffe57d169eaf3c03d3681ca637ed1af8cc and 76af9ff7690beab6b63580cfce8bb07987f917a4. Cache-bust commit: d1ba1f683933ba1a9b9fe336aa87a36f7961a7fa.


## 2026-12-17 — Restrict visible-platform rendering fix to World 6

- Corrected the platform-renderer early return so the new high-contrast cloud-platform drawing runs explicitly for World 6 stages only (level indices 20–23).
- Preserved the legacy early-return behavior for other later worlds; no platform-rendering change is applied to them.
- World 6 cloud platforms are drawn with a dark blue underside/shadow, bright cyan body, and white cloud silhouette. Platform coordinates and collision surfaces are unchanged.
- JavaScript syntax parsing passed. No browser/device gameplay test has been performed; deployment is not confirmed.
- Game commit: c4c6f239d03eb5d088447618472663b612539b28.


## 2026-12-17 — Expand World 6 vertical platform course

- Changed only World 6 (level indices 20–23): cloud platforms now have wider horizontal gaps and rise progressively across the course, extending the route to roughly twice a normal scene's vertical span.
- Added vertical camera tracking for World 6 only so BAZ and the rising platforms remain in view; other worlds retain the original fixed vertical camera.
- Raised the World 6 finish platform and goal to match the taller ascent. Existing blue coins and ten-crow counts per stage are retained.
- Updated the game script cache key. No browser/device gameplay test has been performed; deployment is not confirmed.


## 2026-12-17 — Spread World 6 coins and strengthen crow visibility

- Reworked World 6 coin placement so collectibles are distributed along the rising platform route, including coins between ledges; retained the blue double-jump coin at the start of each stage.
- Increased the World 6 flock to 18 crows per level, with several visible in the opening stretch and the remainder distributed across the course. Crows fly with wider lateral arcs and alternating directions.
- Enlarged the crow sprite and added a contrasting animated fallback bird drawing if the sprite sheet is unavailable. Other worlds' coin and crow behavior is unchanged.
- Updated the game cache key. JavaScript syntax and static checks pending; live gameplay and deployment are not confirmed.


## 2026-12-17 — Expand World 6 to a triple-height ascent and add half-size wasps

- Increased the World 6 vertical route from roughly two normal scene-heights to roughly three, extending the cloud course to about 1,600 px of vertical travel and extending the World 6 camera range accordingly.
- Made the platform route intentionally mixed: most platform rises remain single-jump friendly, while every third rise adds a larger vertical step designed to require the blue-coin double jump. The existing blue coin remains at the start of every World 6 stage.
- Added eight flying wasps to each World 6 stage, using the existing wasp.png animated sprite at half its normal 82 × 82 display size (41 × 41). Their movement follows the ascending course.
- Retained the existing crow.png animated sprite flock (18 per level), with each bird flying around its assigned section of the course as the camera follows BAZ. Other worlds' crow and wasp behavior is unchanged.
- Updated the game script cache key. JavaScript syntax validation and targeted static checks are pending; no browser/device gameplay test or deployment verification is claimed.


## 2026-12-17 — Remove bottom flowers and decorative scenery across World 6

- Disabled procedural scenery props and ground-level decorative accents on all four World 6 stages (6.1–6.4), removing the cloud-bank flower and other bottom-edge growth across the world.
- This changes scenery rendering only; platforms, coins, enemy sprites in stages 6.2–6.4, and level progression remain unchanged. World 6.1 remains clear of enemy sprites as previously requested.
- Refreshed the game script cache key. JavaScript syntax validation passed; no live gameplay or deployment verification is claimed.


## 2026-12-17 — Ten existing crow.png sprites follow Baz in World 6.1

- World 6.1 now spawns exactly ten crows using the existing repository asset `crow.png` and the existing six-frame sprite-sheet renderer. No new crow artwork or substitute crow shapes are generated.
- Each crow has an individual speed, phase, horizontal drift, and vertical offset. Their positions are anchored to Baz, keeping all ten in the same camera scene as he moves through the level.
- World 6.1 remains without wasps. Other World 6 stages retain their existing enemy setup. Cache key refreshed.
- JavaScript syntax and targeted source checks passed; live visual gameplay and deployment are not verified.


## World 6.1 crow rendering correction
- Moved the ten existing `crow.png` sprites out of the general enemy list into a dedicated World 6.1 render layer, so enemy resets, collision handling, and enemy-list logic cannot hide or remove them.
- The ten sprites are created after Baz's World 6.1 starting position is set and are repositioned every frame relative to Baz, with individual heights, speeds, and phases.
- World 6.1 has no wasps; other World 6 levels retain their existing enemy behavior.
- Uses only the existing six-frame `crow.png` sprite sheet; no substitute artwork.
- Updated the game script cache key.


## Remove all crows from World 6
- Removed all World 6 crow spawns, including the recently added Baz-following flock on 6.1 and earlier crow groups on 6.2–6.4.
- Removed the dedicated World 6 crow render layer and its per-frame follow movement.
- Kept non-World-6 crow behavior unchanged.
- Updated the game script cache key.


## 2026-12-17 — Add ten decorative flying crows to every World 6 level

- User requested ten instances of the existing `crow.png` sprite in each of World 6.1, 6.2, 6.3, and 6.4, then clarified that the crows should simply fly across and not behave as enemies.
- Added a dedicated World 6 decorative-crow layer containing exactly ten crows per stage. Crows are distributed across the full horizontal and vertical cloud course, move continuously across the level, wrap around at the level edges, and use the existing six-frame crow sprite animation with varied sizes, speeds, phases, and gentle vertical bobbing.
- Kept the crows out of the enemy list and all collision, stomp, damage, and projectile handling. No wasp, platform, coin, camera, or other-world behavior was intentionally changed. Existing World 5 crow flights remain unchanged.
- Updated the game script cache key in `index.html` to `20261217-world6-flying-crows1`.
- Validation: JavaScript syntax parsing passed using `new Function(game.js)`; source edits were checked for World 6-only setup/update/render scope and exactly ten decorative crows. No browser/device visual playtest has been performed.
- Game code commit: `beb63ac06fff7eeb3b21ed546a94eba20fb7aab7`. Index cache-bust and project-history commits are being recorded after the game change.
- GitHub Pages deployment has not been verified. Do not describe this change as live until the latest Actions run's Deploy site job succeeds.
- Reversible by removing the World 6-only `world6Crows` initialization, update, and draw layer, and restoring the prior script query. No other worlds were intentionally changed.


## 2026-12-17 — Finalize ten decorative crow flights in World 6

- Follow-up verification found the initial code commit contained the World 6 crow animation/update renderer but had not yet included the ten-bird per-stage initialization. Added the missing dedicated array setup and exact ten-crow spawn block in the World 6-only level-generation branch.
- Each World 6 stage now initializes ten crows distributed over the horizontal length and vertical ascent. They fly horizontally with alternating directions, wrap at the level boundaries, and bob gently. The existing six-frame `crow.png` sprite sheet is used.
- Crows remain decorative only: they are not enemy entities and have no collision, stomp, damage, or projectile interactions.
- Final game code commit: `e49af0e13b3e781e01b3593aaaa3e5b4b83944bb`. Script cache key remains `20261217-world6-flying-crows1`.
- Validation: JavaScript syntax parsing passed; targeted checks confirmed the ten-crow initializer, World 6-only update and draw paths, existing crow asset, and exclusion from the enemy list. No browser/device visual playtest has been performed.
- GitHub Pages deployment status is pending verification. Do not describe the change as live until the latest Actions run's Deploy site job succeeds.


## 2026-12-17 — Move the World 6.2 finish flag right and lower Baz in frame

- User requested that the World 6.2 finish flag be moved to the right side of the screen so Baz can run off-screen evenly, with an additional screen-height of visible space above him so he remains near the bottom of the frame.
- Moved the final fixed cloud platform to the right-hand side of the single-screen-wide level and aligned its platform-state origin with the same x-coordinate. Moved the World 6.2 finish flag to the right side as well; the existing flag trigger and post-finish run-off behavior remain unchanged.
- Adjusted only the World 6.2 vertical camera tracking target so Baz is framed at approximately 78% of the canvas height (near the bottom), and extended that level's upper camera travel bound to preserve the added visible space above him. Other World 6 stages and all other worlds retain their prior framing.
- Updated the game-script cache key in index.html to `20261217-world62-finish-framing1`.
- Validation: JavaScript parsed successfully with `new Function(game)`; exact source replacements and World 6.2-only scope were checked. No browser/device gameplay test has been performed.
- Game commit: facc998aa088f1a00bdd8f190f54615bb1b18565; index cache-bust commit: 5bfaff456dd35eef1a67fcfe6c8fddb6b5de37eb.
- GitHub Pages deployment must be checked before describing this change as live.
- Reversible by restoring the previous final-platform x-coordinate, goal x-coordinate, World 6.2 camera target/bound, and prior script cache key. No other levels were intentionally changed.


## 2026-12-17 — Center Baz in World 6.2 and prevent held-button repeat jumps

- User clarified that Baz should be vertically centered (halfway up the screen) through most of World 6.2. Changed only level 21's camera follow target from 78% to 50% of canvas height; retained its extended upper camera travel bound and right-side finish setup.
- Fixed jump input so the grounded jump physics responds to the buffered press event only, rather than also treating held Space/Up/W key state as a fresh jump on landing. Existing press handlers still create the jump buffer, preserving a new press and the short landing buffer while preventing a held key/button from repeatedly triggering jumps.
- Updated the script cache key in index.html to `20261217-world62-jump-camera-fix2`.
- Validation: JavaScript parsed successfully with `new Function(game)`; expected source replacements were verified. No browser/device gameplay test has been performed.
- Game commit: 735708bd91a909f7e4f41df4069f83136ea5bd46; index cache-bust commit: ddf3b118ffe80912cfd808fead615247696e30f2.
- Reversible by restoring the previous World 6.2 camera target, the prior jump condition, and the prior script cache key. No other level framing was intentionally changed.


## Extend World 6.2 finish platform to the right screen edge

- Increased the final flag platform width from 194 to 260 world units while retaining its existing left edge at `VIEW_W-260`, so the platform now ends exactly at the right edge of the World 6.2 screen.
- Updated the game script cache key to `20261217-world62-finish-platform-edge1`.
- No changes to other levels or the flag position.


## World 6.3 Trip Balloon interaction (2026-12-17)
- Added the existing `trip baloon.png` six-frame sprite to the first raised platform in World 6.3.
- Frame 1 is the idle image. Approaching Baz plays frames 2–4 once and holds frame 4.
- Holding UP (keyboard or joystick) switches to frame 5 and moves the balloon up and right. Releasing UP switches to frame 6 while the balloon continues right and falls.
- World 6.3 UP input is routed to the balloon rather than triggering Baz's jump.


## World 6.3 Trip Balloon boarding controls (2026-12-17)
- When Baz reaches the balloon, he is hidden as the boarding animation starts, giving the impression he has climbed into the basket.
- While boarded, Baz no longer responds to movement; left/right steer the balloon, UP raises it, and releasing UP starts its descent.


## World 6.3 Trip Balloon size adjustment (2026-12-17)
- Increased the Trip Balloon sprite render size from 92 to 368 world units (4×), retaining the sprite sheet's original aspect ratio so the basket can visually accommodate Baz while he is hidden during boarding.
- Updated the game script cache key to `20261217-world63-trip-balloon3`.


## World 6.3 Trip Balloon scale and lift control (2026-12-17)
- Set the Trip Balloon render width to 276 world units (3× the original 92-unit size), preserving the sprite sheet aspect ratio.
- UP now raises the balloon whenever pressed, including while it is descending; releasing UP returns it to the sixth-frame descent animation. This makes lift responsive to repeated press/release cycles.
- The retry action continues to rebuild the current level through `startLevel(level)`, resetting the balloon and its six-frame interaction to the level's initial state.
- Updated the game script cache key to `20261217-world63-trip-balloon4`.


## World 6.3 Trip Balloon visibility fix (2026-12-17)
- Confirmed `trip baloon.png` is a six-frame horizontal sprite sheet and retained its existing six-frame source.
- Moved Trip Balloon rendering to after cloud-platform rendering so the platform cannot cover the basket or balloon artwork.
- Kept the enlarged 276-unit width (3× original) and the repeatable UP/release lift controls.
- Updated the game script cache key to `20261217-world63-trip-balloon5`.


## World 6.3 Trip Balloon framing and scale (2026-12-17)
- Increased the Trip Balloon sprite display width by 5% (276 to 289.8 world units), preserving its aspect ratio.
- Changed World 6.3 camera tracking to follow the balloon horizontally and vertically while it is boarded and moving; the camera retains the standard viewport width.
- Expanded the balloon flight scene to two screen-heights of vertical travel (1,080 world units), with the ascent capped at that height and camera travel matched to it.
- Updated the game-script cache key. JavaScript syntax and targeted source checks passed; no browser/device visual playtest has been performed.


## 2026-12-18 — World 6.3 working rollback checkpoint

- User confirmed that the World 6.3 balloon controls are now working as intended. This is the latest approved rollback checkpoint.
- Fire is the balloon's only lift control: holding Fire raises the balloon; releasing Fire lets it descend under gravity.
- Up and Down have no effect on the balloon in World 6.3. Fire cannot launch projectiles in this level, including during Baz's approach/boarding sequence. Left/right steering remains available.
- The World 6.3 starting platform remains the only platform, widened to 490 units; the balloon starts on that platform 60 units from Baz.
- Rollback branch: `rollback/latest-working-2026-12-18`.
- Checkpoint commit: `e12a92fded68800f59ea2708647af530e555148d` (the branch points to this exact commit).
- To restore this checkpoint later, restore the project to the checkpoint commit without deleting subsequent Git history; preserve the history file and branch reference.


## 2026-12-18 — World 6.3 scattered green coin requirement

- Replaced the incorrect cluster attached to the balloon with exactly ten green coins at fixed, separated world positions across the level, at varied heights.
- All ten coins are beyond the starting platform and above normal ground-level collection reach; Baz must ride and steer the Trip Balloon basket to reach them.
- Coins remain fixed in the level as the balloon moves. Baz stays anchored in the basket after boarding, and collection progress displays the count out of 10.
- World 6.3 cannot complete or unlock the next level until all ten scattered green coins have been collected. Attempting the exit early displays the remaining count.
- Preserved the existing Fire-only lift, gravity descent on release, ignored Up/Down controls, and left/right steering.
- Updated the game script cache key to `20261218-world63-scattered-green-coins1`.
- Validation: JavaScript syntax and targeted source checks passed after the update. No browser/device gameplay test has been performed.
- Previous approved rollback remains available on `rollback/latest-working-2026-12-18` at `e12a92fded68800f59ea2708647af530e555148d`. This feature update does not move or overwrite it.


### World 6.3 — basket-only collection correction
- Kept the ten green coins fixed and scattered across the level at distinct horizontal and vertical positions; they do not move with the balloon.
- Green coins can now only be collected while Baz is boarded in the Trip Balloon basket. Walking or jumping near a coin before boarding does not collect it.
- Kept the ten-coin exit requirement. Updated progress and exit messaging to describe scattered green coins and basket collection accurately.
- Validation: JavaScript syntax parsed successfully with `new Function(gameJsText)`; source checks confirmed ten fixed green coin positions, basket-only pickup gating, and the 10/10 exit lock. Browser gameplay was not run.


## 2026-12-21 — Integrate Nightfall Bridge level 31 platform export

- User supplied the level 31 `Nightfall Bridge` editor export containing 24 invisible platforms, with X/Y/width/height and independent left/right surface heights.
- Replaced the previous single raised invisible slope in World 8.3 (level index 30) with all 24 exported platform definitions. Each platform is 18px high, remains invisible, and uses its supplied left/right heights for interpolated collision and slope-following.
- Kept the continuous ground collider, Nightfall Bridge background, existing hedgehogs/ravens, level length, windmill-entry sequence, and automatic progression to World 8.4 unchanged. No other level was intentionally changed.
- Changed the Nightfall Bridge editor-layout storage key from `...export1` to `...export2` so an older locally saved editor layout cannot overwrite the newly integrated default export.
- Files changed: `game.js` and `index.html` (script cache key).
- Validation: JavaScript syntax parsing passed with `new Function(updatedGameJs)`; source replacement and 24-platform count were checked. No browser/device gameplay or visual alignment test has been performed.
- Game commit: `be0c77d2eff9a5a6e40576da875a5cd8a8143501`. Index cache-bust commit: `e228b9b6974ae4d19be9d671e09a43927400294b`.
- GitHub Pages deployment must be verified from the latest Actions run before describing this layout as live.
- Reversibility: revert the level-index-30 platform block and restore the editor key to `bazworld-platform-layout-world83-nightfallbridge-export1`; all other level content is retained.


## 2026-12-22 — World 3.4 vulture attack pattern and reachable stomp route

- User requested that the final vulture in World 3.4 perform a recognisable attack pattern and that Baz be able to climb to its height and jump onto its back.
- Changed only the World 3.4 boss encounter in `game.js`: raised the vulture's home position so its visible top/stomp surface is within a normal jump from the highest of the three ascending sandstone steps; retained the three-step approach, boss arena lock, 30-point health, three-stomp route, and firepower alternative.
- Replaced the simple patrol-to-dive transition with a repeating patrol → telegraph → committed swoop → recovery cycle. The telegraph locks the target position and displays a visible warning ring; the vulture then swoops toward that position and returns to its home height/position before repeating.
- Made the stomp collision account for the vulture's previous and current position, so Baz can land on the moving bird during its swoop. A successful stomp still bounces Baz and removes one-third of the boss health; the upper back is protected during an upward approach.
- Updated the World 3.4 start instruction and the `index.html` game-script cache key to `20261222-world34-vulture-pattern1`. No other level or world was intentionally changed.
- Validation: source replacement checks passed. JavaScript syntax and live browser/gameplay testing have not yet been completed; specifically verify all three steps are reachable, the warning/swoop/recovery cycle is readable, three separate stomps register, and the firepower route still works.
- Deployment: not yet verified. Check the GitHub Actions Pages workflow and its Deploy site step before describing this change as live.
- Reversibility: revert the World 3.4-specific boss spawn, AI, collision, instruction, and script cache-key changes; the other 31 levels remain unchanged.


## 2026-12-22 — Correct World 3.4 boss arena exit, wildlife, and difficulty

- Fixed the post-boss invisible barrier: the World 3.4 arena still holds Baz inside while the vulture is alive, but releases the right-side movement limit once the vulture is defeated so the exit trigger can be reached.
- Removed the two ordinary coyote enemies from World 3.4 and explicitly cleared ambient vultures when constructing the boss arena. The finale now contains only the vulture boss.
- Removed the generic end-of-level sprite suppression in `drawEnemy`. It hid ordinary animal artwork while leaving debug/collision hitboxes visible, which made animals appear to be invisible until they moved out of the suppressed region. Sprites now render normally; off-screen drawing remains clipped by the canvas.
- Increased the vulture from three to five stomps (50 HP, 10 damage per stomp). The firepower route remains available and now requires 50 hits. Updated the encounter messages accordingly.
- Updated the game cache key to `20261222-world34-vulture-fix2`.
- Validation: source substitutions completed. Browser gameplay, sprite loading on device, and live deployment are not yet verified.
- Game commit: 98857b1feef52e42025de078f1d958ee20ce9097. Index and project-history commits follow.

- Follow-up review caught the same arena clamp in the initial lock-entry branch as well as the steady-state branch. Updated both branches to enforce the wall only while the vulture remains undefeated; the defeated boss now permits Baz to pass the exit trigger.
- Final arena-lock correction commit: fb216b173fe447ca61c6b226069546a2a2819207.


## 2026-12-22 — Level 13 Mosslight Path permanent platform layout

- Integrated the user's 11-platform editor export into Level 13 (World 4.1, Mosslight Path) as the default built-in layout. All supplied X positions, collision heights, widths, 48px heights, and visibility flags are preserved.
- The exported layout replaces the previous generated platform geometry only in Level 13. The other three Whispering Woods stages retain their existing platform generation, enemy rosters, and gameplay rules.
- Added one collectible above each exported platform and retained the existing blue-coin double-jump unlock on the first platform.
- Updated the game-script cache key to `20261222-mosslight-layout1`.
- Validation: source replacement and 11-platform data checks completed. Browser gameplay and visual alignment have not been independently tested.


## 2026-12-22 — Level 14 Bramble Run permanent platform layout

- Integrated the user's 15-platform editor export into Level 14 (World 4.2, Bramble Run) as the default built-in platform layout. Preserved each supplied X position, collision height, width, 48px height, and visibility flag, including the closely stacked platforms at the start.
- This replaces generated platform geometry only for Level 14. Level 13 Mosslight Path and the remaining World 4 stages retain their existing layouts and gameplay rules.
- Added one collectible above each exported platform and retained the blue-coin double-jump unlock on the first platform.
- Updated the game-script cache key to `20261222-bramble-layout1`.
- Validation: JavaScript syntax and the 15 platform definitions checked. Browser gameplay and visual alignment have not been independently tested.


## 2026-12-22 — Level 16 Thornroot Hall permanent platform layout

- Integrated the user's 12-platform editor export into Level 16 (World 4.4, Thornroot Hall) as the default built-in layout. Preserved all supplied X/Y positions, widths, 48px heights, left/right surface heights, and visibility flags.
- Replaced generated platform geometry only for Level 16. Levels 13–15 and the remaining World 4 stages retain their existing layouts and gameplay rules.
- Added one collectible above each exported platform and retained the first-coin blue-coin unlock convention.
- Updated the game-script cache key to `20261222-thornroot-layout1`.
- Validation: JavaScript syntax and the 12 platform definitions checked. Browser gameplay and visual alignment have not been independently tested.


## 2026-12-22 — Level 12 Frostpeak Keep permanent platform layout

- Replaced the three default World 3.4 boss-approach steps with the user's 10-platform editor export for Level 12 — Frostpeak Keep. Preserved all supplied X/Y positions, widths, heights, left/right surface heights, and visibility flags.
- Kept the existing vulture boss encounter, arena, and boss-approach firepower pickup. Added a collectible above each visible exported platform.
- Updated the game-script cache key to `20261222-frostpeak-layout1`.
- Validation: JavaScript syntax and the 10 platform definitions checked. Browser gameplay and visual alignment have not been independently tested.


## 2026-12-22 — Restore World 3.4 regular enemies

- Restored the five scorpions, cactus hazard, two coyotes, and flying vultures across the World 3.4 approach.
- Ambient enemies and flying vultures are now cleared only when Baz enters the final vulture boss arena; the boss remains in the encounter.
- Kept the Frostpeak Keep platform export, boss encounter, and firepower pickup unchanged.
- Updated the game-script cache key to `20261222-world34-enemies-restored1`.
- Validation: JavaScript syntax passed and the World 3.4 setup/arena-entry cleanup was checked. Browser gameplay has not been independently tested.


## 2026-12-22 — Frostpeak Keep platform layout revision

- Updated Level 12 — Frostpeak Keep from the prior 10-platform export to the user's revised 11-platform export. Preserved every supplied position, dimension, left/right surface height, and visibility flag, including the added platform at X=7190, Y=240.
- Kept the World 3.4 enemy restoration, vulture boss encounter, boss arena cleanup, and boss-approach firepower pickup unchanged.
- Updated the game-script cache key to `20261222-frostpeak-layout2`.
- Validation: JavaScript syntax passed and all 11 Frostpeak platform definitions were verified. Browser gameplay and visual alignment have not been independently tested.


## 2026-12-23 — Level 19 invisible boundary

- Added the supplied Level 19 boundary as a permanent default in the invisible-boundary editor: boundary-1 at X=3130, Y=312, width=231, height=143.
- Existing saved per-device boundary layouts continue to take precedence; the new default loads when Level 19 has no saved boundary layout.
- Updated the invisible-boundary editor cache key to `20261223-level19-boundary1`.
- Validation: editor JavaScript syntax passed and the Level 19 default boundary coordinates were verified. Browser gameplay and visual placement have not been independently tested.


## 2026-12-23 — Revise Level 19 Crystal River platform export

- User supplied a revised Level 19 layout named Crystal River with 12 platforms. Replaced the previous 15-platform World 5.3 / zero-based level-index-18 layout with the exact supplied coordinates, dimensions, left/right surface heights, and visibility flags.
- The revised layout contains four visible platforms and eight invisible platforms. Existing ground collider, platform collision/slope metadata, and gem placement above visible platforms remain in place; the four visible-platform gems are generated by the existing layout loop.
- Changed the Level 19 platform-editor local-storage key to `bazworld-platform-layout-world53-crystalriver-export2`, so a previously saved editor layout does not override the revised default. Other level layouts and editor keys are unchanged.
- Files changed: `game.js` and `index.html`; game-script cache key is `20261223-crystal-river-layout2`.
- Validation: JavaScript syntax parsing passed with `new Function(gameJs)`; static checks confirmed exactly 12 supplied platform records (4 visible, 8 invisible). Browser gameplay and visual alignment have not been tested.
- Game commit: `87ff54eee23896f65195b8707f869a9df1aad046`. Index cache-key commit: `a7aefb8b46c03a3c43add89c95f9ba27b3433117`.
- GitHub Pages deployment status is pending; verify the latest Actions run before describing the update as live.
- Reversible by restoring the previous 15-platform Level 19 block, the previous default editor storage key, and the prior script cache key. No other level was intentionally changed.


## 2026-12-23 — Revise Level 20 Deepstone Vault platform export

- User supplied a revised Level 20 layout named Deepstone Vault with 22 platforms. Replaced the previous World 5.4 / zero-based level-index-19 platform list with the exact supplied 22 records, preserving their order, coordinates, dimensions, left/right surface heights, and visibility flags.
- The new layout contains three visible platforms and 19 invisible platforms. The existing ground collider, platform collision/slope metadata, and gem placement above visible platforms remain in place; the three visible-platform gems are generated by the existing layout loop.
- Kept the World 5.4 giant boar boss, boss arena, level length, and other level gameplay setup unchanged.
- Changed the Level 20 platform-editor local-storage key to `bazworld-platform-layout-world54-deepstonevault-export1`, so an older locally saved editor layout cannot override the new default. Other level layout keys are unchanged.
- Files changed: `game.js` and `index.html`; game-script cache key is `20261223-deepstone-vault-layout1`.
- Validation: JavaScript syntax parsing passed with `new Function(gameJs)`; static checks confirmed exactly 22 supplied records (3 visible, 19 invisible). Browser gameplay and visual alignment have not been tested.
- Game commit: `81a8a381698e08e2eb743c6378b6eeb045816968`. Index cache-key commit: `e61233d17a9dcfefbcd5e1720937e2340a44730c`.
- GitHub Pages deployment status is pending; verify the latest Actions run before describing this update as live.
- Reversible by restoring the previous Deepstone Vault platform block, the prior default editor storage key, and the prior script cache key. The boss and other Level 20 gameplay remain unchanged.

## 2026-12-23 — World 6.1 top-platform exit lock

- User requested that the World 6.1 exit remain locked until Baz reaches the top platform.
- Added a World 6.1-only unlock state. It resets whenever Level 21 (World 6.1) is built and becomes permanently unlocked for that run only when Baz lands on the final/top cloud platform (the last platform in that stage's platform list).
- The World 6.1 exit trigger now requires both the top-platform unlock and reaching the exit horizontally. Reaching the end along the ground runway no longer completes the level. The start instruction explains the requirement, and landing on the top platform displays an unlock message.
- Other World 6 stages and all other levels retain their existing exit conditions.
- Files changed: `game.js` and `index.html`; script cache key is `20261223-world61-top-platform-exit1`.
- Validation: JavaScript syntax parsing passed with `new Function(game)`; source checks confirmed the unlock is reset on level construction, set only by landing on the final platform, and required by the World 6.1 exit condition. Browser gameplay has not been tested.
- Deployment: pending GitHub Pages Actions verification.
- Reversible by removing the World 6.1 unlock state and restoring the generic exit condition for level index 20. No other level's exit logic was intentionally changed.

## 2026-12-23 — World 6.1 no-ground platform route and third-platform double jump

- User requested that World 6.1 (level index 20) have no walkable ground; falling off any platform ends the attempt and requires restarting from the beginning. Baz should start on a dedicated starting platform, and the double-jump pickup should be on the third platform.
- Replaced the World 6.1 continuous ground collider with a raised starting cloud platform at X=0, Y=420, width 245. Baz now spawns at X=70 on that platform with grounded physics enabled. The generated cloud route follows it.
- Removed World 6.1 from the shared ground-floor collision condition. Added a World 6.1 fall-out condition that opens the game-over screen when Baz falls below the camera view; the existing retry/restart action rebuilds the level from its start. The separate World 6.2 fall recovery remains unchanged.
- Moved the double-jump pickup from the old ground position to the centre of platform index 2 (the third platform including the starting platform). Removed the automatic ground-level pickup respawn, since World 6.1 no longer has ground.
- Preserved the top-platform exit unlock added in the previous task. Other stages and levels are unchanged.
- Files changed: `game.js`, `index.html`; cache key: `20261223-world61-platform-fall-reset1`.
- Validation: JavaScript syntax passed with `new Function(game)`; targeted source checks confirmed the raised starter, third-platform pickup, removed ground collision/respawn, and World 6.1-only fall game-over path. Browser gameplay and platform reachability have not been tested.
- Deployment: pending GitHub Pages Actions verification.
- Reversibility: restore the previous World 6.1 ground collider, ground-level pickup and fall behaviour, plus the prior cache key. World 6.2–6.4 and all other levels retain their prior rules.


## 2026-12-23 — World 6.1 flying bird stepping-stone

- User requested a continuously flying bird at the point where the previous double-jump pickup was needed. Baz must jump onto the bird's back and then jump from the bird to the higher cloud; remove the double-jump power-up.
- Removed the World 6.1 double-jump pickup entirely. Added a World 6.1-only animated bird in the gap after the third platform (counting the starting platform). Its back acts as a temporary moving platform; it flies side-to-side across the gap, carries Baz while he stands on it, and allows a normal jump from its back to the next higher cloud.
- Updated the World 6.1 start instruction. Preserved the raised starting platform, no-ground fall/restart rule, top-platform exit unlock, and all other levels.
- Files changed: `game.js`, `index.html`; cache key: `20261223-world61-flying-bird-bridge1`.
- Validation: JavaScript syntax and targeted source checks passed, including removal of the pickup, bird initialization/drawing/collision, and rider carry. The jump input also clears the bird-rider state before Baz launches. Browser gameplay, bird landing, jump-off reachability, and deployment are not yet verified.
- Reversibility: remove the World 6.1 bird state/update/draw/collision code and restore the previous third-platform pickup logic. Other levels are unchanged.

## 2026-12-23 — World 6.1 flying crow bridges

- User requested a crow sprite between cloud platforms whenever a normal jump cannot reach the next cloud. This replaces the earlier single custom-drawn bird bridge.
- World 6.1 now checks each consecutive cloud-platform pair and creates a moving crow bridge when the vertical rise is at least 70 game pixels or the horizontal gap is at least 165 pixels. Each crow uses the existing six-frame crow sprite, flies side-to-side with a small vertical bob, supports Baz on its back, carries him while he rides, and allows a normal jump off the crow. No double-jump power-up is restored.
- Preserved the no-ground fall/restart rule and top-platform exit lock. Other levels are unchanged.
- Files changed: `game.js`, `index.html`; cache key: `20261223-world61-flying-crow-bridges1`.
- Validation: JavaScript syntax passed with `new Function(game)`; static checks confirmed gap-based crow placement, sprite use, landing collision, rider carry, jump release, and removal of the previous single bird. Browser gameplay and actual route reachability have not been tested.
- Deployment: pending GitHub Pages Actions verification.
- Reversible by restoring the previous single-bird World 6.1 state/draw/collision logic and previous cache key. Other levels are unchanged.


## 2026-12-23 — World 6.1 crow bridge height correction

- User clarified that each crow must sit halfway vertically between the two platforms it bridges, so it can replace the otherwise-unreachable double-jump segment. The previous placement formula biased the crow toward the launch platform and could leave it too low relative to the intended midpoint.
- Changed only the World 6.1 crow bridge vertical placement: the crow's collision/back reference is now the average of the launch and landing platform top coordinates, with the existing 14px collision offset accounted for. Horizontal midpoint, flying movement, sprite, rider carry, landing, jump-off, and all other level behaviour remain unchanged.
- Files changed: game.js, index.html; cache key: 20261223-world61-crow-midpoints1.
- Validation: new Function(game) syntax check passed; source check confirmed the midpoint formula. Browser gameplay and actual jump reachability have not been tested.
- Deployment: awaiting GitHub Pages Actions verification.


## 2026-12-23 — Raise all World 6.1 crow bridges by 100px

- User explicitly requested that all World 6.1 stepping-crow bridges be raised by 100 game pixels.
- Changed the shared World 6.1 crow bridge base-height formula from the platform midpoint offset of 14px to 114px above the midpoint. This raises every generated stepping crow by exactly 100 game pixels; the crow sprite's draw offset and its collision/back offset remain unchanged, so the artwork and ride surface move together. No other crow systems or levels are changed.
- Updated the game-script cache key to `20261223-world61-crows-up100px1`.
- Validation: JavaScript syntax passed with `new Function(game)`; source check confirmed the single shared formula was changed. Browser gameplay, crow landing/reachability, and deployment have not yet been verified.
- Game commit: `286f2465ff28d0c3464ce649681ae38d0328238d`. Index commit: `6e065a08433d4b6872b973e8fa64b3f5e59190a1`.
- Deployment: awaiting GitHub Pages Actions verification.
- Reversible by restoring the World 6.1 formula offset from 114px to 14px and restoring the previous script cache key. Other crow systems and levels remain unchanged.


## 2026-12-23 — World 6.1 crow bounce and fixed-height correction

- User clarified the issue is the World 6 birds: the stepping crows in World 6.1 must stay at a fixed world height and provide a reliable surface Baz can bounce from.
- Removed the crows' vertical bob and the redundant second `cameraY` subtraction in their draw position (the scene already applies the vertical camera transform). Their horizontal flight remains.
- Replaced the old stand-and-ride contact with a descending top-surface collision: when Baz crosses the crow's back within its horizontal hitbox, he is positioned on the surface and launched upward with the normal jump impulse. Side/underside contact does not trigger a bounce.
- Scope: World 6.1 stepping crows only. World 6.2–6.4 and all other levels are unchanged.
- Files changed: `game.js`, `index.html`; cache key: `20261223-world61-crow-bounce-hitboxes1`.
- Validation: JavaScript syntax passed with `new Function(game.js)`; targeted source checks confirmed fixed-height update, single camera transform, and descending top-hit bounce. Browser gameplay and Pages deployment still require verification.
- Game commit: `d7b634eb36daf387cd9d5a75d98f3c2bea6db60c`; index commit: `6f74afb67e9b0b6364773a9438fdc4359f8b4de1`.


## 2026-12-23 — Restore World 6.1 third-platform double jump

- User requested reverting World 6.1 to the version before the flying-bird/crow stepping-platform changes.
- Restored `game.js` to the verified pre-bird revision `a647a0754607a14ea1fc6b248b09db03485d57c3`. This restores the double-jump pickup to the third platform and removes the World 6.1 flying bird/stepping-crow systems.
- Preserved the raised starting platform, no-ground fall/restart rule, and top-platform exit unlock. The pre-bird revision comparison showed no intervening gameplay changes outside the bird/crow additions; other levels are retained.
- Updated the script cache key to `20261223-world61-double-jump-restore1`.
- Validation: JavaScript syntax passed with `new Function(game)`; source checks confirm the third-platform double-jump pickup, no bird/crow systems, and preserved World 6.1 fall/restart and top-platform unlock logic. Browser gameplay has not been tested.
- Game commit: `58a0832f79a0ae8451989a376655d1eb525aa937`; index commit: `ce8568a9abb67075412ea6602c6ac9f8fa6ce880`.
- Deployment: awaiting GitHub Pages Actions verification.

## 2026-12-23 — Replace World 6.1 double jump with crow stepping bridges

- User requested removal of World 6.1's double-jump pickup and placement of the existing animated crow sprite in gaps between cloud platforms that cannot be reached with one normal jump. Baz must land on the crow's back and jump onward to the next cloud.
- Removed the World 6.1 third-platform double-jump pickup. Added a World 6.1-only reachability calculation using the normal jump impulse, gravity, and horizontal movement speed. A crow bridge is created only when a direct jump is outside the conservative reach estimate and the two half-jumps are reachable. The bridge is placed at the horizontal and vertical midpoint between the adjacent cloud platforms.
- Added a six-frame animated crow renderer using the existing crow sprite sheet, a fallback drawing, and a matching solid top-surface collision. Landing sets Baz to grounded on the crow so the standard jump control can launch him onward. The bridge is stationary to make its landing surface predictable.
- Preserved the raised starting cloud, falling-off restart rule, top-platform exit unlock, and all non-6.1 level logic. Bridge generation, rendering, collision and debug hitboxes are restricted to World 6.1 (level index 20).
- Files changed: `game.js`, `index.html`, `PROJECT_HISTORY.md`. Script cache key: `20261223-world61-crow-bridges3`.
- Validation: JavaScript syntax parsed with `new Function(game)`; source assertions passed for pickup removal, World 6.1 scoping, sprite animation, collision surface, exit unlock and fall/restart. No browser gameplay test was performed; actual placement and landing behaviour still require in-game verification.
- Reversal: restore the prior third-platform double-jump pickup and remove the bridge state, generation, rendering, collision and debug-hitbox blocks; restore the previous script cache key.


## 2026-12-23 — World 6.1 patrolling stompable crows

- User requested removal of the World 6.1 double-jump pickup and replacement of the stationary crow stepping bridges with animated hazard crows that patrol horizontally in cloud gaps Baz cannot cross with one normal jump. Baz must land on a crow from above to eliminate it and bounce onward; side/underside contact remains harmful.
- Updated only World 6.1 setup: removed any blue/double-jump pickup and cleared power-ups; the double-jump action and recharge are explicitly disabled in level index 20. The other World 6 levels retain their existing power-up and crow mechanics.
- Replaced stationary crow bridge records with animated patrol records placed midway between adjacent platforms only when a direct jump is outside the conservative reach estimate and each half-gap remains jumpable. Each crow patrols within the gap at a fixed vertical height.
- Updated World 6.1 collision so a descending top hit eliminates the crow and launches Baz with the normal jump impulse; side/underside overlap damages Baz. Crow sprites use the existing six-frame `crow.png` sheet with a procedural fallback. Updated the level instructions to explain the stomp-and-bounce route.
- Files changed: `game.js`, `index.html`. Script cache key: `20261223-world61-patrol-crows1`.
- Validation: JavaScript syntax parsed with `new Function(game.js)`; targeted source assertions passed for pickup removal, patrol bounds/update, top-hit elimination and bounce, side-contact damage, World 6.1-only double-jump disablement, and cache busting. No browser/device gameplay test or GitHub Pages deployment verification has been performed.
- Game commit: 196b939e0cf647a1d9a9e71633d2a6946571aa9c; index commit: 1b7f5da1a21d1b2fe3a9d1b8d9ce598b03f0f289.
- Outstanding: test each World 6.1 gap in the deployed browser, confirm patrol crows are visible and jumpable on mobile, tune patrol ranges/speeds if needed, and verify the latest Pages deployment run succeeds.


## 2026-12-23 — World 6.1 crow underside collision follow-up

- Follow-up source review found that the first patrol-crow side-contact check was nested inside the descending-landing branch. Added an explicit rising-player overlap check so hitting a living crow from below or the side is also harmful; descending top stomps still eliminate the crow and bounce Baz.
- Scope: World 6.1 patrol crows only. No other levels changed.
- JavaScript syntax passed with `new Function(game.js)`. No browser/device gameplay test or deployment verification has been performed.
- Game commit: 034b9d0d757af1ac1f62d5f26ebf17ca0dd2a1b7; index cache key: `20261223-world61-patrol-crows2`, commit: 65c8009380e99ec1a66664db196efc67979cc1a6.

## 2026-12-24 — Foreground editor repository-only image import

- User explicitly limited this change to the foreground editor and requested that its import action use images from the BAZWORLD repository only.
- Replaced the foreground editor's device file-picker/FileReader import with a repository image picker. It reads image paths from the public repository's Git tree on `main`, lists available PNG/JPEG/GIF/WebP/SVG files, and imports the selected asset directly from `raw.githubusercontent.com`. No local-device file import remains in the foreground editor.
- The change is isolated to `foreground-editor.js` plus its script cache key in `index.html`. No sprite editor, platform editor, gameplay, or other editor code was changed.
- Validation: JavaScript syntax parsing passed with `new Function`; source checks confirmed the old file input is removed at runtime, the repository picker uses the BAZWORLD Git tree, and the import action uses the selected repository path. Browser/mobile interaction and deployment are pending.
- Deployment: not yet verified; check the latest GitHub Pages Actions run before asking the user to test.


## 2026-12-24 — Exact seaweed layout added to World 7.1 (level 25)

- User supplied a five-image foreground export for level 25 and instructed that those images be added to that level. Added the five entries exactly as supplied: IDs/names, world X/Y coordinates, widths/heights, and each image source URL/query string are preserved.
- Level 25 is zero-based index 24. Its built-in foreground layout now contains only the five supplied seaweed placements. The old three-image default for level 25 is replaced; the three-image defaults for levels 26–28 (World 7.2–7.4) are unchanged.
- Changed only `foreground-editor.js` for the level-25 layout and its local-storage key, plus the matching foreground-editor cache key in `index.html`. A new level-25-specific storage key prevents an older device-saved layout from duplicating or overriding the supplied five-image default. The general foreground rendering order is unchanged, so these images continue to render in front of Baz.
- Validation: `new Function(foregroundEditorJs)` syntax check passed; source assertions confirmed all five supplied coordinate/size combinations. Browser/mobile visual verification has not been performed.
- Commits: foreground editor `cd9a2d1a30ca6cf5dd5d6c0b2901545e4be7c70c`; index/cache key `456b15c33b674f49943cf78c359abed12f62b124`.
- Deployment: pending GitHub Actions verification.
- Scope: no other level layouts, game logic, sprite/platform editors, or boss-scene code were changed.


## 2026-12-24 — Apply ordered seaweed layout across World 7

- User requested that the same five seaweed placements from level 25 be added in the same order to every level in World 7.
- Applied the five supplied X/Y coordinates, widths/heights, and image sources in the same order to level indices 24–27 (levels 25–28 / World 7.1–7.4). Each level receives its own unique image IDs.
- Kept the placements within the supplied coordinate range; no extra placements were added in the level 7.4 boss arena. Boss/gameplay code was not modified.
- Changed only `foreground-editor.js`, its cache key in `index.html`, and this history entry. Other worlds and editor systems are unchanged.
- Validation: JavaScript syntax passed; source checks confirmed the World 7 level-index range and all five supplied coordinate/size combinations. Browser/mobile visual verification has not been performed.
- Commits: foreground editor `6189b8c767e68712b2817654a78e7f2da2b062f6`; index/cache key `eb352afaf21b5b37574a3eecdd2fd50ed1a3e6b9`.
- Deployment: pending GitHub Actions verification.


## 2026-12-24 — World 8.1 opening Lisa and windmill dialogue

- User requested that World 8.1 begin with Lisa at the same opening position/interaction as World 1.1, but with a new five-line exchange about the large rodent being seen in the windmill.
- Added the dialogue in this order: Lisa: “The large rodent has been seen in the windmill.”; Baz: “I'm on my way there now.”; Lisa: “Be careful. I think he has got larger.”; Baz: “I'll be careful.”; Lisa: “Good luck Baz. I’ll see you later.” Lisa then automatically walks off.
- Reused the existing Lisa sprite, speech bubble, nearby interaction button, and walk-off animation. World 1.1's original six-step conversation is preserved. Lisa is initialized at the beginning of level index 28 only; she is hidden in other levels.
- Files changed: `game.js`, `index.html` (script cache key), and `PROJECT_HISTORY.md`.
- Validation: pending source syntax checks and GitHub Pages Actions deployment verification. No live browser/mobile playtest has been performed.
- Scope: World 8.1 opening conversation only; no level layout, windmill scenery, rat encounter, or other gameplay changes.


## 2026-12-24 — World 8.1 Lisa/Baz opening spacing adjustment

- User reported that Baz and Lisa overlapped at the start of World 8.1 and requested roughly two to three times more separation, with Lisa raised by 10 px.
- Explicitly reset Baz to the World 8.1 starting position (x=70, grounded, stationary, camera at zero) so his position cannot carry over from the previous level. Moved Lisa to x=1450, giving approximately 1,380 world pixels between their starting centres; she remains visible as Baz approaches.
- Raised Lisa by 10 px and tied her sprite and speech-bubble anchor to her adjusted Y position. World 1.1 Lisa positioning and dialogue remain unchanged.
- Scope: World 8.1 opening positioning only. No dialogue, scenery, level geometry, or other gameplay changed.
- Validation and deployment: source syntax check and GitHub Pages workflow verification pending.


## 2026-12-24 — World 8.1 Lisa opening interaction correction

- Moved Lisa to the opening area at x=460 (Baz starts at x=260) rather than placing her farther into the level; retained the 10-pixel raised position.
- Matched the Speak button visibility and click eligibility distance at 200 world pixels so Baz can interact as soon as the button appears.
- Kept the five existing World 8.1 dialogue lines. Lisa now remains idle after line five; the sixth Speak press clears the bubble and starts her walk-off.
- World 1.1 dialogue and positioning remain unchanged. Updated the game script cache key.
- Game commit: 7323c61937031bf59cfc1740f37f88319131c688; index commit: 787fe564c4d2079f47b0f843470ab42ff16acca7.
- Source changes committed; deployment status must be verified from the GitHub Actions workflow before reporting the change live.


## 2026-12-24 — World 8.1 final dialogue bubble placement

- Explicitly anchor all World 8.1 dialogue bubbles to Lisa, including the final “Good luck Baz” line, rather than switching the bubble anchor to Baz based on the speaker flag.
- The existing sixth-press handler clears the dialogue text and speaker immediately, then switches Lisa to her leftward walk-off; no additional speech is displayed.
- Updated the game script cache key. Game commit: 3f5255c12258c5c95642ebc13e20d2c220663726; index commit: ecc6e2ddcdc9697e8aa4eaaa86ea8ef8822a6dc9.


## 2026-12-24 — World 8.1 Lisa bubble dismissal latch

- Added a persistent dialogue-hidden flag for World 8.1. The sixth Speak press sets it before Lisa enters her walk-off, and drawing checks the flag so the bubble cannot reappear while she leaves.
- The flag resets only when a level is rebuilt. World 1.1 dialogue behavior is unchanged.
- Updated the game script cache key to `20261224-world81-lisa-bubble4`.


## 2026-12-24 — World 8.1 sixth-press bubble dismissal order

- Keep Lisa's fifth and final speech bubble visible for its full speech duration. When that line finishes, Lisa stays idle and the bubble remains visible.
- On the sixth Speak press, clear and permanently hide that bubble first, then switch Lisa to walking in the same input handler. Her walk-off therefore begins only after the bubble has been dismissed.
- The persistent hidden flag prevents the bubble returning during the walk-off; it resets on level rebuild. Updated cache key to `20261224-world81-lisa-bubble6`.

 
## 2026-12-24 — World 8.1 and 8.2 squirrel wildlife

- User requested ten squirrels in each of World 8.1 and 8.2, using the uploaded six-frame horizontal `squirrel.png` sheet.
- Added five tree squirrels per level that patrol within fixed horizontal ranges and periodically pause on the first sitting frame for 1.25 seconds. Added five ground squirrels per level that continuously hop/run from right to left without pausing, looping ahead when they pass the camera.
- Squirrels are a separate decorative layer, not enemies: they have no collision or damage logic and cannot hurt Baz. The implementation is restricted to level indices 28 and 29.
- Files changed: `game.js`, `index.html` (game-script cache key), and this history entry. Sprite asset already exists as `squirrel.png`.
- Validation: JavaScript syntax passed with `new Function(game.js)`. Targeted source checks passed for the six-frame asset, ten-squirrel setup, tree-squirrel pause timing, continuous ground movement, level-28/29-only scope, per-level reset, and separation from enemy collision. Browser/mobile visual positioning and animation still require user playtesting.
- Commits: game `5a1ac32a519d4f4af6ac3e859a30b8d871f3c1a2`; index `adcf6cbc7ee65e4a85722033875da3dfd94ebe3d`; history `7a770a550a42c10890fe4764e8c39ea3910dc105`.
- Deployment: GitHub Pages Actions run `51492830872` completed successfully for commit `7a770a550a42c10890fe4764e8c39ea3910dc105` on 2026-12-24. Live browser/mobile playtest remains outstanding.
- Reversibility: remove the World 8 squirrel state, setup, update, and draw functions, restore the prior game-script cache key; other levels and gameplay systems remain unchanged.


## 2026-12-24 — One tree squirrel and one ground squirrel in World 8.1–8.3
- User requested one patrolling squirrel and one walking from right to left at the beginning of each of World 8.1, 8.2, and 8.3.
- Added exactly two decorative squirrels per level using the existing six-frame horizontal `squirrel.png` sprite sheet: one tree squirrel patrolling a short fixed range and pausing on its sitting frame, and one ground squirrel continuously moving from right to left and looping back ahead of the camera.
- Restricted setup, update, and rendering to level indices 28, 29, and 30. Squirrels are decorative only and are not enemies or collision hazards.
- Files changed: `game.js`, `index.html` (game-script cache key), and this history entry. No other game systems or levels were changed.
- Validation: JavaScript syntax compilation passed; targeted source checks confirmed two squirrels per target level, all three target levels included, continuous ground movement, tree patrol pauses, and draw/update integration. Browser/mobile visual positioning and animation still require user playtesting.


## 2026-12-24 — Put all World 8.1–8.3 squirrels on the floor
- User requested removal of the tree-height placement, with all squirrels on the floor and every squirrel raised 5px.
- Kept exactly two squirrels per target level: one patrolling on the floor and one continuously walking from right to left. Both now use the same floor baseline (`GROUND-30`), which moves the former ground squirrel up 5px and relocates the former tree squirrel to the floor.
- Restricted changes to the existing World 8.1–8.3 squirrel setup, movement/rendering, game-script cache key, and this history entry. No other levels or systems changed.
- Validation: JavaScript syntax compilation passed; source checks confirmed both squirrel types use the shared floor baseline, the patrol remains a patrol, and the walker continues right-to-left. Visual positioning still requires in-game playtesting.


## 2026-12-24 — Add World 8 squirrels to the sprite editor
- Added the World 8.1–8.3 decorative squirrels to the sprite editor's target list, with their own sprite bounds and clone routing.
- Squirrels can now be selected, moved, copied, pasted, deleted, saved, and exported through the existing sprite editor. Horizontal patrol bounds move with a selected squirrel; its existing movement/animation behavior is otherwise retained.
- Updated the script cache keys so the editor and game changes load together.
- No other levels or sprite types were intentionally changed.


## 2026-12-24 — World 8 squirrels harm Baz on contact only
- Made the World 8.1–8.3 squirrels contact hazards. Touching a squirrel calls the existing player damage handler, including its normal invulnerability and health/power-up behavior.
- Squirrels remain immune to fire shots and stomps: they are not added to the enemy damage/defeat logic.
- Restricted the contact check to level indices 28, 29, and 30. Squirrels remain present and keep their existing movement/animation behavior after contact.
- Updated the game script cache key. No other levels or enemy behavior intentionally changed.


## 2026-12-24 — World 8.1 Lisa sixth-press walk-off

- Restored Lisa's fifth dialogue line, “Good luck Baz.” The sixth Speak press now clears and hides all dialogue bubbles before starting her walk-off.
- Restricted to the World 8.1 opening interaction. World 1.1 dialogue and all other gameplay remain unchanged.
- Updated the game script cache key.


## 2026-12-24 — Update World 8.1 Lisa's third speech line

- Changed only Lisa's third dialogue line to: “be careful, don't hurt the squirrels. They're also scared.”
- Kept the sixth-press bubble dismissal and Lisa walk-off behavior unchanged. No other levels or dialogue were changed.


## 2026-12-24 — Delay World 8.1 running squirrels until Baz leaves the opening screen
- Kept all World 8.1 running squirrels hidden and stationary while the opening camera remains at its starting position during Lisa's conversation.
- They become visible and begin their existing continuous right-to-left movement once Baz advances far enough for the camera to start scrolling. The patrolling squirrels are unchanged.
- World 8.2 and 8.3 squirrel behavior is unchanged. Updated the game-script cache key.
- Validation: pending JavaScript syntax checks and GitHub Pages deployment verification.


## 2026-12-24 — Keep World 8.1 running squirrels off the opening scene
- Tightened the runner start condition: runners remain hidden and stationary until Baz has moved beyond the initial camera-width opening area (`player.x >= VIEW_W`). A small camera scroll no longer starts them during the Lisa scene.
- Patrolling squirrels and World 8.2–8.3 behavior remain unchanged.
- Updated the game-script cache key. Validation and deployment status to be checked.


## 2026-12-24 — Remove the first World 8.1 running squirrel
- Removed only the first runner from World 8.1's runner position list. The remaining five World 8.1 runners, all patrolling squirrels, and World 8.2–8.3 squirrels are unchanged.
- Preserved the delayed start condition for the remaining World 8.1 runners.
- Updated the game-script cache key.

## 2026-12-24 — Reduce World 8 squirrel collision hitboxes
- User reported being hurt while jumping over squirrels because their collision hitboxes were too large.
- Reduced each World 8.1–8.3 squirrel contact rectangle from 84 × 68 pixels (±42 horizontal, ±34 vertical) to 52 × 36 pixels (±26 horizontal, ±18 vertical).
- Changed only the squirrel contact bounds in `game.js`; squirrel sprite dimensions, positions, movement, animation, and all other gameplay remain unchanged. Updated the game-script cache key in `index.html`.
- Validation: JavaScript syntax and targeted hitbox/cache-key assertions to be checked before deployment verification. No live gameplay test has been performed.

## 2026-12-24 — Keep Lisa conversation bubbles anchored to Lisa

- User clarified that an unfinished Lisa conversation's speech bubble must remain with Lisa even when Baz runs away through the level.
- Corrected the bubble's horizontal and vertical anchor to use Lisa's world position for both Lisa and Baz dialogue lines. The bubble no longer uses Baz's position while Baz is speaking.
- Applies to the existing Lisa conversations in World 1.1 and World 8.1; dialogue text, timing, interaction, and Lisa's movement are otherwise unchanged.
- Updated the game-script cache key.
- Validation and GitHub Pages deployment verification pending.

## 2026-12-24 — Expand World 8.2 squirrel patrols
- Expanded World 8.2 to exactly 15 squirrels: six floor patrollers, six continuous right-to-left floor runners, and three additional patrollers sitting on existing invisible platforms.
- The three elevated squirrels use existing platforms at x=1970, x=3225, and x=5340; no new platforms are created.
- Kept the World 8.1 delayed runner start condition and all World 8.1 and 8.3 squirrel setups unchanged. Existing squirrel collision behavior and sprite-editor integration are retained.
- Files changed: `game.js`, `index.html` (game-script cache key), and this history entry.
- Validation: source checks and GitHub Pages deployment verification pending; visual playtesting remains outstanding.


## 2026-12-24 — Add three squirrels to existing World 8.3 invisible platforms

- Added exactly three additional World 8.3 squirrels, each patrolling an existing invisible platform in Nightfall Bridge. They are placed on the existing platforms centred near x=545, x=1787.5, and x=3125; patrol limits remain within each platform's edges.
- No platforms were created or moved. The existing World 8.3 floor patroller, right-to-left runner, hedgehogs, ravens, collision behaviour, and sprite-editor integration are retained. World 8.1 and 8.2 are unchanged.
- Updated game.js and the index.html game-script cache key. Game commit: dde893da7a4b8061890581b783875528dfbd28b6; index commit: 73c2961668970ba61eed1bcc1bd13871be3af071.
- Validation: JavaScript syntax compilation and targeted checks passed for exactly three added squirrels, existing platform positions, no platform creation, cache key, and preservation of the original World 8.3 floor squirrels. No browser/device playtest has been performed.
- GitHub Pages deployment verification is pending; do not describe the change as live until the Actions deployment succeeds.


## 2026-12-24 — Set World 8.3 default Nightfall Bridge platform coordinates
- User supplied the complete platform export and clarified it applies to World 8.3 only (level index 30), not World 8.4.
- Replaced the World 8.3 default invisible platform list with all 25 supplied entries, preserving each X/Y, width, 18px height, and left/right surface heights. The continuous ground platform remains unchanged.
- Bumped the World 8.3 platform editor storage key from export2 to export3 so an older locally saved layout cannot override the new defaults. Updated the game script cache key.
- No other level's platform layout, squirrels, enemies, or gameplay was intentionally changed.
- Validation and deployment: pending syntax/source checks and GitHub Pages Actions verification. No browser/device playtest performed.

## 2026-12-24 — Set World 8.4 default The Last Beacon platform coordinates

- User confirmed the supplied level 32 export is for World 8.4 only.
- Replaced World 8.4's 23 raised-platform defaults with the 24 supplied platforms, preserving each X/Y, width, 18px height, left/right surface heights, and visible/invisible flag exactly. The existing two floor sections and their gap remain unchanged.
- The final supplied visible platform at x=3165, y=300 is included; the invisible platform at x=3170, y=380 is also included.
- Bumped the World 8.4 platform editor storage key to export2 so an older saved layout cannot override the new defaults. Updated the game script cache key.
- No other world's platform layout, squirrels, enemies, or gameplay was intentionally changed.
- Validation: JavaScript syntax compilation passed; source assertions confirmed 24 supplied platforms, seven invisible platforms, the final visible platform, and the World 8.4-only index guard. No browser/device playtest has been performed.
- Deployment: pending GitHub Actions verification.


## 2026-12-24 — Add supplied tree image to World 8.2

- Added the supplied `tree.png` foreground image to level index 29 (World 8.2) at exactly x=6796, y=17, width=607, height=501, using the supplied repository image URL.
- No platforms, squirrels, other foreground images, or gameplay logic were changed. Existing locally saved foreground additions continue to load.
- Updated the foreground editor script cache key.
- Commits: foreground editor 138bb6040af8d221de61aa75e7966f089cb2bde8; index 48ec9c9c43bbdfa40f08d1e380d55e24e6d16d5a.
- Validation: source placement and level-index checks are pending; no browser/mobile visual test has been performed. GitHub Pages deployment must be checked before reporting the image live.


## 2026-12-24 — Add 100 gold coins and optional large 10 coins to every level

- Added a default reward setup to all 32 levels: it ensures at least 100 ordinary gold coins (value 1) per level, counting existing ordinary gold coins before adding only the shortfall.
- Ensures at least two large red 10-point coins per level. Where raised platforms exist, these are placed well above separated raised platforms; otherwise they are placed high above the route as optional collectibles. They are not required to complete any level.
- Swimming stages receive their additional ordinary gold coins distributed through the water column.
- The reward setup runs after each level's existing layout is built and saved platform layout is applied, so level restarts do not duplicate the default coins. Existing green/blue/20-point coins and other level content are retained.
- Files changed: game.js and index.html (game-script cache key). Final game commit: 5e7bd4032b9c4f5322f3a79e07caf666defc41e4; final index commit: 740dbd2f02aefdb361c24c9bc7c965064bd9fed1. A follow-up guard ensures levels that already contain two large 10-point coins do not receive extras.
- Validation: JavaScript syntax passed. Per-level runtime counts and visual placement still require browser/mobile playtesting. GitHub Pages deployment must be verified before describing the change as live.


## 2026-12-24 — Restore a heart for every 50 cumulative gold coins

- Added a gold-coin counter that accumulates across level changes during the game session. Each 50 gold-coin points restores one lost heart automatically; Baz remains capped at three hearts.
- Large 10-point and 20-point gold coins contribute their displayed point value. Green and blue special coins do not count toward this gold-coin reward.
- Removed the old World 7-only score-triggered heart-pickup spawn from the coin collection path so it cannot double-award hearts alongside the new automatic rule. Existing heart UI and damage behavior are retained.
- Files changed: game.js and index.html (game-script cache key). Game commit: 1493dbcd3e3c879315b0a72038c872477d9e93a1; index commit: 5e5ab20eb6ef6f12a1b17bd366ff44775b54b1ac.
- Validation: source-level checks confirm both coin-collection paths call the shared reward function and the three-heart cap is enforced. Browser/mobile gameplay testing and GitHub Pages deployment verification are still required.


## 2026-12-24 — Grouped coins and five-life system

- Every level now has exactly 50 ordinary gold coins arranged in twelve spaced groups using sizes of three, four, and five. Existing special green/blue coins and high-value bonus coins are preserved.
- Every level retains at least two optional red 10-point bonus coins. World 6.1 places its two red coins above separate platforms around the middle of the climb. World 6.2 places its two red coins above separate fixed platforms midway up the vertical climb.
- Baz starts a new game with five lives. Each life contains three hearts. Losing all three hearts consumes one life and restarts the current level with three hearts. Losing the fifth life shows a whole-game restart option that returns to the opening level and resets the five-life and cumulative coin-heart counters.
- Hearts earned from every 50 cumulative gold-coin points remain capped at three hearts; the five-life count is shown beside the heart display.
- World 6.1 falling from the cloud route now consumes a life and restarts that level. World 6.2's existing fall-to-start-platform behavior remains unchanged.
- Updated the game script cache key. No platforms, enemies, or level routes were changed by this update.

- Final follow-up: the five-life HUD now updates immediately when a life is consumed, including the final game-over state. Final game source commit: `c82ea5ab16897596f5e6d04edf47d149ed0856c4`; cache key: `not found`.

- Coin-cluster refinement: the 50 ordinary coins are split into four groups of five, six groups of four, and two groups of three. Final group-placement source commit: `9b95d542283f490cc7d2d9b57aa7c46feb7100c3`.
 
## 2026-12-24 — Replace the world selection list with an original overworld map

- Reworked the existing world-map screen into an original eight-island overworld presentation, using a blue sea, winding dotted route, themed island colours, and distinct stage markers. The visual direction uses broad retro-console overworld conventions without copying the Super Mario World map, artwork, icons, names, or route layout.
- Kept the existing eight world groups, all 32 level buttons, their current level selection, and the existing level-start click handlers. No level data, unlock logic, gameplay, enemies, platforms, or collectibles were changed.
- Updated the map heading/instructions and bumped the stylesheet cache key in index.html.
- Validation: source replacements and map CSS selectors were checked. No browser/mobile visual playtest has been performed; GitHub Pages deployment must be checked before reporting the new map as live.


## 2026-12-24 — Save completed levels on the overworld map

- Disabled temporary all-level test access. The map now enables only stages that have actually been completed; locked stages cannot be selected from the map.
- The first stage remains playable from the existing Start button on a fresh game. Completing a stage records its level index in browser local storage, and a world is marked complete on the map once all four of its stages have been completed.
- On a later visit, the game opens directly on the map when saved completion data exists. Selecting a completed stage replays it; normal in-game progression to the next stage remains unchanged.
- Updated the map instructions and game-script cache key. No level layouts, enemies, collectibles, or gameplay mechanics were changed.
- Validation: JavaScript syntax compilation passed. Browser/mobile persistence and map interaction still require playtesting.


## 2026-12-24 — 2.5D winding world maps with Baz walking between level blocks

- User clarified the map design: use a Super Mario Bros. 3-style overworld concept with winding pathways leading to raised blocks, each block representing one level; the map should feel more three-dimensional and show Baz walking along the route. Bonus levels were optional, not required.
- Replaced the four flat level buttons with four raised, shaded level blocks positioned along a winding path on a themed world scene. Each block displays its world-stage number, level name, and completion/lock state. Completed blocks remain selectable for replay; unfinished blocks remain locked and the existing ENTER WORLD action starts the next unfinished level.
- Added Baz's existing eight-frame Bazz3.png sprite to the map and animate him along the path from the last completed block toward the next level block when the map is opened. The existing per-world, four-level progression and completion-saving logic is retained.
- Added distinct scene colours for the eight worlds and updated the map instructions and README description. No bonus levels were added because no separate bonus-stage content or level definitions exist yet.
- Files changed: game.js, style.css, index.html, README.md, and this history entry.
- Validation: pending JavaScript syntax check, source checks, and GitHub Pages Actions verification. No browser/mobile visual playtest has been performed. Check map layout and Baz sprite animation on a phone in landscape after deployment.
- Scope: map presentation only; no level layouts, gameplay, unlock rules, saved progress, controls, enemies, platforms, or collectibles were intentionally changed.
- Reversibility: revert the map-rendering function, appended map CSS, cache-key/copy changes, and this history entry. Existing completion records and per-world progression remain compatible.


## 2026-12-24 — Show the winding map between levels

- Follow-up clarification to the 2.5D map implementation: after each completed level, show that world's map and have Baz walk along the route from the completed block to the next level block. The map for the next world appears after the fourth level is completed.
- Updated the existing finish run-off transition so levels 1–3 of each world open the same world's map before the next level starts; completing level 4 opens the next world's map. The existing World 6.4 special transition is retained.
- Baz now animates along the path from the previous completed block to the next unfinished block. On a new world map, he walks in from the map entrance to the first block. The ENTER WORLD button starts the next unfinished level; completed blocks remain available for replay and unfinished blocks remain locked.
- No level content, gameplay physics, saved completion data, or coin/life rules were changed.
- Validation: full game.js syntax compilation and targeted source checks passed. Browser/mobile visual playtest and GitHub Pages deployment verification are pending.
- Files changed: game.js and index.html (game script cache key), plus this history entry.

## 2026-12-24 — 2.5D overworld implementation status and deployment

- Final implementation commits: game map rendering/progression 652ed0e6bc6798752ded0645f06dce594bd05168 and follow-up per-level map transition/walker movement af525b04a76c34253aafb4ba4e5037e52174b627; CSS map scene 14db95dc90928a6f9a46883eaeb07cf171ef1095 and specificity correction 585e47f390e30d0d38a1ccb6746aa791fbab1676; HTML cache/instruction commits 5f7c737bd46f078f5fb7c511037506fc21ef3f7a, 2370d9f492ff2ea0cd22b51ba17463e03791c94d, and d6edab182a6871ccb0995d9486ca49bb663d624e; README c4455f1ea79a74822c5baea0eaeaffea229cfb51.
- Full current game.js syntax compilation passed after the final game change. Targeted checks confirmed the four map nodes, completed-level replay, locked unfinished nodes, per-level map interstitial, and retained World 6.4 special transition.
- GitHub Pages workflow run 51636201859 (run #1824), for history commit 1879fc0658929abebbc59d2efef17410f4a908c4, completed successfully. The Deploy site step succeeded.
- Live phone/browser visual testing has not been performed. The user should inspect the map in landscape and check that Baz's sprite animation follows the path correctly.
- No bonus levels were added; these remain optional future content, not represented by non-functional blocks.
## 2026-12-24 — One grand overworld with eight towns

- User requested all eight worlds on one large, spread-out map rather than separate per-world maps or a vertical list. Each world should look like its own town/region, with travel between them along winding, diagonal routes.
- Replaced the single-world map renderer with one continuous landscape containing eight themed town areas arranged in a broad winding route. Each town contains its four raised level blocks, with the existing completion/lock/replay states preserved.
- Drew a connected route through all 32 level blocks and added Baz's existing walking sprite to animate from the last completed block to the next unfinished block, including travel between towns.
- The map is a large scrollable landscape on smaller screens. No bonus levels or changes to gameplay, level layouts, or completion rules were added.
- Syntax validation passed for the full game.js source and the new map renderer. Deployment and device visual testing pending.
- Files changed: game.js, style.css, index.html, README.md, and this history entry.

## 2026-12-24 — Retire the level editors and add an overworld coordinate editor

- User confirmed that browser-only adjustments made through the old level editors may be discarded; the game source and committed level content are to remain.
- Removed the four separate editor script includes (foreground, invisible-boundary, sprite, and coin editors). Hid the old platform/editor launchers and toolbars so the old editing controls are no longer presented during play. Existing game-level source, built-in level layouts, world themes, progression, enemies, coins, and gameplay rules are not intentionally changed.
- Added a dedicated overworld map editor. It provides draggable coordinate pins for all 32 level markers and eight world positions, numeric X/Y editing, save-to-browser, and JSON export. Map coordinates use the source map's 1193 × 526 coordinate space.
- The map editor is separate from level gameplay and does not change the map's completion/unlock logic.
- Implementation and deployment verification: pending.


- Follow-up implementation record: deleted the four retired editor source files from the repository after removing their script includes. The legacy editor markup remains hidden as inert compatibility markup for existing game initialisation references; no old editor controls are visible in play.
- The new map editor was corrected to support selecting locked as well as completed level pins while editing, to prevent accidental level starts during map editing, and to initialise correctly if the game automatically opens the map on page load.
- Final implementation commits: index be7d68dd9b567fc91e407514567066faeea66f33; map CSS 65788228daa7544cd58375ff73262d463f6f8bc6; map render hook a8ddf4d6fd6f5309a088a1cb323ab3a99ef9e33; map editor file b353b331380254f22413d7dfe77faac513422139; editor guard 0e06a9226decc2129273eab5d1f8bffc4a1c8775; map editor follow-up cc8b5f354bc4f181e929538bffb458c6af952783; retired editor file deletions a81d35b1008f758b76f0b1c128dfc49d72e0fbcf, cbabbcc8f33e1be868eb2a379c2a209b2b586323, 36b004b6c1b989971779406a9ff2cd426a158f5e, and bc11605301c0cf3399e89c00c6c5690192296ba2.
- Validation: JavaScript syntax checks for game.js and map-editor.js passed. Source checks confirmed the four old script includes are gone, the new map editor is loaded, and the map-render event hook and retired-editor hiding styles are present. No browser/device interaction test has been performed.
- GitHub Pages deployment: workflow run 51645281394 was queued for the then-current push. Re-check the latest run after this history update; do not report deployment success until confirmed.


## 2026-12-25 — Open directly on the world map

- User requested removal of the opening splash screen so the first screen shown on launch is the existing world map.
- Updated the startup sequence in `game.js`: initialise the existing level state, keep gameplay paused, apply the existing full-screen map presentation class, hide the opening splash overlay, and immediately render the map at the first unfinished level. The existing level markers, unlock/progress data, Baz movement, and level-entry button remain in use.
- Updated the `game.js` cache key in `index.html` so browsers request the new startup code.
- Files changed: `game.js`, `index.html`, and this history entry. Game commit: `3971978f2b169f1fdd22a4b8ce28e549f1156624`; index commit: `eff0a7b639b50e0ed90cfe34d97f55763c027c58`.
- Validation: source-level replacement guards confirmed the intended startup block and cache key were present before editing. No browser/mobile runtime test has been performed. GitHub Pages deployment must be verified before reporting the change as live.
- Reversibility: restore the previous startup block in `game.js` and prior script cache key in `index.html`; no level progression or saved completion data was changed.


## 2026-12-25 — Uploaded splash image opens the world map

- User requested the repository image `splash.jpg` as the first screen shown before the game, with a tap/click anywhere opening the existing full-screen world map.
- Added a full-viewport splash image overlay using the existing uploaded `splash.jpg` asset. The splash accepts touch, mouse, and keyboard activation; the first activation dismisses it and opens the map at the first unfinished world.
- Kept the game paused behind the splash and retained the existing world-map renderer, progression state, and full-screen layout. No level or save data was changed.
- Updated the CSS and game script cache keys in `index.html`.
- Files changed: `index.html`, `style.css`, `game.js`, and this history entry. Browser/mobile runtime testing and deployment verification are pending.


## 2026-12-25 — Animate the rotate-to-landscape prompt

- User requested a small animated icon that communicates turning the phone to landscape whenever the device is in portrait mode.
- Replaced the static rotate glyph with a simple phone outline that repeatedly rotates from portrait to landscape within the existing rotate prompt. The prompt remains limited to portrait mobile orientation, and reduced-motion preferences receive a static landscape phone icon.
- Updated the stylesheet cache key. No gameplay, splash, map, or progression behaviour was changed.
- Files changed: `style.css`, `index.html`, and this history entry. Syntax and deployment verification pending.


## 2026-12-25 — Show orientation prompt before the splash

- Corrected the portrait-orientation overlay selector so the existing animated “ROTATE TO PLAY” prompt is displayed above the opening splash image. The prompt appears first on portrait mobile screens and disappears in landscape, revealing the splash image; tapping the splash continues to open the world map as before.
- Updated the stylesheet cache key in index.html. No splash artwork, map, gameplay, or progression code was changed.
- Files changed: style.css and index.html. Deployment verification pending.


## 2026-12-25 — Request native fullscreen on the game surface

- Changed the splash-screen activation to request the browser Fullscreen API on the game shell itself, rather than the document root. This lets compatible mobile browsers hide their address/navigation controls when the user taps the splash.
- Kept the existing CSS full-viewport fallback for browsers that deny native fullscreen. No splash artwork, rotate prompt, map, gameplay, or progression logic was changed.
- Updated the game script cache key. Runtime testing on the user's Android browser is still required to confirm the browser grants fullscreen.


## 2026-12-25 — Restore the original native fullscreen target

- Reverted the fullscreen request target to `document.documentElement`, matching the implementation used before the splash screen was introduced and before the recent attempted fix.
- The splash tap still calls `enterFullscreen()` directly from its pointer event. This restores the original fullscreen request path without changing map or gameplay behaviour.


## 2026-12-25 — Replace rotate prompt with First Splash artwork

- User requested the uploaded repository image `first splash.jpg` in place of the animated “ROTATE TO PLAY” prompt.
- The portrait flow now displays that artwork; rotating to landscape reveals the existing `splash.jpg`, and tapping it continues into the existing world map flow.
- Kept the existing orientation gate and splash-tap/fullscreen handling. No gameplay, map, level, or progression code was changed.
- Files changed: style.css and index.html. Deployment and mobile visual verification pending.


## 2026-12-25 — Completed-level indicators and path-constrained map joystick

- User requested a clear visual distinction for completed levels and a joystick to move Baz around the world map, with the Start button following the selected level. The joystick was clarified as four-directional but constrained to the winding level path; directional input follows the connected path rather than allowing free movement.
- Strengthened completed-level markers with a bright green ring, white/green outer halo, and visible check mark.
- Added a four-way on-screen map joystick. Each direction moves Baz only to an immediately adjacent completed level when that path segment points in the requested direction. It cannot select locked or unfinished levels. The Start button continues to identify the level Baz reaches; it remains disabled while Baz is travelling.
- Preserved the existing automatic walk to the next unfinished level after level completion and the existing marker-tap selection behaviour.
- Files changed: `game.js`, `style.css`, `index.html`, and this history entry. Updated asset cache keys.
- Validation: JavaScript syntax compilation passed. No live browser/mobile interaction test has been performed yet. Deployment status pending GitHub Actions verification.
- Reversibility: revert the map joystick and completed-marker CSS additions and restore the previous asset cache keys. No saved progress, level layouts, gameplay controls, or splash/fullscreen code was changed.


## 2026-12-25 — Improve crow and coyote sprite rendering fallbacks

- Updated the World 6 crow renderer and desert coyote renderer to use the existing enemy artwork as a full-image fallback when sprite-sheet frame cropping is unavailable or invalid.
- Removed the coyote's small brown oval placeholder; no generic icon or blob is drawn in its place.
- Kept enemy positions, movement, collision hitboxes, level layouts, and gameplay behaviour unchanged.
- Updated the game script cache key so browsers request the revised JavaScript.
- Validation: repository asset files are present; crow artwork is 998×166 and coyote artwork is 1296×190. Live gameplay testing remains outstanding.


## 2026-12-25 — Star completed levels and restore joystick access to the next level

- Replaced the completed-level ring and check mark with a gold star on each completed map marker.
- Updated the map joystick so Baz can move between completed starred levels and also move forward onto the single next unfinished level. This fixes the dead end after walking backwards from the next level; completion records remain unchanged when moving around the map.
- Made the map joystick controls visually unobtrusive: no visible direction arrows, button faces, or pressed/disabled highlights, with the touch area at 50% opacity. Kept its existing position.
- Updated the game and stylesheet cache keys. No level completion data, level layouts, or gameplay mechanics were changed.
- Validation and deployment verification pending.


## 2026-12-25 — Refresh map progress and joystick assets

- Investigated the report that completed levels had no stars and Baz could not walk back to completed levels. The map renderer derives both the gold-star markers and backward travel candidates from the same `completedLevels` set; the current source includes the required completion-save calls and the backward-path candidate logic.
- Found that `index.html` still referenced the `20261225-map-stars1` cache keys even though the map game and stylesheet had been updated in later commits. This could leave the browser using an older cached version of the map code and styling.
- Bumped both the `game.js` and `style.css` cache keys to `20261225-map-stars2` so the current map implementation is requested. No gameplay, completion records, level data, or joystick logic was changed in this cache-refresh pass.
- Validation: confirmed both asset references use the new key and the current map source contains completion persistence, gold-star marker text, and backward movement candidates. Live mobile behaviour still requires confirmation. GitHub Pages deployment status pending.

## 2026-12-25 — Replace the overworld map buttons with a proper thumbstick

- User approved replacing the four separate invisible directional buttons with one circular, touch-sensitive joystick.
- Replaced the four-button grid in `game.js` with a single circular control. Pressing or dragging anywhere on the pad determines the intended direction, moves Baz to the adjacent connected completed/next level, and moves the central thumb visually. The route restrictions, completed-level data, star markers, and Start button selection remain unchanged. Arrow keys also work when the thumbstick has keyboard focus.
- Replaced the old four-button CSS with a circular pad and central thumb. Kept the control at the lower-left of the map and retained 50% opacity. No level, enemy, platform, or gameplay code was changed.
- Updated the game and stylesheet query keys in `index.html` to `20261225-map-thumbstick1`.
- Validation: full `game.js` syntax compilation passed using `new Function(game.js)`; exact replacement checks passed for the joystick code, CSS, and cache key. No browser or physical-device test has been performed.
- Commits: game `6f7fdc696cb83d745b2f829aff6b8e5119396cdc`; stylesheet `293887d7135cafb8ae1bc495af1f744836df5b51`; HTML/cache key `c1313a0fac7cd347f0d4a2eced5355c86347b04c`.
- GitHub Pages deployment: pending verification. Do not describe the new joystick as live until the latest Actions run's Deploy site step succeeds.
- Reversibility: restore the previous four directional button block and its CSS, and revert the two asset query keys. Level data, progress storage, map route, and gameplay remain unchanged.


## 2026-12-25 — Undo the failed overworld thumbstick

- User tested the deployed circular thumbstick and reported that it did not move Baz forward and that unwanted extra markers appeared on the map.
- Reverted only the circular thumbstick implementation in `game.js` and its CSS in `style.css` to the prior four-direction map control. Restored the prior `20261225-map-stars2` asset keys in `index.html` so the browser requests the restored code and styles.
- No gameplay, level layouts, saved completion data, stars/progression logic, splash, or fullscreen code was intentionally changed. The reported marker issue still needs separate investigation if it remains after this restoration.
- User device retest and GitHub Pages deployment verification are pending.


## 2026-12-25 — Remove the overworld map joystick

- User requested removal of the map joystick because Baz already walks automatically to the next level after completion. The user wants to tap a level marker to send Baz back to that completed level.
- Removed the map joystick element and its four-direction movement handlers from the map renderer. Kept automatic walking to the next unfinished level, clickable completed-level markers, Baz's route animation, the level-entry button, and all completion/lock/star logic.
- Removed only the map-joystick styling. Updated the game and stylesheet cache keys in index.html.
- No gameplay controls, level content, progress records, or gameplay mechanics were changed.
- Validation: pending JavaScript syntax check, source checks, and GitHub Pages deployment verification. User device testing is still required.



## 2026-12-25 — Draw completed-level stars independently on the overworld

- User suggested that completion stars may have been attached to invisible level markers rather than drawn visibly on the map. Inspection confirmed that the map editor hid every level-marker button outside edit mode and overwrote each marker's star text with its numeric level label.
- Changed `map-editor.js` so completed-level stars are separate `.map-completion-star` elements, positioned directly on the map independently of the clickable level markers. Stars remain visible when map editing is off and follow their corresponding level coordinates when a pin is moved in the editor.
- Kept invisible marker buttons for level selection; they are no longer hidden outside editor mode, but remain visually transparent. Cleared their text so the star artwork is not dependent on them.
- Added dedicated star styling in `style.css` and updated the game/style asset cache key in `index.html` to `20261225-map-visible-stars1`.
- Files changed: `map-editor.js`, `style.css`, `index.html`, and this history entry. No gameplay, saved completion records, unlock rules, level layouts, or joystick state was changed.
- Validation: source-level checks and syntax validation pending. Browser/mobile visual testing pending. Deployment must be verified in GitHub Actions before reporting the fix as live.



## 2026-12-25 — Keep map hit areas invisible and restore replay selection

- User reported the level hit-area buttons became visible as large markers, and completed levels could not be selected for replay.
- Root cause: `map-editor.js` disabled every level marker and removed pointer events whenever map editing was off. This overrode the enabled state set by `game.js` for completed levels and the next playable level, preventing taps from reaching the existing replay handler.
- Changed the map editor to preserve each marker's original disabled/locked state outside editing mode. Completed levels and the current target remain clickable; locked levels remain disabled. Map markers remain invisible and do not display their own text, borders, backgrounds, or pulse effects.
- Completion stars remain separate visible map elements. The stars are not hit areas and do not interfere with taps.
- Updated both stylesheet and map-editor script cache keys. No joystick or gameplay logic changed.


## 2026-12-25 — Back up the working map and stabilise repeated level travel

- Created rollback branch `rollback/map-navigation-before-repeat-selection-fix` from the previously deployed map state before making this change. The branch preserves the working stars, invisible markers, and replay selection implementation.
- Corrected interrupted map travel: when another level is selected while Baz is still moving, the map now estimates Baz's visible position, snaps the internal route position to the nearest level marker, and starts the new journey from that marker. This prevents the route index from becoming out of sync with Baz's displayed position after repeated selections.
- Added a separate pulsing green ring around the next unlocked level. Completed levels retain their gold stars; the ring is only shown for the current playable level and does not cover or intercept its invisible hit area.
- No gameplay, level layouts, completion records, unlock rules, or controls were changed.
- Validation and deployment verification pending. User retest required, especially repeated travel between 1.1, 1.2, and 1.3.


## 2026-12-25 — Restore map replay travel and soften the ready-level marker

- User reported that Baz could no longer walk back to completed starred levels after the interrupted-travel adjustment.
- Removed only the new nearest-marker position-reconciliation block from `walkToLevel`, restoring the previously deployed map travel function from rollback point `rollback/map-navigation-before-repeat-selection-fix`. Completed-level marker selection, stars, the map editor's invisible hit areas, and the existing level progression rules remain unchanged.
- Replaced the large pulsing green ready-level ring with a smaller, static pastel-yellow ring. It remains separate from the invisible clickable marker.
- Updated the game and stylesheet cache keys. No level content, saved completion data, or gameplay controls were changed.
- Validation and GitHub Pages deployment verification pending. User testing is required to confirm replay navigation.


## 2026-12-25 — Keep Lisa dialogue bubbles attached to Lisa in Worlds 1 and 8

- User requested that every Lisa/Baz conversation bubble remain with Lisa, including when Baz walks away before the dialogue cycle finishes. The bubble should disappear normally when the conversation cycle is explicitly completed.
- Removed the bubble's horizontal screen-edge clamping and kept its speech tail centred on Lisa's screen position. This prevents the bubble from appearing detached at the edge of the screen when the camera follows Baz away from Lisa.
- Applied the shared Lisa bubble renderer to both World 1.1 (level index 0) and World 8.1 (level index 28). Existing dialogue text, timing, Speak interaction, and final dismissal behaviour are unchanged.
- Updated the game script cache key to `20261225-lisa-bubble-anchor1`.
- Validation: source-level replacement checks passed; JavaScript syntax and GitHub Pages deployment verification pending. User device testing is required.
- Reversibility: restore the prior horizontal clamp and prior game.js cache key. No level layouts, saved progress, enemies, or other dialogue sequences were changed.


## 2026-12-25 — Prevent map travel requests being lost as Baz arrives

- Investigated the user's APK recording and the report that completed-level taps sometimes need repeating. The invisible level buttons are receiving touch input; the map click handler updates the selected level and requests travel.
- Found a narrow end-of-travel race in the movement loop: it could finish its final destination check and begin clearing its moving state just as a new tap changed the destination. That request could be left unapplied until another tap.
- Kept the existing route, marker positions, single Map Baz image, movement speed, and level-selection rules. Added a one-frame final destination check so a request arriving as a journey ends is picked up before the movement handler closes.
- Updated the game script cache key. No other files or game behaviour were intentionally changed.
- Validation: exact source replacement and cache-key checks passed. JavaScript syntax, device retest, and deployment verification pending.


## 2026-12-25 — Add temporary map input and movement diagnostics

- Created and verified rollback branch `rollback/2026-12-25-before-map-input-diagnostics` at commit `2cbb16a1639fd17e8397c9194a004b83326f7942` before editing.
- Added capture-phase pointerdown/click diagnostics for the map Back/level-entry control and level markers, using a monotonic tap sequence and recording target, disabled state, aria-disabled, computed pointer-events, and listener source.
- Added marker creation, decoration, position, state mutation, re-render, and listener-rebinding logs in `game.js` and `map-editor.js`, including marker IDs and call stacks/reasons.
- Added movement-entry/queued and transition/timer completion diagnostics with move sequence, associated tap sequence, node positions, active timer/transition IDs, and transitionend status.
- No movement timing, CSS duration, marker state, progression rule, or gameplay logic was intentionally changed. Diagnostics only; no device reproduction or console-log collection has yet been performed.
- Temporary instrumentation is reversible by restoring `game.js`, `map-editor.js`, and `index.html` from the rollback branch and removing this history entry.


## 2026-12-25 — Put temporary map diagnostics on the map screen

- User explained that browser-console logs cannot be collected on their phone and asked for a temporary test directly on the map.
- Added a compact on-map diagnostic panel that mirrors the existing input and movement diagnostic events, displays tap/movement sequence counts, and reports uncaught JavaScript errors and unhandled promise rejections in red.
- The panel asks the user to tap a completed level to walk Baz backwards and report the exact error text if one appears. It also shows the latest input and movement events if no error occurs.
- Kept the existing diagnostic instrumentation and its console output. No gameplay rules, marker state transitions, CSS movement durations, or movement logic were changed.
- Files changed: `game.js`, `map-editor.js`, `style.css`, `index.html`, and this history entry. Cache keys updated to `20261225-map-onscreen-test1`.
- Rollback branch created before editing: `rollback/2026-12-25-before-onscreen-map-test`, based on `8a85df7783a9c08d434bf110c38e92da4127a1de`.
- Validation: JavaScript syntax checks passed using `new Function` for `game.js` and `map-editor.js`. GitHub Pages deployment verification pending. User has not yet tested the on-screen panel.
- Reversibility: remove the temporary diagnostic panel and restore the previous diagnostic logging/cache keys; no map travel or level progression behaviour was intentionally changed.


## 2026-12-25 — Make the temporary map diagnostic report copyable

- Created rollback branch `rollback/2026-12-25-before-diagnostics-copy` at the previously deployed commit `727c6d2a3cc9cea10767ba84cedfc54200e190d0` before editing.
- Added a **COPY DIAGNOSTICS** button to the temporary map panel. It collects the recent diagnostic event records (including map-editor marker lifecycle events) and attempts the browser clipboard API when tapped.
- If clipboard access is unavailable or rejected, the panel displays the complete report in a selectable text area with instructions to long-press, select all, and copy it manually on mobile.
- Kept the on-screen recent-event display and existing diagnostic capture. No gameplay rules, marker state transitions, movement logic, or CSS movement durations were changed.
- Updated game/style cache keys to `20261225-map-copy-diagnostics1`.
- Validation and GitHub Pages deployment verification pending. User should not retest until deployment succeeds.
- Reversibility: restore `game.js`, `style.css`, and `index.html` from the rollback branch and remove this entry.


## 2026-12-25 — Temporarily require a double-tap to select a map level

- User requested a controlled test: change map level selection to require two taps on the same available level marker, then later change it back to a single tap for comparison. This is a temporary diagnostic behaviour, not a rollback.
- First tap on an available marker records the pending level and does not move Baz. A second tap on that same marker within 700 ms selects the level and starts the existing walk-to-level behaviour. Tapping a different marker starts a new first-tap sequence.
- Updated the game script cache key to `20261225-map-double-tap-test1`. No movement logic, marker states, level progression rules, or gameplay controls were changed.
- Created safety branch `rollback/2026-12-25-before-map-double-tap-test` at the prior deployed source commit `b580a717e3c457cd5b32f424d186d4c6d49f30cd`.
- Validation: JavaScript syntax check passed. Deployment and user retest pending.
- Next comparison requested: after the user tests the double-tap version, change the same marker handler back to single-tap selection (do not roll back the rest of the project).


## 2026-12-25 — Temporarily require three rapid taps to select a map level

- User proposed a three-tap test after the double-tap test still required four rapid physical taps to make Baz move.
- Changed only the available-level marker selection test: three taps on the same marker within the existing 700 ms window now trigger the existing selection and walk behaviour. The first two taps only increment the temporary test count.
- Updated the game script cache key to `20261225-map-triple-tap-test1`.
- Created safety branch `rollback/2026-12-25-before-map-triple-tap-test` at the pre-test main commit `20e35d78ed2c96dc0e618ca724d03ddd2fead84e`.
- No movement logic, marker state transitions, level progression rules, or gameplay controls were changed.
- Deployment and user retest pending.


## 2026-12-25 — Restore single-tap map level selection for comparison

- User reported that three rapid taps reliably make Baz travel to the selected map area. User suggested that an accidental-touch prevention feature on a phone or tablet might be filtering some taps; this is a hypothesis, not yet confirmed.
- Replaced the temporary three-tap requirement with the original single-tap behaviour: one click on an available level marker immediately selects that level and calls the existing `walkToLevel(index)` function.
- Kept the temporary on-screen diagnostics and copy button in place. Added a diagnostic event when a single tap is accepted. No movement timing, route logic, marker state, progression rules, or other controls were changed.
- Updated the game script cache key to `20261225-map-single-tap-test1`.
- Created safety branch `rollback/2026-12-25-before-map-single-tap-test` at the pre-change commit `9d949abedd910a5ad699363ebcbd2f90b2b13d65`.
- Validation and deployment verification pending; user retest is required to compare single-tap behaviour with the successful three-tap test.


## 2026-12-25 — Temporary coordinate-based map selection test

- User approved a temporary, undoable test to remove the 32 level-marker buttons from normal map view and use their saved map coordinates as hit-test locations instead.
- The map now listens for a tap on the map scene, converts the tap to the saved 1193 × 526 coordinate space, and selects the nearest available level only when the tap falls inside that level's coordinate hit area. Locked levels remain unselectable. Existing level coordinates and Baz's walking route are unchanged.
- Level marker buttons are created only while the map editor is open so the user can still move the saved positions. The editor continues to save the 32 level coordinates and eight world coordinates using its existing storage key.
- Created safety branch `rollback/2026-12-25-before-coordinate-hit-test` at pre-change commit `7e6aae2e5e48c0faea7cde1a92fcdf0f57d48ff1`.
- Temporary test only; do not make permanent until the user confirms that single taps work. Reversal: restore `game.js`, `map-editor.js`, `style.css`, and the script/style cache keys from the safety branch.
- Validation: `game.js` and `map-editor.js` passed JavaScript syntax compilation. GitHub Actions deployment run #1988 (ID `51797758368`) completed successfully for source commit `500390fc99937c77ddb577d1505f50722f34f5ca`. User device testing is pending.


## Firepower absorbs one hit — 25 December 2026

- User requested that when BAZ has firepower and takes damage, he loses the firepower only, not a heart as well.
- Updated the shared damage handler so firepower is consumed first and does not also remove double-jump if both abilities are active. When firepower is absent, the existing double-jump protection is consumed as before; when neither protection is active, a heart is lost as before.
- Routed crow contact through the same damage handler, so crows now respect the firepower shield instead of bypassing it and directly removing a heart.
- Kept the existing knockback, invulnerability window, firepower replacement pickups in boss arenas, and ordinary heart-loss behaviour unchanged.
- JavaScript syntax validation and GitHub Pages deployment must be checked before calling this live; user playtesting is still required.
- Reversible using the safety branch `rollback/2026-12-25-before-firepower-shield-fix` or by reverting the game and index commits.


## Remove double-jump pickups from every level — 25 December 2026

- User requested that no level contain a double-jump power-up.
- Removed the blue double-jump pickup from the opening level of World 6 and removed the blue double-jump coin generated halfway through the levels that used that shared stage layout.
- Searched the current game source for all double-jump pickup references; these were the two pickup-generation locations. The double-jump movement code and unrelated pickups remain unchanged; this request removes the pickups, not a broader gameplay mechanic rewrite.
- Created safety branch `rollback/2026-12-25-before-remove-double-jump-pickups` at source commit `737598cd94592fefeaa848f0983d97c28062d5bd`.
- Updated the game cache key. JavaScript syntax validation and deployment status must be checked before calling this live.
- Reversal: restore `game.js` and `index.html` from the safety branch.


## 2026-12-25 — Remove the on-map input tester

- User requested removal of the temporary map input tester panel.
- Removed the on-map tester panel, its event list/copy button/report UI, and its dedicated CSS. Existing movement and map-editor diagnostic logging remains; no map selection, walking, marker, progression, or gameplay behaviour was intentionally changed.
- Updated the game and stylesheet cache keys to `20261225-remove-map-input-tester1` so mobile browsers request the cleaned files.
- Created safety branch `rollback/2026-12-25-before-remove-map-input-tester` at pre-change commit `5fefd8f281980b2dea18cf877d73085c8d5ccd05`.
- Commits: game `0b96ee4477437067e818fff492e4b05d7b53d487`; stylesheet `1f75fde82663504690e974e0a833f3dfbf41be6d`; index/cache keys `c966488637d88e10700f8b5c656af44714d2536c`.
- Validation: JavaScript syntax compilation passed; tester panel and CSS absence verified; existing movement diagnostic logging remains. GitHub Pages deployment verification pending.
- Reversal: restore `game.js`, `style.css`, and `index.html` from the safety branch.


## 2026-12-25 — Enlarge gameplay hearts and lives count

- User requested larger, icon-style three-heart display and a larger white lives count in the gameplay HUD.
- Updated only the HUD rendering: each of the three heart slots is an individually styled full/empty heart icon; the remaining lives count is displayed separately in larger white text.
- Added responsive sizing for mobile and phone-fullscreen layouts. Health, damage, coin recovery, and lives rules are unchanged.
- Created safety branch `rollback/2026-12-25-before-larger-heart-hud` at pre-change commit `ff5ae4b5ebb81f24b406f896c8ea02c6134d2f4b`.
- Validation: JavaScript syntax check passed; deployment pending. User visual testing pending.
- Reversal: restore `game.js`, `style.css`, and `index.html` from the safety branch.

## 2026-12-25 — Add one-up collectibles for every 100 gold coins

- Every 100 cumulative gold coins earns exactly one extra-life collectible for the next level. Coin values are counted at face value, so 10-coin and 20-coin pickups contribute 10 and 20 respectively.
- Earned one-ups are queued until Baz enters a different level, then placed on a reachable platform or the ground. Multiple 100-coin milestones earned in one level produce the corresponding number of one-ups in the next level.
- Touching a one-up adds one to the lives counter, capped at five. Collectibles remain in the current scene if Baz loses a life and restarts that same level, so they cannot be duplicated or lost by a same-level restart.
- Kept the existing 50-coin heart-restoration mechanic, three-heart limit, and all other gameplay rules unchanged.
- Validation: JavaScript syntax compilation passed; deployment and mobile playtesting pending.
- Reversal: restore `game.js` and `index.html` from `rollback/2026-12-25-before-100-coin-oneups`.

## 2026-12-25 — Let shots hit the wasp's body

- Slightly widened the regular wasp projectile hitbox and centred its vertical hit area on the wasp body, so shots no longer need to land near the head.
- This changes projectile-to-wasp detection only. The wasp's contact/damage collision, movement, flight path, and stomp interaction are unchanged; the Wasp Queen boss and other enemies are unchanged.
- Created safety branch `rollback/2026-12-25-before-wasp-shot-hitbox` before editing.
- Validation: `game.js` JavaScript syntax compilation passed; GitHub Pages deployment and playtesting pending.
- Reversal: restore `game.js` and `index.html` from the safety branch.


## 2026-12-25 — Show cumulative coins in the gameplay HUD

- User asked to keep the existing per-level coin count unchanged and add a separate cumulative total on the right side of the HUD, so the 100-coin extra-life milestones are easy to see.
- Added a dedicated TOTAL COINS display. It increments by the face value of each collected gold coin across level transitions, while the existing per-level counter continues to reset and display its original level total.
- The cumulative display resets only when the player chooses to restart the whole game; ordinary level changes and lost-life restarts do not reset it. The existing 100-coin one-up milestone logic is unchanged.
- Created rollback branch `rollback/2026-12-25-before-total-coin-counter` at pre-change commit `afcd5ec77ce144a3d2de816ac95c5cb10c7e3edb`.
- Validation: JavaScript syntax compilation passed. Deployment and mobile visual testing pending.


## 2026-12-25 — Remove remaining double-jump pickups and add the World 4.4 rock-monster objective

- Removed the remaining blue double-jump coin placements from the World 4 levels, including the opening coin placements on levels 4.1, 4.2, and 4.4 and the generated bonus placement used across World 4. No level now generates a blue double-jump pickup. The double-jump movement code is left untouched; no gameplay ability or other pickup was changed.
- Added an opening instruction splash when entering World 4.4 (Thornroot Hall). It pauses gameplay until START LEVEL is tapped and tells the player to eliminate every rock monster to unlock the exit.
- World 4.4's exit now remains locked while any w4RockFloor or w4RockPlatform enemy is alive. Bats are not part of this requirement. Once all rock monsters are defeated, the exit unlocks and the player can complete the level by reaching it.
- Created rollback branch rollback/2026-12-25-before-world44-rock-monster-objective at pre-change commit 760ea0ece7b0668783f6e1c33c1ace2b5a46a010.
- Validation: JavaScript syntax compilation passed; generated blue pickup placements reduced from 4 to 0. Deployment and mobile playtesting pending.


## 2026-12-25 — Make World 4.4 objective fully reachable and add monster countdown

- User reported that the first ground rock monster could walk off the level, one high platform monster was difficult to reach, and a red ten-point coin was unreachable. Bounded all six ground rock patrols to short patrol ranges so they reverse rather than leaving the level. Added a stepping platform below the high rock-monster route and a separate small shelf beneath the high red coin; positioned Thornroot Hall's red ten-point coins over those reachable shelves.
- Added a separate counter immediately below the HUD, visible only in World 4.4. It starts at 12 and updates to show the number of live rock monsters remaining after each elimination, down to zero. The existing exit-unlock condition remains based on all 12 rock monsters being defeated.
- Created rollback branch `rollback/2026-12-25-before-world44-accessibility-countdown` at `40f924d7be6b1b542d679633f858d96102049f16`.
- Validation: `game.js` passed JavaScript syntax compilation in the editing runtime. Deployment and mobile playtesting pending.
- Commits: game `8a6dbbe890d3f743f69abc5da611a29ec303a8af`; index `7e99ba71952b75b54e09e81bdb34c1f36f79f6fc`; stylesheet `09593fad8d636eb2195475d54bd1505fc11f8d5b`.


## 2026-12-25 — Fix invisible crow hazards in World 6.2

- User reported being hit by something invisible while climbing World 6.2. Inspection found that World 6.2 creates ten active large crow hazards. The crow renderer was suppressing any crow at or beyond `goal.x - 450`, a visual cutoff intended for exit areas; World 6.2's goal is on the same single-screen climb, so most of its crows were hidden while their collision checks remained active. This caused visible hitboxes/invisible hazards.
- Changed only the crow rendering cutoff so World 6.2 draws its active crows even inside that exit-side region. Collision, crow count, movement, damage, platform layout, and other levels are unchanged. Existing sprite-sheet fallback continues to draw a visible crow if the image has not loaded.
- Created rollback branch `rollback/2026-12-25-before-world62-crow-visibility-fix` at pre-change main commit `ca5282a74fdb1a1963a03b6683db806f2ef17f50`.
- Validation: `game.js` passed JavaScript syntax compilation; deployment and device testing pending.


## 2026-12-25 — Keep World 6.2 crow hits from dropping Baz to the start

- User clarified that World 6.2 crow contact should cost one heart, not send Baz to the bottom of the vertical climb. The shared damage handler previously moved Baz to a fixed world Y position (`300`) after a hit; on this vertical level that position is unrelated to the current camera height and could trigger the fall/reset behaviour.
- Added a World 6.2-only damage response: retain Baz's current position, apply a short upward recoil and invulnerability window, and reduce one heart when no damage-absorbing power-up is active. Existing firepower/double-jump hit absorption remains respected. Other levels retain their existing damage response.
- Created rollback branch `rollback/2026-12-25-before-world62-crow-damage-fix` at the pre-change main commit `77b5a96b009d8a7db016a64c0d15af95224ee266`.
- Validation: source change is limited to the World 6.2 branch in `hurt()`; syntax check and deployment pending.


## 2026-12-25 — Add a green-coin countdown to World 6.3

- User requested a separate countdown showing how many of the ten required green coins have been collected in World 6.3.
- Added a dedicated counter immediately below the HUD. It starts at 0/10, updates as each green coin is collected, and remains visible during the balloon route. It is hidden in all other levels.
- Kept the existing green-coin collection, landing restriction, and exit requirement unchanged; this is a display-only addition.
- Created rollback branch `rollback/2026-12-25-before-world63-green-coin-counter` at pre-change main commit `776b40e8e9a6c9c7265a80f37c79f439ee30d74d`.
- JavaScript syntax and deployment verification pending.


## 2026-12-25 — Force-refresh World 6.3 green-coin counter assets

- User reported the World 6.3 green-coin count still did not appear after the earlier deployment. Inspection confirmed the counter element, update logic, and CSS were present, but `index.html` still referenced older cache keys for both `game.js` and `style.css`. Browsers could therefore continue using stale assets without the counter.
- Updated both asset query strings to `20261225-world63-green-counter2` so the deployed page requests the current JavaScript and stylesheet. No gameplay or counter logic was changed.
- Created rollback branch `rollback/2026-12-25-before-world63-cache-fix` at pre-change main commit `523304d8a5ce9f5889cbd2ffde98d188644cd589`.
- Deployment and mobile verification pending.


## 2026-12-25 — Replace World 6.3 numeric countdown with ten green coin icons

- User clarified that the World 6.3 indicator should be ten green coin icons arranged as two rows of five, not a numeric countdown.
- Replaced the text counter with ten individually styled green coin icons. As each green coin is collected, the corresponding icon is hidden, leaving the remaining icons visible in their original five-and-five positions.
- The indicator remains limited to World 6.3. The existing coin collection tracking, ten-coin exit requirement, and all other gameplay logic remain unchanged.
- Created rollback branch `rollback/2026-12-25-before-world63-green-coin-icons` at pre-change main commit `96471a662c64f903b717c96c42e0a125b4a95eac`.
- Updated JavaScript and stylesheet cache keys to `20261225-world63-green-coin-icons1`.
- Validation and deployment pending.


## 2026-12-25 — Show World 6.3 green-coin progress as filling circles

- User clarified the indicator should be ten empty circles, arranged in two rows of five. Each green coin collected fills one circle green; circles remain visible rather than disappearing.
- Updated the icon styling so uncollected positions are empty outlined circles and collected positions are filled green circles. The existing update logic already marks the first N circles as collected based on the number of green coins taken.
- No coin collection, balloon, landing, or exit logic changed. The ten-coin requirement remains intact.
- Created rollback branch `rollback/2026-12-25-before-world63-filled-circles` at pre-change main commit `03345fa1585f5875789e328fe6132f867f52cc3a`.
- Bumped the stylesheet and game script cache keys to `20261225-world63-filled-circles1`.
- Validation and deployment pending.
## 2026-12-25 — Add a direct windmill-door exit to World 8.3
- Added a World 8.3 exit trigger at the existing end-of-level goal position. Walking up to the end door now completes 8.3 and advances to World 8.4; the old invisible-boundary dependency is no longer required for this transition.
- World 6.4 and all other level exit conditions remain unchanged. The Nightfall Bridge platforms, scenery, enemies, and saved progress are untouched.


## 2026-12-25 — Return to the world map after the World 8.3 doorway

- User approved changing the World 8.3 invisible doorway so it no longer starts World 8.4 automatically.
- When Baz enters the existing World 8.3 invisible boundary, the game now explicitly records level index 30 (World 8.3) as completed and returns to the world map. The existing map progression logic then exposes the next globally incomplete level; the player must select and start 8.4 manually.
- World 8.4's level content, boss, and completion trigger are unchanged. The existing saved completion list is preserved; this change does not reset or manufacture completion records for other levels.
- Updated the game script cache key to `20261225-world83-door-to-map1`.
- Validation: exact transition replacement and JavaScript syntax compilation passed. GitHub Pages deployment and user testing pending.
- Reversibility: restore the previous World 8.3 boundary branch in `update(dt)` and its prior cache key. No level layouts, assets, or unrelated progression rules were changed.


## 2026-12-25 — World 8.4 congratulations screen and Windmill City flag

- After the World 8.4 Rat Boss victory, the congratulations screen remains visible for three seconds, then closes and returns to the world map automatically.
- World 8.4 (level index 31) is explicitly saved as completed before the congratulations screen appears.
- When level 31 is in the saved completion set, the world map displays a flag rising at the World 8.4 / Windmill City map marker. The flag is only shown after World 8.4 is recorded complete.
- Updated game and stylesheet cache keys. No other level progression, level layouts, or assets changed.
- Validation: JavaScript syntax compilation passed. GitHub Pages deployment and in-game visual verification pending.


## 2026-12-25 — World 5.1 invisible-wall visibility and crow damage

- Expanded the World 5.1 boundary visibility check to cover Baz's full rendered sprite, including crouching, so no part of Baz is drawn through the invisible wall.
- Suppressed the separate projectile rendering while Baz is hidden inside a World 5.1 boundary, preventing shots from showing through the tunnel.
- Added World 5.1 crow contact damage using the existing hurt handler. Other worlds and their crow behaviours are unchanged.
- Updated the game script cache key. Validation and deployment verification pending.


## World 6.4 ten-bird objective — 25 December 2026

- Added a World 6.4 objective requiring Baz to hit ten birds before reaching the water.
- Bird hits count when Baz shoots or stomps one of the ten large hazard birds. Background birds do not count.
- If Baz reaches the water before ten hits, he is returned to the top starting platform; already-hit birds remain defeated and the count carries over. The water splash and level completion are allowed once the count reaches ten.
- JavaScript syntax check passed. Requires live gameplay testing on the vertical descent.


## World 6.3 green coin numeric counter — 25 December 2026

- Added a green `0/10` progress label beneath the HUD in World 6.3, above the existing ten-coin icon display.
- The number updates as green coins are collected and reaches `10/10`; existing coin icons continue to fill as before.
- JavaScript syntax check passed.


## World 6.4 bird countdown and enlarged hazard birds — 25 December 2026

- Added a visible remaining-bird counter beneath the HUD, starting at 10 and decreasing by one for each large hazard bird Baz shoots or stomps.
- Enlarged the ten large World 6.4 hazard birds by 30%. Other worlds and background birds are unchanged.
- Updated the game and stylesheet cache keys. JavaScript syntax and live gameplay verification pending.


## World 6.3 large green coin counter visibility — 25 December 2026

- Initialize the World 6.3 counter to `0/10` as soon as the level starts, and clear the ten coin indicators for a fresh run.
- Increase the numeric progress display to large, bright green digits; it counts upward (`0/10` through `10/10`) as green coins are collected.
- In phone fullscreen mode, position the counter above the game canvas so it remains visible beneath the HUD instead of being covered by the fullscreen stage.
- Refresh game and stylesheet cache keys. JavaScript syntax and deployment verification pending.


## World 6 bird collision and progress counter visibility — 25 December 2026

- Corrected the World 6.1–6.4 large-crow stomp test to use the bird's upper collision surface, so a descending landing from above defeats the bird and bounces Baz instead of applying contact damage. Side and underside contact remain damaging.
- Kept the World 6.3 green-coin progress counter (`0/10` through `10/10`) and positioned it above the fullscreen game stage on mobile.
- Positioned the World 6.4 birds-left counter above the fullscreen game stage on mobile, starting at 10 and decreasing as large hazard birds are stomped or shot.
- Refreshed game and stylesheet cache keys. Syntax and live gameplay verification pending.

## World 6.4 bird counter hidden on map — 25 December 2026

- Hide the World 6.4 birds-left counter whenever the world map is opened, so it only appears during World 6.4 gameplay.
- Refresh the game script cache key. No other gameplay or map behaviour changed.

## World 6.4 bird size increase — 25 December 2026

- Increased the World 6.4 large hazard birds by a further 40% on top of their previous 30% enlargement (1.3 × 1.4 = 1.82, or 82% above original size), leaving bird sizes in other stages and worlds unchanged.
- Refreshed the game script cache key.

## World 6.3 compact coin counter — 25 December 2026

- Reduced the green-coin counter and its ten icons on mobile fullscreen.
- Positioned it centrally just below the HUD so it stays clear of the right-side rise/flame touch button.
- Refreshed the stylesheet and game script cache keys. No coin-counting or gameplay logic changed.

## World 6.3 coin counter hidden on map — 25 December 2026

- Hide the green-coin collection counter whenever the world map opens after leaving World 6.3.
- Coin progress display and collection logic during gameplay are unchanged.


## 2026-12-25 — World 8.4 rat boss defeat pose
- Changed the defeated rat boss animation to hold sprite-sheet frame 10 for the full defeat sequence, instead of alternating frames 10 and 11. Celebration duration and congratulations/map transition are unchanged.


## 2026-12-26 — Progressive enemy additions in World 3

- Kept World 3.1 unchanged.
- Added three additional existing scorpion enemies to World 3.2, six to World 3.3, and nine to World 3.4. These are in addition to the original five scorpions and the existing cactus, coyote, and vulture setup.
- The original five scorpions retain their existing placement logic. New scorpions use the existing enemy type, artwork, movement, stomp, and damage behaviour; no new enemy assets or types were introduced.
- World 3.4's existing boss-arena cleanup remains unchanged.
- Updated the game.js cache key to 20261226-world3-enemy-progression1.
- Validation: JavaScript syntax parsing passed. Browser/device gameplay testing and GitHub Pages deployment verification remain pending.
- Scope: World 3 enemy setup and the script cache key only; no other worlds or existing enemy behaviours intentionally changed.


## 2026-12-26 — World 5 bird stomps and World 5.3 red-coin objective

- World 5 flying crows can now be defeated by a descending top-down jump in all four World 5 levels. A successful stomp bounces Baz upward; side contact remains a hazard. This corrects the prior World 5.1-only bird-contact handling.
- World 5.3 (internal level index 18, Crystal River) now has ten red ten-point coins at separate positions above its existing platform route, spanning lower and higher ledges. The existing platform layout and other enemies are unchanged.
- World 5.3 now displays a red-coin counter and the exit remains locked until all ten red coins are collected.
- Added a World 5.3 introductory overlay with a START LEVEL button and instructions to collect all ten red coins. Gameplay pauses until the button is pressed.
- Other World 5 levels, their existing coin rewards, enemies, platforms, and boss behaviour were not intentionally changed.
- Validation: JavaScript syntax parsing passed. Device gameplay and GitHub Pages deployment remain to be verified.


## 2026-12-26 — Add ten-red-coin challenges to Worlds 2.3 and 7.3; remove 100-coin extra lives

- World 2.3 (Frozen Ruins) and World 7.3 (Coral Reef Run) now each contain ten red 10-point coins distributed across raised platforms. The exit remains locked until all ten are collected.
- Added an opening instruction overlay to each level, with a snowy ice-themed design for World 2.3 and an underwater reef theme for World 7.3. Both pause gameplay until START LEVEL is pressed.
- The existing World 5.3 red-coin challenge remains in place. All three levels use the shared red-coin progress counter.
- Kept the normal 50 ordinary gold coins per level and the existing 50 cumulative gold-coin heart-restoration rule.
- Removed the 100 cumulative gold-coin extra-life milestone and its queued 1-UP collectibles.
- Created rollback branch `rollback/2026-12-26-before-world23-world73-red-coins` at the pre-change main commit.
- Validation: JavaScript syntax parsing passed; live gameplay and GitHub Pages deployment verification pending.


## 2026-12-28 — Main-map Bazz3 walking sprite

- Created rollback branch `rollback/2026-12-28-before-baz3-map-walking` at the pre-change main commit `0101d0afc2607a41816a99f21ac6bbf8622262aa`.
- Switched the main-map walker from the single Map Baz image to `Bazz3.png`.
- Frame 1 is used when Baz is stationary. Walking cycles only through frames 2–6; the final two frames are excluded.
- Kept the existing map movement and destination-selection behaviour unchanged.
- Refreshed the stylesheet cache key. Browser/device gameplay verification remains pending.


## 2026-12-28 — Main-map directional Bazz sprite

- Replaced the interim Bazz3 map-walker artwork with the uploaded `map bazz.png` sprite sheet (4 columns × 8 rows).
- Set the stationary pose to column 1, row 2, as specified by the user.
- Select the corresponding directional row from Baz's movement between map nodes; animate across the four columns while walking and return to the stationary pose when he stops.
- Kept map-node movement, level selection, and destination logic unchanged. The existing rollback branch `rollback/2026-12-28-before-baz3-map-walking` remains the pre-change checkpoint.
- Refreshed the game and stylesheet cache keys. Syntax and GitHub Pages deployment verification pending.


## 2026-12-28 — Refine Map Bazz walking cycle

- Keep column 1 as the stationary pose and animate only columns 2–4 during map movement.
- Use three evenly timed walking frames per loop; leave map movement and directional row selection unchanged.
- Refresh the stylesheet cache key. Device gameplay verification remains pending.


## 2026-12-28 — Crop transparent margins around Map Bazz frames

- Kept the original 4-column × 8-row sprite sheet and its four-frame directional walk cycle.
- Preserved the source frame scale and clipped the transparent side margins around the centred character area; constrained the walker display to the source cell's 2:1 aspect ratio.
- Kept the stationary pose, directional row selection, and map movement logic unchanged. Device gameplay verification remains pending.


## 2026-12-28 — Add a return-to-map button to every level

- User requested a **RETURN TO MAP** button on every gameplay level.
- Added one button inside the shared game stage, so it is available across all 32 levels without duplicating level-specific UI.
- The button uses the existing world-map activation path. It opens the existing map and leaves level completion and unlock rules unchanged.
- The button is automatically hidden whenever a start, intro, map, win, or game-over overlay is visible, and during the initial splash screen.
- Updated the stylesheet and game-script cache keys. Created rollback branch `rollback/2026-12-28-before-return-to-map-button` at `c59baa7cbfc9a6e105b57733b5931d137346ad0e`.
- Validation: game.js syntax parsing passed. GitHub Pages deployment check pending; no in-game device test has been performed.


## 2026-12-28 — Keep Baz on the level marker when returning to the map

- Updated the in-level **RETURN TO MAP** action to open the map with Baz placed on the marker matching the level just exited.
- This return path does not send Baz to the saved map location or next unlocked marker.
- Kept the existing completion flow separate: after finishing a level, Baz still starts on the completed marker and follows the existing automatic walk to the next unlocked level.
- Created rollback branch `rollback/2026-12-28-before-map-return-position` at `a0cb0790725a8448a80b160773fd600bcde15115`.
- Validation: JavaScript syntax parsing passed; deployment and in-game behavior checks pending.
