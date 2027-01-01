#!/usr/bin/env python3
"""Deutsche Sprecherstimme (Piper "Thorsten", Stimmdaten CC0) ohne Internetdienst.
Aufruf: <python mit onnxruntime+numpy> sprecher.py zeilen.txt ausgabeordner [tempo]
Jede Zeile wird eine WAV-Datei 00.wav, 01.wav ... Dazu dauer.json. Braucht: espeak-ng, ffmpeg, curl.
In {geschweiften Klammern} steht direkte Lautschrift, z.B. für arabische Namen: {jˈuːnʊs}."""
import json, os, re, subprocess, sys, unicodedata, wave
import numpy as np, onnxruntime as ort
M = os.path.expanduser("~/.cache/sprecher"); N = "de_DE-thorsten-high.onnx"
U = "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/"
os.makedirs(M, exist_ok=True)
for f in (N, N + ".json"):
    p = f"{M}/{f}"
    if not os.path.exists(p):
        subprocess.run(["curl", "-fsSL", "-o", p + ".teil", U + f], check=True); os.rename(p + ".teil", p)
cfg = json.load(open(f"{M}/{N}.json")); ids = cfg["phoneme_id_map"]; SR = cfg["audio"]["sample_rate"]
ort.set_default_logger_severity(3); ses = ort.InferenceSession(f"{M}/{N}", providers=["CPUExecutionProvider"])
def laute(s):
    out = ""
    for teil in re.split(r"(\{[^}]*\}|[,.!?:;…])", s):
        if not teil.strip(): out += " " if teil else ""; continue
        if teil[0] == "{": out += teil[1:-1]
        elif teil in ",.!?:;…": out += {"…": "."}.get(teil, teil)
        else:
            r = subprocess.run(["espeak-ng", "-q", "--ipa=1", "-v", "de", teil], capture_output=True, text=True).stdout
            out += (" " if teil[0] == " " else "") + re.sub(r"\([a-z-]+\)", "", " ".join(r.split())).replace("_", "") + (" " if teil[-1] == " " else "")
    return unicodedata.normalize("NFD", re.sub(r" +", " ", out).strip())
def sprich(s, tempo):
    seq = ids["^"] + ids["_"]
    for ch in laute(s):
        if ch in ids: seq = seq + ids[ch] + ids["_"]
    x = np.array([seq + ids["$"]], np.int64)
    ort.set_seed(7)
    return ses.run(None, {"input": x, "input_lengths": np.array([x.shape[1]], np.int64), "scales": np.array([0.55, tempo, 0.7], np.float32)})[0].squeeze()
if __name__ == "__main__":
    zeilen = [z.strip() for z in open(sys.argv[1], encoding="utf8") if z.strip() and z[0] != "#"]
    ziel, tempo = sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.08
    os.makedirs(ziel, exist_ok=True); dauer = []
    for i, z in enumerate(zeilen):
        a = sprich(z, tempo); laut = np.where(np.abs(a) > 0.012)[0]; a = a[max(0, laut[0] - 400): laut[-1] + 1600]; a = a / np.abs(a).max() * 0.8
        with wave.open(f"{ziel}/{i:02d}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())
        dauer.append({"text": z, "s": round(len(a) / SR, 3)}); print(f"{i:02d} {len(a)/SR:5.2f}s {z}  [{laute(z)}]")
    json.dump(dauer, open(f"{ziel}/dauer.json", "w"), ensure_ascii=False, indent=1)
