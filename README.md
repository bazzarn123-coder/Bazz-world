# BAZWORLD

**The Lost Meadows — an original 2D platform adventure.**

BAZWORLD is a side-scrolling platform game prototype built around responsive movement, jumping, collectible gems, roaming enemies, and a level-ending flag. It takes inspiration from the broad 2D platform-adventure genre while using its own character design, world, mechanics, and visual identity.

## Play locally

The game uses plain HTML, CSS, and JavaScript. You can open `index.html` directly in a modern browser, or run a local server:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Controls

- **A / D** or **Left / Right arrows** — move
- **Space**, **W**, or **Up arrow** — jump
- **R** — restart the level
- **Touch controls** — on-screen movement and jump buttons on supported mobile devices

## Current prototype

- 2D side-scrolling camera and original meadow environment
- Custom-drawn hero character and animated gem collectibles
- Platform jumping, gravity, and landing collisions
- Roaming enemies that can be avoided or jumped on
- Three lives, gem counter, and level completion objective
- Keyboard and mobile touch controls
- Start, win, and retry screens

## Next development milestones

1. Add a second level with a distinct biome and new platform challenges.
2. Add checkpoints, moving platforms, hidden areas, and secret rewards.
3. Refine hero animation and add original sound effects and music.
4. Add more enemy types, boss encounters, and a level map.
5. Add saved progress, controller support, and accessibility options.

## Technology

- HTML5 Canvas
- JavaScript
- CSS

All characters, names, level designs, art, audio, and story elements should remain original. BAZWORLD is an original project inspired by the broad side-scrolling platform genre, not a recreation of an existing game.

## Project links

- [Play guide](PLAY.md) — quick local launch and instructions for enabling the public game shortcut.
- [Project conversation history](PROJECT_HISTORY.md) — persistent handover for future development chats.

## Instructions for future ChatGPT development chats

**Before answering questions about BAZWORLD or making any repository changes, read `PROJECT_HISTORY.md` in full.** Treat it as the project's persistent conversation history and handover. It records the decisions, completed work, current state, and next steps so the user does not need to repeat the background. Also review the relevant current source files before editing them. After each meaningful development milestone, update `PROJECT_HISTORY.md` so the handover stays current.
