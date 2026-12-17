# Idea Board

**This channel's board:** [Idea Board In This Town](https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp) — `https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp`

**Fully automatic production (since 2026-12-17; automatic since 2026-11-26):** the daily round (once a day at 11:13 CET; `ideas/AUTOMATION.md`, job `round`, which replaced the shared hourly dispatcher on 2026-12-17) keeps and picks ideas itself (starred and owner-kept first, then the lowest `rank` among `new` ones) and starts one automatic session per job, so every slot of the next 48 hours (03:00, 11:00, 19:00 CET) holds an episode. Each build goes from the story through the scene, the voice and the render to its own gate of checks and then schedules the episode itself, with no review (owner, 2026-12-17: "For everyone of them!!!!"); only an episode that fails the gate waits in Final check. A learner every 3 days may change anything about future episodes and the ideas (keep, restore, re-rank, rewrite, drop with a reason, add; owner, 2026-12-17: "whatever they want full power"). The statuses, fields and every job are in `ideas/AUTOMATION.md`. A chat request such as "make the next 5" queues builds through the board too (the `idea-board` skill, Job 2); the old manual draft flow is no longer used on this channel.

The Idea Board is a page where the owner reviews video ideas for this channel: one tap to **Keep**, **★ Priority** or **Drop**. Claude sessions fill it with ideas and produce the kept ones. The owner works on the page; sessions work on its database with the `ArtifactData` tool (load it with ToolSearch: `select:ArtifactData`). The `idea-board` skill (`.claude/skills/idea-board/`) walks through each job step by step.

## The data

One collection, `ideas`, one document per idea. The document id is the idea's **slug** (lowercase letters, digits and dashes, e.g. `paper-bag`), and it is the same slug as the episode's `videos/<slug>/` folder and its `video/<slug>` branch once it is made.

| Field | Who writes it | Meaning |
|---|---|---|
| `title` | Claude | Working title, as it could appear on YouTube (never spoils the ending) |
| `summary` | Claude | **Required.** 2-4 plain sentences that make the idea unambiguous on their own: the town's strange rule, who is in it (Milo, Mochi, Zara, Dash, Grandma…), what happens, and how it ends. The owner decides from the card alone, so a title is never enough. |
| `hook` | Claude | The opening line, always "In this town, …" stating one strange rule, written like a title (see "Opening lines" below) |
| `reveal` | Claude | The ending or twist |
| `why` | Claude | Why it can work: the pattern or comparable hit it follows |
| `seconds` | Claude | Expected length (episodes run about 2 minutes) |
| `rank` | Claude | Lower = more promising (1 = best); written by `refill` and re-ranked by `learn`; the board shows ideas to review in this order and the round makes the lowest first |
| `added`, `added_by` | Claude | ISO time; the session that added it |
| `status` | see below | `new`, `kept`, `dropped`, `in_production`, `final_review`, `revising`, `publishing`, `published` (`ideas/AUTOMATION.md`); `voice_review` and `voicing` are legacy (the Approve voice step, removed on 2026-11-26), `draft` too (the manual flow before 2026-11-26) |
| `priority` | owner | `true` when starred |
| `kept_by`, `approved_by`, `dropped_by`, `drop_reason` | Claude | `kept_by: "auto"` when the round kept it; `approved_by: "automatic"` when its build passed the gate and published it; `dropped_by: "learn"` and `drop_reason` when the learner dropped it (all since 2026-12-17) |
| `note` | owner | Free text for Claude: an angle, a change, why it was dropped. **Read it before making the video.** |
| `note_at` | page | ISO time the owner last saved `note` (the feedback learner counts notes by it) |
| `error` | Claude | Anything the owner must read or decide, in plain words; shown on every card ("Needs attention"). Claude writes owner messages here, not in `note` (`note` is the owner's) |
| `decided`, `updated` | page / Claude | ISO times |
| `branch` | Claude | The episode's branch, `video/<slug>` |
| `job`, `job_requested`, `worker`, `worker_started`, `heartbeat`, `progress` | board / Claude | The automatic job and the session doing it (`ideas/AUTOMATION.md`, "How a worker starts"); `claimed_by`, `claimed_at` are legacy |
| `draft_url`, `preview_url`, `video_url` | Claude | The finished episode's review copy as a download link and as a player (the build sets both, at the end of its voice and render steps); the published video |

**Status flow (since 2026-12-17):** `new` → owner: Keep, ★ Priority or Drop, or the round keeps it, or the learner keeps, drops (with a reason) or restores it → `kept` → automatic: `in_production` (story, scene, voice, render, the gate) → `publishing` (in the same session) → `published`. An episode that fails the gate goes to `final_review` with the problem in `error`: owner: Approve & publish → `publishing`, or Request changes → `revising` → the gate again (`ideas/AUTOMATION.md`). From 2026-11-26 to 2026-12-17 every episode stopped in `final_review` for the owner; until 2026-11-26 a script-and-stills review came first (`voice_review`, then Approve voice → `voicing`); ideas still in those statuses finish as `ideas/AUTOMATION.md` says (legacy `voice` job, round step 2). (Before 2026-11-26 the flow was `in_production` → `draft` → `published`, made by hand in a chat session; `draft` and `claimed_by` are legacy.)
- The owner keeps, stars, drops and restores ideas. Since 2026-12-17 the daily round also keeps `new` ideas to fill the slots (`kept_by: "auto"`), the round drops, with `drop_reason`, a card that failed twice (`ideas/AUTOMATION.md`, round step 3e), and the `learn` job has full power over the ideas (owner, 2026-12-17: "whatever they want full power"): it may keep, restore, re-rank, rewrite, drop (with `drop_reason`) and add ideas. Nothing else moves an idea out of `new`, and no session but the learner restores an idea; no session stars one.
- Claude sets `new` (when adding); the automatic jobs move an idea through the statuses above. If an episode cannot be made, write the reason in `error` (the owner sees it on the card) and set it back to `kept` without `job`; do not delete the idea.
- Never delete documents: the board is the record of what was considered.

## Opening lines: write them like titles (owner's standing instruction, 2026-11-25)
The owner found that titles on the Idea Boards work better as openings than the hooks did: a good title states the whole promise in one short, concrete, surprising claim, so the viewer knows at once what they will get. For In This Town the opening line is always "In this town, ..." stating one strange rule; write that rule the way a title would:
1. **The rule is a concrete claim**, not a vague mood: "In this town, nobody is allowed to stand up," not "In this town, things are different."
2. **The strangest part comes first and plainly**, with the number or detail that makes it land.
3. **Short and sayable:** about 8 to 15 words, easy to say aloud.
4. **Often the title, said aloud after "In this town,", is the best opening line**; the opening line may say more than the title, never less.
5. **Never the ending.** The twist stays for the end.
6. **It opens a question the viewer must have answered** (learn, 2026-12-17: every published episode whose hook made viewers need to know why or what happens got over 100 views, median 1,221; 6 of the 15 weaker hooks stalled under 100): a hidden reason, a cost, a danger or a secret, not just a pretty oddity. "In this town, every house has one door nobody opens" asks why; "In this town, somebody pulls up the moon" only describes.

## Rules for every session
- **Writes need the version.** Read an idea (`get`, `list` or `query`) and pass its `version` as `if_version` on every `update`. Creating a new idea needs none. Write up to 50 ideas per `batch`.
- **No repeats, and never anything already published.** Before adding ideas, read the whole board (`list`, paging with `query.cursor`), the episodes already in the repository (`*-video/` folders, `videos/`, and the `video/*` branches), and the channel's real YouTube upload list: `ideas/youtube_uploads.sh` prints every video on the channel (it runs the publishing workflow's read-only `uploads` mode; videos uploaded by hand have no other record). Skip anything with the same rule or the same story, in any status, including dropped ideas, even if the title is different. Check the upload list again right before making a video.
- **Ideas follow the channel's story rules (CLAUDE.md):** "In this town, …" opening, Milo narrating in the first person, the usual cast, varied tone (eerie, high-stakes or funny with a hook; no gentle whimsy without threat or mystery: CLAUDE.md, "Story rules") and endings, no repeated button joke, never ending on the opening line.
- **Claim before you make.** A worker marks the idea taken (`worker`, `worker_started`, with `if_version`) before it starts a job, so two sessions never make the same episode; it skips an idea another live worker holds (`ideas/AUTOMATION.md`, "How a worker starts").
- **Keep the board current.** Update the status the moment it changes, so the owner always sees where every idea is.

## Making a new board (new channel)
`ideas/idea-board.html` is the page. Publish it with the Artifact tool as a new artifact titled `Idea Board <Channel>` (replace `__CHANNEL__`, `__REPO__` in the file; publish; then put the new link in `__URL__` and in this file's first line, and publish again), `icon: "lightbulb"`, `capabilities: {"db": {}}`. Then add the link to `CLAUDE.md`, "Idea Board".
