# Gloam Wrangler

Ride ahead of a walking town. Loop your glowing trail around the shadows and lead them home.

**[Play free](https://nearbycoder.github.io/gloam-wrangler/play/)** · [Ranch almanac](https://nearbycoder.github.io/gloam-wrangler/) · [Watch the 50-second trailer](https://nearbycoder.github.io/gloam-wrangler/media/trailer-720.mp4) · [English captions](docs/media/trailer.vtt)

![Rue and June riding across the night range](docs/media/cover.webp)

## Out on the range

Every evening, Bellwether sprouts legs and walks west. You’re Rue, the lamplighter, riding a mare named June. Find out why the shadows keep coming through the gate over ten short nights, then return for changing roundups.

- Ride around one or more animals and cross the light behind you. The shape you ride determines what you catch. Bring the collared herd to the amber gate.
- Enclose a diamond post to keep your patch of prairie. The fence remembers the shape of the loop. Beacons cast safe paths to the moving gate, shelter you from rifts and heal your lamp.
- Spend lamplight on five two-rank upgrades. Hire Kit and Sol, then train them as couriers, scouts or guards. Each of the five posts can shelter, graze or relay. Change jobs for free and keep all four training ranks.
- Bring back different breeds to change the next ride. At 5, 15, 30 and 60 returns, each breed’s trust grows. Find 14 lost articles for family stories, faster couriers and extra income. Revisit a ride in the Journal for missing keepsakes, better times and all three stars.

**First-night challenge.** Ride the dotted turn around both calves and the post. Get back to the amber gate within 31 seconds without a hit. That single loop can earn 13 lamplight, enough to hire Kit for 8 and braid your line for 5. The [controls guide](https://nearbycoder.github.io/gloam-wrangler/#controls) shows the route using a separate copy of the game.

## Play locally

Use Node 22 or newer. The release game is precompiled in `docs/play/game.wasm`. No dependencies or account are needed to play.

```sh
npm run dev
```

Open the [almanac](http://127.0.0.1:41853/gloam-wrangler/) or [the game on localhost](http://127.0.0.1:41853/gloam-wrangler/play/). The server serves only `docs/`. Set `PORT` for another port.

Ride with WASD, arrows or the left stick. Alternatively draw a path with the mouse or a finger. Cross your own turquoise trail to capture everything inside. Lead the collared shadows into the amber pasture.

The trail map stops time so you can draw a longer route across the whole range. Set turns with taps or a stroke, then choose **Ride path**. The herd goes back to moving as soon as you ride. Steer manually at any time to take over.

| Action | Keyboard | Pointer | Gamepad |
| --- | --- | --- | --- |
| Gallop | Space or Shift | Spur | A or right trigger |
| Whistle | E | Whistle or right click | X or left bumper |
| Cut the line | R | Cut | B |
| Open map | Q | Map | Y |
| Map cursor | Arrows or WASD | Tap or draw | Left stick or D-pad |
| Add turn or draw | Tap or hold Space | Tap or drag | Tap or hold A |
| Undo last stroke | Backspace | Undo | LB |
| Clear route | R | Clear | X |
| Ride route | Enter or Q | Ride path | Y |
| Cancel map | Escape | Back | B |
| Pause | Escape or P | Pause | Menu |
| Menus | Arrows or Tab, Enter, Escape | Tap or click | D-pad, A, B, bumpers |
| Scroll | Page Up / Page Down | Swipe or wheel | Right stick, hold LT for the story |
| Mute | M | Settings or sound icon | Settings |

Start with **Saddle up**. Pause to restart a night, review the field notes or save and leave. Settings include separate sound levels, speech captions, reduced motion, lighter graphics and riding hints.

The Easy trail setting removes the time limit, adds two flames, slows the herd and widens the catch. Your current ride, accepted route, ranch and settings live on this device under `nearbycoder.gloam-wrangler.v1`. Blocked storage allows play until the tab closes. Some browsers require a click, tap or keypress to enable sound when using a controller.

## Build and test

The Blood 0.0.24 package in [wrangler](wrangler/) owns movement, lasso geometry, herd behavior, hazards, shelter, progression and the ranch economy. JavaScript handles input, drawing, sound and storage. With [Blood](https://blood-lang.org/), Clang, LLD and Node on your path in Linux or WSL, use the following commands.

```sh
bash tools/build.sh
npm test
```

The build checks and tests Blood, generates the host view from the record definitions and emits a release WebAssembly module. Set `BLOOD` to an absolute compiler path or `GLOAM_CACHE` to a dedicated build cache. The Node tests run against the shipped binary, using controls from a new game through the final ride and the first four roundup contracts.

The release toolchain runs under WSL on Ubuntu 26.04.1 LTS for x86-64.

| Component | Build used |
| --- | --- |
| Blood | 0.0.24, store vintage `#e480e909`, official Linux x86-64 distribution |
| Clang | Ubuntu clang 21.1.8 (6ubuntu1), `clang-21` package `1:21.1.8-6ubuntu1` |
| wasm-ld | Ubuntu LLD 21.1.8, `lld-21` package `1:21.1.8-6ubuntu1` |

Check `clang --version` and `wasm-ld --version` in the build shell. Other LLVM editions may change the binary size. The build uses `blood build wrangler --emit cdylib --target wasm32-unknown-unknown --release -o ../docs/play/game.wasm` from inside the package.

To compare the served files against the current checkout, run `npm run test:release` with the local server running. To check a deployed copy from a POSIX shell, use `GLOAM_SITE=https://nearbycoder.github.io/gloam-wrangler/ npm run test:release`. This check uses only Node.

For browser tests, install the locked development dependencies with `npm ci`. Start `npm run dev`, then run the following in a second terminal.

```sh
npm run test:browser
npm run test:a11y
npm run test:site
npm run test:journey
```

These tests use an installed Chrome and write screenshots to `test-results/`. The journey takes about four to five minutes. It uses the touch controls to ride through homecoming and all four roundups, including a mid-ride reload. Set `CHROME_CHANNEL` for another installed Chromium channel or `GLOAM_SITE` for a different base URL ending in a slash. See [release verification](QA.md) for coverage, timings and limitations.

## Publishing and media

The static site is self-contained under [docs](docs/). GitHub Pages can serve that directory from the main branch under the repository subpath. Keep the included `.nojekyll` and the relative folder structure. No runtime build or services are required.

| Site path | Contents |
| --- | --- |
| [`play/`](docs/play/) | Complete game and WebAssembly |
| [`media/cover.webp`](docs/media/cover.webp) | 1672 × 941 cover |
| [`media/trailer-720.mp4`](docs/media/trailer-720.mp4) | 50-second gameplay trailer |
| [`media/trailer.vtt`](docs/media/trailer.vtt) | English captions |
| [`media/amos.mp3`](docs/media/amos.mp3) | Amos, 3.5 seconds. “Ride a circle. Cross your own trail.” |
| [`media/plates/`](docs/media/plates/) | Five full-size screenshots and smaller versions |

## Credits and licenses

Code is under the [MIT license](LICENSE). Original artwork, recordings, writing and related media are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent rights apply. Credit **Gloam Wrangler by nearbycoder**, link this repository and the license, and indicate changes. See [credits](CREDITS.md) for production and third-party terms.
