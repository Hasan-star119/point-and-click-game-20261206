# point-and-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Hasan-star119/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Hasan-star119/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Momo and the Firefly Jar — a tiny original point-and-click garden adventure. Momo, a young lantern keeper, comes home at dusk to find the garden lantern out and the shed locked. Catch a firefly in the bush, wake the old lantern with it, and the lantern's light will show the little brass key hanging by the shed. One scene, three hotspots, two objects, one warm ending — painted entirely in code, with sounds made by the Web Audio API. No image or sound file is loaded, so the game plays offline from its own files.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Or open game/index.html from any static host. The entry program hands the game in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it plays

- Click the **firefly bush** to catch a firefly in Momo's jar.
- Click the **old lantern** to wake it with the firefly; its light reveals a brass key on the hook by the shed.
- Click the **garden shed** to unlock it with the key and end the evening.
- Click **Momo** herself for hints. Click an object in the satchel, then click where to use it. Escape puts an object down; after the ending, any click plays again.

---

<sub>Entered on [make.fun](https://make.fun/?ref=nanjung-dunja-akherat&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
