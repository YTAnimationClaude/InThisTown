# Idea Board

**This channel's board:** [Idea Board In This Town](https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp) — `https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp`

**Automatic production (2026-11-26):** kept ideas are made by automatic sessions, from the script-and-stills review to publishing; the statuses, fields and every job are in `ideas/AUTOMATION.md`.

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
| `status` | see below | `new`, `kept`, `dropped`, `in_production`, `draft`, `published` |
| `priority` | owner | `true` when starred |
| `note` | owner | Free text for Claude: an angle, a change, why it was dropped. **Read it before making the video.** |
| `decided`, `updated` | page / Claude | ISO times |
| `claimed_by`, `claimed_at`, `branch` | Claude | Which session is making it, since when, on which branch |
| `draft_url`, `video_url` | Claude | Link to the draft for review; the published video |

**Status flow:** `new` → owner: `kept` or `dropped` → Claude: `in_production` → `draft` → `published`. With automatic production the flow after `kept` is `in_production` → `voice_review` (script and stills) → `voicing` → `final_review` → `publishing` → `published` (`ideas/AUTOMATION.md`).
- Only the owner moves an idea out of `new`, and only the owner drops or restores ideas. Claude never keeps, stars or drops an idea itself.
- Claude sets `new` (when adding) and `in_production`, `draft`, `published`. If the owner rejects a draft or the video cannot be made, write `note` and ask the owner; do not delete the idea.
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
- **Claim before you make.** Set `in_production` with `claimed_by` before starting a video, so two sessions never make the same episode. Skip ideas another session claimed.
- **Keep the board current.** Update the status the moment it changes, so the owner always sees where every idea is.

## Making a new board (new channel)
`ideas/idea-board.html` is the page. Publish it with the Artifact tool as a new artifact titled `Idea Board <Channel>` (replace `__CHANNEL__`, `__REPO__` in the file; publish; then put the new link in `__URL__` and in this file's first line, and publish again), `icon: "lightbulb"`, `capabilities: {"db": {}}`. Then add the link to `CLAUDE.md`, "Idea Board".
