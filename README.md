# BAZWORLD

**Eight Worlds — an original 32-level platform adventure.**

BAZWORLD is a side-scrolling platform game built around responsive movement, jumping, collectible gems, roaming enemies, projectile combat, and long-form levels. Its structure takes inspiration from the straightforward progression of early home-console platform adventures while keeping its own characters, world, mechanics, art direction, names, and sound identity.

## Play

Public game: https://bazzarn123-coder.github.io/Bazz-world/

The game uses plain HTML, CSS, and JavaScript. To run locally, open \`index.html\` in a modern browser or run:

\`\`\`bash
python -m http.server 8000
\`\`\`

Then open http://localhost:8000.

## Adventure structure

- **8 themed worlds, 4 levels per world — 32 levels total.**
- Levels are substantially longer than the original prototype, with extended routes, platform sequences, gaps, raised paths, enemies, gems, and a finish flag.
- Each world has its own palette and environment.
- Completing a level unlocks the next one.
- The world map shows all 32 stages and which are unlocked.
- Progress is saved locally in the browser.
- Each level ends at its own flag; the eight-world journey concludes at the final beacon.

## Worlds

1. Lost Meadows
2. Frostbound Expanse
3. Frostpeak Ridge
4. Whispering Woods
5. Crystal Caverns
6. Cloudbreak Isles
7. Emberfall Peaks
8. Nightfall Citadel

## Controls

- **A / D** or **Left / Right arrows** — move
- **Space**, **W**, or **Up arrow** — jump
- **F** or **X** — fire a projectile
- **R** — restart the current level
- **Escape** — open the world map
- **Touch controls** — hold movement, jump, and fire simultaneously

## Current features

- Original 2D Canvas side-scrolling game
- Long levels with scrolling camera and vertical tracking
- Eight themed worlds and 32 sequential stages
- World map with locked/unlocked stage buttons
- Browser-local progress saving
- Jumping, gravity, platform collisions, gaps, gems, roaming enemies
- Projectile combat
- Three lives per level and flag-grab completion
- Keyboard and multi-touch mobile controls
- Responsive landscape layout

## Technology

- HTML5 Canvas
- JavaScript
- CSS

All characters, names, level designs, art, audio, and story elements should remain original. BAZWORLD is an original project inspired by broad platform-game conventions, not a recreation of a particular existing game.

## Project links

- [Play guide](PLAY.md)
- [Project conversation history](PROJECT_HISTORY.md)

## Instructions for every future ChatGPT conversation

**At the start of every new conversation about BAZWORLD, read `PROJECT_HISTORY.md` in full before replying, planning work, or changing any files.** It is the project's persistent handover and source of truth. It records what the user requested, decisions made, what was actually changed, relevant commits, tests, deployment status, outstanding tasks, and which changes are reversible or have been superseded. Do not ask the user to repeat information already recorded there. Before editing, inspect the current relevant files and recent commits. After every meaningful development session, update `PROJECT_HISTORY.md`, clearly separating completed work from plans and recording checks, playtests, deployment status, and rollback/reversal notes. Preserve this instruction in the README.

## Change authorization

Do not change, edit, commit, or deploy any project code or files unless the user explicitly asks for a specific change. Until that instruction is given, leave the project untouched. Do not make unsolicited fixes, improvements, refactors, or other modifications.
