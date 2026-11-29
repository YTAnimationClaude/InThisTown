# In This Town, You Must Answer the Owl When It Asks Who

**Title options**
1. In This Town, You Must Answer the Owl When It Asks Who 🦉 (used)
2. In This Town, the Owl Needs to Know Who You Are 🦉
3. In This Town, Never Ignore the Owl at Your Window 🌙

**Pinned comment** (paste in YouTube Studio and pin it)
Quick, the owl is at your window: what do you say? 🦉 (Whatever you do, don't pretend to be asleep.)

**Thumbnail:** thumbnail.jpg (the owl glaring through the bedroom window at night while Milo sits bolt upright in bed; "ANSWER THE OWL!").

**publish_at** above is only the next free slot at build time; the publish job sets the real one.

**Voice:** one ElevenLabs generation on 2026-11-29 (build), 40 lines, 2172 characters (eleven_multilingual_v2).
**Take check:** every line transcribed again with faster-whisper large-v3. All of Milo's, Mom's, Grandma's, the mailman's, Dash's, Zara's and Mochi's words heard as written ("Mr."/"Mister", "3"/"three", "Muchie"/"Mochi" and "Pal"/"Pell" are whisper spelling only). Two owl lines (14 "Who?" and 38 "Steve.") came with a stray sound before the word; it is trimmed in `make_voice.py` (`atrim` in the line's `fx`), no new generation. The loudest "WHO?" (line 16) is a long hooting "whooo", which whisper hears as "whoa".
