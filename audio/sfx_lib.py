"""DEPRECATED / DRAFT-ONLY — Procedural 48 kHz SFX & music-bed generator.

Per `RULES.md` v2.4.1 (Rule C6), shipped masters must use real licensed SFX/music
files recorded in `assets.json`. Use this module only for local scratch timing/blocking.

Usage:
  from audio.sfx_lib import whip, boom, sparkle_ding, record_scratch, pizzicato_bed
  clip = boom()  # float32 numpy array @ 48 kHz
"""

import numpy as np
from scipy.signal import butter, filtfilt

SR = 48000
_RNG = np.random.default_rng(42)


def _norm(x: np.ndarray, peak: float = 0.92) -> np.ndarray:
    x = np.asarray(x, dtype=np.float32)
    m = np.max(np.abs(x)) + 1e-8
    return (x * (peak / m)).astype(np.float32)


def _env_ar(n: int, a_sec: float, r_sec: float) -> np.ndarray:
    a = min(n, max(1, int(a_sec * SR)))
    r = min(n - a, max(1, int(r_sec * SR)))
    e = np.ones(n, dtype=np.float32)
    e[:a] = np.linspace(0, 1, a)
    if r > 0:
        e[-r:] = np.linspace(1, 0, r)
    return e


def _bp(x, lo, hi, order=3):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return filtfilt(b, a, x)


def _lp(x, cut, order=3):
    b, a = butter(order, cut / (SR / 2), btype="low")
    return filtfilt(b, a, x)


def whip(dur=0.18):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return _norm(_bp(_RNG.standard_normal(n), 700, 4400) * np.sin(np.pi * t / dur) ** 1.4, 0.78)


def boom():
    n = int(0.85 * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (140 * np.exp(-t * 16) + 36) * t) * np.exp(-t * 6.0) * 1.1
    hit = _lp(_RNG.standard_normal(n), 1400) * np.exp(-t * 18) * 0.75
    return _norm(np.tanh((sub + hit) * 1.25), 0.94)


def sparkle_ding():
    n = int(0.95 * SR)
    out = np.zeros(n, dtype=np.float32)
    for k, f in enumerate((987.77, 1318.51, 1567.98, 2093.0)):
        i0 = int(k * 0.055 * SR)
        tt = np.arange(n - i0) / SR
        out[i0:] += (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 5.2) * 0.45
    return _norm(out, 0.85)


def flame_blast(dur=1.15):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (140 * np.exp(-t * 16) + 36) * t) * np.exp(-t * 6.5) * 1.1
    roar = _lp(_RNG.standard_normal(n), 1800) * _env_ar(n, 0.02, 0.38) * 0.95
    sizzle = _bp(_RNG.standard_normal(n), 3200, 8200) * (t > 0.35) * np.exp(-np.maximum(0, t - 0.35) * 4.2) * 0.55
    return _norm(np.tanh((sub + roar + sizzle) * 1.3), 0.95)


def record_scratch():
    n = int(0.40 * SR)
    t = np.arange(n) / SR
    f = 2200 * np.exp(-t * 6.5) + 280 * np.sin(2 * np.pi * 32 * t)
    saw = 2.0 * ((np.cumsum(np.abs(f)) / SR) % 1.0) - 1.0
    return _norm(_bp(saw, 600, 4800) * _env_ar(n, 0.008, 0.04), 0.92)


def jackpot():
    n = int(1.25 * SR)
    out = np.zeros(n, dtype=np.float32)
    for pos, freq in ((0.02, 783.99), (0.14, 987.77), (0.26, 1174.66), (0.38, 1567.98)):
        i0 = int(pos * SR)
        bn = int(0.65 * SR)
        bt = np.arange(bn) / SR
        out[i0 : i0 + bn] += (np.sin(2 * np.pi * freq * bt) + 0.35 * np.sin(2 * np.pi * freq * 2 * bt)) * np.exp(-bt * 4.8) * 0.65
    return _norm(out, 0.92)


def door_slam():
    n = int(0.60 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (135 * np.exp(-t * 22) + 38) * t) * np.exp(-t * 10)
    crack = _bp(_RNG.standard_normal(n), 300, 2200) * np.exp(-t * 24) * 0.65
    return _norm(np.tanh((thud + crack) * 1.2), 0.95)


def stamp_hit():
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    return _norm(np.sin(2 * np.pi * (160 * np.exp(-t * 28) + 48) * t) * np.exp(-t * 18), 0.85)


def pen_tick():
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    return _norm(_bp(_RNG.standard_normal(n), 1800, 6200) * np.exp(-t * 68) + np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 55) * 0.4, 0.72)


def phone_buzz():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    return _norm((0.65 * np.sin(2 * np.pi * 165 * t) + 0.35 * np.sin(2 * np.pi * 330 * t)) * _env_ar(n, 0.02, 0.04), 0.65)


def camera_shutter():
    n = int(0.20 * SR)
    t = np.arange(n) / SR
    return _norm(_bp(_RNG.standard_normal(n), 1400, 6200) * np.exp(-t * 48) + np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 60) * 0.35, 0.75)


def pizzicato_bed(dur_sec: float = 35.0, bpm: int = 132):
    step = 60.0 / bpm / 2.0
    n = int(dur_sec * SR)
    out = np.zeros(n, dtype=np.float32)
    bass = [146.83, 0, 174.61, 0, 164.81, 0, 130.81, 0, 146.83, 0, 220.0, 0, 196.0, 0, 164.81, 0]
    lead = [0, 587.33, 0, 698.46, 0, 659.25, 0, 523.25, 0, 587.33, 0, 880.0, 0, 783.99, 698.46, 0]
    pos, idx = 0.0, 0
    while pos < dur_sec - 0.5:
        i0 = int(pos * SR)
        bf = bass[idx % len(bass)]
        if bf > 0:
            ln = int(0.18 * SR)
            lt = np.arange(ln) / SR
            pl = (np.sin(2 * np.pi * bf * lt) + 0.4 * np.sin(2 * np.pi * bf * 2 * lt)) * np.exp(-lt * 19) * 0.72
            out[i0 : min(n, i0 + ln)] += pl[: min(ln, n - i0)]
        lf = lead[idx % len(lead)]
        if lf > 0:
            ln = int(0.13 * SR)
            lt = np.arange(ln) / SR
            pl = (np.sin(2 * np.pi * lf * lt) + 0.25 * np.sin(2 * np.pi * lf * 2 * lt)) * np.exp(-lt * 26) * 0.34
            out[i0 : min(n, i0 + ln)] += pl[: min(ln, n - i0)]
        pos += step
        idx += 1
    return _norm(out, 0.45)


def doc_pulse_bed(dur_sec: float = 60.0):
    n = int(np.ceil(dur_sec * SR))
    t = np.arange(n) / SR
    drone = (
        0.35 * np.sin(2 * np.pi * 110.0 * t)
        + 0.22 * np.sin(2 * np.pi * 164.81 * t)
        + 0.14 * np.sin(2 * np.pi * 220.0 * t)
    ) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.18 * t))
    drone = _lp(drone, 420)
    pulse = np.zeros(n, dtype=np.float32)
    pos = 0.0
    while pos < dur_sec - 0.3:
        i0 = int(pos * SR)
        pn = min(n - i0, int(0.28 * SR))
        pt = np.arange(pn) / SR
        pulse[i0 : i0 + pn] += np.sin(2 * np.pi * (82 * np.exp(-pt * 18) + 48) * pt) * np.exp(-pt * 12) * 0.24
        pos += 0.72
    return _norm((drone * 0.45 + pulse) * _env_ar(n, 0.25, 0.35), 0.40)
