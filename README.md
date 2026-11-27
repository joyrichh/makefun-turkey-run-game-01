# Gobble Dash: The Great Thanksgiving Escape

[![Make.Fun competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Live rank](https://make.fun/badge/turkey-run-game-01/joyrichh/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Live reward](https://make.fun/badge/turkey-run-game-01/joyrichh/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Dinner is served. Just not you.

You are Pip, a little turkey with a big objection to Thanksgiving dinner. Farmer Bram has a carving fork, a very hot oven, and absolutely no respect for your afternoon plans. Run through his farm, slip through the barn, and cross the kitchen to the forest gate.

An original, hand-drawn-in-code Canvas 2D runner. Every leaf, feather, copper pot, dust puff, and sound is generated locally. No libraries, downloads, fonts, audio files, analytics, or persistent storage.

## Play

With Node.js 22.18 or newer, run `node serve.ts` and open **http://localhost:8080**. No installation or build step is needed. The `game/` directory also works on any static HTTP server with JavaScript module support.

Pip runs automatically. Read the corn trails, time your jumps, duck under suspended hay bales, and break Bram's line of sight at a haystack. You begin with three lives and three hides. A collision costs a life and brings Bram closer; running out of lives or filling the farmer-proximity bar ends your escape. Reach the forest gate to win.

### Controls

| Action | Keyboard | Mouse / touch |
| --- | --- | --- |
| Start / continue | Enter | Start / Resume button |
| Jump; press again for a double jump | Space, W, Up arrow | Jump button or click the playfield |
| Slide | S, Down arrow; hold to stay low | Slide button or right-click |
| Hide near a marked haystack | H | Hide button |
| Pause / resume | P or Escape | Pause / Resume button |
| Mute / unmute | M | Sound button |
| Restart | R | Restart button on pause / end screens |

Losing focus pauses a live run. Your best score lasts only until this page is closed or refreshed.

### Three stages

1. **Farmyard** — golden fields, fences, rolling pumpkins, mud, and a farmer who will not take a hint.
2. **Barn** — suspended hay bales, closer obstacles, and falling carving knives. Slide under the bales; jump the low dangers.
3. **Kitchen** — glowing ovens, falling and swinging knives, and the fastest chase. The forest gate waits just past the final counter.

Corn kernels earn **10 points** each. Golden feathers earn **50 points** and a short speed burst that opens a gap. Rare pumpkin-pie slices restore **one life**, up to three. Stage crossings and a successful escape earn bonuses.

## Screenshots and hand-in

The four deterministic screenshot scenes use the same rules as a real run, with an autopilot:

- `/?shot=start&seed=1` — title / cover
- `/?shot=play&seed=1` — farmyard chase
- `/?shot=kitchen&seed=1` — kitchen dangers
- `/?shot=end&seed=1` — successful escape

The scenes stay still for capture; pressing Start, Restart, or a play action takes control. Run `bash tools/capture.sh` on a host that permits a local HTTP listener and headless Chromium to generate the four required JPEGs in `screenshots/`. Capture also needs curl and Python 3 with Pillow; `CHROMIUM_BIN` can override the script's default Playwright Chromium path. The script checks each scene's screen state and the images' format, dimensions, and byte limits; it never substitutes mock images. Browser capture is blocked in the build sandbox used for this session, so these submission images have not yet been produced.

Run `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` to copy the static game and screenshots and write `out/dossier.json` using the unchanged kit library. `main.ts` and `serve.ts` use only Node's standard library.

### Source map

`main.js` owns boot, screens, and the fixed-step loop; `world.js` owns the course and rules; `render.js` draws all art and interactive menus; `input.js` maps keyboard and pointer controls; `audio.js` synthesizes the sounds; `shots.js` steers reproducible captures; `config.js` contains stage tuning and the shared palette.

Created for [Make.Fun's turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01). MIT licensed, © 2026 joyrichh.
