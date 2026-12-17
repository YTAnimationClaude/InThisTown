# Idea Board dispatcher: retired (2026-12-17)

The hourly "Idea Board dispatcher" that this file described was removed on 2026-12-17 (owner: "remove dispatchers completely ... replace hourly dispatchers with once a day round", "dont make them run every day on the same session otherwise they read too much cache every time").

- **This channel's automation** is `ideas/AUTOMATION.md`: once a day at 11:13 CET a fresh session "In This Town · round" (Sonnet 5.5, medium effort) follows its section "round": it keeps and picks ideas, starts the worker sessions itself (Opus 5.5 high) so every slot of the next 48 hours (03:00, 11:00, 19:00 CET) holds an episode, starts the learner every 3 days (job `learn`) and a `refill` when ideas run low, and archives finished "In This Town · " sessions.
- **The shared contract** (the launcher, the round tasks of every channel, the `jobs` queue contract, the worker prompt) is `ideas/DISPATCHER.md` in the History repository (https://github.com/Giuse002/Shorts_History). This copy only points there, so no session follows the old hourly prompt.
- `ideas/dispatcher_plan.py` (the old dispatcher's capacity and cleanup script) was removed with it; the round archives finished sessions itself.
