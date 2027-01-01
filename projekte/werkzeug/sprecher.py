#!/usr/bin/env python3
"""Die feste Erzählstimme (Supertonic 3, fertige Stimme M1, liegt in stimme/erzaehler.json). Läuft ohne Abo und ohne Schlüssel.
Aufruf: <python mit onnxruntime, numpy, faster-whisper> sprecher.py zeilen.txt ausgabeordner [tempo=0.88] [nur Zeilen, z.B. 1,15]
Jede Zeile wird mehrmals gesprochen; Whisper hört mit und die deutlichste Fassung gewinnt. Ergebnis: 00.wav ... und dauer.json.
Zeilen mit # sind Kommentare. Aussprache von Namen steht unten in LAUT. Lizenz OpenRAIL: KI-Stimme immer kennzeichnen."""
import difflib, json, os, re, subprocess, sys, unicodedata, wave
import numpy as np, onnxruntime as ort
from faster_whisper import WhisperModel
LAUT = {"Yunus": "Junus", "Yusuf": "Jussuf", "Yaqub": "Jakuub", "Ayyub": "Ajjuub", "Dua": "Du-a", "Hunderttausend": "Hundert-tausend"}
HIER = os.path.dirname(os.path.abspath(__file__)); M = os.path.expanduser("~/.cache/supertonic/onnx"); os.makedirs(M, exist_ok=True)
for f in ("duration_predictor.onnx", "text_encoder.onnx", "vector_estimator.onnx", "vocoder.onnx", "tts.json", "unicode_indexer.json"):
    p = f"{M}/{f}"
    if not os.path.exists(p): subprocess.run(["curl", "-fsSL", "-o", p + ".teil", "https://huggingface.co/Supertone/supertonic-3/resolve/main/onnx/" + f], check=True); os.rename(p + ".teil", p)
ort.set_default_logger_severity(3); dp, te, ve, vo = (ort.InferenceSession(f"{M}/{n}.onnx", providers=["CPUExecutionProvider"]) for n in ("duration_predictor", "text_encoder", "vector_estimator", "vocoder"))
cfg = json.load(open(f"{M}/tts.json")); idx = json.load(open(f"{M}/unicode_indexer.json")); SR = cfg["ae"]["sample_rate"]; CH = cfg["ae"]["base_chunk_size"] * cfg["ttl"]["chunk_compress_factor"]; LD = cfg["ttl"]["latent_dim"] * cfg["ttl"]["chunk_compress_factor"]
st = json.load(open(f"{HIER}/stimme/erzaehler.json")); ttl, sdp = (np.array(st[k]["data"], np.float32).reshape(st[k]["dims"]) for k in ("style_ttl", "style_dp"))
def sprich(text, tempo, saat, schritte=16):
    for a, b in LAUT.items(): text = re.sub(rf"\b{a}\b", b, text)
    t = "<de>" + unicodedata.normalize("NFKD", text) + "</de>"; ids = np.array([[idx[ord(c)] for c in t]], np.int64); tm = np.ones((1, 1, len(t)), np.float32)
    d = dp.run(None, {"text_ids": ids, "style_dp": sdp, "text_mask": tm})[0] / tempo; emb = te.run(None, {"text_ids": ids, "style_ttl": ttl, "text_mask": tm})[0]
    n = int(np.ceil(d[0] * SR / CH)); x = np.random.default_rng(saat).standard_normal((1, LD, n)).astype(np.float32); lm = np.ones((1, 1, n), np.float32)
    for s in range(schritte): x = ve.run(None, {"noisy_latent": x, "text_emb": emb, "style_ttl": ttl, "text_mask": tm, "latent_mask": lm, "current_step": np.array([s], np.float32), "total_step": np.array([schritte], np.float32)})[0]
    a = vo.run(None, {"latent": x})[0].reshape(-1)[: int(d[0] * SR)]; k = np.where(np.abs(a) > .02 * np.abs(a).max())[0]; a = a[max(0, k[0] - SR // 30): k[-1] + SR // 12].copy(); r = min(len(a) // 4, SR // 100)
    a[:r] *= np.linspace(0, 1, r); a[-r:] *= np.linspace(1, 0, r); return a
if __name__ == "__main__":
    zeilen = [z.strip() for z in open(sys.argv[1], encoding="utf8") if z.strip() and z[0] != "#"]; out = sys.argv[2]; tempo = float(sys.argv[3]) if len(sys.argv) > 3 else .88; nur = set(map(int, sys.argv[4].split(","))) if len(sys.argv) > 4 else None
    os.makedirs(out, exist_ok=True); wm = WhisperModel("small", compute_type="int8", cpu_threads=4); D = json.load(open(f"{out}/dauer.json")) if nur else [None] * len(zeilen)
    norm = lambda s: " ".join(re.findall(r"\w+", s.lower().replace("y", "j").replace("100.000", "hunderttausend")))
    for i, z in enumerate(zeilen):
        if nur and i not in nur: continue
        best = (-1, None, "")
        for saat in range(6):
            a = sprich(z, tempo, saat * 101 + i + (7 if nur else 0)); b = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
            g = list(wm.transcribe(np.pad(b, 3200), language="de", beam_size=3)[0]); h = " ".join(x.text for x in g).strip(); q = difflib.SequenceMatcher(None, norm(z), norm(h)).ratio() + .05 * np.exp(np.mean([x.avg_logprob for x in g] or [-9]))
            if q > best[0]: best = (q, a, h)
            if q >= 1.0: break
        q, a, h = best; a = a / np.sqrt((a[np.abs(a) > .02] ** 2).mean()) * .12; a = np.clip(a, -.98, .98)
        with wave.open(f"{out}/{i:02d}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())
        D[i] = {"text": z, "dauer": round(len(a) / SR, 3)}; print(f"{i:02d} {q:.2f} {len(a)/SR:5.2f}s {z} | gehört: {h}", flush=True)
    json.dump(D, open(f"{out}/dauer.json", "w"), ensure_ascii=False)
