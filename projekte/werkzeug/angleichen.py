#!/usr/bin/env python3
"""Gleicht die Tonhöhe je Satz sanft an die Ankerstimme an (bei langen Texten wandert sie nach oben) und setzt Pausen.
Aufruf: <python mit numpy> angleichen.py aufnahme.wav zeiten-roh.js fertig.wav zeiten.js [--ab 14] [--pause 12:1.2,33:0.35]
--ab: erster Satz nach dem Anker. --pause: nach Satz N so viele Sekunden Stille. Braucht ffmpeg mit rubberband."""
import argparse, json, subprocess, wave, numpy as np
ZIEL = 172.0  # mittlere Tonhöhe der Ankeraufnahme in Hz
def hoehe(x, sr):
    a = np.pad(np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x), 800); n = 800; o = []
    en = np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same")); th = np.percentile(en, 90) * .35
    for i in range(0, len(a) - n, 160):
        if en[i + n // 2] < th: continue
        ac = np.fft.irfft(abs(np.fft.rfft(a[i:i + n] * np.hanning(n), 2048)) ** 2); ac /= ac[0] + 1e-9; k = 50 + int(np.argmax(ac[50:250]))
        if ac[k] > .5: o.append(16000 / k)
    return float(np.median(o)) if o else ZIEL
def dreh(x, sr, st):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"rubberband=pitch={2 ** (st / 12)}:pitchq=quality:formant=shifted:window=long", "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(r, np.float32)[: len(x)]; return np.pad(y, (0, len(x) - len(y)))
p = argparse.ArgumentParser(); [p.add_argument(n) for n in ("ton", "zeiten", "ton_aus", "zeiten_aus")]; p.add_argument("--ab", type=int, default=0); p.add_argument("--pause", default=""); p = p.parse_args()
Z = json.loads(open(p.zeiten, encoding="utf8").read().split("=", 1)[1].strip().rstrip(";")); w = wave.open(p.ton); sr = w.getframerate(); a = np.frombuffer(w.readframes(10 ** 9), np.int16) / 32768
pause = {int(k): float(v) for k, v in (q.split(":") for q in p.pause.split(",") if q)}; g = [0] + [int((Z[i]["b"] + Z[i + 1]["a"]) / 2 * sr) for i in range(len(Z) - 1)] + [len(a)]; teile = []; neu = []; off = 0.0
for i, z in enumerate(Z):
    x = a[g[i]:g[i + 1]]; f = hoehe(x, sr); st = 0.0 if i < p.ab else float(np.clip(-.75 * 12 * np.log2(f / ZIEL), -4, 0)); y = (dreh(x, sr, st) if st < -.3 else x).copy()
    n = min(sr // 100, len(y) // 4); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); print(i, round(f), "Hz", round(st, 1))
    neu.append({"a": round(z["a"] + off, 3), "b": round(z["b"] + off, 3), "w": [[q, round(t + off, 3)] for q, t in z["w"]]}); teile.append(y)
    if i in pause: k = int(pause[i] * sr); teile.append(np.zeros(k)); off += k / sr
with wave.open(p.ton_aus, "wb") as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(np.concatenate(teile), -1, 1) * 32767).astype(np.int16).tobytes())
open(p.zeiten_aus, "w", encoding="utf8").write("window.ZEILEN = " + json.dumps(neu, ensure_ascii=False, indent=0) + ";\n")
