[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yuji619/makefun-spot-difference-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yuji619/makefun-spot-difference-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Coral Cove Twins — Spot the Difference

Two pictures, almost twins. A jellyfish drifts away, a teapot turns mint,
a penguin chick hatches between one glance and the next. **Coral Cove
Twins** is a spot-the-difference game across four bright hand-drawn scenes:
ring every hidden change in either picture while the giant **LEFT**
counter ticks down to zero.

![Balloon Festival: two near-identical festivals side by side, five differences ringed in green, three still hiding](screenshots/3-festival-play.jpg)

## The scenes

| # | Scene | Differences | What hides there |
| --- | --- | --- | --- |
| 1 | Coral Reef | 8 | a purple fish, a vanishing jellyfish, a party-hat octopus |
| 2 | Balloon Festival | 8 | recoloured stripes, a kite, a sun losing its sunglasses |
| 3 | Garden Tea Party | 8 | a polka-dot parasol, a mint teapot, a cat's bow |
| 4 | Rainbow Zoo Parade | 8 | a giraffe's scarf, a pink lion mane, a new chick |

Every scene is procedural SVG drawn in code — the same drawing function
renders both pictures, once plain and once with each difference applied, so
the twins match pixel for pixel except where they deliberately don't.
Finishing a scene unlocks the next; stars, best scores, difficulty and
mute persist in `localStorage`.

![Coral Reef at the start: eight differences hiding, the counter reading 8 LEFT](screenshots/2-reef-start.jpg)

## How it plays

- **Click either picture** to ring a difference; found spots get a big
  green ring and check on **both** twins, and the giant **LEFT** counter
  ticks down. Progress dots track the hunt at a glance.
- **Combos** — consecutive finds chain +25 each; a wrong click costs 5
  seconds, 40 points and the whole combo.
- **Hints** — a golden ring pulses over one hiding spot (limited per
  difficulty, −75 points).
- **Three difficulties** — Cozy (more time, 3 hints, forgiving ring),
  Standard, and Sharp (less time, 1 hint, tight ring, 1.5× score).
- **Star settlement** — 1–3 stars from mistakes and hints, a time bonus,
  and a recap naming every difference you found.
- **Sound** — chimes that climb with your combo, synthesised with
  WebAudio; no audio files. `M` mutes.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Ring a difference in either picture |
| Arrow keys + Space | Move the golden ring, mark a spot (Shift = bigger steps) |
| Tab | Move the ring to the other picture |
| H | Spend a hint |
| R | Restart scene |
| P | Pause |
| M | Mute / unmute |
| Esc | Pause / menu |

## Running it

Static files under `game/`, no build step and no network requests — serve
the folder with Node 22:

```sh
node serve.ts        # then open http://localhost:8080
```

Any static HTTP server pointed at `game/` works too. Screenshot states are
deterministic: `?shot=title|start|play|victory&level=0&seed=7` (see
`shots.json`). The make.fun entry program is `main.ts`; outside the
grader, `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/scenes.js`
  with the four SVG scenes, `src/main.js`, `src/audio.js`)
- `main.ts` — entry program that hands in `game/`, `screenshots/` and the dossier
- `vendor/makefun-game.ts` — make.fun library, copied from the kit unchanged
- `serve.ts` — tiny static server for local play
- `screenshots/` — real renders of the game (see `shots.json`)

MIT licensed. Original name, art, sounds and scenes throughout.
