# THE MIDNIGHT BAKERY ON BRAMBLE LANE: keep the starter alive, fire the deck oven, and escape before the market bell

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/AstraNex325/midnight-bakery-bramble-lane-escape-room/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/AstraNex325/midnight-bakery-bramble-lane-escape-room/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

An escape room on [make.fun](https://make.fun). You are the night baker's
apprentice on Bramble Lane, sealed in at 2 a.m. when the street door's new
smart lock chirps shut and the master baker is stuck across the river. The
market bell rings at dawn and 200 loaves are promised.

## The night

- **One place, one job:** the bake room in a single frame — deck oven, bench,
  starter crock, smart-locked street door — plus the cold store, the office
  nook and the flour loft.
- **Three locks, chain-gated:** the cold-store padlock (brass key from the
  stuck drawer), the street-door smart-lock keypad (the code is the recipe
  ratios plus the chalk tally, hidden in plain sight), and the flour-loft
  hatch dial (three numbers etched on the oven thermometer, lit by its heat).
- **A visible puzzle chain:** ten interlocked nodes on the HUD chain map —
  scraper, drawer key, padlock, feed the starter, recipe code, keypad, fuel
  choice, fire the oven, hatch dial, dawn choice.
- **Pressure you can see:** dough proof, oven temperature, starter health and
  the market-bell clock, all as gauges. The dough over-proofs if you dawdle.
- **A priced choice:** burn the last oak faggots to fire the oven fast (the
  starter crock overheats) or lay a slow coal fire (the dough races). Then
  choose your dawn: climb out of the loft hatch with the starter jar, or stay
  and bake the 200 loaves till the bell. Two endings, plus the over-proofed
  fail state.

## Play

Static files, no build step, no network. Serve `game/` with any static HTTP
server and open `game/index.html` in a desktop browser:

```
node serve.ts
```

Click the glowing hotspots, use the keypad and hatch dial panels, check the
clue journal, ask for a hint. Keys `1`–`4` switch rooms, `H` hints, `J`
opens the journal. Progress saves to `localStorage`. All art is hand-drawn
inline SVG; all sound is synthesized WebAudio.

## Layout

- `game/` — the game: `index.html`, `style.css`, and one ES module per system
  under `game/src/` (inventorySystem, lockChain, clueJournal, keypadPuzzle,
  dialPuzzle, proofingDough, deckOven, starterHealth, hintSystem,
  marketBellTimer, endingResolver, saveGame, chainMap, rooms, escapeEngine).
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four frames of the game itself; `shots.json` lists the
  deterministic `?shot=` staging for each.
- `tools/sim-tests.mjs` — headless simulation tests for the puzzle chain,
  codes, gauges, endings and hints: `node tools/sim-tests.mjs`.

MIT licensed; see `LICENSE`.
