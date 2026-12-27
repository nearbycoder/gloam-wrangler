# Release verification

The release runs from the same `/gloam-wrangler/` subpath used by Pages. The test server serves only [docs](docs/). The shipped game needs no network endpoint outside that directory.

## Fresh browser ride

A fresh Chrome profile started with empty storage. From **Saddle up**, a screen-guided playthrough used the regular mouse, keyboard, map, saddlery and roster controls. It reached homecoming on the standard trail in 9 minutes 46 seconds of wall time, including reading, observation, shopping and planning. The game clock counted 155.4 seconds of active riding. New riders can take more time with the trail map or remove the clock in Settings.

There were no retries, level jumps, injected saves or state edits during that ride. At dawn 48 shadows had come home and all five posts were lit. The player closed all three loops around the false sun. Eight nights earned three stars, two earned two. Reloading the finished save returned to homecoming. The first four roundups brought the total to 89, including 33 courier and 43 pasture returns. A fifth ride opened with a different herd. Nine of fourteen keepsakes had been collected.

| Night | Active seconds |
| --- | ---: |
| Bridle Wash | 6.03 |
| Lantern Bend | 16.28 |
| Hare Creek | 11.07 |
| Twin Gulch | 12.03 |
| Windlass | 12.62 |
| The Red Mile | 17.22 |
| Coldwater Cut | 26.30 |
| Supper Bell | 12.38 |
| Last Lantern | 21.50 |
| The False Sun | 19.98 |
| Jackwind Dash | 20.02 |
| The Big Braid | 16.60 |
| A Fox at Dusk | 16.00 |
| The Long Return | 24.83 |

The [almanac gallery](docs/media/plates/) contains five captures from this run. The display was 1280 × 720 CSS pixels at a device scale factor of 1.5.

## Touch journey

A second browser playthrough began with empty storage on a 390 × 844 portrait display at a device scale factor of 1.5. It used Chrome’s emulated touchscreen, Easy trail, light graphics and reduced motion. The [touch journey](tests/touch-journey.mjs) draws preplanned paths on the trail map, buys upgrades, assigns posts and trains riders. The simulation runs at normal speed. The test saves and reloads midway through Windlass, reloads the ending, completes all four roundups and checks all 14 Journal entries before starting the fifth roundup.

The ten nights took about 176 seconds including camp visits. This is a fast test with known routes. The screen-guided ride above better reflects the time spent exploring a new game.

## Repeating the checks

See the [build and test instructions](README.md#build-and-test). Start the local server before the browser commands. Close other heavy applications if testing real-time movement on a small machine.

| Command | Checks |
| --- | --- |
| `bash tools/build.sh` | Blood check, native concave-loop and retraced-line tests, lint, layout generation, release Wasm build and Node tests. The compiler may advise on copying large records. |
| `npm test` | Layout consistency, the actual Wasm module, economy, saves, retry, changing rope length, assistance, concave fences, automation, keepsakes, both campaign difficulties, role changes, all training ranks and a 40-roundup run. |
| `npm run test:release` | Compares every runtime file with the checked-out copy and checks media types and byte-range seeking. Requires only Node and a running server. |
| `npm run test:browser` | Menus, a real-time lasso, purchases, roles, map drawing, blur pause, save and reload, denied storage, damaged saves, portrait and landscape touch, mouse-only, keyboard-only and simulated standard gamepad input. Also verifies speech boundaries, mute and resume with Web Audio disabled. |
| `npm run test:a11y` | Automated axe-core scans on keyboard and touch layouts, including active gameplay, settings, the map, camp pages and homecoming. |
| `npm run test:site` | Fifteen viewport sizes, two control paths, trailer playback and seeks, 13 ordered WebVTT cues, screenshots, star chart, all four calls, hidden music, first-loop lesson, storage isolation, controls, same-site requests, game entry and axe-core scans. |
| `npm run test:journey` | Complete touch journey with upgrades, reloads and postgame play using the visible controls. |

[The repeatable rider](tests/rider.mjs) steers with direction and action flags, reads the simulation and buys gear. It is a separate check from the timed browser ride. [Late-game layout tests](tests/late-game.mjs) and [accessibility tests](tests/accessibility.mjs) reuse records earned by that rider to open specific screens. The main browser control tests begin fresh. The mobile paths use Chrome device metrics and actual emulated touch sequences. The controller path provides a standard gamepad through the browser gamepad interface.

Two isolated builds with the [documented toolchain](README.md#build-and-test) produced the same 68,494-byte WebAssembly file. Its SHA-256 is `19cdc091f3cf32a5d97c9119aad5bd2803616296266b995d09c7c89f1e96f9fa`.

## Browser compatibility

The main browser runs used Chrome 159.0.8154.113 on Windows. Additional checks used Edge 159.0.4402.78, Firefox 162.0.1 and Playwright WebKit 27.2. Each loaded the almanac, played the trailer with 13 caption cues, opened the constellation, tried a herd call, completed Bridle Wash, hired Kit and resumed and retried Lantern Bend. The WebKit check used a 375 × 812 touch viewport. That Windows build lacks Web Audio, so it also exercised the native media fallback. These checks do not cover Safari on a physical device.

## Media checks

The final MP4 decodes to 1,500 frames. Its metadata precedes the video payload for progressive playback. The integrated level measured −15.9 LUFS, with a true peak of −2.0 dBTP. Local speech recognition was checked against both speakers’ lines, the game dialogue bank and the 3.5-second Amos clip. Chrome loaded the English captions and displayed the final line clear of the end-card address.

```sh
ffprobe -v error -show_streams -show_format docs/media/trailer-720.mp4
ffmpeg -v error -xerror -i docs/media/trailer-720.mp4 -f null -
ffmpeg -hide_banner -nostats -i docs/media/trailer-720.mp4 -af ebur128=peak=true -f null -
```

These checks cover local browser behavior and objective media measurements. Hardware controller feel, physical phone ergonomics, screen-reader usability and subjective listening still benefit from hands-on review.
