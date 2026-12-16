[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/haofanjiuju/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/haofanjiuju/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# The Glasshouse Twins

A spot-the-difference hunt through six lush botanical glasshouses. Each
scene exists twice — an original and its twin — and somewhere between the
orchids, koi, herbs, cacti, ferns and beehives, 7 to 10 sneaky changes are
hiding: a lantern changed colour, a robin hopped along its branch, a frog
vanished from the fountain, the sign suddenly says something else.

Every scene is painted procedurally on canvas (no image assets, no
network), so the twin panels are pixel-identical except for the deliberate
differences.

## The six scenes

1. **The Orchid House** — 9 differences among the hanging baskets
2. **Koi Pond Bridge** — 8 differences over the water
3. **The Herb Spiral** — 8 differences in the herb terraces
4. **The Cactus Dome** — 8 differences in the desert heat
5. **The Fern Grotto** — 9 differences glowing in the dark
6. **The Rooftop Apiary** — 10 differences above the city

## How to play

- Pick a scene on the garden map, in **Timed** mode (beat the clock) or
  **Relaxed** mode (hunt at your own pace).
- Click a difference on **either** twin — a bold ring marks it on both,
  and the big FOUND / REMAIN counter ticks down.
- Quick consecutive finds build a **combo** multiplier; the last couple of
  differences pay a bonus.
- A wrong click costs 50 points (and 5 seconds when timed).
- Three **hints** per scene make a hidden difference pulse on both twins.
- Finish a scene to earn up to three stars; stars and best scores are kept
  in `localStorage`.

Keyboard: arrow keys / WASD move the crosshair, Tab switches twin, Enter
marks a guess, **H** hint, **Z** magnifier lens, **P** pause, **M** map,
**R** replay, **N** next scene, **1–6** pick a scene on the map.

## How to run

```sh
node serve.ts        # then open http://localhost:8080
```

The game is plain static files under `game/` — any static server works,
and it plays fully offline. `main.ts` is the make.fun hand-in program: it
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node tests/logic.test.mjs   # logic tests: diffs, hit-testing, scoring
```

Screenshots are staged with `?shot=cover|koi|map|win` (see `shots.json`)
so they render identically every time.
