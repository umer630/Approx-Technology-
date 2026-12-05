# English voiceover for the Nick 4.8 launch film: Kokoro-82M (Apache-2.0), voice af_heart, generated locally.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
T = '/tmp/claude-0/s/815434922987/scratchpad/tts/'
OUT = '/tmp/claude-0/s/815434922987/scratchpad/nick/vo/'
k = Kokoro(T + 'kokoro-v1.0.onnx', T + 'voices-v1.0.bin')
LINES = [
  ('s1', "The future of artificial intelligence is getting closer. Something powerful is coming!"),
  ('s2', "Introducing Nick 4.8, the next step in Approx AI's journey. A smarter AI experience is coming in just four weeks!"),
  ('s3', "Discover an AI experience designed to help you think, create, learn and work. Explore the capabilities that make Approx AI different."),
  ('s4', "To celebrate the upcoming launch, we're offering something special!"),
  ('s5', "Register today. Start exploring Approx AI, experience the future of intelligent work, and share your valuable feedback with us."),
  ('s6', "Approx AI. The future of work, in-house."),
]
info = {}
for key, text in LINES:
    a, sr = k.create(text, voice='af_heart', speed=0.96, lang='en-us')
    a = np.asarray(a, dtype=np.float32)
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - int(.03 * sr)): nz[-1] + int(.12 * sr)]
    sf.write(OUT + key + '.wav', a, sr)
    info[key] = {'text': text, 'dur': round(len(a) / sr, 3), 'sr': sr, 'phonemes': k.tokenizer.phonemize(text, 'en-us')}
    print(key, info[key]['dur'])
json.dump(info, open(OUT + 'vo.json', 'w'), indent=1)
