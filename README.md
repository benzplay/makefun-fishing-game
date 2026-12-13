# Emberwater Ledger — one day, one rod, every fish counted

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/benzplay/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/benzplay/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entered in the make.fun bounty [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

A complete fishing game that runs offline in a desktop browser from static
files. You fish one day at a time on Emberwater Lake: aim, charge the cast,
read the bobber's nibbles, hook on the dive, then fight the fish against a
line-tension meter — ease off when it surges or the line snaps. Every catch
is counted and priced in today's ledger; sell the creel at the dockside
shop and spend the coin on stronger rods and rarer bait.

## How to play

- **Mouse** aims, **hold SPACE / mouse** charges the cast, release to throw
- **↑ / ↓** sets bait depth while waiting; **Q** reels the bait back in
- When the bobber dives (**BITE!**), press **SPACE / click** to hook
- **Hold** to reel, **release** when the fish surges — red tension snaps line
- **1 / 2 / 3** move between Old Dock, Reed Beds and Deep Rocks
- **B** opens the shop (sell creel, buy rod/bait), **L** toggles the ledger

Eight species patrol their own depth bands — copper minnows up top, mud
catfish and the old sturgeon down deep, lantern koi and the gilded carp if
the bait and the hour are right. Dawn and dusk bite hardest; night belongs
to the bottom-dwellers. The day ends with the ledger closing on what it
was worth.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. No network, no build step,
no dependencies — canvas art and synthesized WebAudio only.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output and
writes `dossier.json` with `vendor/makefun-game.ts` from the kit.

## Layout

- `game/src/config.js` — species, spots, rods, bait, day phases
- `game/src/fish-ai.js` — patrols, bait interest, fight behaviour
- `game/src/game-state.js` — cast → bite → fight → ledger state machine
- `game/src/render-scene.js` — sky, water, dock, angler, line, particles
- `game/src/render-fish.js` — each species drawn as itself
- `game/src/render-hud.js` — top bar, ledger, tension, shop, catch card
- `game/src/audio.js` — synthesized water, reel and fanfares
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover&seed=7`)

MIT licensed. Original art, names and sounds throughout.
