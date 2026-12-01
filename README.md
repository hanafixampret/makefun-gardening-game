[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hanafixampret/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hanafixampret/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# 🌻 Kebun Ceria — Harvest Days

A complete original 2D gardening game built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant, water and harvest across 4 seasons and 28 days — earn 400 coins before the season ends.

## How to play

- **Plant** — pick a seed (click it in the seed shop, or press 1–5), then click an empty garden bed.
- **Water** — grab the watering can (W), click a planted bed. Soil stays moist into the next day. Refill the can free at the pond.
- **Harvest** — click a ripe crop (H), then sell the basket (💰 JUAL PANEN) for coins.
- **Pests** — snails appear overnight; click them to shoo them away before they kill your crop.
- **Seasons** — each season boosts two crops so they grow twice as fast when watered. Rainy days water everything for free.
- **Win** — collect 400 coins by the end of Day 28. Energy (20/day) limits how much you can do each day.

Crops: Wortel (2 days), Tomat (3), Cabai (3), Labu (4), Stroberi (5) — each with its own price, schedule and season.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Pure HTML5 + vanilla JS, no build step, no network requests. Keyboard: 1–5 seeds, W water, H harvest, X shovel, Space end day, P pause, M mute, R restart.
