#!/usr/bin/env python3
"""Helpers for one episode folder (<name>-video/), used by the Idea Board workers (ideas/AUTOMATION.md).
Standard library only; it reads the script straight out of the folder's make_voice.py (the list L) without running it.

  python3 tools/episode.py draft  <folder> [--force]   provisional timeline.json estimated from the script, no voice, no credits
  python3 tools/episode.py script <folder>             the script as plain text (for the board card's "Script")
  python3 tools/episode.py voice-plan <folder> [--clean]
                                                       which lines need an ElevenLabs generation (raw audio missing, or the
                                                       spoken text, speaker or voice changed since it was generated) and how
                                                       many characters that is; --clean deletes the stale audio of those lines
  python3 tools/episode.py voice-record <folder>       after make_voice.py: remember what every raw_NNN.mp3 says (audio/voiced.json)

Why "draft": build.py, check.js and sheet.js only need timeline.json (shots.js cuts on its word timings), not the audio.
The draft timeline has the same shape as the one make_voice.py writes ({duration, lines: [{id, spk, text, start, end,
words: [{w, s, e}]}]}, plus "draft": true), with speaking rates measured on the eleven voiced episodes made at T = 1.0
(total length within 6 s of the real one, half of them within 1 s). make_voice.py overwrites it with the real timings.
"""
import ast, json, os, sys

# characters per second of spoken text, per speaker, measured from the voiced episodes (T = 1.0, gaps x1.2)
RATE = {'milo': 22.0, 'gran': 20.8, 'pell': 18.5, 'dash': 24.2, 'zara': 23.8, 'mochi': 25.4, 'mom': 21.1, 'mailman': 22.0}
DEFAULT_RATE = 21.5
LEAD, TAIL = 0.25, 0.4          # make_voice.py: 0.25 s of silence before the first line, 0.4 s after the last


def load(folder):
    src = open(os.path.join(folder, 'make_voice.py')).read()
    vals = {}
    for node in ast.parse(src).body:
        if isinstance(node, ast.Assign):
            for tgt in node.targets:
                if isinstance(tgt, ast.Name) and tgt.id in ('L', 'VOICES', 'T', 'GAPK'):
                    vals[tgt.id] = ast.literal_eval(node.value)
    if 'L' not in vals:
        sys.exit('make_voice.py has no literal list L')
    lines = []
    for row in vals['L']:
        i, spk, text, gap = row[:4]
        opt = row[4] if len(row) > 4 and isinstance(row[4], dict) else {}
        lines.append({'id': i, 'spk': spk, 'text': text, 'gap': gap, 'say': opt.get('say', text)})
    return lines, vals.get('VOICES', {}), vals.get('T', 1.0), vals.get('GAPK', 1.2)


def draft(folder, force=False):
    out = os.path.join(folder, 'timeline.json')
    if os.path.exists(out) and not force:
        try:
            old = json.load(open(out))
        except Exception:
            old = {}
        if not old.get('draft'):
            sys.exit('timeline.json comes from the real voice (make_voice.py); not overwriting it. Use --force only if the spoken words changed.')
    lines, voices, T, gapk = load(folder)
    t, res = LEAD, []
    for ln in lines:
        v = voices.get(ln['spk'], ())
        # the measured rates are at T = 1.0; speakers with their own tempo in VOICES (Grandma, Mister Pell) ignore T
        rate = RATE.get(ln['spk'], DEFAULT_RATE) * (1.0 if len(v) > 2 else T)
        dur = max(0.4, len(ln['say']) / rate)
        words = ln['text'].split()
        # spread the words over the line by length, with a little extra room after punctuation
        wts = [len(w) + 1 + (3 if w[-1] in '.,?!;:' else 0) for w in words] or [1]
        tot, acc, ws = sum(wts), 0.0, []
        for w, k in zip(words, wts):
            s = t + dur * acc / tot; acc += k; e = t + dur * acc / tot
            ws.append({'w': w, 's': round(s, 3), 'e': round(s + (e - s) * 0.9, 3)})
        res.append({'id': ln['id'], 'spk': ln['spk'], 'text': ln['text'], 'start': round(t, 3), 'end': round(t + dur, 3), 'words': ws})
        t += dur + ln['gap'] * gapk
    total = round(t + TAIL, 3)
    json.dump({'duration': total, 'draft': True, 'lines': res}, open(out, 'w'), indent=0)
    nw = sum(len(l['words']) for l in res)
    print(f'draft timeline.json: {len(res)} lines, {nw} words, about {total:.0f} s (estimated; make_voice.py replaces it)')


def script(folder):
    lines, _, _, _ = load(folder)
    for ln in lines:
        name = {'gran': 'Grandma', 'pell': 'Mister Pell', 'mailman': 'The mailman'}.get(ln['spk'], ln['spk'].capitalize())
        print(f"{name}: {ln['text']}" + (f"  [spoken: {ln['say']}]" if ln['say'] != ln['text'] else ''))


def _voiced(folder):
    p = os.path.join(folder, 'audio', 'voiced.json')
    return json.load(open(p)) if os.path.exists(p) else {}


def voice_plan(folder, clean=False):
    lines, voices, _, _ = load(folder)
    done, need = _voiced(folder), []
    for ln in lines:
        raw = os.path.join(folder, 'audio', f"raw_{ln['id']:03d}.mp3")
        key = [ln['spk'], ln['say'], (voices.get(ln['spk']) or [''])[0]]
        ok = os.path.exists(raw) and os.path.getsize(raw) > 2000 and done.get(str(ln['id'])) == key
        if not ok:
            need.append(ln)
            if clean:
                for f in (f"raw_{ln['id']:03d}.mp3", f"line_{ln['id']:03d}.wav", f"align_{ln['id']:03d}.json"):
                    fp = os.path.join(folder, 'audio', f)
                    if os.path.exists(fp): os.remove(fp)
    chars = sum(len(l['say']) for l in need)
    print(f'{len(need)} of {len(lines)} lines need a generation, {chars} characters (eleven_multilingual_v2: about 1 credit per character)')
    for l in need: print(f"  line {l['id']} ({l['spk']}): {l['say'][:70]}")


def voice_record(folder):
    lines, voices, _, _ = load(folder)
    rec = {}
    for ln in lines:
        raw = os.path.join(folder, 'audio', f"raw_{ln['id']:03d}.mp3")
        if os.path.exists(raw) and os.path.getsize(raw) > 2000:
            rec[str(ln['id'])] = [ln['spk'], ln['say'], (voices.get(ln['spk']) or [''])[0]]
    old = _voiced(folder)
    old = {k: v for k, v in old.items() if k in rec}
    old.update(rec)
    json.dump(old, open(os.path.join(folder, 'audio', 'voiced.json'), 'w'), indent=0)
    print(f'audio/voiced.json: {len(rec)} of {len(lines)} lines recorded')


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cmd, folder = sys.argv[1], sys.argv[2].rstrip('/')
    flags = sys.argv[3:]
    if cmd == 'draft': draft(folder, '--force' in flags)
    elif cmd == 'script': script(folder)
    elif cmd == 'voice-plan': voice_plan(folder, '--clean' in flags)
    elif cmd == 'voice-record': voice_record(folder)
    else: sys.exit(__doc__)
