#!/usr/bin/env python3
"""Wortzeiten für eine am Stück gesprochene Aufnahme. Aufruf: <python mit faster-whisper> zeiten_am_stueck.py text.txt aufnahme.wav zeiten.js
Jeder Satz im Text wird eine Zeile in window.ZEILEN ({a, b, w: [[wort, zeit], ...]}). Zeilen mit # sind Kommentare.
Die Schreibweise kommt aus dem Text, nur die Zeiten kommen von Whisper."""
import difflib, json, re, sys, wave
from faster_whisper import WhisperModel
text, ton, ziel = sys.argv[1:4]
t = " ".join(z.strip() for z in open(text, encoding="utf8") if z.strip() and z[0] != "#")
saetze = [s.split() for s in re.split(r"(?<=[.!?:])\s+", t) if s]
soll = [(w, i) for i, s in enumerate(saetze) for w in s]
n = lambda w: re.sub(r"\W", "", w.lower()).replace("y", "j")
ist = [x for s in WhisperModel("small", compute_type="int8", cpu_threads=4, local_files_only=True).transcribe(ton, language="de", word_timestamps=True, beam_size=5)[0] for x in s.words]
with wave.open(ton) as w: dauer = w.getnframes() / w.getframerate()
zeit = [None] * len(soll)
for a, i, j, p, q in difflib.SequenceMatcher(None, [n(w) for w, _ in soll], [n(x.word) for x in ist], autojunk=False).get_opcodes():
    if a == "equal" or (a == "replace" and j - i == q - p):
        for k in range(j - i): zeit[i + k] = (ist[p + k].start, ist[p + k].end)
    if a != "equal": print("abweichend:", " ".join(w for w, _ in soll[i:j]), "->", " ".join(x.word.strip() for x in ist[p:q]))
bekannt = [k for k, z in enumerate(zeit) if z]
for k, z in enumerate(zeit):  # fehlende Wörter gleichmäßig zwischen die Nachbarn legen
    if z: continue
    v = max((b for b in bekannt if b < k), default=None); r = min((b for b in bekannt if b > k), default=None)
    t0 = zeit[v][1] if v is not None else 0; t1 = zeit[r][0] if r is not None else dauer; L = v if v is not None else -1; R = r if r is not None else len(zeit)
    s = (t1 - t0) / (R - L - 1); zeit[k] = (t0 + (k - L - 1) * s, t0 + (k - L) * s); print("geschätzt:", soll[k][0])
Z = []
for i in range(len(saetze)):
    k = [q for q, (_, s) in enumerate(soll) if s == i]
    Z.append({"a": round(float(zeit[k[0]][0]), 3), "b": round(float(zeit[k[-1]][1]), 3), "w": [[soll[q][0], round(float(zeit[q][0]), 3)] for q in k]}); print(i, Z[-1]["a"], Z[-1]["b"], " ".join(saetze[i]))
assert all(x[1] <= y[1] for x, y in zip([w for z in Z for w in z["w"]], [w for z in Z for w in z["w"]][1:])), "Zeiten laufen rückwärts"
open(ziel, "w", encoding="utf8").write("window.ZEILEN = " + json.dumps(Z, ensure_ascii=False, indent=0) + ";\n"); print("Dauer", round(dauer, 2))
