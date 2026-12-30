#!/usr/bin/env python3
"""Make the Capitoline bread voiceover louder without changing its timing.

- zero-phase 70 Hz high-pass (rumble)
- gentle speech compressor (reduces crest factor, keeps natural dynamics)
- calibrated gain to target integrated loudness
- 4x-oversampled true-peak lookahead limiter (ceiling -1.0 dBTP)
- same sample rate, channel count and duration as the input (word timecodes stay valid)
"""
import re
import subprocess
import sys
import wave

import numpy as np
from scipy.signal import butter, filtfilt, resample_poly

SRC = sys.argv[1] if len(sys.argv) > 1 else "voice.wav"
DST = sys.argv[2] if len(sys.argv) > 2 else "voice_loud.wav"
TARGET_LUFS = float(sys.argv[3]) if len(sys.argv) > 3 else -12.5
CEILING = 10 ** (-1.5 / 20)  # -1.5 dBFS ceiling, keeps TP <= -1.0 dBTP


def read_wav(path):
    with wave.open(path, "rb") as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
    return x, sr


def write_wav(path, x, sr):
    pcm = np.clip(np.round(x * 32767.0), -32768, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def measure(path):
    out = subprocess.check_output(
        ["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        stderr=subprocess.STDOUT,
        text=True,
    )
    tail = out.split("Summary:")[-1]
    i = float(re.search(r"I:\s*(-?[0-9.]+) LUFS", tail).group(1))
    lra = float(re.search(r"LRA:\s*(-?[0-9.]+) LU", tail).group(1))
    tp = float(re.search(r"Peak:\s*(-?[0-9.]+) dBFS", tail).group(1))
    return i, lra, tp


def envelope_gain(x, sr, thresh_db=-26.0, ratio=2.0, attack_ms=15.0, release_ms=180.0):
    """Smooth feed-forward compressor gain curve (linear gain, 1.0 = no reduction)."""
    absx = np.abs(x)
    # peak envelope with asymmetric attack/release smoothing
    a = np.exp(-1.0 / (attack_ms / 1000.0 * sr))
    r = np.exp(-1.0 / (release_ms / 1000.0 * sr))
    env = np.empty_like(absx)
    v = 0.0
    for n in range(len(absx)):
        c = absx[n]
        k = a if c > v else r
        v = c + k * (v - c)
        env[n] = v
    thr = 10 ** (thresh_db / 20)
    over = np.maximum(env / thr, 1.0)
    return over ** (-(1.0 - 1.0 / ratio))


def true_peak_limit(x, sr, ceiling=CEILING, oversample=4, lookahead_ms=4.0, release_ms=80.0):
    """Block lookahead true-peak limiter at 4x sample rate; output length == input length."""
    up = resample_poly(x, oversample, 1)
    usr = sr * oversample
    blk = max(1, int(round(0.001 * usr)))  # 1 ms blocks
    nb = int(np.ceil(len(up) / blk))
    pad = (-len(up)) % blk
    blocks = np.pad(np.abs(up), (0, pad)).reshape(nb, blk)
    bp = blocks.max(axis=1)
    ahead = max(1, int(round(lookahead_ms)))
    from scipy.ndimage import maximum_filter1d

    future = maximum_filter1d(bp, size=ahead, mode="nearest", origin=-(ahead // 2))
    rb = np.minimum(1.0, ceiling / np.maximum(future, 1e-9))
    # instantaneous attack, smooth release
    alpha = 1.0 - np.exp(-1.0 / release_ms)
    g = np.empty(nb)
    v = 1.0
    for k in range(nb):
        if rb[k] < v:
            v = rb[k]
        else:
            v += alpha * (rb[k] - v)
        g[k] = v
    limited = up * np.repeat(g, blk)[: len(up)]
    out = resample_poly(limited, 1, oversample)
    return out[: len(x)]


def main():
    x, sr = read_wav(SRC)
    b, a = butter(2, 70.0 / (sr / 2), btype="highpass")
    x = filtfilt(b, a, x)
    x = x * envelope_gain(x, sr)

    # find linear gain such that the limited result hits TARGET_LUFS
    gain_db = 6.0
    for _ in range(8):
        cand = true_peak_limit(x * (10 ** (gain_db / 20)), sr)
        write_wav("/tmp/opencode/_cand.wav", cand, sr)
        i, lra, tp = measure("/tmp/opencode/_cand.wav")
        err = TARGET_LUFS - i
        if abs(err) < 0.12:
            break
        gain_db += err * 0.9

    write_wav(DST, cand, sr)
    i, lra, tp = measure(DST)
    print(f"gain={gain_db:+.2f} dB -> {DST}")
    print(f"integrated={i:.1f} LUFS, LRA={lra:.1f} LU, true peak={tp:.1f} dBFS")


if __name__ == "__main__":
    main()
