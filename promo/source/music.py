# Original procedurally synthesized soundtrack (no samples, no third-party music).
# python3 music.py <duration> <comma-separated scene starts> <out.wav>
import sys, wave
import numpy as np

SR = 48000
dur = float(sys.argv[1]); cuts = [float(x) for x in sys.argv[2].split(',')]; out = sys.argv[3]
N = int(dur * SR) + SR
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(42)
BPM = 100; beat = 60 / BPM; bar = beat * 4
short = dur < 20
groove_start = cuts[1] if len(cuts) > 1 else 0
end_start = cuts[-1]

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N: return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan))
    R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))

# chords (MIDI): Am9, Fmaj7, C(add9), G6 — one bar each
CH = [[45, 57, 60, 64, 67, 71], [41, 53, 57, 60, 64, 69], [48, 55, 60, 62, 64, 67], [43, 55, 59, 62, 64, 67]]

def pad_tone(f, length, detune):
    tt = np.arange(int(length * SR)) / SR
    s = np.zeros_like(tt)
    for n in range(1, 9):
        s += np.sin(2 * np.pi * f * n * (1 + detune) * tt + n) / n ** 1.6
    return s

# pad
n_bars = int(np.ceil(dur / bar)) + 1
for b in range(n_bars):
    st = b * bar; length = bar + 1.2
    env_t = np.arange(int(length * SR)) / SR
    env = np.minimum(1, env_t / 0.6) * np.minimum(1, np.maximum(0, (length - env_t) / 1.2))
    for k, m in enumerate(CH[b % 4][1:]):
        f = hz(m)
        add(pad_tone(f, length, +0.0025) * env, st, 0.038, pan=-0.35)
        add(pad_tone(f, length, -0.0025) * env, st, 0.038, pan=+0.35)

# shimmer during intro
sh_len = groove_start + 0.5
tt = np.arange(int(sh_len * SR)) / SR
shim = sum(np.sin(2 * np.pi * hz(m) * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.3 + 0.1 * i) * tt)) for i, m in enumerate([88, 91, 95, 100]))
add(shim * np.minimum(1, tt / 1.0) * np.minimum(1, (sh_len - tt) / 0.6), 0, 0.010)

def kick():
    tt = np.arange(int(0.45 * SR)) / SR
    f = 45 + 95 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-tt * 7) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 120)

def hat():
    tt = np.arange(int(0.08 * SR)) / SR
    n = rng.standard_normal(len(tt)); n = np.diff(np.diff(n, prepend=0), prepend=0)
    return n * np.exp(-tt * 60)

def pluck(f, length=0.35):
    tt = np.arange(int(length * SR)) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 9)

def bass(f, length):
    tt = np.arange(int(length * SR)) / SR
    s = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)
    return s * np.minimum(1, tt / 0.01) * np.exp(-tt * 2.2)

# groove: from the first cut until the end card
g0 = np.ceil(groove_start / beat) * beat
x = g0; i = 0
arp_start = cuts[2] if len(cuts) > 2 else groove_start
while x < end_start - 0.05:
    b = int(x // bar); chord = CH[b % 4]
    add(kick(), x, 0.40)
    if (i % 2) == 0: add(bass(hz(chord[0] - 12 + 12), beat * 2), x, 0.28)
    add(hat(), x + beat / 2, 0.10, pan=0.25)
    if x >= arp_start:
        add(hat(), x + beat / 4, 0.04, pan=-0.25); add(hat(), x + 3 * beat / 4, 0.04, pan=-0.25)
        tones = chord[2:] + [chord[2] + 12]
        for s16 in range(4):
            m = tones[(i * 4 + s16) % len(tones)] + 12
            add(pluck(hz(m)), x + s16 * beat / 4, 0.045, pan=0.4 * np.sin(i + s16))
    x += beat; i += 1

# whoosh into every cut
def whoosh(length=0.9):
    tt = np.arange(int(length * SR)) / SR
    n = rng.standard_normal(len(tt))
    n = np.diff(n, prepend=0) * (tt / length) + n * (1 - tt / length) * 0.3
    return n * (tt / length) ** 2.5
for c in cuts[1:]:
    w = 0.9 if not short else 0.55
    add(whoosh(w), c - w, 0.09, pan=-0.2); add(whoosh(w), c - w, 0.09, pan=0.2)

# riser into the groove
rl = min(3.0, groove_start - 0.2)
if rl > 0.5:
    tt = np.arange(int(rl * SR)) / SR
    f = 200 + 1400 * (tt / rl) ** 2
    rs = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + np.diff(rng.standard_normal(len(tt)), prepend=0) * 0.5
    add(rs * (tt / rl) ** 3, groove_start - rl, 0.08)

# impacts: logo reveal (intro) and end card
def impact():
    tt = np.arange(int(2.2 * SR)) / SR
    f = 32 + 40 * np.exp(-tt * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.0) + 0.5 * rng.standard_normal(len(tt)) * np.exp(-tt * 18)
add(impact(), 0.25 if not short else 0.1, 0.45)
add(impact(), end_start, 0.6)
# end chord swell (Am add9) on the end card
tt = np.arange(int((dur - end_start + 0.5) * SR)) / SR
endpad = sum(pad_tone(hz(m), tt[-1] + 1 / SR, d) for m in [57, 64, 67, 71, 76] for d in (-0.002, 0.002))
add(endpad * np.minimum(1, tt / 0.15), end_start, 0.022)

# simple stereo reverb (FFT convolution with decaying noise)
def reverb(x, seed):
    r = np.random.default_rng(seed); ir_t = np.arange(int(2.4 * SR)) / SR
    ir = r.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.6); ir[:int(0.02 * SR)] = 0
    n = len(x) + len(ir); nf = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[: len(x)]
    return y / np.max(np.abs(ir)) * 0.012
L2 = L + reverb(L, 1); R2 = R + reverb(R, 2)
st = np.stack([L2, R2], 1)[: int(dur * SR)]
fade = int(1.4 * SR); st[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
st[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
st = np.tanh(st * 1.3) / np.tanh(1.3)
st = st / np.max(np.abs(st)) * 0.89
with wave.open(out, 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', out, st.shape[0] / SR)
