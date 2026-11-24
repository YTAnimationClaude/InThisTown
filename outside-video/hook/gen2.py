import json, subprocess
VID = 'TX3LPaxmHKxFdv7VOQHJ'; SR = 44100; ratio = 2 ** (5.5 / 12)
takes = [(txt, seed) for txt in ('In this town, nobody goes outside. Ever.', 'In this town, nobody goes outside... Ever.', 'In this town, nobody goes outside. EVER.', 'In this town, nobody goes outside. Ever!') for seed in (5, 17, 29, 41)]
for k, (txt, seed) in enumerate(takes):
    body = json.dumps({'text': txt, 'model_id': 'eleven_multilingual_v2', 'seed': seed, 'voice_settings': {'stability': 0.3, 'similarity_boost': 0.75, 'style': 0.6, 'speed': 1.2}})
    f = f'full_{k:02d}.mp3'
    r = subprocess.run(['curl', '-sS', '-m', '40', '-o', f, '-w', '%{http_code}', '-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', '-H', 'xi-api-key: placeholder', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True)
    if r.stdout != '200': print('fail', k, r.stdout); continue
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-af', f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate={SR * ratio:.0f},aresample={SR},atempo={1.0 / ratio:.4f}', '-ac', '1', f'full_{k:02d}.wav'], check=True)
json.dump(takes, open('full.json', 'w')); print('generated', len(takes))
