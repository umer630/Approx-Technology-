# Builds timeline.json (VO placement, cue times, subtitle cues) and the .srt subtitle files.
import json
from kokoro_onnx import Kokoro

T = '/tmp/claude-0/s/815434922987/scratchpad/tts/'
N = '/tmp/claude-0/s/815434922987/scratchpad/nick/'
vo = json.load(open(N + 'vo/vo.json'))
k = Kokoro(T + 'kokoro-v1.0.onnx', T + 'voices-v1.0.bin')

START = {'s1': 1.2, 's2': 9.2, 's3': 19.8, 's4': 31.0, 's5': 43.4, 's6': 53.2}
SCENES = [('future', 0.0), ('nick', 8.6), ('why', 19.2), ('offer', 30.6), ('cta', 42.8)]
END = 58.5

def ph_len(s):
    return len(k.tokenizer.phonemize(s, 'en-us').replace(' ', '')) + 6 * sum(s.count(c) for c in '.!?,')

def at(key, phrase, end=False):
    """Estimated absolute time at which `phrase` starts (or ends) inside line `key`."""
    text = vo[key]['text']; i = text.index(phrase) + (len(phrase) if end else 0)
    return round(START[key] + vo[key]['dur'] * ph_len(text[:i]) / ph_len(text), 2)

# subtitle chunks: (line key, English chunk, Urdu chunk). Latin brand names are isolated for correct bidi.
B = lambda s: f'<bdi dir="ltr">{s}</bdi>'
SUBS = [
    ('s1', "The future of artificial intelligence is getting closer.", "مصنوعی ذہانت کا مستقبل قریب آ رہا ہے۔"),
    ('s1', "Something powerful is coming!", "کچھ بہت طاقتور آنے والا ہے!"),
    ('s2', "Introducing Nick 4.8, the next step in Approx AI's journey.", f"پیش ہے {B('Nick 4.8')} — {B('Approx AI')} کے سفر کا اگلا قدم۔"),
    ('s2', "A smarter AI experience is coming in just four weeks!", "ایک زیادہ ذہین اے آئی تجربہ — صرف چار ہفتوں میں!"),
    ('s3', "Discover an AI experience designed to help you think, create, learn and work.", "ایسا اے آئی تجربہ دریافت کریں جو سوچنے، تخلیق کرنے، سیکھنے اور کام کرنے میں آپ کی مدد کرے۔"),
    ('s3', "Explore the capabilities that make Approx AI different.", f"وہ صلاحیتیں دیکھیں جو {B('Approx AI')} کو منفرد بناتی ہیں۔"),
    ('s4', "To celebrate the upcoming launch, we're offering something special!", "آنے والے لانچ کی خوشی میں ہم پیش کر رہے ہیں کچھ خاص!"),
    ('s5', "Register today. Start exploring Approx AI,", f"آج ہی رجسٹر کریں۔ {B('Approx AI')} کو آزمانا شروع کریں،"),
    ('s5', "experience the future of intelligent work, and share your valuable feedback with us.", "ذہین کام کے مستقبل کا تجربہ کریں، اور اپنی قیمتی رائے ہمارے ساتھ شیئر کریں۔"),
    ('s6', "Approx AI. The future of work, in-house.", f"{B('Approx AI')} — کام کا مستقبل، اِن ہاؤس۔"),
]
cues = []
for key, en, ur in SUBS:
    text = vo[key]['text']
    probe = en.split(',')[0][:25]
    a = at(key, en[:min(len(en), 30)]) if en[:30] in text else START[key]
    b = at(key, en, end=True) if en in text else START[key] + vo[key]['dur']
    cues.append({'start': round(a - 0.05, 2), 'end': round(b + 0.25, 2), 'en': en, 'ur': ur})
# no overlaps
for i in range(len(cues) - 1):
    cues[i]['end'] = min(cues[i]['end'], cues[i + 1]['start'] - 0.02)

CUE = {
    'presents': 3.6,
    'nick': at('s2', 'Nick 4.8'),
    'weeks': at('s2', 'four weeks'),
    'think': at('s3', 'think'), 'create': at('s3', 'create'), 'learn': at('s3', 'learn'), 'work': at('s3', 'work.'),
    'explore': at('s3', 'Explore'),
    'pakistan': 33.2, 'intl': 37.2,
    'register': at('s5', 'Register'), 'try': at('s5', 'Start exploring'), 'feedback': at('s5', 'share your'),
    'tagline': START['s6'],
}
tl = {'end': END, 'scenes': SCENES, 'vo': {key: {'start': START[key], 'dur': vo[key]['dur']} for key in START},
      'cue': CUE, 'subs': cues}
json.dump(tl, open(N + 'timeline.json', 'w'), indent=1, ensure_ascii=False)

def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
import re
for lang in ('ur', 'en'):
    with open(N + f'nick-4.8-launch.{lang}.srt', 'w', encoding='utf-8') as f:
        for i, c in enumerate(cues, 1):
            txt = re.sub(r'<bdi dir="ltr">(.*?)</bdi>', '⁦\\1⁩', c[lang])   # Unicode LTR isolate in plain-text SRT
            f.write(f'{i}\n{ts(c["start"])} --> {ts(c["end"])}\n{txt}\n\n')
print(json.dumps(CUE, indent=0)); print(len(cues), 'cues')
for c in cues: print(c['start'], c['end'], c['en'][:40])
