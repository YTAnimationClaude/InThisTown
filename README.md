# In This Town

Source for the "In This Town" animated story videos: original ~2-minute vertical 3D stories in a blocky style, built entirely in code (three.js rendered in headless Chromium via Playwright, encoded with ffmpeg).

## Folders

- `character-preview/` – the base character rig, fabrics and faces that every later video reuses.
- `town-video/` – video 1, "The Noon Minute".
- `stickler-video/` – "The Stickler", plus the channel banner, profile picture and thumbnail scripts.
- `onelie-video/` – "One Lie".
- `lost-video/` – "Lost and Found".
- `branding/` – channel banner and profile picture.
- `analysis-REPORT.md` – the original analysis of the reference channel.
- `ideas/` – the Idea Board (`idea-board.html`, `IDEA_BOARD.md`) and the automatic production that makes episodes from it (`AUTOMATION.md`, `FEEDBACK_LOG.md`).
- `tools/` – `episode.py` (a provisional timeline from the script before any voice, the script for the board, which voice lines still need a generation) and `render_store.sh` (keeps a finished render on `render/<slug>` between sessions).

## How a video is built

Each video folder follows the same steps:

1. `make_voice.py` – generates each narration line with ElevenLabs, pitch-shifts it, and writes `timeline.json` with word timings. Needs an ElevenLabs API key.
2. `build.py` – assembles `scene.js` from the shared rig, the town, the props and `shots.js`. Paths inside it point at sibling folders.
3. `node check.js 15` – scans the whole video for body parts passing through each other or the world, and for missing faces.
4. `node sheet.js 0.5 sheets` – renders one still per shot for review.
5. `python3 make_audio.py` – builds the music bed and sound effects and mixes them with the voice.
6. `bash render_all.sh` – renders all frames in three parallel segments and joins them with the audio.

`character-preview/scene.js` is the hand-written base rig (rig, fabrics, faces) that every `build.py` reads; the per-video `scene.js` files are generated and not committed.

The `build.py` scripts use absolute paths (`/home/user/character-preview/scene.js`, `/home/user/town-video/world.js`) and each video folder expects a `node_modules` folder (or a link to one) beside its scripts. Either check the repository out so those paths exist or adjust them.

Needs Node with `three`, `playwright` and `@fontsource/nunito` installed, plus Python with numpy, soundfile, librosa and faster-whisper, and ffmpeg.

Rendered videos, audio and generated files are not committed.
