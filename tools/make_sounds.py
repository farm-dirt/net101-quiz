#!/usr/bin/env python3
"""Makes every sound effect of the app into sfx/*.mp3.

One place, one small room: a vintage post office. Everything is computed here (no samples, no downloads) from a few
materials: wood, brass, rubber stamp, typewriter key, twine, paper and a soft music box. All notes come from one
scale (G A B D E), so sounds that overlap always agree, also with the background music in src/js/04-sound.js.

Run from the repo folder:  python3 tools/make_sounds.py      (needs numpy and ffmpeg with libmp3lame)
A sound with several versions is saved as name1, name2...; the app plays them without repeating one.
Then list the names in SFX in src/js/04-sound.js and run tools/build.py.
"""
import glob, os, subprocess, sys
import numpy as np

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sfx")
rng = np.random.default_rng(1908)
G4, A4, B4, D5, E5, G5, A5, B5, D6, E6, G6 = 392., 440., 493.88, 587.33, 659.26, 783.99, 880., 987.77, 1174.66, 1318.51, 1567.98
# how loud each family is: LUFS of its loudest 100 ms, halfway between good headphones and a small phone speaker
# (which has almost nothing under 450 Hz). Taps sit 8 to 9 dB under rewards.
LEVEL = {"tap": -23, "move": -21, "event": -17.5, "good": -15.5, "reward": -14.5}


# ---------- basics ----------
def sec(d): return int(d * SR)
def band(x, lo=0, hi=0, slope=2.):
    """smooth low and high cut, done on the spectrum (padded, so nothing wraps round)"""
    n = len(x) + 4096; f = np.fft.rfftfreq(n, 1 / SR); H = np.ones(len(f))
    if hi: H = H / np.sqrt(1 + (f / hi) ** (2 * slope))
    if lo: H = H / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * slope))
    return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]
def noise(d, lo, hi, slope=2.): return band(rng.standard_normal(sec(d)), lo, hi, slope)
def shape(d, a, dec, hold=0.):
    """soft rise, hold, then a natural exponential fall"""
    t = np.arange(sec(d)) / SR; up = np.sin(np.clip(t / max(a, 1e-4), 0, 1) * np.pi / 2) ** 2
    return up * np.exp(-np.maximum(0, t - a - hold) / dec)
def swell(d, peak=.4, p=1.6):
    t = np.linspace(0, 1, sec(d)); return np.where(t < peak, np.sin(np.minimum(t / peak, 1) * np.pi / 2), np.cos(np.clip((t - peak) / (1 - peak), 0, 1) * np.pi / 2)) ** p
def put(buf, x, t=0., g=1.):
    i = sec(t); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def modes(d, parts, a=.0012, bend=0., bt=.012):
    """a struck object: every part is (pitch, loudness, fade time)"""
    t = np.arange(sec(d)) / SR; x = np.zeros(len(t)); warp = t + bend * bt * (1 - np.exp(-t / bt))
    for f, g, tau in parts: x += g * np.sin(2 * np.pi * f * warp + rng.uniform(0, .5)) * np.exp(-t / tau)
    return x * np.sin(np.clip(t / a, 0, 1) * np.pi / 2) ** 2


# ---------- materials ----------
def wood(f=420, d=.12, tau=.02, hard=.35):
    """a knuckle on a pine drawer: bar modes that die fast, plus the soft contact"""
    x = modes(d, [(f, 1, tau), (f * 1.52, .42, tau * .8), (f * 2.57, .26, tau * .55), (f * 4.1, .24 * hard, tau * .35)], bend=.10)
    return x + noise(d, 500, 1900) * shape(d, .0008, .0045) * hard
def key(f=300, d=.11, steel=.3):
    """a typewriter key: the lever knocks on wood, a trace of steel, and the key coming back up"""
    x = wood(f, d, .013, .5)
    put(x, modes(.05, [(1480, .5, .007), (2190, .3, .005), (2870, .12, .003)]), .002, steel)
    put(x, wood(f * 1.35, .05, .007, .3), .052, .22); return x
def paper(d, lo=500, hi=2600, grain=60, peak=.4, rough=.6):
    """a sheet that slides: soft friction with a slow flutter, and small crackles in the fibre"""
    n = sec(d); fl = np.interp(np.arange(n), np.linspace(0, n, max(4, int(d * 38))), rng.uniform(1 - rough, 1, max(4, int(d * 38))))
    x = noise(d, lo, hi) * fl * .5; k = max(1, int(grain * d)); c = np.zeros(n)
    for i in rng.integers(0, max(1, n - 200), k): put(c, noise(.004, lo * 1.4, hi) * shape(.004, .0004, .0009), i / SR, rng.uniform(.4, 1.5))
    return (x + c) * swell(d, peak)
def rubber(d=.3, f=250, lift=.1):
    """a rubber stamp: a round press, the desk answering, then the stamp letting go of the paper"""
    x = modes(d, [(f * .55, .7, .04), (f, 1, .034), (f * 1.62, .6, .024), (f * 2.35, .42, .016), (f * 3.6, .24, .010)], a=.0025, bend=.3, bt=.02)
    put(x, noise(.07, 350, 1700) * shape(.07, .002, .013), 0, 1.)
    if lift: put(x, noise(.05, 700, 2300) * shape(.05, .006, .009), lift, .2)
    return x
def tine(f, d=.8, tau=.3, soft=1.):
    """one tooth of a music box, with felt on it: almost a pure tone, a breath of overtone, a tiny beat"""
    t = np.arange(sec(d)) / SR; k = (G5 / f) ** .35
    x = np.exp(-t / (tau * k)) * (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 1.0022 * t)) + .13 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (tau * .4))
    if f * 6.27 < 6000: x += .03 / soft * np.sin(2 * np.pi * f * 6.27 * t) * np.exp(-t / .02)
    x *= np.sin(np.clip(t / .0035, 0, 1) * np.pi / 2) ** 2
    put(x, noise(.02, 500, 1600) * shape(.02, .001, .003), 0, .22); return x
def bell(f, d=1., tau=.4):
    """the small brass counter bell, struck gently"""
    return modes(d, [(f, 1, tau), (f * 1.004, .4, tau * .9), (f * 2.0, .22, tau * .45), (f * 2.74, .10, tau * .28), (f * .5, .16, tau * .7)], a=.003)
def twine(f=230, d=.25):
    """a string pulled loose: a dull pluck with fibre in it"""
    x = modes(d, [(f * k, 1 / k ** 1.5, .06 / k ** .6) for k in range(1, 7)], a=.002, bend=.12, bt=.05)
    put(x, paper(min(.12, d), 600, 1900, 160, .3), 0, .5); return x
def horn(f, d, tau=.25, a=.03):
    """a soft post horn"""
    t = np.arange(sec(d)) / SR; ph = 2 * np.pi * f * (t + .0004 * np.sin(2 * np.pi * 5 * t) * np.clip(t * 4, 0, 1) / 5)
    return band(sum(np.sin(k * ph) / k ** 1.6 for k in range(1, 7)), 0, 1500) * shape(d, a, tau, .08)
_rn = sec(.34); ROOM = noise(.34, 350, 2600) * np.exp(-np.arange(_rn) / SR / .055); ROOM[:sec(.007)] = 0; ROOM /= np.sqrt((ROOM ** 2).sum())
def room(x, wet=.13):
    """the same small wooden room round every sound"""
    n = len(x) + _rn; return x + wet * np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ROOM, n), n)[:len(x)]


# ---------- loudness and saving ----------
def loud(x, ms=100):
    """BS.1770 weighted loudness of the loudest 100 ms"""
    n = len(x) + SR; w = np.exp(-2j * np.pi * np.fft.rfftfreq(n, 1 / SR) / SR); f = np.fft.rfftfreq(n, 1 / SR)
    H = (1 / np.sqrt(1 + (38 / np.maximum(f, 1)) ** 4)) * (1 + .585 / (1 + (1500 / np.maximum(f, 1)) ** 3))
    y = np.fft.irfft(np.fft.rfft(x, n) * H, n) ** 2; k = sec(ms / 1000); c = np.cumsum(np.concatenate([np.zeros(k), y]))
    return -.691 + 10 * np.log10(((c[k:] - c[:-k]) / k).max() + 1e-12)
def level(x): return (loud(x) + loud(band(x, 450, 0, 1.5))) / 2
def save(name, x, fam, wet=.13, trim=0., kbps=64, fall=.35):
    x = band(room(x, wet), 110, 7500, 3); x -= x.mean()
    x = x * 10 ** ((LEVEL[fam] + trim - level(x)) / 20)
    lim = 10 ** (-5 / 20); x *= min(1, 1.7 * lim / np.abs(x).max()); k = .55 * lim; o = np.abs(x) > k      # round off only the tallest peaks
    x[o] = np.sign(x[o]) * (k + (lim - k) * np.tanh((np.abs(x[o]) - k) / (lim - k)))
    k = sec(.0006); x[:k] *= np.linspace(0, 1, k); k = int(len(x) * fall); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    raw = np.concatenate([x, np.zeros(64)]).astype("<f4").tobytes()
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k",
                    "-map_metadata", "-1", "-fflags", "+bitexact", os.path.join(OUT, name + ".mp3")], input=raw, check=True)
def new(d): return np.zeros(sec(d))


# ---------- the sounds ----------
def build():
    # taps: four drawers of the same desk
    for i, f in enumerate((430, 465, 405, 448), 1): save(f"tap{i}", wood(f, .13, .017, .38), "tap", .10)
    # picking an answer or a type: typewriter keys
    for i, f in enumerate((300, 322, 284), 1): save(f"key{i}", key(f, .16), "tap", .10, 1)
    # a segmented control: a wooden slider that drops into its notch
    for i, f in enumerate((560, 610), 1):
        x = new(.17); put(x, paper(.06, 600, 1700, 40, .7), 0, .35); put(x, wood(f, .11, .012, .3), .042); save(f"seg{i}", x, "tap", .10)
    # a switch: on goes up, off goes down
    x = new(.2); put(x, wood(470, .1, .012, .4), 0, .7); put(x, wood(705, .12, .018, .25), .048); save("on", x, "tap", .1, 1)
    x = new(.2); put(x, wood(620, .1, .012, .4), 0, .7); put(x, wood(415, .12, .02, .25), .048); save("off", x, "tap", .1, .5)
    # another tab: a letter pushed into its slot on the sorting shelf
    for i, f in enumerate((330, 365, 310), 1):
        x = new(.26); put(x, paper(.13, 550, 2300, 70, .75), 0, .8); put(x, wood(f, .14, .02, .3), .092, .9); save(f"tab{i}", x, "move", .14, -1.5)
    # back: the letter comes out again
    for i, f in enumerate((372, 345), 1):
        x = new(.25); put(x, wood(f, .1, .015, .3), 0, .8); put(x, paper(.17, 500, 1900, 60, .25), .03, .7); save(f"back{i}", x, "move", .12, -1.5)
    # a class opens: flap, letter slides out, lands, and two calm notes (0.95 s)
    x = new(1.0); put(x, paper(.2, 500, 2100, 90, .6), 0, .75); put(x, wood(300, .12, .02, .3), .17, .5); put(x, paper(.3, 600, 2700, 70, .5), .2, 1)
    put(x, rubber(.2, 270, 0), .44, .6); put(x, tine(D5, .5, .2), .46, .42); put(x, tine(G5, .42, .24), .575, .5); save("open", x, "event", .16, -1)
    # start a practice: two keys, the carriage, the counter bell
    x = new(.85); put(x, key(300, .12), 0, .8); put(x, key(335, .12), .085, .9); put(x, paper(.14, 700, 1900, 130, .7), .15, .4); put(x, bell(D6, .6, .2), .27, .42); put(x, wood(360, .1, .02), .265, .6)
    save("start", x, "event", .14, -1.5)
    # right answer: the stamp comes down (the app adds the music box notes, a little higher with every answer in a row)
    for i, f in enumerate((255, 272, 240), 1): save(f"ok{i}", rubber(.26, f, .095 + .008 * i), "event", .13, -1)
    save("note1", tine(D5, .95, .3), "good", .18, -1.5, fall=.5); save("note2", tine(B5, .8, .27), "good", .18, -3, fall=.5)
    save("ding", bell(G5 * 1.5, .9, .3), "good", .18, -4, fall=.5)
    # wrong answer: a felt covered knock and two low notes, one small step down. No buzz, no minor chord.
    for i, (a, b) in enumerate(((G4, E5 / 2), (A4, G4)), 1):
        x = new(.62); put(x, band(rubber(.2, 215, 0), 0, 800), 0, .75); put(x, band(tine(a, .4, .12, 3), 0, 1100), .03, .5); put(x, band(tine(b, .48, .16, 3), 0, 1000), .15, .6)
        save(f"bad{i}", x, "event", .15, -1.5)
    # skip: one card passed over to the next pile
    x = new(.28); put(x, paper(.2, 600, 2100, 60, .35), 0, 1); put(x, wood(340, .1, .014, .2), .15, .35); save("skip", x, "move", .12, -1.5)
    # continue: the next sheet
    for i in (1, 2):
        x = new(.27); put(x, paper(.2 + .02 * i, 550, 2500, 80, .55), 0, 1); put(x, wood(380 + 25 * i, .08, .01, .2), .165, .3); save(f"next{i}", x, "move", .12, -1)
    # XP: two small weights set on the brass scale
    x = new(.42); put(x, bell(D6, .3, .07), 0, .55); put(x, bell(G5 * 2, .3, .09), .062, .5); put(x, wood(700, .06, .008, .2), 0, .4); save("xp", x, "move", .14, 0)
    # cards
    for i, f in enumerate((290, 310), 1): save(f"know{i}", rubber(.24, f, .085), "event", .12, -2)
    for i in (1, 2):
        x = new(.3); put(x, paper(.24, 450, 1700, 45, .35 + .1 * i), 0, 1); put(x, band(wood(265, .1, .018, .1), 0, 900), .16, .4); save(f"notyet{i}", x, "move", .12)
    x = new(.3); put(x, paper(.22, 500, 2000, 60, .8), 0, .8); put(x, wood(390, .09, .012, .3), .2, .6); save("undo", x, "move", .12, -1)
    for i in (1, 2, 3):
        x = new(.24); put(x, paper(.12, 600, 2700, 90, .7), 0, .7); put(x, paper(.09, 500, 2000, 60, .15), .1, .9); put(x, wood(420 + 20 * i, .06, .008, .3), .1, .28); save(f"flip{i}", x, "move", .10)
    # sheets and pop-ups
    x = new(.34); put(x, paper(.28, 420, 1900, 50, .65), 0, 1); put(x, band(wood(310, .1, .02, .15), 0, 1200), .21, .5); save("sheet", x, "move", .15, -1.5)
    x = new(.25); put(x, paper(.21, 420, 1500, 40, .25), 0, 1); save("sheetx", x, "move", .12, -3)
    x = new(.55); put(x, wood(430, .08, .012, .3), 0, .4); put(x, tine(D5, .5, .13), .015, .7); save("toast", x, "move", .15, 1)
    # stamps: the heavy one for scenes and results, the ceremonial one for the album
    for i, f in enumerate((235, 250), 1):
        x = new(.42); put(x, rubber(.36, f, .13), 0, 1); put(x, wood(520, .06, .006, .4), .001, .25); save(f"thud{i}", x, "event", .2, 1)
    x = new(1.15); put(x, paper(.14, 500, 2000, 60, .7), 0, .4); put(x, rubber(.36, 240, .14), .13, 1.1)
    for k, f in enumerate((G5, B5, D6)): put(x, tine(f, .75, .24), .3 + .085 * k, .42)
    save("earn", x, "reward", .18, -1)
    # a delivery is done: letters land in the box, the counter bell answers
    x = new(.95); put(x, paper(.16, 500, 2300, 90, .7), 0, .7); put(x, wood(280, .16, .03, .3), .13, .9); put(x, bell(B5, .75, .26), .22, .45); put(x, bell(D6, .65, .24), .33, .32); save("deliver", x, "reward", .17, -1.5)
    # the mail sack: twine comes off, cloth opens, letters fall out
    x = new(1.0); put(x, twine(225, .24), 0, .8); put(x, twine(290, .2), .13, .55); put(x, paper(.4, 300, 1300, 60, .45), .2, 1.1)
    for k in range(5): put(x, paper(.09, 600, 2500, 90, .3), .5 + k * .075 + rng.uniform(0, .02), .6 - .06 * k); put(x, wood(300 + 30 * k, .07, .012, .2), .53 + k * .075, .3 - .03 * k)
    save("lid", x, "event", .16)
    # streaks of 3, 5 and 10: the music box plays a slightly longer turn each time
    def turn(name, notes, step, d, horns=(), dings=(), fam="reward", trim=0., thumps=(0.,)):
        x = new(d)
        for p in thumps: put(x, rubber(.3, 245, 0), p, .55)
        for i, f in enumerate(notes):
            if f: put(x, tine(f, .9, .3 if i == len(notes) - 1 else .2), i * step, .62)
        for f, t0, l in horns: put(x, horn(f, l), t0, .2)
        for f, t0 in dings: put(x, bell(f, .9, .32), t0, .24)
        save(name, x, fam, .2, trim, fall=.4)
    turn("mile3", (G4 * 1.5, G5, B5), .105, 1.05, trim=-1.5)
    turn("mile5", (D5, G5, B5, D6), .1, 1.35, [(G4, .3, .8), (B4, .3, .8)], [(G6, .42)], trim=-1)
    turn("mile10", (G4, D5, G5, B5, 0, A5, D6), .1, 1.85, [(G4, 0, .4), (G4, .6, 1.1), (B4, .6, 1.1), (D5, .6, 1.1)], [(G6, .62), (E6, .8)], thumps=(0., .6))
    turn("rank", (D5, 0, G5, A5, B5, 0, D6), .12, 2.0, [(D5 / 1.5, 0, .3), (G4, .24, .5), (D5, .72, 1.2), (B4, .72, 1.2)], [(G6, .8)], thumps=(0., .72))
    # results
    turn("win", (G5, B5, A5, D6, 0, B5, G6 * .75), .125, 1.95, [(G4, .5, 1.3), (B4, .5, 1.3)], [(G6, .78)], trim=-1)
    x = new(1.35)
    for i, f in enumerate((B4, A4, B4, D5)): put(x, band(tine(f, .75, .24, 2), 0, 2200), i * .17, .7)
    put(x, band(rubber(.2, 230, 0), 0, 900), 0, .4); save("low", x, "good", .2, -1.5, fall=.4)
    for i, f in enumerate((640, 690), 1): save(f"tick{i}", wood(f, .07, .007, .3), "tap", .08, -2)
    # the pet shop
    x = new(.62); put(x, bell(E6, .25, .06), 0, .3); put(x, bell(D6 * .75, .25, .07), .05, .3); put(x, rubber(.3, 250, .12), .14, 1.1); put(x, paper(.12, 600, 2200, 70, .3), .3, .3); save("buy", x, "event", .15, 1)
    for i in (1, 2):
        x = new(.34); put(x, paper(.17, 330, 1500, 40, .5), 0, .9); put(x, paper(.12, 360, 1700, 40, .4), .12, .7); put(x, wood(520 + 40 * i, .06, .009, .2), .22, .35); save(f"wear{i}", x, "move", .12)
    # scene helpers
    x = new(.5); put(x, paper(.4, 480, 2300, 90, .4), 0, 1); save("paper", x, "move", .15, .5)
    x = new(.3); put(x, modes(.12, [(330, 1, .03), (660, .25, .02)], bend=-.5, bt=.03), 0, 1); put(x, paper(.14, 700, 2300, 90, .2), .015, .5); save("pop", x, "event", .15, -2)
    x = new(.26); put(x, paper(.24, 420, 1700, 30, .5, .3), 0, 1); save("glide", x, "move", .1, -1.5)
    for i in (1, 2):
        x = new(.48)
        for k in range(4): put(x, paper(.1, 300, 1500, 40, .35), .02 + k * (.095 + .008 * i), 1 - .17 * k); put(x, band(rubber(.07, 230, 0), 0, 700), .03 + k * (.095 + .008 * i), .25 - .04 * k)
        save(f"flap{i}", x, "move", .12, 1)
    x = new(1.15)
    for t0, f, g in ((0, 215, .9), (.27, 240, .7), (.56, 200, 1.)):
        put(x, band(rubber(.24, f, 0), 0, 900), t0, g); n = sec(.42); c = np.zeros(n)
        for q in np.sort(rng.exponential(.11, 26)):
            if q < .4: put(c, noise(.006, 900, 2900) * shape(.006, .0006, .0015), q, rng.uniform(.3, 1) * np.exp(-q * 5))
        put(x, c, t0 + .04, .55 * g); put(x, tine((B5, D6, G5)[int(t0 * 3.6)], .4, .12), t0 + .05, .2)
    save("fwork", x, "good", .2, -1)
    x = new(1.0)
    for t0, d in ((0, .2), (.24, .7)):
        for f in (B4, D5, G5): put(x, band(horn(f, d, .07 if d < .3 else .2, .025), 0, 1500), t0, .4)
        put(x, noise(d, 500, 1600) * swell(d, .2), t0, .10)
    save("toot", x, "good", .18, -2)
    t = np.arange(sec(.8)) / SR; f = 420 + 380 * np.sin(np.clip(t / .8, 0, 1) * np.pi / 2) + 9 * np.sin(2 * np.pi * 6 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    save("whee", (np.sin(ph) + .1 * np.sin(2 * ph)) * swell(.8, .3) + noise(.8, 500, 1700) * swell(.8, .5) * .16, "event", .16, -1)
    x = noise(1., 260, 1000) * swell(1., .3) * .7
    for q in rng.uniform(.1, .85, 16): put(x, wood(rng.uniform(600, 1200), .03, .003, .8), q, rng.uniform(.2, .7) * (1 - q * .6))
    save("flame", x, "event", .12, -1.5)
    # the owl and the class animals: small, round, hand-made toy voices
    def voice(d, f0, f1, vib=0, vr=6, over=.08, air=.0, peak=.3):
        n = sec(d); t = np.arange(n) / SR; f = np.interp(np.linspace(0, 1, n), (0, .35, 1), (f0, f1, (f0 + f1) / 2.05)) * (1 + vib * np.sin(2 * np.pi * vr * t)); ph = 2 * np.pi * np.cumsum(f) / SR
        return (np.sin(ph) + over * np.sin(2 * ph) + over * .5 * np.sin(3 * ph)) * swell(d, peak) + (noise(d, f0 * .8, f0 * 2.5) * swell(d, peak) * air if air else 0)
    x = new(.66); put(x, voice(.17, 400, 415, 0, 6, .06, .06), 0, .8); put(x, voice(.36, 392, 372, .012, 7, .06, .06), .22, 1); save("hoot1", x, "event", .2, -2.5)
    x = new(.62)
    for k, (f, d) in enumerate(((440, .13), (440, .13), (392, .24))): put(x, voice(d, f, f * 1.01, 0, 6, .06, .06), k * .165, .8 + .1 * k)
    save("hoot2", x, "event", .2, -2.5)
    for i, f in enumerate((900, 820), 1):
        x = new(.26); put(x, voice(.09, f, f * 1.35, 0, 6, .1, .05), 0, .9); put(x, voice(.1, f * 1.12, f * 1.45, 0, 6, .1, .05), .105, .7); save(f"squeak{i}", x, "move", .14, 1)
    n = sec(.42); t = np.arange(n) / SR; save("grr", band(voice(.42, 175, 160, .02, 9, .7) * (.62 + .38 * np.sin(2 * np.pi * 27 * t)) + noise(.42, 200, 700) * swell(.42, .3) * .2, 200, 1000), "event", .14, -3)
    x = new(.34)
    for k, f in enumerate((D6, E6, G6)): put(x, voice(.075, f * 1.06, f, 0, 6, .03), k * .085, .9 - .12 * k)
    save("chirp", x, "move", .16, 0)
    x = new(.34); put(x, voice(.27, 260, 205, 0, 6, .5, .35, .2), 0, 1); save("hmph", band(x, 180, 1400), "event", .14, -3)
    x = new(.95); put(x, voice(.9, 640, 520, .07, 5.2, .05), 0, 1); put(x, tine(B5, .4, .1), .2, .16); put(x, tine(A5, .4, .1), .5, .13); save("dizzy", x, "event", .18, -2.5)
    save("boing", twine(196, .42) * .5 + voice(.42, 250, 330, .16, 11, .22, 0, .1), "event", .14, -2)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for p in glob.glob(os.path.join(OUT, "*.mp3")): os.remove(p)
    build(); fs = sorted(glob.glob(os.path.join(OUT, "*.mp3")))
    print(f"{len(fs)} sounds, {sum(map(os.path.getsize, fs)) / 1024:.0f} KB:", " ".join(os.path.basename(f)[:-4] for f in fs))
