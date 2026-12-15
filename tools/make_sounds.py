#!/usr/bin/env python3
"""Makes the app's sound effects into sfx/*.mp3 with the vintage skill's sound engine (tools/sfx_engine.py).
Run: python3 tools/make_sounds.py   (needs numpy, scipy and ffmpeg)"""
import os, subprocess, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import sfx_engine as E
from sfx_engine import S, SR, add, env, lp, hp, T, bellt, thud, knock, swish, flutter, crunch

OUT = os.path.join(os.path.dirname(__file__), '..', 'sfx')
os.makedirs(OUT, exist_ok=True)
S.rng = np.random.default_rng(7)

def start(d):
    S.N = int(SR * d); S.sfx = np.zeros(S.N)

def save(name, peak=.72):
    x = S.sfx.copy()
    x = x - lp(x, .002)                       # no low rumble or click at the start
    m = np.abs(x).max() or 1; x = x / m * peak
    k = int(.004 * SR); x[-k:] *= np.linspace(1, 0, k)
    tmp = f'/tmp/_{name}.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-ar', '44100', '-b:a', '96k', os.path.join(OUT, name + '.mp3')], check=True)

def tone(f, d, a=.004, dec=.25, harm=((1, 1), (2, .28), (3, .1)), vib=0, slide=0):
    n = int(d * SR); t = T(n); f_t = f * (1 + slide * t) * (1 + vib * np.sin(2*np.pi*5.5*t))
    ph = 2*np.pi*np.cumsum(f_t) / SR
    return sum(g * np.sin(h * ph) for h, g in harm) * env(n, a, dec)

def chime(f, d=.7, dec=.32):        # bright, glassy: a struck bar with a soft inharmonic shimmer
    return tone(f, d, .003, dec, ((1, 1), (2, .35), (3.01, .12), (4.2, .06))) + .25 * bellt(f * 2, d)[:int(d*SR)]

def note(f, d=.3, dec=.12):          # a round, soft "voice" for melodies
    return tone(f, d, .008, dec, ((1, 1), (2, .2), (3, .06)))

def brass(f, d=.4, dec=.25):         # a warm horn-like note for fanfares
    n = int(d*SR); t = T(n); ph = 2*np.pi*f*t
    x = sum(np.sin(k*ph)/k**1.15 for k in range(1, 9)); x = lp(x, .18)
    return x * env(n, .02, dec) * .5

def sparkle(t0, k=6, g=.14, f=3200):
    for i in range(k): add(S.sfx, bellt(f * S.rng.uniform(.9, 1.5), .3)[:int(.3*SR)], t0 + i * .035, g * (1 - i / (k + 2)))

def soft_click(t0, f=2200, g=.5):
    n = int(.05 * SR); x = hp(S.rng.standard_normal(n), .3) * env(n, .0005, .006)
    add(S.sfx, x, t0, g * .6); add(S.sfx, tone(f * .5, .06, .001, .012, ((1, 1),)), t0, g * .5)

# --- right answer: a quick rising two-note chime with a sparkle (pitched up by the app as the streak grows)
start(1.0); add(S.sfx, chime(1046.5, .5, .16), 0, .7); add(S.sfx, chime(1568, .9, .34), .085, 1); sparkle(.1, 5, .1, 3600); save('ok')
# --- streak sparkle layer (added on top of "ok" from 3 in a row)
start(.8); sparkle(0, 9, .2, 3000); add(S.sfx, chime(2093, .6, .25), .05, .35); save('spark', .5)
# --- wrong answer: a soft low "bonk" with two falling notes
start(.7); knock(0, .6); add(S.sfx, tone(220, .3, .006, .09, ((1, 1), (2, .45), (3, .2)), slide=-.9), 0, .8)
add(S.sfx, lp(tone(233, .25, .01, .08, ((1, 1), (3, .3), (5, .15))), .25), .1, .55); add(S.sfx, lp(tone(185, .35, .01, .12, ((1, 1), (3, .3), (5, .15))), .25), .22, .6); save('bonk', .68)
# --- skip
start(.5); swish(0, .25, .5, .06); add(S.sfx, note(392, .3, .1), .06, .35); save('skip', .55)
# --- taps
start(.1); soft_click(0, 2400, 1); save('tap', .55)
start(.35); soft_click(0, 1900, 1); add(S.sfx, chime(1760, .3, .08), .004, .22); save('select', .55)
start(.08); soft_click(0, 3200, .8); save('tick', .45)
# --- the selection gliding to a new choice
start(.32); swish(0, .26, .6, .1); add(S.sfx, tone(900, .2, .01, .06, ((1, 1),), slide=1.6), .03, .08); save('glide', .4)
# --- a card bursting open
start(.5); n = int(.12*SR); add(S.sfx, tone(380, .12, .001, .04, ((1, 1), (2, .3)), slide=6), 0, .7); swish(.02, .35, .45, .05); sparkle(.08, 3, .07, 2800); save('pop', .62)
# --- paper: reviewer opens, lid lifts
start(.6); swish(0, .45, .6, .05); n = int(.3*SR); add(S.sfx, lp(S.rng.standard_normal(n) * (S.rng.random(n) < .25), .35) * env(n, .01, .08), .05, .35); save('paper', .5)
# --- XP pop
start(.4); add(S.sfx, chime(2093, .25, .06), 0, .6); add(S.sfx, chime(2637, .35, .12), .06, .7); save('xp', .5)
# --- stamp thud on the results
start(.6); thud(0, 70, 1, .35); knock(0, .5); crunch(.01, .35); save('stamp', .75)
# --- streak fanfares: 3, 5, 10 in a row (each bigger)
def fanfare(notes, step, last_d, big):
    for i, f in enumerate(notes):
        d = last_d if i == len(notes) - 1 else step * 1.6
        add(S.sfx, brass(f, d, .5 if i == len(notes) - 1 else .12), i * step, .7)
        add(S.sfx, chime(f * 2, .5, .15), i * step, .22)
    end = (len(notes) - 1) * step
    sparkle(end, 6 + 4 * big, .16, 3000)
    if big: thud(0, 60, .7, .3); thud(end, 55, .8, .4)
    if big > 1:
        for f in (523.25, 659.25, 783.99): add(S.sfx, brass(f, 1.0, .5), end, .35)
C5, E5, G5, C6, D6, E6 = 523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.51
start(1.3); fanfare([C5, E5, G5], .1, .7, 0); save('fan3', .75)
start(1.6); fanfare([C5, E5, G5, C6], .09, .9, 1); save('fan5', .78)
start(2.2); fanfare([G5 / 2 * 2, C5, E5, G5, C6, E6], .085, 1.3, 2); save('fan10', .8)
# --- finishing a quiz: a happy jingle, or a gentle "try again"
start(2.0)
for i, f in enumerate([C5, E5, G5, E5, C6]): add(S.sfx, note(f, .35, .14 if i < 4 else .5), i * .12, .8); add(S.sfx, chime(f * 2, .4, .12), i * .12, .2)
for f in (C5, E5, G5): add(S.sfx, brass(f, 1.2, .55), .5, .3)
sparkle(.5, 10, .14, 3000); save('win', .75)
start(1.4)
for i, f in enumerate([G5 / 1.0, E5, D6 / 2 * 1.0, E5]): add(S.sfx, note(f, .4, .16 if i < 3 else .45), i * .17, .7)
save('tryagain', .6)
# --- owl voice
def hoot(f, d, g, t0, vib=.012):
    n = int(d*SR); x = tone(f, d, .03, d * .5, ((1, 1), (2, .08)), vib=vib) * np.sin(np.linspace(0, np.pi, n))**.6
    add(S.sfx, lp(x + .05 * lp(S.rng.standard_normal(n), .05) * np.sin(np.linspace(0, np.pi, n)), .3), t0, g)
start(.75); hoot(420, .2, .8, 0); hoot(380, .34, 1, .24); save('hoot', .6)
start(.6); hoot(470, .14, .8, 0); hoot(520, .14, .8, .16); hoot(470, .2, .9, .32); save('hoot2', .6)
start(.55); n = int(.45*SR); add(S.sfx, lp(tone(150, .45, .02, .25, ((1, 1), (2, .5), (3, .3)), vib=.05) * (0.6 + .4*np.sign(np.sin(2*np.pi*30*T(n)))), .2), 0, 1); save('grr', .55)
start(1.0); add(S.sfx, tone(700, .9, .02, .5, ((1, 1), (2, .1)), vib=.09, slide=-.6), 0, 1); sparkle(.1, 4, .08, 2400); save('dizzy', .5)
start(.8); add(S.sfx, tone(500, .7, .02, .5, ((1, 1), (2, .12)), slide=2.2), 0, 1); swish(0, .5, .3, .06); save('whee', .55)
start(.5); flutter(0, .9); flutter(.15, .7); save('flap', .5)
start(.45); n = int(.3*SR); add(S.sfx, lp(S.rng.standard_normal(n), .06) * env(n, .01, .1), 0, 1); add(S.sfx, note(196, .3, .1), .02, .6); save('hmph', .5)
# --- small animals
start(.3); add(S.sfx, tone(1500, .12, .004, .05, ((1, 1), (2, .2)), slide=4), 0, 1); add(S.sfx, tone(1900, .1, .004, .04, ((1, 1),), slide=3), .1, .7); save('squeak', .5)
start(.4); add(S.sfx, tone(2600, .08, .003, .03, ((1, 1),), slide=-2), 0, 1); add(S.sfx, tone(3000, .08, .003, .03, ((1, 1),), slide=-2), .09, .8); add(S.sfx, tone(3300, .1, .003, .04, ((1, 1),), slide=-1.5), .18, .7); save('chirp', .42)
start(.45); add(S.sfx, tone(260, .35, .003, .15, ((1, 1), (2, .3)), vib=.25, slide=1.4), 0, 1); save('boing', .5)
print('sounds done:', len([f for f in os.listdir(OUT) if f.endswith('.mp3')]))
# --- a subject opens (1 second): the card flies to the middle, lands, the flap crackles up, the letter slides out, pop, and three warm notes
start(1.75); swish(0, .34, 1.0, .06); add(S.sfx, tone(260, .3, .05, .12, ((1, 1),), slide=1.6), .02, .12)
thud(.33, 110, .5, .14); soft_click(.335, 1500, .35)
n = int(.12*SR); add(S.sfx, hp(lp(S.rng.standard_normal(n) * (S.rng.random(n) < .3), .5), .06) * env(n, .004, .04), .4, .6)
swish(.48, .22, .9, .1); add(S.sfx, tone(360, .12, .001, .035, ((1, 1), (2, .25)), slide=6), .58, .5)
for f, t0, g in ((G5, .6, .4), (C6, .7, .45), (E6, .86, .5)): add(S.sfx, note(f, .7, .13 if t0 < .8 else .26), t0, g); add(S.sfx, chime(f, .7, .12 if t0 < .8 else .26), t0, g * .42)
sparkle(.88, 6, .05, 3200); save('open', .6)
# --- streak scenes: a small steam train, fireworks, a flame catching
start(1.1)
for t0, d in ((0, .16), (.22, .55)):
    for f in (466, 587, 698): add(S.sfx, tone(f, d, .02, d * .8, ((1, 1), (2, .3), (3, .12)), vib=.006), t0, .35)
    swish(t0, d, .18, .3)
save('toot', .45)
start(1.2)
for t0, f, g in ((0, 90, .8), (.3, 75, 1), (.62, 100, .7)):
    thud(t0, f, g, .25); n = int(.4*SR); add(S.sfx, hp(S.rng.standard_normal(n) * (S.rng.random(n) < .05), .2) * env(n, .03, .14), t0 + .05, .8 * g); sparkle(t0 + .04, 4, .05, 3400)
save('fwork', .6)
start(1.0); swish(0, .7, 1, .05); n = int(.9*SR); add(S.sfx, hp(S.rng.standard_normal(n) * (S.rng.random(n) < .006), .2) * np.sin(np.linspace(0, np.pi, n)), 0, .9); save('flame', .5)
