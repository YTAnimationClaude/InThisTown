# Idea Board

**This channel's board:** [Idea Board In This Town](https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp) — `https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp`

**Automatic production (2026-11-26):** kept ideas are made by automatic sessions, from the build (story, scene, voice, render) through the one owner review, the final check, to publishing (since 2026-11-26 there is no script-and-stills review and no Approve voice); the statuses, fields and every job are in `ideas/AUTOMATION.md`. The sessions are started by the shared Idea Board dispatcher (`ideas/DISPATCHER.md`) from the board's `jobs` queue. A chat request such as "make the next 5" queues builds through the board too (the `idea-board` skill, Job 2); the old manual draft flow is no longer used on this channel.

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
| `rank` | Claude | Optional: lower = more promising; the board shows ideas to review in this order |
| `added`, `added_by` | Claude | ISO time; the session that added it |
| `status` | see below | `new`, `kept`, `dropped`, `in_production`, `final_review`, `revising`, `publishing`, `published` (`ideas/AUTOMATION.md`); `voice_review` and `voicing` are legacy (the Approve voice step, removed on 2026-11-26), `draft` too (the manual flow before 2026-11-26) |
| `priority` | owner | `true` when starred |
| `note` | owner | Free text for Claude: an angle, a change, why it was dropped. **Read it before making the video.** |
| `note_at` | page | ISO time the owner last saved `note` (the feedback learner counts notes by it) |
| `error` | Claude | Anything the owner must read or decide, in plain words; shown on every card ("Needs attention"). Claude writes owner messages here, not in `note` (`note` is the owner's) |
| `decided`, `updated` | page / Claude | ISO times |
| `branch` | Claude | The episode's branch, `video/<slug>` |
| `job`, `job_requested`, `worker`, `worker_started`, `heartbeat`, `progress` | board / Claude | The automatic job and the session doing it (`ideas/AUTOMATION.md`, "How a worker starts"); `claimed_by`, `claimed_at` are legacy |
| `draft_url`, `preview_url`, `video_url` | Claude | The finished episode's review copy as a download link and as a player (the build sets both, at the end of its voice and render steps); the published video |

**Status flow (owner's decision, 2026-11-26):** `new` → owner: `kept` or `dropped` (the Keep is also the consent for the build's one ElevenLabs generation) → automatic: `in_production` (story, scene, voice, render) → `final_review` → owner: Approve & publish → `publishing` → `published`; Request changes at the final check → `revising` → back to `final_review` (`ideas/AUTOMATION.md`). Until 2026-11-26 a script-and-stills review came first (`voice_review`, then Approve voice → `voicing`); ideas still in those statuses finish as `ideas/AUTOMATION.md` says (legacy `voice` job, check step 2b). (Before 2026-11-26 the flow was `in_production` → `draft` → `published`, made by hand in a chat session; `draft` and `claimed_by` are legacy.)
- Only the owner moves an idea out of `new`, and only the owner drops or restores ideas. Claude never keeps, stars or drops an idea itself.
- Claude sets `new` (when adding); the automatic jobs move an idea through the statuses above. If an episode cannot be made, write the reason in `error` (the owner sees it on the card) and set it back to `kept` without `job`; do not delete the idea.
- Never delete documents: the board is the record of what was considered.

## Opening lines: write them like titles (owner's standing instruction, 2026-11-25)
The owner found that titles on the Idea Boards work better as openings than the hooks did: a good title states the whole promise in one short, concrete, surprising claim, so the viewer knows at once what they will get. For In This Town the opening line is always "In this town, ..." stating one strange rule; write that rule the way a title would:
1. **The rule is a concrete claim**, not a vague mood: "In this town, nobody is allowed to stand up," not "In this town, things are different."
2. **The strangest part comes first and plainly**, with the number or detail that makes it land.
3. **Short and sayable:** about 8 to 15 words, easy to say aloud.
4. **Often the title, said aloud after "In this town,", is the best opening line**; the opening line may say more than the title, never less.
5. **Never the ending.** The twist stays for the end.

## Rules for every session
- **Writes need the version.** Read an idea (`get`, `list` or `query`) and pass its `version` as `if_version` on every `update`. Creating a new idea needs none. Write up to 50 ideas per `batch`.
- **No repeats, and never anything already published.** Before adding ideas, read the whole board (`list`, paging with `query.cursor`), the episodes already in the repository (`*-video/` folders, `videos/`, and the `video/*` branches), and the channel's real YouTube upload list: `ideas/youtube_uploads.sh` prints every video on the channel (it runs the publishing workflow's read-only `uploads` mode; videos uploaded by hand have no other record). Skip anything with the same rule or the same story, in any status, including dropped ideas, even if the title is different. Check the upload list again right before making a video.
- **Ideas follow the channel's story rules (CLAUDE.md):** "In this town, …" opening, Milo narrating in the first person, the usual cast, varied tone and endings, no repeated button joke, never ending on the opening line.
- **Claim before you make.** A worker marks the idea taken (`worker`, `worker_started`, with `if_version`) before it starts a job, so two sessions never make the same episode; it skips an idea another live worker holds (`ideas/AUTOMATION.md`, "How a worker starts").
- **Keep the board current.** Update the status the moment it changes, so the owner always sees where every idea is.

## Making a new board (new channel)
`ideas/idea-board.html` is the page. Publish it with the Artifact tool as a new artifact titled `Idea Board <Channel>` (replace `__CHANNEL__`, `__REPO__` in the file; publish; then put the new link in `__URL__` and in this file's first line, and publish again), `icon: "lightbulb"`, `capabilities: {"db": {}}`. Then add the link to `CLAUDE.md`, "Idea Board".
