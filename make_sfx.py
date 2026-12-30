#!/usr/bin/env python3
"""Deterministic procedural SFX for «2196: три слоя, ларёк и пистолет» (no music).
Beds: kiosk hum, street rain, pits rumble, factory machines, top wind, accounting hall.
Hits: bell, steps, metal clink, thud, rag, paper, stamp, scanner beep, servo, holo, coins, clank, whoosh, ding.
"""
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx')
os.makedirs(OUT, exist_ok=True)
R = np.random.default_rng(2196)


def save(name, x):
    x = np.clip(x, -0.98, 0.98)
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (x * 32767).astype(np.int16))


def noise(n):
    return R.standard_normal(n)


def bp(x, lo, hi, order=3):
    sos = signal.butter(order, [lo / (SR / 2), min(0.99, hi / (SR / 2))], btype='band', output='sos')
    return signal.sosfilt(sos, x)


def lp(x, hz, order=3):
    return signal.sosfilt(signal.butter(order, hz / (SR / 2), btype='low', output='sos'), x)


def hp(x, hz, order=3):
    return signal.sosfilt(signal.butter(order, hz / (SR / 2), btype='high', output='sos'), x)


def env(n, a=0.01, d=0.10, sustain=0.6, r=0.20):
    e = np.ones(n)
    na, nd, nr = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR))
    na = min(na, n); nd = min(nd, max(1, n - na)); nr = min(nr, n)
    e[:na] = np.linspace(0, 1, na)
    e[na:na + nd] = np.linspace(1, sustain, nd)
    e[max(0, n - nr):] *= np.linspace(1, 0, min(nr, n))
    return e


def loopify(x, xf=0.5):
    """make a seamless loop by crossfading tail into head"""
    k = int(xf * SR)
    y = x[:-k].copy()
    y[:k] = x[:k] * np.linspace(0, 1, k) + x[-k:] * np.linspace(1, 0, k)
    return y


# ---------------- beds (8 s seamless loops, very quiet) ----------------
n = int(8.0 * SR); t = np.arange(n) / SR
# 1) kiosk: old fridge + neon buzz + faint street through the window
hum = 0.5 * np.sin(2 * np.pi * 50 * t) + 0.28 * np.sin(2 * np.pi * 100 * t + 0.4) + 0.12 * np.sin(2 * np.pi * 150 * t + 1.1)
hum *= 1 + 0.08 * np.sin(2 * np.pi * 0.37 * t)
neon = bp(noise(n), 2400, 5200, 2) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 50 * t)) ** 6) * 0.12
fridge = lp(noise(n), 180, 2) * 0.5
room = bp(noise(n), 180, 900, 2) * 0.16 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.21 * t + 1.0))
save('hum', loopify(hum * 0.30 + neon + fridge * 0.35 + room))

# 2) street night rain + distant traffic wash
rain = bp(noise(n), 900, 6500, 2) * (0.72 + 0.28 * np.sin(2 * np.pi * 0.31 * t + 0.5) * np.sin(2 * np.pi * 0.11 * t))
rlow = lp(noise(n), 420, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t + 1.4))
rdr = bp(noise(n), 120, 520, 2) * (0.4 + 0.6 * np.maximum(0, np.sin(2 * np.pi * 0.13 * t)) ** 2) * 0.45
save('rain', loopify(rain * 0.26 + rlow * 0.22 + rdr * 0.2))

# 3) pits: deep furnace rumble + steam hiss
rum = lp(noise(n), 95, 3) * 1.6 * (0.75 + 0.25 * np.sin(2 * np.pi * 0.17 * t))
rum += np.sin(2 * np.pi * 31 * t) * 0.22 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * t))
hiss = bp(noise(n), 1800, 5200, 2) * (0.3 + 0.7 * np.maximum(0, np.sin(2 * np.pi * 0.19 * t + 1.0)) ** 3) * 0.10
save('rumble', loopify(rum * 0.55 + hiss))

# 4) factory: cycling press thump + belt whirr + electrical whine
f = np.zeros(n)
for k in range(16):
    p = int(k * 0.5 * SR); m = int(0.34 * SR); tt = np.arange(m) / SR
    th = lp(noise(m), 190, 2) * np.exp(-tt * 16) + np.sin(2 * np.pi * (72 - 26 * tt) * tt) * np.exp(-tt * 20) * 0.8
    f[p:p + m] += th * (0.85 + 0.15 * ((k * 7) % 3) / 2)
whir = bp(noise(n), 250, 1100, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 2 * t))
whine = (np.sin(2 * np.pi * 880 * t) * 0.5 + np.sin(2 * np.pi * 1320 * t) * 0.25) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.5 * t)) * 0.1
save('machines', loopify(f * 0.42 + whir * 0.2 + whine))

# 5) top layer: high-altitude wind + soft airy shimmer
w1 = bp(noise(n), 220, 950, 2) * (0.45 + 0.35 * np.sin(2 * np.pi * 0.085 * t + 0.3) + 0.2 * np.sin(2 * np.pi * 0.19 * t))
w2 = bp(noise(n), 1200, 3600, 2) * (0.4 + 0.4 * np.sin(2 * np.pi * 0.13 * t + 1.7)) * 0.3
save('wind', loopify(w1 * 0.5 + w2 * 0.3))

# 6) accounting hall: conveyor motor + relay ticks + cold air
mot = (np.sin(2 * np.pi * 62 * t) * 0.6 + np.sin(2 * np.pi * 124 * t + 0.5) * 0.3) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.4 * t))
beltn = bp(noise(n), 320, 1500, 2) * 0.25 * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 4 * t)))
cold = bp(noise(n), 120, 600, 2) * 0.25
ticks = np.zeros(n)
for k in range(8):
    p = int((k * 1.0 + 0.13) * SR); m = int(0.05 * SR); tt = np.arange(m) / SR
    ticks[p:p + m] += bp(noise(m), 1500, 5000, 2) * np.exp(-tt * 140) * 0.5
save('hall', loopify(mot * 0.30 + beltn + cold + ticks))

# ---------------- discrete hits ----------------
# 7) shop door bell (two chimes)
n = int(1.8 * SR); b = np.zeros(n)
for st0, amp, f0 in [(0.02, 0.9, 1.0), (0.42, 0.8, 0.84)]:
    p = int(st0 * SR); m = min(int(1.3 * SR), n - p); tt = np.arange(m) / SR
    tone = np.zeros(m)
    for fq, a, dec in [(1568, 0.55, 4.2), (2350, 0.32, 5.5), (3136, 0.2, 7.0), (4700, 0.1, 11.0)]:
        tone += np.sin(2 * np.pi * fq * f0 * tt) * np.exp(-tt * dec) * a
    tone += bp(noise(m), 2200, 7000) * np.exp(-tt * 90) * 0.14
    b[p:p + m] += tone * amp
save('bell', b * 0.34)

# 8) steps on concrete (4 steps)
n = int(1.6 * SR); st = np.zeros(n)
for k in range(4):
    p = int((0.03 + k * 0.36 + R.random() * 0.03) * SR)
    m = min(int(0.24 * SR), n - p); tt = np.arange(m) / SR
    step = bp(noise(m), 150, 2400) * np.exp(-tt * 26)
    step += lp(noise(m), 130) * np.exp(-tt * 34) * 0.9
    st[p:p + m] += step * (0.75 + 0.25 * R.random())
save('step', st * 0.34)

# 9) metal clink on wood (pistol set down)
n = int(0.9 * SR); t = np.arange(n) / SR
ck = np.zeros(n)
for fq, a, dec in [(1240, 0.5, 16), (2110, 0.42, 20), (3380, 0.28, 28), (5100, 0.14, 38)]:
    ck += np.sin(2 * np.pi * fq * t) * np.exp(-t * dec) * a
ck += bp(noise(n), 1400, 6500) * np.exp(-t * 110) * 0.6
ck += lp(noise(n), 220) * np.exp(-t * 40) * 0.8
save('clink', ck * 0.30)

# 10) heavy dull thud (bundle on the counter)
n = int(0.7 * SR); t = np.arange(n) / SR
th = lp(noise(n), 160, 2) * np.exp(-t * 22) * 1.4 + np.sin(2 * np.pi * (64 - 20 * t) * t) * np.exp(-t * 24) * 0.9
th += bp(noise(n), 300, 1200, 2) * np.exp(-t * 55) * 0.35
save('thud', th * 0.55)

# 11) cloth / rag slide & unfold (two soft rustles)
n = int(1.6 * SR); t = np.arange(n) / SR
rg = bp(noise(n), 450, 3200, 2) * env(n, 0.18, 0.3, 0.55, 0.5)
rg += bp(noise(n), 1500, 5200, 2) * np.maximum(0, np.sin(2 * np.pi * 1.9 * t)) ** 2 * 0.5 * env(n, 0.05, 0.2, 0.6, 0.3)
rg *= 0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t + 0.6) ** 2
save('rag', rg * 0.32)

# 12) paper sheet slide (envelope / list) — crisp high shuffle
n = int(1.2 * SR); t = np.arange(n) / SR
pp = bp(noise(n), 1400, 6500, 2) * env(n, 0.05, 0.25, 0.5, 0.45); pp *= 0.55 + 0.45 * np.sin(2 * np.pi * 5.2 * t + 0.3) ** 2
for k, amp in [(0.04, 0.7), (0.36, 0.5), (0.66, 0.35)]:
    p = int(k * SR); m = int(0.08 * SR); tt = np.arange(m) / SR
    pp[p:p + m] += bp(noise(m), 1800, 7000) * np.exp(-tt * 60) * amp
save('paper', pp * 0.26)

# 13) heavy stamp press slam
n = int(0.8 * SR); t = np.arange(n) / SR
sp = lp(noise(n), 140, 2) * np.exp(-t * 18) * 1.6 + np.sin(2 * np.pi * (86 - 34 * t) * t) * np.exp(-t * 19) * 1.0
sp += bp(noise(n), 500, 2600, 2) * np.exp(-t * 60) * 0.55 + np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 60) * 0.2
save('stamp', sp * 0.52)

# 14) scanner beep (two-tone)
n = int(0.45 * SR); t = np.arange(n) / SR
bpz = np.zeros(n)
for st0, f0, dur in [(0.0, 1760, 0.11), (0.16, 2349, 0.13)]:
    p = int(st0 * SR); m = int(dur * SR); tt = np.arange(m) / SR
    s = np.sign(np.sin(2 * np.pi * f0 * tt)) * 0.35 + np.sin(2 * np.pi * f0 * tt) * 0.65
    s *= env(m, 0.004, 0.02, 0.85, 0.03)
    bpz[p:p + m] += s
bpz = lp(bpz, 5200)
save('beep', bpz * 0.20)

# 15) servo whirr (robot arm / lift)
n = int(1.0 * SR); t = np.arange(n) / SR
fsw = 240 + 110 * np.sin(2 * np.pi * 1.2 * t) + 40 * t
ph = 2 * np.pi * np.cumsum(fsw) / SR
sv = (np.sin(ph) * 0.55 + np.sin(2 * ph) * 0.22 + np.sin(3 * ph) * 0.1) * env(n, 0.06, 0.15, 0.8, 0.25)
sv += bp(noise(n), 1200, 3800, 2) * 0.22 * env(n, 0.05, 0.2, 0.7, 0.3)
save('servo', sv * 0.26)

# 16) hologram shimmer (glassy rising sparkle)
n = int(1.6 * SR); t = np.arange(n) / SR
hl = np.zeros(n)
for f0, f1 in [(880, 1320), (1320, 1760), (1760, 2640)]:
    fq = f0 + (f1 - f0) * t / 1.6
    hl += np.sin(2 * np.pi * np.cumsum(fq) / SR) * 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 6.3 * t + f0))
hl *= env(n, 0.25, 0.2, 0.7, 0.6)
hl += bp(noise(n), 3000, 8000, 2) * 0.18 * env(n, 0.2, 0.3, 0.5, 0.5)
save('holo', hl * 0.22)

# 17) coins into a jar
n = int(1.1 * SR); cn = np.zeros(n)
for k, st0 in enumerate([0.02, 0.11, 0.24, 0.31, 0.46]):
    p = int(st0 * SR); m = int(0.22 * SR); tt = np.arange(m) / SR
    for fq, a, dec in [(3200 + 220 * k, 0.45, 34), (4700 + 150 * k, 0.3, 44), (6500, 0.18, 55)]:
        cn[p:p + m] += np.sin(2 * np.pi * fq * tt) * np.exp(-tt * dec) * a
    cn[p:p + m] += bp(noise(m), 2500, 8000) * np.exp(-tt * 120) * 0.25
save('coin', cn * 0.20)

# 18) metal junk clank
n = int(0.7 * SR); t = np.arange(n) / SR
cl = np.zeros(n)
for fq, a, dec in [(340, 0.6, 12), (610, 0.5, 16), (980, 0.35, 20), (1730, 0.25, 26), (2900, 0.12, 34)]:
    cl += np.sin(2 * np.pi * fq * t + R.random() * 3) * np.exp(-t * dec) * a
cl += bp(noise(n), 600, 4500) * np.exp(-t * 70) * 0.6
save('clank', cl * 0.34)

# 19) air whoosh (tilt down, pull up, paper swings)
n = int(0.9 * SR); t = np.arange(n) / SR
wh = bp(noise(n), 180, 2400, 2) * (np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 1.6)
wh += lp(noise(n), 220, 2) * (np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 2) * 0.8
save('whoosh', wh * 0.42)

# 20) elevator / terminal ding (single low chime)
n = int(1.3 * SR); t = np.arange(n) / SR
dg = np.zeros(n)
for fq, a, dec in [(988, 0.6, 4.5), (1976, 0.3, 6.5), (2960, 0.15, 9.0)]:
    dg += np.sin(2 * np.pi * fq * t) * np.exp(-t * dec) * a
dg += bp(noise(n), 2000, 6500) * np.exp(-t * 110) * 0.12
save('ding', dg * 0.26)

print('wrote', sorted(os.listdir(OUT)))
