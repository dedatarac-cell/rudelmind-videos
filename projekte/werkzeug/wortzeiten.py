#!/usr/bin/env python3
"""Setzt die Sprecherzeilen zusammen und misst Wortzeiten mit Whisper.
Aufruf: <python mit faster_whisper> wortzeiten.py ordner_mit_wavs pausen.json ausgabe.wav ausgabe.js
pausen.json: {"start": 0.1, "nach": [Pause in s nach jeder Zeile]}"""
import json, sys, wave, re, numpy as np
from faster_whisper import WhisperModel
d, pj, out, js = sys.argv[1:5]; P = json.load(open(pj)); D = json.load(open(f"{d}/dauer.json"))
m = WhisperModel("small", compute_type="int8", cpu_threads=4)
t = P["start"]; stuecke = []; zeilen = []
anzeige = P.get("anzeige", {})
for i, z in enumerate(D):
    w = wave.open(f"{d}/{i:02d}.wav"); SR = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    text = anzeige.get(str(i), re.sub(r"[{}]", "", z["text"])); soll = text.split()
    seg, _ = m.transcribe(f"{d}/{i:02d}.wav", language="de", word_timestamps=True, beam_size=5, initial_prompt="Yunus, Prophet Allahs, Friede sei mit ihm.")
    ist = [x for s in seg for x in s.words]; gehoert = "".join(x.word for x in ist).strip()
    if len(ist) == len(soll): zs = [float(x.start) for x in ist]
    else:
        g = np.cumsum([0] + [len(s) + (4 if s[-1] in ".,!?:" else 1) for s in soll]); zs = list(g[:-1] / g[-1] * len(a) / SR)
    print(f"{i:02d} {t:6.2f} {'ok ' if len(ist)==len(soll) else 'PROP'} soll: {text} | gehört: {gehoert}")
    zeilen.append({"a": round(t, 3), "b": round(t + len(a) / SR, 3), "w": [[s, round(t + x, 3)] for s, x in zip(soll, zs)]})
    stuecke.append((t, a)); t += len(a) / SR + P["nach"][i]
y = np.zeros(int((t + 0.5) * SR), np.int16)
for s, a in stuecke: k = int(s * SR); y[k:k + len(a)] = a
with wave.open(out, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
open(js, "w", encoding="utf8").write("window.ZEILEN = " + json.dumps(zeilen, ensure_ascii=False, indent=0) + ";\n"); print("Ende", round(t, 2))
