"""Sound library + mixer for vintage Shorts. Per story, write a SHORT sound.py with only the events:

    import sys; sys.path.insert(0, '<skill>/engine'); from sfx import *
    init('voice.mp3')                     # any audio format; length = voice length (or pass dur=)
    tinkle(0.25, 2, .12); knock(36.7); whoosh(13.0) ...   # one call per action, on its frame
    ambience(inside=[(0,3.2),(23,31)])    # room hum inside these ranges, wind outside
    drone(); music_box([659,523,494,440], skip=[(35.5,36.6)])
    finish(hush=[(35.5,36.6)])            # writes final_audio.wav + prints a dead-air check

Sounds (t0 in seconds, g = gain): tinkle(t0,k,g,f) bellt(f,d) crunch thud(t0,f,g,d) knock chain swish(t0,d,g,k)
creak(t0,d,g) slurp breath(t0,d,g) flutter whoosh(t0,g) murmur(t0,d,g) accordion(t0,notes,step,g) riser(t0,d,g)
Buffers: S.sfx, S.mus, S.amb (add(buf,sig,t,g) for custom sounds). Mix rules are inside finish()."""
import os, subprocess, tempfile, wave
import numpy as np
from scipy.signal import lfilter
from scipy.ndimage import uniform_filter1d

SR = 44100
class _State: pass
S = _State()

def init(voice, dur=None, seed=11):
    p = voice
    if not voice.lower().endswith('.wav') or wave.open(voice).getframerate() != SR or wave.open(voice).getnchannels() != 1:
        p = os.path.join(tempfile.gettempdir(), '_vo44.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', voice, '-ar', str(SR), '-ac', '1', '-sample_fmt', 's16', p], check=True)
    w = wave.open(p); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    S.D = dur or round(len(vo) / SR, 2); S.N = N = int(SR * S.D); S.rng = np.random.default_rng(seed)
    vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; vo /= np.abs(vo).max(); S.vo = vo * 0.9
    S.sfx = np.zeros(N); S.mus = np.zeros(N); S.amb = np.zeros(N)
    return S.D

def add(buf, sig, t, g=1.0):
    i = int(t * SR); j = min(S.N, i + len(sig))
    if i < S.N: buf[i:j] += sig[:j - i] * g
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lp(x, k): return lfilter([k], [1, -(1 - k)], x)
def hp(x, k): return x - lp(x, k)
def T(n): return np.arange(n) / SR
def _r(): return S.rng

# ---------- effects ----------
def bellt(f=2600, d=.6):
    n = int(d * SR); t = T(n)
    return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.76*t) + .3*np.sin(2*np.pi*f*5.4*t)) * np.exp(-t / .18)
def tinkle(t0, k=4, g=.25, f=2500):
    for i in range(k): add(S.sfx, bellt(f * _r().uniform(.9, 1.2)), t0 + i * _r().uniform(.05, .12), g * _r().uniform(.6, 1))
def crunch(t0, g=.5):
    n = int(.25 * SR); x = _r().standard_normal(n) * (_r().random(n) < .35); add(S.sfx, lp(x, .25) * env(n, .005, .07), t0, g)
def thud(t0, f=60, g=.5, d=.3):
    n = int(d * SR); t = T(n); add(S.sfx, np.sin(2*np.pi*f*t*(1 - .3*t)) * env(n, .003, .09), t0, g)
def knock(t0, g=.9):
    n = int(.35 * SR); t = T(n)
    x = (np.sin(2*np.pi*95*t) + .6*np.sin(2*np.pi*190*t) + .3*_r().standard_normal(n)*np.exp(-t/.01)) * env(n, .001, .07); add(S.sfx, x, t0, g)
def chain(t0, g=.25):
    n = int(.4 * SR); t = T(n); s = np.zeros(n)
    for k in range(6):
        o = int(_r().uniform(0, .15) * SR); f = _r().uniform(1800, 4200)
        s[o:] += np.sin(2*np.pi*f*t[:n-o]) * np.exp(-t[:n-o] / .04) * _r().uniform(.3, .8)
    add(S.sfx, s, t0, g)
def swish(t0, d=.3, g=.3, k=.08):
    n = int(d * SR); x = lp(_r().standard_normal(n), k) * np.sin(np.linspace(0, np.pi, n))**2; add(S.sfx, x, t0, g)
def creak(t0, d=.9, g=.25):
    n = int(d * SR); t = T(n); f = 180 + 60*np.sin(t*7) + 40*t; ph = np.cumsum(f) / SR
    x = np.sign(np.sin(2*np.pi*ph)) * (0.5 + 0.5*np.sin(2*np.pi*23*t)); add(S.sfx, lp(x, .12) * np.sin(np.linspace(0, np.pi, n)), t0, g)
def slurp(t0, g=.25):
    n = int(.45 * SR); t = T(n); f = 300 + 500*t
    x = lp(_r().standard_normal(n), .05) * np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.linspace(0, np.pi, n)); add(S.sfx, x, t0, g)
def breath(t0, d=1.2, g=.3):
    n = int(d * SR); x = lp(_r().standard_normal(n), .02) * np.sin(np.linspace(0, np.pi, n))**1.5; add(S.sfx, x, t0, g)
def flutter(t0, g=.2):
    n = int(.4 * SR); x = _r().standard_normal(n) * (0.5 + 0.5*np.sign(np.sin(2*np.pi*28*T(n))))
    add(S.sfx, hp(lp(x, .3), .05) * np.sin(np.linspace(0, np.pi, n)), t0, g)
def whoosh(t0, g=.18): swish(t0 - .2, .4, g, .04)

# ---------- ambience + music ----------
def murmur(t0, d=2.5, g=.35):
    n = int(d * SR); m = lp(_r().standard_normal(n), .03) * (0.6 + 0.4*np.sin(T(n)*9)) * np.sin(np.linspace(0, np.pi, n))**.3; add(S.amb, m, t0, g)
def accordion(t0, notes=(392, 494, 587, 494, 440, 523), step=.37, g=.25):
    for k, f in enumerate(notes):
        n = int(.35 * SR); t = T(n); s = sum(np.sign(np.sin(2*np.pi*f*h*t)) / h**1.5 for h in (1, 2, 3))
        add(S.mus, lp(s, .2) * env(n, .02, .25), t0 + k*step, g)
def ambience(inside=(), wind=.22, room=.05):
    """Wind outside, soft room hum inside the given (start,end) ranges. Never dead silence."""
    N = S.N; mask = np.zeros(N)
    for a, b in inside: mask[int(a*SR):int(b*SR)] = 1
    mask = uniform_filter1d(mask, int(.15 * SR))
    w = lp(_r().standard_normal(N), .008); w /= np.abs(w).max(); w *= 0.7 + 0.3*np.sin(T(N)*0.7)
    r = lp(lp(_r().standard_normal(N), .003), .003); r /= np.abs(r).max()
    S.amb += w*(1 - mask)*wind + r*room*mask
def drone(freqs=(55, 82.4, 110), amps=(1, .5, .25), g=.10):
    t = T(S.N); S.mus += sum(a*np.sin(2*np.pi*f*t) for f, a in zip(freqs, amps)) * g
def music_box(mel=(659, 523, 494, 440, 494, 523, 494, 440, 415, 440), step=.6, g=.14, skip=()):
    """Old music-box tune (default A minor). Every 10 notes it drops an octave. skip = silent ranges."""
    for k in range(int(S.D / step)):
        tt = k*step; f = mel[k % len(mel)] * (0.5 if (k // 10) % 2 else 1)
        if any(a < tt < b for a, b in skip): continue
        n = int(1.2 * SR); tn = T(n)
        s = (np.sin(2*np.pi*f*tn) + .3*np.sin(2*np.pi*2*f*tn) + .15*np.sin(2*np.pi*3.01*f*tn)) * np.exp(-tn/.45) * np.minimum(1, tn/.003)
        add(S.mus, s, tt, g)
def riser(t0, d=3, g=.18):
    n = int(d * SR); tn = T(n)
    add(S.mus, (np.sin(2*np.pi*(98 + 20*tn)*tn) + .5*np.sin(2*np.pi*(147 + 25*tn)*tn)) * (0.6 + .4*np.sin(2*np.pi*11*tn)) * (tn/d)**2, t0, g)

# ---------- mix ----------
def finish(hush=(), out='final_audio.wav', music=.09, amb=.18, sfx_peak=.45, fade=1.2):
    """Mix rules: music ~9% of voice, drops to 15% in hush ranges (suspense); music fades in over ~1 s,
    ambience over 0.8 s (no noise at the very start); voice stays on top."""
    N = S.N; h = np.ones(N)
    for a, b in hush: h[int(a*SR):int(b*SR)] = 0.15
    mus = S.mus * uniform_filter1d(h, int(.3 * SR)) * np.clip(T(N)/fade, 0, 1)**1.5
    rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4]**2) + 1e-12)
    vr = rms(S.vo)
    mus *= music * vr / rms(mus)
    am = S.amb * amb * vr / rms(S.amb) * np.clip(T(N)/0.8, 0, 1)
    sf = S.sfx * sfx_peak / (np.abs(S.sfx).max() + 1e-9)
    mix = S.vo + mus + am + sf; mix /= np.abs(mix).max() * 1.05
    st = np.stack([mix, mix], 1)
    with wave.open(out, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
    win = int(.3 * SR); e = np.sqrt(uniform_filter1d(mix**2, win))
    print('audio ok %.1fs | quietest 0.3s window %.1f dBFS | sfx/voice peak %.2f' % (S.D, 20*np.log10(e[win:-win].min() + 1e-9), np.abs(sf).max()/np.abs(S.vo).max()))

# ---------- real music file (instead of / on top of drone + music_box) ----------
MUSIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'music')
def music_track(name='roblox-story-bg.mp3', start=0.0, offset=0.0, g=1.0, xfade=1.5):
    """Lay a real music file under the story. name = file in assets/music/ or a full path.
    start = story second it begins; offset = second of the track to start from.
    Loops with a crossfade if the Short is longer than the track. Level is set by finish(music=...)."""
    p = name if os.path.isabs(name) or os.path.exists(name) else os.path.join(MUSIC_DIR, name)
    tmp = os.path.join(tempfile.gettempdir(), '_mus44.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(offset), '-i', p, '-ar', str(SR), '-ac', '1', '-sample_fmt', 's16', tmp], check=True)
    w = wave.open(tmp); m = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    need = S.N - int(start * SR); xf = int(xfade * SR); out = m.copy()
    while len(out) < need:
        r = np.linspace(0, 1, xf); out[-xf:] = out[-xf:] * (1 - r) + m[:xf] * r; out = np.concatenate([out, m[xf:]])
    out = out[:need]; fo = min(len(out), int(1.0 * SR)); out[-fo:] *= np.linspace(1, 0, fo)   # 1 s fade at the end
    add(S.mus, out, start, g)
