# In This Town

Original ~2-minute vertical (1080×1920) 3D animated stories for the YouTube channel "In This Town", built entirely in code: three.js rendered in headless Chromium via Playwright, encoded with ffmpeg. No Roblox Studio, no Blender.

## Working with the owner

- Subagents run on Opus 5.5 at high effort only. The main agent orchestrates.
- For a new video: propose plots, then write the script. The owner usually says "go" to skip script approval; otherwise wait for it.
- Feedback arrives as timestamps ("0:42 the marble is glitchy"). Fix each one, verify it in frames pulled from the finished file, and say plainly which fixes could not be confirmed from stills (flicker, sound).
- Send finished videos as download attachments, not inline players (the owner is on a phone).
- After each video, expect a request for title, description, pinned comment and a vertical thumbnail. Never spoil the ending in any of them.

## Story rules

- First sentence is always "In this town, …" stating one strange rule.
- Narrator is Milo, first person, past tense. Cast: Milo, Mochi (little sister), Zara, Dash, Grandma, Mom, the mailman, Mister Pell, townspeople.
- Do not end by repeating the opening line.
- Vary tone and ending between episodes; do not reuse the same button joke.
- Characters are "Roblox-looking", not Roblox characters. Stories need not be about games.

## Voice and pacing

- ElevenLabs plain TTS endpoint, model `eleven_multilingual_v2`, pitch-shifted adult voices (voice IDs and pitch offsets are in each `make_voice.py`). The key is injected by the environment; send `xi-api-key: placeholder`.
- Pace: `T = 1.0`, gaps ×1.2. The earlier faster setting (T = 1.2) was rejected as too fast.
- Word timings come from faster-whisper `large-v3` aligned to the script; shots cut on those timings.
- `WT(i, word, nth)` matches the nth occurrence in the line. Check for earlier occurrences ("it's", "he", "the") or the shot and its sound will fire early.

## Visual rules (each one came from a rejected render)

- **No interpenetration, ever.** Run `node check.js 15` until it prints OK before every render. It also reports characters with no face.
- Avoid elbow bends sharper than about 0.8 rad (no hands-on-hips): forearm and upper arm visibly merge even though the checker allows it.
- No coplanar surfaces (door frames vs wall ends, plates vs shutters): they flicker. Offset or fully enclose one in the other.
- Props must read as what they are from the shot's actual camera angle. Model things that sit on a floor flat, so they read from above.
- Labels next to an object must start clear of it; no characters hidden.
- Close-up cameras must not track a bobbing head (`headP` removes the idle bob), or the background appears to move instead of the character.
- Speakers nod per word and open their mouths (`speak()` in the driver). Faces must never be frozen during dialogue.
- Through an open door the street must be visible, not a flat colour.
- Signs and world text must be legible and must fit the current story (older stories' signs get rewritten).
- The mailman wears normal shoes and a satchel. The brick boots belonged only to The Noon Minute.
- Vertical frame: a two-shot needs fov ≈ 58 at 11–13 units; groups wider than about four characters need a high diagonal camera.

## Build steps (per video folder)

1. `python3 make_voice.py` → `timeline.json`, `audio/voice.wav`
2. `python3 build.py` → `scene.js` (generated, not committed)
3. `node check.js 15` → must print OK
4. `node sheet.js 0.15 …`, `0.5`, `0.88` → review stills at the start, middle and end of every shot
5. `python3 make_audio.py` → `audio/mix.wav` (target about −14 LUFS; music and effects are synthesized)
6. `bash render_all.sh` → three parallel segments, about an hour on CPU

`build.py` reads sibling folders (`character-preview`, `town-video`), so keep the folder layout.

## Repository

- Commit code only. Rendered videos, audio, review stills and `scene*.js` are ignored; videos exceed GitHub's file limit.
- Never commit API keys.

## Publishing

- Videos go out through `publish/` (setup and details: `publish/README.md`), the same hub as the owner's other channel repositories. It runs on GitHub Actions and posts to this channel's YouTube only unless Instagram or TikTok are added to a video's `post.json`.
- For each finished video write `videos/<slug>/post.json` with `"approved": false`: YouTube title, description, tags, `category_id` "1" (Film & Animation), `made_for_kids`, `synthetic_media`, optional `thumbnail`, and `publish_at` in Central European time. A `publish_at` in the past publishes at once. Then run `python3 publish/publish.py check`.
- **Publish only after the owner says yes in chat for that specific video.** Then run `publish/stage_media.sh <slug> <final.mp4>`, set `"approved": true`, commit and push to main. Never approve a video on your own.
- `stage_media.sh` refuses files over 95 MB and full renders are about 100–125 MB, so re-encode a copy first (for example `ffmpeg -i in.mp4 -c:v libx264 -crf 21 -preset slow -c:a copy out.mp4`) and check the size.
- Thumbnails next to `post.json` must be under 2 MB (the rendered PNGs are larger; convert to JPEG).
- `publish/config.json` holds this channel's YouTube `channel_id` (`UCZvgsUEIG2ivHGGPNx05NSA`, "In This Town", confirmed by the workflow's `verify` mode on 2026-11-22); the script refuses to post to any other channel.
- **Not made for kids** (owner's standing instruction, 2026-11-22): every `post.json` sets `"made_for_kids": false`. Other settings match the owner's other channels: `"synthetic_media": false`, YouTube only.
- The hub cannot pin a comment; the owner does that in YouTube Studio.

## Idea Board (owner's standing instruction, 2026-11-23)
- This channel's episode ideas live on its Idea Board: [Idea Board In This Town](https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp). The owner keeps, stars or drops ideas there; sessions add ideas and make the kept ones.
- **Opening lines are written like titles (owner's standing instruction, 2026-11-25):** the "In this town, …" line states the strange rule as one short, concrete, title-like claim. Why and how: `ideas/IDEA_BOARD.md`, "Opening lines".
- For anything about ideas (adding or generating them, making the next episodes, updating where an idea stands), use the `idea-board` skill and `ideas/IDEA_BOARD.md`. New episodes come from kept ideas on the board, unless the owner asks for a specific story.
- Only the owner keeps, stars, drops or restores ideas. Sessions never delete ideas, and keep each idea's status current as they work.
- **Every idea is unambiguous and new:** each card carries a `summary` that explains the idea on its own (a title is never enough), and nothing already published comes back: check the board, the episodes already made and the channel's real YouTube upload list (`ideas/youtube_uploads.sh`) before adding ideas and again before making one.
