# In This Town, Every Argument Goes to Court

**Title options**
1. In This Town, Every Argument Goes to Court ⚖️ (used)
2. In This Town, Even the Smallest Fight Goes to Court ⚖️
3. In This Town, You Can Sue Your Sister Over Pie 🥧

**Pinned comment** (paste in YouTube Studio and pin it)
Be honest: have you ever eaten the last slice and let someone else take the blame? 🥧⚖️

**Thumbnail:** thumbnail.jpg (Milo and Mochi pointing at each other across Exhibit A, the last slice of pie, while the judge raises her gavel; "WHO ATE THE PIE?").

**publish_at** above is only the next free slot at build time; the publish job sets the real one.

**Voice:** one ElevenLabs generation on 2026-12-17 (build), 42 lines, 2147 characters (eleven_multilingual_v2).
**Take check:** every line transcribed again with faster-whisper large-v3; all words heard as written ("11"/"Eleven" and "10"/"ten" are whisper spelling only). Two lines checked further:
- Line 22 (Zara: "asleep by eight"): large-v3 hears "asleep. I ate."; small.en and medium.en both hear "asleep by eight", and the waveform shows the closure and voiced release of the "b". Kept.
- Line 30 (Mom: "The court fines itself one pie"): the take had a "d" in "fines" (a 26 ms closure and a release burst at 1.877 to 1.919 s of the line). That piece is cut out in `make_voice.py` (the line's `fx`, padded back to the same length, so no other line moved); no new generation. The speech models still write "finds itself" (a common phrase they prefer), so the result could not be confirmed by transcription; the cut removes the only sound that separates "finds" from "fines".
The opening line ends falling ("ones." 213 → 192 Hz), not rising. The stutter check passed.
