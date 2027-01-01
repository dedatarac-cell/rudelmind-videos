#!/usr/bin/env python3
"""Die feste Erzählstimme („Stimme 2“, vom Nutzer gewählt). Qwen3-TTS VoiceDesign, Apache-2.0, ohne Abo und Schlüssel.
Die Stimme ist erfunden (per Beschreibung erzeugt), keine echte Person. In stimme/erzaehler.npz liegt die Ankeraufnahme;
neuer Text wird als Fortsetzung davon gesprochen, dadurch bleibt es immer dieselbe Stimme und der Erzählfluss stimmt.
Aufruf: <python mit onnxruntime, numpy, tokenizers> erzaehler.py text.txt ausgabe.wav [--saat 1] [--mit-anker] [--faeden 2]
Text am Stück schreiben, # sind Kommentare. Etwa 4 s Rechenzeit je Sekunde Ton. Mehrere Saaten sprechen, beste nehmen."""
import argparse, os, re, subprocess, sys, wave
import numpy as np
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from qwen_motor import Qwen3TtsOnnxEngine, sample_logits, bf16_u16_to_f32, ort
D = os.path.expanduser("~/.cache/qwen-stimme"); U = "https://huggingface.co/iNdioNicarao/Qwen3-TTS-12Hz-1.7B-VoiceDesign-ONNX/resolve/main/"
LAUT = {"Yunus": "Junus", "Yusuf": "Jussuf"}
def lade():
    os.makedirs(D + "/cp_heads", exist_ok=True)
    for f in ["talker_q8.onnx", "cp_backbone_q8.onnx", "decoder_12hz_fp32.onnx", "text_embed_bf16.npy", "cp_codec_embeds.npy", "talker_codec_embed.npy", "text_projection.npz", "tokenizer.json", "config.json"] + [f"cp_heads/head_{i}_q8.onnx" for i in range(15)]:
        if not os.path.exists(f"{D}/{f}"): subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", f"{D}/{f}.teil", U + f], check=True); os.rename(f"{D}/{f}.teil", f"{D}/{f}")
def sprich(e, text, beschreibung, anker, saat, maxi=1100, temp=.9):
    rng = np.random.default_rng(saat); O = ort.OrtValue.ortvalue_from_numpy
    pre, pad = e._build_prefill(text, None, "de", beschreibung)
    if len(anker):  # Ankeraufnahme als schon Gesprochenes einsetzen
        emb = e.talker_codec_embed[anker[:, 0]].copy()
        for g in range(15): emb += bf16_u16_to_f32(np.ascontiguousarray(e.cp_codec_embeds[g, anker[:, g + 1]])) if e._cp_is_bf16 else e.cp_codec_embeds[g, anker[:, g + 1]]
        pre = np.concatenate([pre, emb[None] + pad], 1).astype(np.float32)
    n = pre.shape[1]; o = e.talker_sess.run_with_ort_values(e.talker_out, dict(zip(e.talker_in, [O(pre), O(np.ones((1, n), np.int64)), O(np.arange(n)[None]), *e._empty_talker_kv])), e.run_opts)
    c0s = [int(c) for c in anker[:, 0]] if len(anker) else []; fr = []; kw = dict(temperature=temp, top_k=50, top_p=1.0)
    for s in range(maxi):
        lo, h, kv = o[0].numpy()[0, -1], o[1].numpy()[:, -1:], o[2:]
        c = sample_logits(lo, rng, repetition_penalty=1.05, generated_ids=c0s[-400:], suppress_mask=e.suppress_mask, suppress_eos=s < 2, eos_token_id=e.codec_eos_id, **kw); c0s.append(c)
        if c == e.codec_eos_id: break
        x = e.talker_codec_embed[c].reshape(1, 1, -1); su = x.copy(); codes = [c]; ein = np.ascontiguousarray(np.concatenate([h, x], 1), np.float32); ck = e._empty_cp_kv; pos = e._cp_pos_0
        for k in range(15):
            b = e.cp_bb_sess.run_with_ort_values(e.cp_out, dict(zip(e.cp_in, [O(ein), pos, *ck])), e.run_opts); ck = b[1:]
            l = e.cp_head_sessions[k].run_with_ort_values(["logits"], {"last_hidden": b[0]}, e.run_opts); z = sample_logits(l[0].numpy()[0, 0], rng, **kw); codes.append(z); p = e._lookup_cp_embed(k, z); su += p; ein = np.ascontiguousarray(p, np.float32)
            if k < 14: pos = e._cp_pos_steps[k]
        fr.append(codes); o = e.talker_sess.run_with_ort_values(e.talker_out, dict(zip(e.talker_in, [O(np.ascontiguousarray(su + pad, np.float32)), O(np.ones((1, n + s + 1), np.int64)), O(np.array([[n + s]], np.int64)), *kv])), e.run_opts)
    return np.array(fr, np.int64)
def schreibe(p, y):
    with wave.open(p, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("text"); a.add_argument("aus"); a.add_argument("--saat", type=int, default=1); a.add_argument("--faeden", type=int, default=2); a.add_argument("--mit-anker", action="store_true"); a = a.parse_args(); lade()
    t = " ".join(z.strip() for z in open(a.text, encoding="utf8") if z.strip() and z[0] != "#")
    for x, y in LAUT.items(): t = re.sub(rf"\b{x}\b", y, t)
    K = np.load(HIER + "/stimme/erzaehler.npz"); e = Qwen3TtsOnnxEngine(D, num_threads=a.faeden); ank = K["codes"]
    neu = sprich(e, str(K["text"]) + " " + t, str(K["beschreibung"]), ank, a.saat); alles = np.concatenate([ank, neu]); y = e._decode_chunked(alles.T[None])
    schreibe(a.aus, y if a.mit_anker else y[len(ank) * 1920:]); print(a.aus, "Saat", a.saat, "neu", round(len(neu) * .08, 1), "s")
