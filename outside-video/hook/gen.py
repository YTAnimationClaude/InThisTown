import json, subprocess, sys, itertools
VID = 'TX3LPaxmHKxFdv7VOQHJ'; SR = 44100; ratio = 2 ** (5.5 / 12)
takes = [(txt, seed, stab) for txt in ('Ever.', 'Ever!', 'EVER.', 'Ever. Ever.') for seed, stab in ((11, 0.3), (23, 0.3), (37, 0.45))]
for k, (txt, seed, stab) in enumerate(takes):
    body = json.dumps({'text': txt, 'model_id': 'eleven_multilingual_v2', 'seed': seed, 'previous_text': 'In this town, nobody goes outside.', 'voice_settings': {'stability': stab, 'similarity_boost': 0.75, 'style': 0.6, 'speed': 1.2}})
    f = f'take_{k:02d}.mp3'
    r = subprocess.run(['curl', '-sS', '-m', '40', '-o', f, '-w', '%{http_code}', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True)
    if r.stdout != '200': print('fail', k, r.stdout, open(f).read()[:200]); continue
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={SR * ratio:.0f},aresample={SR},atempo={1.0 / ratio:.4f}', '-ac', '1', f'take_{k:02d}.wav'], check=True)
    print(k, txt, seed, stab, 'ok', flush=True)
json.dump(takes, open('takes.json', 'w'))
