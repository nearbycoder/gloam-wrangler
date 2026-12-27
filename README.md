# Gloam Wrangler

Ride a loop of glowing rope around the shadows that follow a walking town.

![Rue and June riding across the night range](docs/media/cover.webp)

## Play locally

Use Node 22 or newer. The release game is precompiled in `docs/play/game.wasm`. No dependencies or account are needed to play.

```sh
npm run dev
```

Open [the game on localhost](http://127.0.0.1:41853/gloam-wrangler/play/). The server serves only `docs/`. Set `PORT` for another port.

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
| Menus | Arrows, Enter, Escape | Tap or click | D-pad, A, B |

The Easy trail setting removes the time limit, adds two flames, slows the herd and widens the catch. Your current ride, accepted route, ranch and settings live on this device under `nearbycoder.gloam-wrangler.v1`. Blocked storage allows play until the tab closes.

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

For browser tests, install the pinned development dependency with `npm ci`, start `npm run dev` and run `npm run test:browser` in another terminal. This uses an installed Chrome, with snapshots written to `test-results/`. Set `CHROME_CHANNEL` to select another installed Chromium channel and `GLOAM_SITE` to use a different base URL ending in a slash.

## Credits and licenses

Code is under the [MIT license](LICENSE). Original artwork, recordings, writing and related media are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent rights apply. Credit **Gloam Wrangler by nearbycoder**, link this repository and the license, and indicate changes. See [credits](CREDITS.md) for production and third-party terms.
