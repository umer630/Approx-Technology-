# Original synthesized electronic score for the Nick 4.8 launch film + voiceover mix with ducking.
# Writes audio/music.wav (score only), audio/vo.wav (placed voice) and audio/mix.wav (final, pre-loudnorm).
import json, wave
import numpy as np

N = '/tmp/claude-0/s/815434922987/scratchpad/nick/'
TL = json.load(open(N + 'timeline.json'))
SR = 48000; DUR = TL['end']; NS = int(DUR * SR)
t = np.arange(NS) / SR
L = np.zeros(NS); R = np.zeros(NS)
rng = np.random.default_rng(7)
sc = dict(TL['scenes']); C = TL['cue']
S_NICK, S_WHY, S_OFFER, S_CTA = sc['nick'], sc['why'], sc['offer'], sc['cta']
FINALE = DUR - 4.6
BPM = 112; beat = 60 / BPM; bar = 4 * beat

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0, pan=0.0):
    i = int(start * SR)
    if i >= NS or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[:NS - i]
    L[i:i + len(sig)] += sig * g * (1 - max(0, pan)); R[i:i + len(sig)] += sig * g * (1 + min(0, pan))
def tone(f, d, harm=8, det=0.0, roll=1.6):
    tt = np.arange(int(d * SR)) / SR
    return sum(np.sin(2 * np.pi * f * n * (1 + det) * tt + n * .7) / n ** roll for n in range(1, harm + 1))
def env(d, a=.01, r=.3):
    tt = np.arange(int(d * SR)) / SR
    return np.minimum(1, tt / max(a, 1e-4)) * np.minimum(1, np.maximum(0, (d - tt) / max(r, 1e-4)))

# progression (minor, cinematic): Dm9 – Bbmaj7 – Fadd9 – C6/9   (one bar each)
CH = [[38, 50, 53, 57, 60, 64], [34, 46, 50, 53, 57, 62], [41, 53, 55, 57, 60, 65], [36, 48, 52, 55, 57, 62]]
def chord_at(x): return CH[int(x // bar) % 4]

# ---- pads across the film (dark in scene 1, open from scene 2)
for b in range(int(DUR / bar) + 1):
    st = b * bar; d = bar + 1.0; ch = CH[b % 4]
    lvl = .022 if st < S_NICK else .03
    e = env(d, .5, 1.0)
    for m in ch[1:]:
        add(tone(hz(m), d, 7, +.003) * e, st, lvl, -.4); add(tone(hz(m), d, 7, -.003) * e, st, lvl, .4)

# ---- scene 1: drone, heartbeat sub pulses, shimmer, long riser
d1 = S_NICK + .2; tt = np.arange(int(d1 * SR)) / SR
drone = (np.sin(2 * np.pi * hz(26) * tt) + .5 * np.sin(2 * np.pi * hz(38) * tt * 1.001)) * np.minimum(1, tt / 2)
add(drone, 0, .16)
for k in range(int(S_NICK / (beat * 2))):
    x = .6 + k * beat * 2; dd = .5; tk = np.arange(int(dd * SR)) / SR
    add(np.sin(2 * np.pi * (40 + 30 * np.exp(-tk * 20)) * tk) * np.exp(-tk * 6), x, .22 + .03 * k)
shim = sum(np.sin(2 * np.pi * hz(m) * tt) * (.5 + .5 * np.sin(2 * np.pi * (.25 + .07 * i) * tt)) for i, m in enumerate([86, 89, 93, 98]))
add(shim * np.minimum(1, tt / 2) * .5, 0, .012)
rl = 3.2; tr = np.arange(int(rl * SR)) / SR
riser = np.sin(2 * np.pi * np.cumsum(150 + 1800 * (tr / rl) ** 2.4) / SR) * .25 + np.diff(rng.standard_normal(len(tr)), prepend=0) * .6
add(riser * (tr / rl) ** 3, S_NICK - rl, .09)

# ---- drums / bass / arp
def kick():
    tk = np.arange(int(.5 * SR)) / SR; f = 44 + 110 * np.exp(-tk * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 6.5) + .25 * rng.standard_normal(len(tk)) * np.exp(-tk * 140)
def hat(d=.07):
    tk = np.arange(int(d * SR)) / SR; n = np.diff(np.diff(rng.standard_normal(len(tk)), prepend=0), prepend=0); return n * np.exp(-tk * 55)
def clap():
    tk = np.arange(int(.25 * SR)) / SR; n = np.diff(rng.standard_normal(len(tk)), prepend=0)
    e = np.exp(-tk * 22) * (1 + .6 * (np.sin(tk * 2 * np.pi * 90) > .6)); return n * e
def bass(f, d):
    tk = np.arange(int(d * SR)) / SR; s = np.tanh(2.2 * (np.sin(2 * np.pi * f * tk) + .35 * np.sin(4 * np.pi * f * tk)))
    return s * np.minimum(1, tk / .008) * np.exp(-tk * 2.6)
def pluck(f):
    tk = np.arange(int(.32 * SR)) / SR
    return (np.sin(2 * np.pi * f * tk) + .4 * np.sin(4 * np.pi * f * tk) + .15 * np.sin(6 * np.pi * f * tk)) * np.exp(-tk * 10)
x = np.ceil(S_NICK / beat) * beat; i = 0
while x < FINALE - .05:
    ch = chord_at(x); full = x >= S_WHY; lift = S_OFFER <= x
    if full or i % 2 == 0: add(kick(), x, .42 if full else .32)
    add(bass(hz(ch[0]), beat * .9), x, .2 if not full else .26)
    if full:
        add(hat(), x + beat / 2, .09, .25); add(hat(.04), x + beat / 4, .035, -.3); add(hat(.04), x + 3 * beat / 4, .035, -.3)
    if lift and i % 2 == 1: add(clap(), x, .12, .1)
    if x >= S_WHY - bar:
        tones = ch[2:] + [ch[2] + 12]
        for s16 in range(4): add(pluck(hz(tones[(i * 4 + s16) % len(tones)] + 12)), x + s16 * beat / 4, .04 if not lift else .05, .45 * np.sin(i + s16))
    x += beat; i += 1

# ---- transitions and hits
def whoosh(d=.8):
    tk = np.arange(int(d * SR)) / SR; n = rng.standard_normal(len(tk)); n = np.diff(n, prepend=0) * (tk / d) + n * (1 - tk / d) * .3; return n * (tk / d) ** 2.5
def impact(d=2.4, depth=1.0):
    tk = np.arange(int(d * SR)) / SR; f = 30 + 45 * np.exp(-tk * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tk * 1.8) * depth + .45 * rng.standard_normal(len(tk)) * np.exp(-tk * 16)
def sparkle(d=1.2):
    tk = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * hz(m) * tk) * np.exp(-tk * (3 + k)) for k, m in enumerate([86, 90, 93, 98, 102]))
for s in (S_NICK, S_WHY, S_OFFER, S_CTA): add(whoosh(), s - .8, .1, -.2); add(whoosh(), s - .8, .1, .2)
add(impact(), S_NICK, .55)
# power-up as the mascot materialises
tp = np.arange(int(2.0 * SR)) / SR
add(np.sin(2 * np.pi * np.cumsum(220 + 900 * (tp / 2) ** 1.5) / SR) * np.minimum(1, tp / .3) * np.exp(-np.maximum(0, tp - 1.6) * 8), S_NICK + .4, .05)
add(sparkle(), S_NICK + 2.0, .03)
add(impact(1.6, .7), C['nick'] - .05, .3)
add(sparkle(), C['weeks'], .03)
add(impact(1.8, .8), C['pakistan'], .4); add(sparkle(1.6), C['pakistan'] + .1, .035)
add(impact(1.8, .8), C['intl'], .38); add(sparkle(1.6), C['intl'] + .1, .035)
add(impact(3.0, 1.1), FINALE, .6)
td = np.arange(int((DUR - FINALE + .2) * SR)) / SR
endc = sum(tone(hz(m), td[-1] + 1 / SR, 6, d) for m in [50, 57, 60, 64, 69] for d in (-.002, .002))
add(endc * np.minimum(1, td / .2), FINALE, .02)

# ---- reverb, master bus for music
def reverb(x, seed, secs=2.6):
    r = np.random.default_rng(seed); it = np.arange(int(secs * SR)) / SR
    ir = r.standard_normal(len(it)) * np.exp(-it * 2.4); ir[:int(.02 * SR)] = 0
    n = len(x) + len(ir); nf = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[:len(x)] / np.max(np.abs(ir)) * .012
music = np.stack([L + reverb(L, 1), R + reverb(R, 2)], 1)
music = np.tanh(music * 1.2) / np.tanh(1.2); music /= np.max(np.abs(music)) + 1e-9

# ---- voice track
def readwav(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
vo = np.zeros(NS)
for k, v in TL['vo'].items():
    a = readwav(N + f'audio/{k}-48k.wav'); i = int(v['start'] * SR); a = a[:NS - i]; vo[i:i + len(a)] += a
vo /= np.max(np.abs(vo)) + 1e-9
# gentle presence: mix a touch of short room so the voice sits in the space
vo_wet = vo + reverb(vo, 5, 0.8) * .12

# ---- ducking: envelope follower on the voice (fast attack, slow release)
blk = int(.01 * SR); nb = NS // blk + 1
lev = np.array([np.sqrt(np.mean(vo[j * blk:(j + 1) * blk] ** 2)) if j * blk < NS else 0 for j in range(nb)])
gate = (lev > .02).astype(float)
smooth = np.zeros(nb); g = 0
for j in range(nb):
    target = gate[j]; g += (target - g) * (.5 if target > g else .035); smooth[j] = g
duck = 1 - .78 * np.repeat(smooth, blk)[:NS]          # about -8.5 dB under the voice
mix = music * (duck[:, None] * .4) + np.stack([vo_wet, vo_wet], 1) * .95
fade = int(.8 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
mix[:int(.3 * SR)] *= np.linspace(0, 1, int(.3 * SR))[:, None]
mix /= np.max(np.abs(mix)) + 1e-9; mix *= .9

def write(p, x):
    x = np.atleast_2d(x.T).T if x.ndim == 1 else x
    with wave.open(p, 'wb') as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
write(N + 'audio/music.wav', music * .9); write(N + 'audio/vo.wav', np.stack([vo, vo], 1) * .9); write(N + 'audio/mix.wav', mix)
print('ok', DUR)
