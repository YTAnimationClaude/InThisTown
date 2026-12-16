# In This Town

Original ~2-minute vertical (1080×1920) 3D animated stories for the YouTube channel "In This Town", built entirely in code: three.js rendered in headless Chromium via Playwright, encoded with ffmpeg. No Roblox Studio, no Blender.

## Working with the owner

- Subagents run on Opus 5.5 at high effort only. The main agent orchestrates.
- **Episode-making sessions run on Opus 5.5 at high effort (owner's standing instruction, 2026-11-25).** Every session that builds, revises, voices or publishes an episode, including the automatic Idea Board workers (`ideas/AUTOMATION.md`), runs on Opus 5.5 high.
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

## Voice credits (owner's standing instruction, 2026-11-26; one review since 2026-11-26)
- **One review: the final check** (owner's decision, 2026-11-26, chat: "for in this town we should remove approve voice, just go to final check and if we have problems with video we fix them there in final check"). This replaces the script-and-stills first review and its Approve voice tap. The automatic `build` job writes the story, builds and checks the scene (its stills are its own quality check, not shown to the owner), makes the thumbnail and texts, then generates the voices, mixes and renders, and the owner sees the finished episode in **Final check**. Problems are fixed there with Request changes.
- **The owner's Keep is the consent** for exactly **one** ElevenLabs generation of that episode's voices (`make_voice.py`, with this channel's voices and settings) in its build (`ideas/AUTOMATION.md`, job `build`): every built episode spends its voices automatically (owner's confirmation, 2026-11-26). There is no daily credit limit.
- **Request changes is the consent to re-record the changed lines** (owner's confirmation, 2026-11-26): when a revision changes spoken words, only the lines whose words changed (and lines found garbled) are generated again, once per tap (`tools/episode.py voice-plan`; `ideas/AUTOMATION.md`, revise step 5). Unchanged lines are never generated again.
- One generation means one: if a generated line is garbled or wrongly stressed, the worker does not generate it again; the episode still goes to the final check with the line named on the card, and the owner decides (Request changes re-records it, Approve & publish keeps it). A generation that stopped with its lines unsaved waits for the owner's Retry. Subagents never call ElevenLabs, and in the automatic pipeline nothing else does.
- Episodes approved with the old Approve voice tap before the change (status `voicing`) finish under the legacy `voice` job; ideas left in the old script-and-stills review are continued as builds (`ideas/AUTOMATION.md`, check step 2b).
- Generated voice lines are kept on the episode branch (`audio/raw_*.mp3`, force-added; every generation runs `make_voice.py` with `VOICE_COMMIT=1`, which commits and pushes each line the moment it is generated, so a session that stops half way never makes the next one pay for those lines again) and reused for every later rebuild; `make_voice.py` only requests lines that have no audio, so outside a generation it runs only when `tools/episode.py voice-plan` says 0 lines need a generation.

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

0. Before any voice exists: `python3 ../tools/episode.py draft .` → a provisional `timeline.json` estimated from the script in `make_voice.py`, so steps 2 to 4 (and the thumbnail) run without the voice. `make_voice.py` replaces it with the real timings.
1. `python3 make_voice.py` → `timeline.json`, `audio/voice.wav`. It ends with the stutter check (`tools/stray_check.py`) and stops if a short piece of a word is left alone before a pause; the copy in `costume-video/` has it, keep it in every episode's copy
2. `python3 build.py` → `scene.js` (generated, not committed)
3. `node check.js 15` → must print OK
4. `node sheet.js 0.15 …`, `0.5`, `0.88` → review stills at the start, middle and end of every shot
5. `python3 make_audio.py` → `audio/mix.wav` (target about −14 LUFS; music and effects are synthesized)
6. `bash render_all.sh` → three parallel segments, about an hour on CPU

`build.py` reads sibling folders (`character-preview`, `town-video`), so keep the folder layout. On a fresh machine run `tools/setup.sh` first (`tools/setup.sh voice` for steps 1 and 5): it installs the node packages with a headless Chromium that is already on the machine, so nothing waits on a blocked browser download.

## Repository

- Commit code only. Rendered videos, audio, review stills and `scene*.js` are ignored; videos exceed GitHub's file limit.
- Exceptions for the automatic pipeline (`ideas/AUTOMATION.md`): the generated voice lines (`audio/raw_*.mp3`, force-added) and their alignments are committed on the episode branch, so no later session pays for them again; the finished render is kept on the branch `render/<slug>` (`tools/render_store.sh`), never on main.
- `render_all.sh` resumes from `chunks/`: delete `chunks/` before rendering a changed scene, or old chunks come back.
- Never commit API keys.

## Publishing

- Videos go out through `publish/` (setup and details: `publish/README.md`), the same hub as the owner's other channel repositories. It runs on GitHub Actions and posts to this channel's YouTube only unless Instagram or TikTok are added to a video's `post.json`.
- For each finished video write `videos/<slug>/post.json` with `"approved": false`: YouTube title, description, tags, `category_id` "1" (Film & Animation), `made_for_kids`, `synthetic_media`, `thumbnail` (required: every episode has its own vertical thumbnail, `"thumbnail": "thumbnail.jpg"`), and `publish_at` in Central European time. A `publish_at` in the past publishes at once. Then run `python3 publish/publish.py check`.
- **Publish only after the owner says yes in chat for that specific video** (in the automatic pipeline, the owner's **Approve & publish** tap on the Idea Board is that yes for that episode: `ideas/AUTOMATION.md`, job `publish`). Then run `publish/stage_media.sh <slug> <final.mp4>`, set `"approved": true`, commit and push to main. Never approve a video on your own.
- **Posting slots (owner's standing instruction, 2026-11-26):** every episode goes out at the **next free slot** among **03:00, 11:00 and 19:00 Central European time** (Europe/Berlin clock; New York is 6 hours behind, so 21:00, 05:00 and 13:00 there). A slot is free when no video of this channel is already published or scheduled at it (`ideas/youtube_uploads.sh` lists both) and no other session has reserved it on the board. The next free slot may be days away; that is fine. Automatic publishing reserves the slot on the board (`ideas/AUTOMATION.md`, job `publish`). **A time the owner names for a specific episode wins** (owner, 2026-11-27: "publish it as soon as it's done, not at 19:00"): the session that hears it writes it to the idea's `publish_when` (`"now"` or the time), and the publish job uses it instead of the next slot (`ideas/AUTOMATION.md`, publish step 1a).
- **One video per slot, always (owner, 2026-12-08: "every channel to occupy the slots, always 1 slot per video"):** every slot holds exactly one video and every video takes exactly one slot. The publishing hub refuses to upload a second video on a slot another video holds (`youtube.slot_conflict` in its `published.json`); give that video the next free slot. A video held by YouTube's daily upload limit keeps its slot (the hub tries again every 2 hours, earliest slot first) and is held for the next free slot if its slot passes, never released late in a burst.
- `stage_media.sh` refuses files over 95 MB and full renders are about 100–125 MB, so re-encode a copy first (for example `ffmpeg -i in.mp4 -c:v libx264 -crf 21 -preset slow -c:a copy out.mp4`) and check the size.
- Thumbnails next to `post.json` must be under 2 MB (the rendered PNGs are larger; convert to JPEG).
- `publish/config.json` holds this channel's YouTube `channel_id` (`UCZvgsUEIG2ivHGGPNx05NSA`, "In This Town", confirmed by the workflow's `verify` mode on 2026-11-22); the script refuses to post to any other channel.
- **Not made for kids** (owner's standing instruction, 2026-11-22): every `post.json` sets `"made_for_kids": false`. Other settings match the owner's other channels: `"synthetic_media": false`, YouTube only.
- The hub cannot pin a comment; the owner does that in YouTube Studio.

## Idea Board (owner's standing instruction, 2026-11-23)
- This channel's episode ideas live on its Idea Board: [Idea Board In This Town](https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp). The owner keeps, stars or drops ideas there; sessions add ideas and make the kept ones.
- **Opening lines are written like titles (owner's standing instruction, 2026-11-25):** the "In this town, …" line states the strange rule as one short, concrete, title-like claim. Why and how: `ideas/IDEA_BOARD.md`, "Opening lines".
- For anything about ideas (adding or generating them, making the next episodes, updating where an idea stands), use the `idea-board` skill and `ideas/IDEA_BOARD.md`. New episodes come from kept ideas on the board, unless the owner asks for a specific story.
- **Production on this channel is automatic (owner's decision, 2026-11-26, the same system as History):** when 5 kept ideas wait, the board queues the job and the shared Idea Board dispatcher (`ideas/DISPATCHER.md`; Haiku, checks every 30 minutes, hourly from 02:00 to 12:00 CET) starts one fresh Opus 5.5 high session per job (build, revise, publish; `voice` only for episodes approved under the old flow) with this repository. At most 18 episodes are in the pipeline until published, counting those waiting for review, and at most 10 automatic builds are made at once (jobs the owner starts with a tap, such as Request changes, Approve & publish or Retry, are never held back by that limit); a check once a day (Sonnet 5.5 at medium effort, owner 2026-12-16) starts what is stuck or waiting. There is one review (owner's decision, 2026-11-26, replacing the script-and-stills first review and its Approve voice tap): each build goes straight through to the voice (one ElevenLabs generation, paid for by the owner's Keep) and the full render, and the owner reviews the finished episode in **Final check**: **Approve & publish**, or **Request changes** (which also pays for re-recording only the lines whose words change). See "Voice credits". A feedback learner (job `learn`) reads all the owner's feedback after every 5 new notes, or within a day, and makes sure every point is a rule (in this file or the shared code), committed to main and logged in `ideas/FEEDBACK_LOG.md`. When 50 or fewer ideas wait in To review, the board starts a session (job `refill`, Opus 5.5 high with subagents) that adds 50 new story ideas, never repeating the board (dropped ideas included), the episodes already made or the channel. The full instructions are `ideas/AUTOMATION.md`; the board's page is `ideas/idea-board.html`.
- Only the owner keeps, stars, drops or restores ideas. Sessions never delete ideas, and keep each idea's status current as they work.
- **Every idea is unambiguous and new:** each card carries a `summary` that explains the idea on its own (a title is never enough), and nothing already published comes back: check the board, the episodes already made and the channel's real YouTube upload list (`ideas/youtube_uploads.sh`) before adding ideas and again before making one.

## Owner feedback is always implemented (owner's standing instruction, 2026-11-26, as on History)
- **Every piece of feedback the owner gives is implemented in future jobs**, not only in the episode it was about. That covers "Request changes" on the Idea Board (at the final check; until 2026-11-26 also at the script-and-stills review), the owner's notes on idea cards (keep and drop reasons too) and anything said in a chat session.
- The session that receives the feedback writes the lesson into the rules in the same session: a point about one episode becomes its general lesson ("0:42 the marble is glitchy" becomes "small props that roll must stay on their surface in every frame"). Where: a lesson that sharpens an existing rule goes into that rule ("Story rules", "Voice and pacing", "Visual rules" above); every other lesson (story, script, pacing, delivery, look, sound, titles, descriptions, pinned comments, thumbnails, which ideas to propose) into "Learned from the owner's feedback" below; a fix every later episode needs into the shared code on main (`character-preview/scene.js`, `town-video/world.js`, `tools/`, the machinery the build job copies), and then also one line in "Learned from the owner's feedback" naming that default, so every build checks it. Sharpen an existing rule rather than adding a twin; newer feedback wins over an older rule.
- Each lesson gets one line in `ideas/FEEDBACK_LOG.md` (date, episode, the owner's words, the lesson, where it was written), committed to `main`.
- The automatic pipeline does this in every revise job and checks it daily (job `learn`, `ideas/AUTOMATION.md`). Every build reads this file's lessons first and checks the finished episode against each one.

## Learned from the owner's feedback
Lessons from the owner's feedback, one per line, newest last (see "Owner feedback is always implemented"; the full record is `ideas/FEEDBACK_LOG.md`). The rules above already hold many earlier lessons and still apply in full: **"Visual rules" (each one came from a rejected render)**, the pace in "Voice and pacing" (T = 1.0; T = 1.2 was rejected as too fast), the story rules, and the owner's practice in "Working with the owner".
- **Opening lines are written like titles (2026-11-25):** the "In this town, …" line states the rule as one short, concrete claim. Full rule: `ideas/IDEA_BOARD.md`, "Opening lines".
- **Held props are gripped (review fixes, 2026-11-24):** a prop a character holds sits in the closed fist (needles, nets, flashlights), ropes and strings touch the hands that hold them, nothing a character carries passes through their own head or body (the mailman's letters), and nothing sinks into the ground or the grass. **Eating and drinking are shown for real (2026-11-27, empty-chair-for-anyone):** a character who eats moves the spoon's bowl from the food into the dish and up to the mouth and back, with the food on the spoon until the mouth; a can or glass is gripped (round its middle or from the side, never balanced on a fist) and held upright, the open can shows its contents, and a glass's rim reaches the lips; the arm moves by reaching for those points, never by swinging fixed angles that leave the spoon waving in the air. The working code is `reach()` (two-bone arm reach with the 0.8 rad elbow limit and an outward elbow), `upright()`, `mouthAt()` and `eatAt()` in `empty-chair-for-anyone-video/eprops.js` (branch `video/empty-chair-for-anyone`); copy them and tune the targets with `check.js` (a spoon meant to dip into a dish is left out of the arm's colliders there, and its clearance from the face is scanned instead).
- **Props read as what they are and keep clear of faces (review fixes, 2026-11-22 to 24):** a fishing line ends in a hook, a net and a flashlight are big and bright enough to read, a stethoscope tube stays below the chin; cut a prop (the forks) rather than show one that cannot be held convincingly.
- **Food and tableware look finished in every close-up (2026-11-27, empty-chair-for-anyone):** plates, bowls and glasses are smooth turned shapes (lathe, 48 to 72 segments) with a rim, a floor and walls, never plain low-segment cylinders; mashed or heaped food is one smooth shape, peas and beans are small, round, high-segment and packed without overlapping; milk sits inside the glass's walls; and neighbouring place settings keep at least 0.15 apart, so plates never overlap or touch, also as seen from the shot's own slanted camera. Look at every shot with the table in it at full size before rendering.
- **The town looks finished from every camera (review fixes, 2026-11-22 to 24):** sets built far away never show on the horizon (hide them from town shots), both sides of a street have houses or woods, roofs meet the walls and gables are closed, the view through every window is clean, large floors are tiled (one huge plane dropped out for a frame), and text on name plates and signs is sized to fit.
- **Sound lands where the action is seen (review fixes, 2026-11-22):** a knock is heard when the knocking hand or the door on screen moves, and a sign the story turns on stays up long enough to read.
- **The opening line's delivery (review fix, 2026-11-24):** the last word of the opening line ("Ever.") is stressed and level, not rising; check it in the generated take.
- **Every character always sounds the same (2026-11-22):** the voices, pitch offsets and tempos in `make_voice.py` are shared by every episode (Mom is Sarah +1.5 semitones); copy them unchanged. **Mister Pell is always +1.0 semitones, rate 0.95: `'pell': ('pqHfZKP75CvOlQylNhV4', 1.0, 0.95)`** (owner's decision, 2026-11-26: "the one in the latest episodes", i.e. food, ground and outside); the older +1.5 in the costume, steps and smart folders is not used again.
- **One review, the final check (2026-11-26):** no script-and-stills review and no Approve voice; the Keep pays for the build's one voice generation, Request changes for re-recording changed lines; problems are fixed at the final check. Full rule: "Voice credits".
- **One shared rig (2026-11-22):** every episode builds on `character-preview/scene.js` through `build.py`'s patch points; never a rebuilt copy of the rig.
- **No stutter at the start of a line (2026-12-08, owner on the Shorts channels: "when the voice starts a new phrase, it says the first letter of the new word, like a stutter"):** no short piece of a word may be left alone before a pause. Lines are trimmed by their sound, never at the voice service's word times (they run up to 0.1 s late), and never voiced with the next line's text as context (ElevenLabs `next_text`). Code default: `tools/stray_check.py`, run at the end of `make_voice.py` (`costume-video/make_voice.py`, the copy every episode starts from), stops the build when it hears one; fix the trim and rebuild from the saved lines, never a new generation.
