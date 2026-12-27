# Credits and licenses

**Gloam Wrangler** is an original game by nearbycoder, developed with OpenAI Codex.

## Reuse

- **Code** is available under the [MIT license](LICENSE).
- **Original media** including the cover, game artwork, dialogue, writing, audio and trailer is available under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) to the extent rights apply. Credit **Gloam Wrangler by nearbycoder**, link the [source repository](https://github.com/nearbycoder/gloam-wrangler) and the license, and indicate changes.
- Third-party components keep their own terms, listed below.

## Art and production

The starting point was a wordless frontier illustration made for the game with OpenAI’s built-in ImageGen. The [original prompt](art/cover-prompt.md) and [full painting](art/cover-source.png) are included. The game and trailer use a WebP export. The almanac has a separate print with more sky to the west for the title. The paper pattern is a seeded field of grain and short fibres.

The playable world is drawn from original Canvas paths. [June and her riders](docs/play/mount.js) have jointed legs, reins, tack and a swinging lantern. [The animals](docs/play/shades.js) move according to the distance they travel, with separate motions for breathing, grazing, turning and springing. [The shadows](docs/play/shadows.js) reuse the animated poses, then change shape as the story unfolds. The landscape layers in [country.js](docs/play/country.js) and [frontier.js](docs/play/frontier.js) run from the far mesas down to individual blades of grass.

The [herd book](docs/illustrations.js) reuses those drawings. [The riding lesson](docs/lesson.js) drives a fresh instance of the shipped WebAssembly with ordinary steering and never opens a save. The five [gallery plates](docs/media/plates/) are captures from a fresh browser playthrough at 1920 × 1080, scaled to 1600 × 900 and 720 × 405.

## Sound

OpenAI Sound generated the original score, ambience, effects and performances. [Session directions and dialogue](art/sound-prompts.md) describe the two VoiceCaster roles and the separate trailer score. No runtime generation, external sound library, voice service or account is needed.

- **Switchgrass** carries the open range. **Afterglow** takes over under the false sun. **Embers** plays in camp and at homecoming. The loop points overlap and crossfade. Wind and rain sit on separate ambience tracks.
- Hoofbeats follow distance along June’s stride. The ford adds wet impacts, and the whistle, lariat, herd calls and camp chimes respond to play. The [cue sheet](docs/play/sounds.js) gives each clip’s offset and duration in the two MP3 sound banks.
- Amos’s 15 lines have [matching captions](docs/play/book.js). Web Audio lowers the music under dialogue. Browsers without Web Audio use the [native media player](docs/play/media.js) and the same cue sheet, with effects centered in the mix. The separate [Amos excerpt](docs/media/amos.mp3) contains “Ride a circle. Cross your own trail.”
- Source recordings were edited at 48 kHz, with silences trimmed, fades, filtering and gain adjustments, then encoded for the game at 44.1 kHz. Only the final assets are distributed.

## Trailer

The [50-second film](docs/media/trailer-720.mp4) uses 11 moving cuts from browser sessions with the game’s Blood simulation, world renderer and normal movement inputs. The camera follows the action without the interface. Frames were captured at higher resolution than delivery, then cropped, graded and scaled. The pronghorn close-up uses a 60 Hz capture at half speed. The last five seconds use the original cover and arched lettering.

Pearl narrates, with two replies from Amos. **The Return** was composed for the film. Hoofbeats, rope, animal calls and beacon sounds were placed from gameplay events, with stereo positioning, narration ducking and peak limiting. The [English WebVTT](docs/media/trailer.vtt) and the written transcript on the almanac follow this edit. The release file is a fast-start H.264 High 3.1 MP4 at 1280 × 720, 30 fps, with stereo AAC-LC at 48 kHz.

## Third-party components

| Component | Use and terms |
| --- | --- |
| [Blood 0.0.24](https://github.com/anomalyco/blood/releases/tag/v0.0.24) | Compiler and runtime. See [Blood license](licenses/Blood.txt). |
| [Rye](https://fonts.google.com/specimen/Rye) | Display lettering and the arched wordmark, [SIL OFL 1.1](docs/fonts/rye-OFL.txt). |
| [Fraunces](https://fonts.google.com/specimen/Fraunces) | Text, [SIL OFL 1.1](docs/fonts/fraunces-OFL.txt). |
| [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) | Labels and controls, [SIL OFL 1.1](docs/fonts/barlowcondensed-OFL.txt). |

All fonts are self-hosted Latin WOFF2 files from Google Fonts. The [wordmark script](tools/letter.py) uses fontTools. The browser tests use Playwright Core (Apache-2.0) and axe-core (MPL-2.0). Production and verification tools included Pillow, NumPy, SciPy, FFmpeg and local Whisper transcription. These tools are external to the playable package.
