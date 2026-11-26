---
name: idea-board
description: Work with the In This Town Idea Board (the page where the owner keeps or drops episode ideas). Use when asked to add or generate episode ideas, fill the board, make the next episodes from it, update an idea's status, or report what is on it.
---

# Idea Board

Read `ideas/IDEA_BOARD.md` first: it has this channel's board link, the fields and the status rules. Automatic production (the board's jobs `build`, `revise`, `voice`, `publish`, `learn`, `refill`, `check`) follows `ideas/AUTOMATION.md`. Load the database tool with ToolSearch `select:ArtifactData`; every call takes the board's `url`.

## Job 1: add ideas ("fill the board with N ideas")
1. Read everything already there: `ArtifactData list` on `ideas` with `query.limit: 1000`, paging with `query.cursor` until there is no `next_cursor`. Also list the episodes already made (`*-video/` folders, `videos/`, `git ls-remote origin 'refs/heads/video/*'`), and run `ideas/youtube_uploads.sh` for every video actually on the channel. Note every slug and topic, whatever its status: no rule or story already published, made or on the board may come back, even under a different title.
2. Write the ideas. Each one: `title` (no spoiler), `summary` (2-4 plain sentences: the town's rule, who is in it, what happens, how it ends, so the owner can judge it from the card alone; a title alone is never enough), `hook` (written like a title: `ideas/IDEA_BOARD.md`, "Opening lines") ("In this town, …"), `reveal` (the ending or twist), `why`, `seconds` (about 120), and a `rank` if you can order them. Follow the story rules in CLAUDE.md, vary tone and endings across the batch, and repeat nothing already made or on the board. Research subagents run on Opus 5.5 at high effort (CLAUDE.md, "Models").
3. Write them as new documents with `status: "new"`, `added` (now, ISO), `added_by` (this session's title), in `batch` calls of up to 50 (`op: "set"`, `collection: "ideas"`, `doc_id: <slug>`, no `if_version` for new documents).
4. Tell the owner how many were added, and give the board link.

For large numbers (hundreds), work in rounds of about 50-100, so the owner can start reviewing early and the quality stays even.

## Job 2: make the next episodes ("make the next 5")
1. `ArtifactData query` on `ideas` with `where: [["status", "==", "kept"]]`. Take starred ones (`priority: true`) first, then the oldest `decided`. Skip anything with a `claimed_by`.
2. Check it was not published in the meantime (`ideas/youtube_uploads.sh`); if it was, put that in `note` and tell the owner instead of making it. Claim each one before starting: `update` with `if_version`, `{status: "in_production", claimed_by: <this session's title>, claimed_at: <now>, branch: <branch>, updated: <now>}`. If the version check fails, re-read; if someone else claimed it, take the next idea.
3. Read the owner's `note` on each idea and follow it.
4. Make each episode following CLAUDE.md (script, voice, build steps, visual rules), one `video/<slug>` branch per episode, slug = the idea's id. The owner usually says "go" to skip script approval; otherwise wait for it.
5. When a draft is ready for review: `update` to `status: "draft"` with `draft_url` (where the owner can watch it) and `updated`. Stop and show the owner the drafts.
6. After the owner approves and it is posted: `status: "published"` and `video_url`.
7. If an idea does not work out (the story does not hold together, it repeats an earlier episode): put the reason in `note`, set it back to `kept` with `claimed_by` removed (`{"__delete__": true}`), and tell the owner. Never drop it yourself.

## Job 3: report
`list` the board and count by status; say how many are waiting for review, kept, in production, drafts and published, and give the link.
