---
name: idea-board
description: Work with the In This Town Idea Board (the page where the owner keeps or drops episode ideas). Use when asked to add or generate episode ideas, fill the board, make the next episodes from it, update an idea's status, or report what is on it.
---

# Idea Board

Read `ideas/IDEA_BOARD.md` first: it has this channel's board link, the fields and the status rules. Automatic production (the jobs `round`, `build`, `revise`, `publish`, `learn`, `refill`; `voice` only for legacy ideas in `voicing`) follows `ideas/AUTOMATION.md`. Since 2026-12-17 it is fully automatic, with no review: the daily round (11:13 CET) keeps and picks ideas and starts the sessions; a build goes on to the voice (one ElevenLabs generation, the pipeline's consent), the render, its own gate and the scheduling; only an episode that fails the gate waits in Final check; a learner every 3 days may change anything about future episodes and the ideas. Load the database tool with ToolSearch `select:ArtifactData`; every call takes the board's `url`.

## Job 1: add ideas ("fill the board with N ideas")
1. Read everything already there: `ArtifactData list` on `ideas` with `query.limit: 1000`, paging with `query.cursor` until there is no `next_cursor`. Also list the episodes already made (`*-video/` folders, `videos/`, `git ls-remote origin 'refs/heads/video/*'`), and run `ideas/youtube_uploads.sh` for every video actually on the channel. Note every slug and topic, whatever its status: no rule or story already published, made or on the board may come back, even under a different title.
2. Write the ideas. Each one: `title` (no spoiler), `summary` (2-4 plain sentences: the town's rule, who is in it, what happens, how it ends, so the owner can judge it from the card alone; a title alone is never enough), `hook` (written like a title: `ideas/IDEA_BOARD.md`, "Opening lines") ("In this town, …"), `reveal` (the ending or twist), `why`, `seconds` (about 120), and a `rank` if you can order them. Follow the story rules in CLAUDE.md, vary tone and endings across the batch, and repeat nothing already made or on the board. Research subagents run on Opus 5.5 at high effort (CLAUDE.md, "Models").
3. Write them as new documents with `status: "new"`, `added` (now, ISO), `added_by` (this session's title), in `batch` calls of up to 50 (`op: "set"`, `collection: "ideas"`, `doc_id: <slug>`, no `if_version` for new documents).
4. Tell the owner how many were added, and give the board link.

For large numbers (hundreds), work in rounds of about 50-100, so the owner can start reviewing early and the quality stays even.

## Job 2: make the next episodes ("make the next 5")
Production on this channel is automatic (`ideas/AUTOMATION.md`): a chat request to make episodes queues `build` jobs through the board, exactly as the board does, instead of making drafts in the chat session. The next daily round (11:13 CET, up to 24 hours later) then starts one worker session per episode; when the owner wants them started now, this chat session starts each one itself exactly as `ideas/AUTOMATION.md`, round, "Starting a session" says (marking its `jobs` document `started`).
1. `ArtifactData query` on `ideas` with `where: [["status", "==", "kept"]]`. Take starred ones (`priority: true`) first, then the oldest `decided`. Skip anything that already has a `job`, and anything with an `error` unless the owner named that idea (the board skips those too).
2. Check it was not published or made in the meantime (`ideas/youtube_uploads.sh`, the `video/*` branches); if it was, put that in `error` and tell the owner instead of queueing it.
3. Respect the limits (`ideas/AUTOMATION.md`, "The flow on the board"): at most 18 in the pipeline and at most 10 automatic builds being worked on; say how many could not start yet.
4. For each idea: `update` with `if_version` `{status: "in_production", job: "build", job_requested: <now>, updated: <now>}`, removing `worker`, `worker_started`, `heartbeat`, `progress` and `error` (`{"__delete__": true}`). Then queue it: `get` the jobs document `job-build-slug-<slug>` and, unless it is already `queued` or `starting`, `set` it to `{title: "In This Town · build <slug>", line: "job=build slug=<slug>", status: "queued", requested: <now>}` (`ideas/AUTOMATION.md`, "The jobs queue").
5. Tell the owner how many were queued, when they start (the next round, or now if this session started them), and that each is voiced, rendered and scheduled at the next free slot automatically, with no review; only an episode that fails its own checks comes back to the board's **Final check** with the problem on the card.
6. If the owner asks for an episode to be made in this chat session instead, follow `ideas/AUTOMATION.md`, job `build`, yourself (mark the idea taken as a worker does). The old flow (`status: "draft"`, `claimed_by`) is legacy and no longer used.
7. If an idea does not work out (the story does not hold together, it repeats an earlier episode): put the reason in `error`, set it back to `kept` with `job` removed, and tell the owner. Never drop it yourself.

## Job 3: report
`list` the board and count by status; say how many are in To review, kept, in production, waiting in Final check (gate failures, with their `error`), scheduled and published, and the round's last summary (`meta/round`), which ideas show an `error`, and give the link.
