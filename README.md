# Lamp & Tide

[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click adventure: a lighthouse keeper, one painted harbor scene, hotspots, dialogue and an inventory. Entry for [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000) on make.fun.

## Play

Serve the game folder with any static server, or run `node serve.ts` and open http://localhost:8080.

Click to walk and interact. Click an inventory item to select it, then click a hotspot to use it. Arrow keys move, E interacts with the nearest hotspot, 1-3 select inventory items.

## Walkthrough

Pick up the oil can, fill the lamp, take the brass key the light reveals, unlock the lamp-room door, and light the lamp to win.

## Build

`node main.ts` copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.

MIT License.
