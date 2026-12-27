# Eons

Shape a world, place a people, and watch history happen: a civilization sandbox that runs from cavemen to the 1980s. A three.js game for phone and PC.

## Play

- **On iPhone:** open https://cartparti.github.io/eons/ in Safari, tap Share, then *Add to Home Screen*. It runs full screen and works offline after the first launch.
- **On Android:** open the same link in Chrome, then menu, *Add to Home screen*.
- **On PC:** open the same link in a browser.

Worlds are saved on each device, so the Home Screen app and the claude.ai page keep separate worlds.

## Files

- `index.html`, `css/`: the page and its styles. `js/`: the game, plain ES modules with no build step. `vendor/`: three.js.
- `js/sim.js` and the modules it loads are the simulation; `js/render.js` draws it; `js/main.js` is the interface.
- `sw.js`: the offline cache. Raise `VERSION` on every release so phones fetch the new files, and list any new file in `FILES`.
