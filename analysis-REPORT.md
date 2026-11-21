# Recreating @LuckmanWasHere-style 3D Roblox story Shorts with a coding LLM

Constraint from the creator: **no Roblox Studio and no Blender** anywhere in the pipeline.

**What this rests on.** The five uploaded videos (frame-by-frame analysis, word-level transcripts, audio statistics), web research dated 17 Nov 2026, four hands-on build probes run in a headless Linux container, and a review round in which four independent critics tested a draft of this report against the evidence. Their corrections are applied here.

**What has not been done.** No full episode has been built. The probes are two 5-second 3D test shots and one 43-second voice, caption and sound test. The engine described in Part B is a design, not a finished product.

**How to use the supporting files.** The per-video dossiers, forensics reports and probe READMEs sometimes suggest Roblox Studio or Blender as a route. Ignore that advice; use those files for their shot lists, timings and inventories only.

---

## Part A. What the videos are

### A1. The five videos

| # | File | Story | Length | Real shots | Avg shot | Pace |
|---|---|---|---|---|---|---|
| v1 | this is actually so sad.. #roblox | BMWLux builds Grow a Garden, Jandel buys it | 41.8 s | 31 | 1.35 s | 192 wpm |
| v2 | videoplayback_4 | Cracky4: Break In Story, a flop, then 99 Nights in the Forest | 45.7 s | 21 | 2.18 s | 192 wpm |
| v3 | videoplayback_3 | Jandel: zero players, Roblox HQ, Foryxe, buys Grow a Garden | 45.0 s | 39 | 1.16 s | 236 wpm |
| v4 | videoplayback_2 | callmehbob and Royale High | 37.0 s | 20 | 1.85 s | 188 wpm |
| v5 | that game is so good #roblox | Nicholas (Nikilis) shuts down his hit and releases Murder Mystery 2 | 41.4 s | 23 | 1.80 s | 200 wpm |

All five are 9:16, 30 fps, with narration from frame 0 to the last frame. On 17 Nov 2026 the channel had about 662K subscribers and 212 Shorts with a median of roughly 1.4M views each; v1 and v5 each have about 15M views.

Full corrected transcripts, beat sheets and shot-by-shot tables: `videos/v1_so_sad.md` to `videos/v5_game_so_good.md`.

### A2. How the originals were made

- **Renderer:** all 3D footage is real-time Roblox engine output captured through a vertical viewport. Evidence: the stock stud texture, Roblox terrain grass that draws blades only near the camera, Roblox materials, no ambient occlusion. Nothing points to Blender.
- **Characters:** real Roblox avatars built from catalog items. The green-suit presenter and Nicholas are blocky R6-style bodies with rigid limbs. BMWLux, Jandel, Cracky4 and callmehbob are R15 bodies with elbows and knees.
- **Animation:** keyframed pose-to-pose with easing. Static face decals are swapped for a new expression on a word. No lip sync, no squash and stretch, no hair or wing secondary motion. Falls are designed rigid poses; the cash piles look physics-driven.
- **Reuse:** v4 and v5 share one map and the same set pieces and choreography with a different avatar (giant red button, dive into a cash pile, lever pull, jeep, calendar room). The creator works from a saved library of sets and clips.
- **Post:** captions, real Roblox page screenshots, handwritten date stamps, flashes, pixel-block dissolves, directional blur on whip-pans and some colour grades are added in a 2D editor. The 3D render itself has no motion blur.
- **Counters:** in v3 and v4 they behave as 2D overlays; in v1 and v2 some behave as in-world panels (occluded by a character, drawn in perspective). Build one component that can do either.
- **Unknown:** whether the narrator is a human or a synthetic voice. No public statement from the creator about tooling was found.

### A3. Story structure

Each video is a biography of a real Roblox developer in 116 to 178 words.

1. **Hook, 0 to about 4 s.** A paradox or a superlative with the method withheld: "Everybody hated her because she made Roblox's biggest game." "How X became Roblox's biggest Y is actually genius." The hook shot shows the end state first (crowd, trophy, counter).
2. **Name and time anchor, about 4 to 8 s.** "This is NAME, and in YEAR he…" The year appears on a wall calendar or a handwritten stamp.
3. **Ladder of short beats.** Each sentence opens with a connective that flips direction: But, So, And, Until, However, At first. Beats alternate up and down.
4. **One or two turns** with a withheld detail: "a game that would change Roblox forever", "he decided to do something crazy".
5. **Payoff on the final word, held to the last frame.** It takes four forms: the game's name with a game card (v4, v5), an ironic loss word (v1, "NOTHING!!"), a status word (v3, "millionaire"), or a loop seam where the last line runs into the first (v2).

No end card and no spoken call to action. v2 hides one inside a joke press-quote card attributed to "Sub 2 Luckman".

Language: simple past tense, third person, short sentences, concrete years and round numbers, strong emotion words. Pauses between sentences are 0.25 to 0.5 s and never longer.

**Packaging.** Titles are lowercase, emotional and name-free, ending in "#roblox", often with ".." or "??" ("this is actually so sad.."). Descriptions are empty. Current cadence is about one Short a day.

### A4. Pacing and edit

- **Narration:** 188 to 236 words per minute, with speech covering about 90% of the runtime.
- **Cuts:** 20 to 39 real edits per video. Automatic scene detection over-counts by up to 2x because the camera moves so much.
- **Inside each shot:** 2 to 4 continuous camera moves in v4 and v5, so the composition changes every 0.5 to 0.8 s. v1 to v3 cut more often and also use locked-off close-ups for acting beats.
- **Cut placement:** roughly one shot per clause. Measured over 129 real cuts, 57% fall within 0.2 s of a clause's first word (about twice chance; strong in v4 and v5, weak in v1 and v2). Most of the rest land just before the noun that names the new picture. Working rule: cut on, or up to 3 frames before, the word the new shot illustrates.
- **Action timing:** the peak of an action (the jump lands, the prop appears) is placed on the stressed word.
- **Illustration rule:** nearly every noun phrase is shown literally or as a visual pun. "Fell off" is the character falling off a platform. "For years" is a day-to-night change. "Released a game" is a belly-flop onto a giant red button.

### A5. Visual language

- **Camera moves:** push-ins are the most common, then pull-back or crane-up reveals, orbits, tracking alongside a run, crash zooms into a face or a glowing monitor, and whip-pans. No handheld shake.
- **Sets:** 7 to about 20 small sets per video. A few recur: an office with a desk and glowing monitor, a calendar room, a stud baseplate world, a stage with a red curtain, a suburban street with a white house. Sets are often reused in a changed state as a visual rhyme (the v4 stage appears sunny with a crowd, then dark and empty).
- **Two looks:** a flat "classic baseplate" look (v1 to v3) and a stylised terrain look with cartoon clouds, haze, dense grass and bloom (81% of v4, 66% of v5).
- **Cast:** the hero, a green-suit top-hat presenter, and crowds standing for popularity (30 to 60 walking avatars, or static grids of hundreds to thousands).
- **Emotion** comes from lighting and grade (night, grayscale, red tint), face swaps and caption colour.
- **Overlay kit:** counting pills (players, visits, Robux; green rising, red falling, ticking every frame), handwritten date stamps with a typewriter reveal, a clock for time skips, a notification toast, game cards, a self-drawing line graph, a quote card. Layer order is video, card, pill, caption.
- **Transitions:** mostly hard cuts, plus white flashes, dips to black (sometimes hiding a face swap), zooming through a monitor to white, a pixel-block dissolve, and hard-edged wipes.
- **Safe area:** nothing important in the bottom 25% of the frame or under the right-hand button rail.

### A6. Captions

Shared by all five: one word at a time, hard-swapped on the spoken word and held until the next, white with a dark outline and soft shadow, in a heavy geometric sans (Montserrat ExtraBold or Poppins class), popping in over about 3 frames. Position is fixed per video.

| | Height in frame | Case | Emphasis words | Suppressed under graphics |
|---|---|---|---|---|
| v1 | 60% | lowercase | 8 words: upper case, 1.1 to 1.45x larger, coloured, extra punctuation | yes |
| v2 | 68% | lowercase | coloured, upper case | yes |
| v3 | 50% | lowercase | coloured, mostly lowercase | yes; only 46% of words are captioned |
| v4 | 70% | lowercase | none | no |
| v5 | 60% | sentence case | none | no |

Emphasis colours follow meaning: yellow for "biggest" and "genius", green for growth, red for loss and explosions, blue or indigo for sadness. Roughly 1 word in 15 to 20 is emphasised. Captions contain errors that look deliberate or at least uncorrected ("teh", "tuah" for "2", "robloxs").

### A7. Audio (inferred from spectrograms and statistics; nothing was heard)

- A single energetic, high-pitched narrator with no audible breaths and very tight gaps.
- A continuous music bed that changes section at story turns: it drops out or goes sparse at the low point and returns on the turn.
- Sound effects on events more than on cuts: a tick loop under every rolling counter, whooshes on fast moves, impacts on landings, a descending "fail" sting with each red zero, explosions.
- No fade at the end; the audio is hard-trimmed.

### A8. Factual problems in the originals

Do not carry these into your own scripts.

- **v1:** "sold… left with nothing" conflicts with reporting that BMWLux remains a co-owner of Grow a Garden. BMWLux is described as an anonymous 16-year-old.
- **v2:** "back in 2020" conflicts with Break In's 2019 release.
- **v4:** "players quit her game forever" is contradicted by the video's own game card, which shows thousands of active players.
- **v5:** the real name "Nicholas" is unverified, and sources disagree on the Murder Mystery 1 and 2 dates.

---

## Part B. How to recreate these videos with a coding LLM, step by step

### B1. The approach

Treat the video as a program. A timeline file describes every shot. A small engine written in TypeScript on three.js turns that file into frames. Headless Chromium renders the frames. ffmpeg assembles video and audio. The LLM writes the engine, then for each episode writes the script, the timeline and any new props, renders low-resolution contact sheets, looks at them and fixes what is wrong.

That look-and-fix loop is the core of the method. In the probes, most iterations went on problems visible only in a rendered frame: the camera inside a hat, a character falling the wrong way, a pill covering the caption.

Two open-source projects already work this way and can serve as starting points: `mromidev/claude-animated-shorts` (three.js inside Remotion, MIT) and `thuann-vn/claude-3d-animated-shorts` (three.js in headless Chrome with word-timed captions, MIT). Neither was tested here.

### B2. One-time build: the engine

1. **Engine core.** One imperative module, `createWorld(timeline)` returning `renderAt(frame)`, pinned to a single three.js version with explicit tone mapping and colour space. Every animated value is a pure function of the frame number; no clocks, no unseeded randomness.
2. **Look presets.** A warm sun with shadow maps, a strong blue sky fill, no ambient occlusion. Neutral tone mapping is the research recommendation and is untested. Bloom only on glowing parts. Presets for classic baseplate, stylised, night, grayscale and red tint.
3. **Characters.** A rigid-part rig built from boxes in code, with and without elbows and knees. Faces are swappable textures drawn in code. Hats, hair and wings attach at fixed points. See the Roblox terms note under Risks before settling on proportions.
4. **Clip library.** About 35 clips cover everything in the five videos. Most used: sit and type, idle, hero intro pose, cartoon run, lying spread-eagle, walk, wave, point at calendar, hop onto giant button, cheer, hands on hips, sad slump. Each clip carries a marked peak time.
5. **Camera library.** Push-in, crash zoom, pull-back, crane-up, orbit, truck, follow, whip-pan, zoom-through-screen, plus a helper that frames a subject at a chosen screen position.
6. **Set kit.** Parametric builders for the recurring sets, with procedural stud and material textures. Sets must be swappable under a continuous camera and support lighting keyframes inside a shot.
7. **Prop kit.** Calendar with editable text, giant button, lever, cash pile, clock, trophy, glowing monitor, thumbnail cards.
8. **Overlay kit.** Counting pill, handwritten stamp, clock, toast, game card, line graph, quote card, as HTML in the same page.
9. **Captions.** One word per caption from word timings, with the pop, an emphasis dictionary and suppression windows.
10. **Transitions and effects.** White flash, dip to black, pixel-block dissolve, wipe, zoom-through, directional blur for whips and crash zooms, a loop builder.
11. **Audio assembler.** Places the voice, switches music sections at marked beats, places effects from the timeline, ducks music, normalises loudness.
12. **Checks.**
    - Contact sheets, plus 30 fps strips around cuts and action peaks, because stills hide popping and foot-slide.
    - A turntable render for each new asset.
    - Automatic asserts: subject in frame, caption clear of faces, camera outside geometry, safe zones respected, each caption on the frame its word timing dictates.
    - Golden-frame tests so engine changes do not silently alter old shots.

**Timeline format.** Each shot records: the word it starts on and a frame offset; set and look; actors, each with a rig, a clip and the word its peak must hit; camera moves with start, end and easing; overlays; caption emphasis and suppression; sound cues tied to words; and the transition in. A resolver computes each clip's start as the word's time minus the clip's peak time, pre-rolls it if that falls before the shot, and rejects unknown words.

### B3. Per-episode workflow

1. **Facts.** Research the developer and game and record each claim with a source. A person approves this file.
2. **Script.** 110 to 180 words on the structure in A3. Mark emphasis words and the words that carry action peaks. A person writes or substantially edits the beat sheet.
3. **Voice.** Generate narration with a service that returns timings. Calibrate pace to about 3.2 words per second; the free voice tested came out 5% slow with long pauses after years.
4. **Timeline.** Roughly one shot per clause, cut on or just before the word the shot illustrates.
5. **New assets.** The hero avatar and any gag props not in the kit. Code first; a CC0 kit model or text-to-3D for organic shapes. A person approves the hero's turntable render.
6. **Blocking pass.** Render every shot at 540x960, look, fix. In the probes one round took 5 to 60 seconds.
7. **Polish pass.** Lighting, grades, transitions, overlays, captions.
8. **Audio.** Music sections, effects, mix.
9. **Final render** at 1080x1920, 30 fps, tagged BT.709, then the automatic checks.
10. **Human review**, including listening to the mix, then upload.

### B4. Recreating the five specific videos

1. Convert each dossier's shot list into a timeline file; the original word timings give the cut points.
2. Build the sets and avatars that video needs on top of the kit.
3. Render, then compare side by side with the original and by numbers: shot-length distribution, cuts per 10 s, words per second, caption position.
4. **Order, easiest first:**
   - **v1.** Classic block look; already partly prototyped by the probes.
   - **v2.** Classic look, but needs a custom deer creature for 10% of its runtime, a 300-avatar crowd, and two real-footage inserts that must be replaced.
   - **v3.** About 20 sets, vehicles, the largest crowd.
   - **v5, then v4.** Mostly stylised terrain, cash-pile and falling-avatar physics, a 1000-avatar crowd in v4, portal and explosion effects.

Keep these recreations and all probe outputs private. Even re-rendered and re-voiced, they reuse the original creator's scripts and shots. The format is free to use: pacing, story shape, one-word captions, counters. The creator's presenter avatar, title style and channel look are theirs; design your own.

### B5. How close it gets

One critic classified all 134 shots (211 seconds) across the five videos.

| Scenery | Share of screen time |
|---|---|
| Can be matched closely (block and stud sets, simple props, overlays) | 56% |
| Approximate only (stylised terrain, furnished interiors, physics piles, vehicles, effects) | 38% |
| Needs a custom creature or outside footage | 5% |

By video, the closely-matchable share is v1 77%, v2 74%, v3 70%, v5 34%, v4 19%.

A hero avatar with catalog hair, wings, antlers or layered clothing is prominent in 71% of the runtime. Those will read as Roblox-like, not as the same avatar. Counting that, only about 14% of frames would be hard to tell from the original.

What the probes showed against the reference:
- **Matched:** composition, studs, the pill, cut structure, and captions (word widths and pop curve matched by measurement).
- **Short of the reference:** lighting was flatter, the baseplate green was off in hue, characters read as generic blocks, hair looked like a helmet, crowds clumped, and the collapse was a stiff plank fall.
- **Untested:** the text-to-3D route for hair and accessories, the stylised look, and every set other than the baseplate.

---

## Part C. Tool stack and why

| Layer | Tool | Why | Tested here |
|---|---|---|---|
| 3D scene | three.js (TypeScript) | The most reliable 3D target for LLM-written code; rigid rigs need no skinning; ran headless with no flags | Yes |
| Renderer host | Playwright driving headless Chromium, frames piped to ffmpeg | Fastest at equal load, quickest still loop, no licence, HTML overlays captured in the same screenshot | Yes |
| Optional preview | Remotion mounting the same engine | A scrubbable timeline a person can edit. Free for individuals and teams of up to 3. On a CPU-only machine it needs the `swangle` GL setting; the documented `angle` fails | Yes, as a separate build |
| Voice | A text-to-speech API with native timings: ElevenLabs, or Cartesia as the cheaper backup | One call returns audio and timings. About $0.05 to $0.08 per take plus the plan fee | No |
| Draft voice | Kokoro (open source, CPU) | Free and fast for drafts; calm delivery, no emotion control | Yes |
| Alignment | Word timestamps matched to the script by character diff, or a true forced aligner (MMS, Montreal Forced Aligner) | Needed when the voice has no timings | First method yes |
| Captions and overlays | HTML and CSS in the render page; ASS subtitles through ffmpeg as a simpler alternative | The HTML route matched the reference pop curve exactly | Both yes |
| Assets | Code first; CC0 kits (Kenney, KayKit, Quaternius); text-to-3D on a paid plan for organic shapes | Code and CC0 kits carry no licence risk; text-to-3D terms vary by service and plan | Code route yes; text-to-3D no |
| Asset processing | glTF-Transform, gltfpack | Command-line validate, simplify, merge | Yes |
| Physics | Rapier, simulated ahead and baked | Only for cash piles and similar | No |
| Sound | YouTube Audio Library, CC0 effects, or generated audio on a paid plan | Clear licences for monetised use | Placement logic yes, with synthesized placeholders |
| Mix and encode | ffmpeg: ducking, two-pass loudness to about -14 LUFS, H.264 tagged BT.709 | Reached -13.9 LUFS; needs a limiter before normalising | Yes |
| Orchestration | A coding agent with subagents | Writes code, runs renders, views frames, iterates | Yes |

**Render speed, measured on 4 CPU cores with no GPU, at 1080x1920:**

| Scene | Seconds per frame | 45 s video |
|---|---|---|
| Plain baseplate shot, 30 avatars (three.js + Playwright) | 0.8 to 1.1 | 18 to 25 min |
| Same shot in Remotion | 0.9 to 1.6 | 20 to 44 min |
| With bloom | 1.4 to 2.1 | 32 to 47 min |
| 1000 to 2000 avatar crowd | 1.5 to 2.3 | per shot |
| Dense grass field | 3.6 or more | per shot |
| Blender on CPU (baseline, excluded) | about 56 | about 21 hours |

Budget 35 to 55 minutes per Short with the full look on a machine like this one. A GPU should be far faster; that was not measured.

**Not measured:** LLM token cost per episode, and how long the engine takes to build.

**Rejected:** Godot movie mode (needs a display), Unity and Unreal (poor headless capture), 2D-only code video tools, AI video generators (no word-synced control, inconsistent characters).

---

## Part D. What I am strongest at

Strongest, with evidence from this session:
1. **three.js and TypeScript scene code.** Rigs, procedural textures, camera paths, deterministic animation. Both web probes produced a recognisable test shot from a text brief.
2. **HTML, CSS and React overlays.** Captions, counters and cards. The caption layer matched the reference by measurement.
3. **ffmpeg, subtitle and audio tooling.** Alignment, caption files, ducking, loudness, encoding.
4. **The look-and-fix loop.** Rendering stills, reading them, and correcting framing, pose and layering.
5. **Analysis, research, scripting and planning.** Turning a reference into a shot list, writing to a measured template, finding sources.
6. **Orchestration.** Splitting work across parallel agents and having their output checked.

Weaker, and how to compensate:
- **Spatial judgement without a render.** A framing helper and cheap contact sheets fix most of it.
- **Animation appeal.** First-pass poses and timing are stiff. A human eye on hero moments helps.
- **Organic shapes** such as hair. Use kits or text-to-3D.
- **Hearing.** Sync and loudness can be measured; whether a voice or cue sounds right cannot. A person should choose the voice and approve the mix.
- **Judging the final look.** In the probes the self-assessed similarity was 5 or 6 out of 10; a person should make the call on whether a shot is good enough.

The probes and reviews were run by Opus 5.5 subagents under my direction, as instructed. They show what this model family does with these tools, not what I did by hand.

---

## Risks

Verified against sources on 17 Nov 2026 unless marked. This is not legal advice.

- **Roblox terms on avatars.** A 2022 Roblox forum post allows monetised social videos made with Roblox avatars. The current Terms of Use (effective 1 Nov 2026) and Badge Guidelines are stricter: commercial use of R6 or R15 bodies or derivatives needs Roblox's written approval, and derivatives of classic avatars are assigned to Roblox. Either design an original blocky cast that does not read as R6 or R15, or request approval at about.roblox.com/request-approval. The Name and Logo Guidelines page could not be opened; read it yourself.
- **Roblox logos, page screenshots and other developers' icons.** Do not use the Roblox logo. The terms bar Roblox interface elements and other creators' content outside the platform without authorisation. Name games in your own card design instead of screenshotting pages.
- **Real people.** Source every claim about a named developer. Use public handles only, never a real or guessed name. Drop unsourced claims about money, ownership or wrongdoing. Avoid negative framing of anyone who may be under 18.
- **YouTube's inauthentic-content rule** names templated, mass-produced stories. The review is channel-wide. Vary structure, hook, outcome and cast between episodes, keep a record of human authorship, and do not publish unedited LLM scripts. Many channels are now using this same recipe.
- **Made for Kids.** Blocky cartoon content meets several of YouTube's factors. You set the audience and carry the legal responsibility. Made for Kids removes comments and personalised ads.
- **Shorts monetisation from 1 Feb 2027.** New applicants need 1,000 subscribers plus 20M Shorts views in 90 days or 8,000 watch hours in a year. Shorts revenue is paid only in 90-day windows with 10M or more views. Plan for months without Shorts ad revenue.
- **Voice.** Generate publishable narration only while a paid plan is active, avoid beta models, and never clone or imitate the original narrator.
- **Text-to-3D licences.** Free tiers are often attribution-required or non-commercial. Use paid plans and log the licence for each asset.

## Files

- `videos/` five dossiers
- `forensics/` engine, rigs, post-production
- `research/` channel, web-native pipelines, audio and policy, assets, assets without a 3D editor, the Roblox look in three.js (the Roblox Studio and Blender reports are reference only)
- `probes/` source, renders and READMEs for the four probes
- `review/` the four critics' reports, measurements and benchmark code
