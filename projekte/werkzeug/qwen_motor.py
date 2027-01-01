#!/usr/bin/env python3
"""Standalone, zero-PyTorch ONNX Runtime Q8 CPU inference script for Qwen3-TTS
CustomVoice (0.6B / 1.7B) and VoiceDesign (1.7B).

License: Apache-2.0
Maintained by QWEN TTS Studio (https://apps.microsoft.com/detail/9NGTVKWXGGVB)

Install minimal dependencies (no PyTorch required!):
    pip install numpy onnxruntime tokenizers scipy huggingface_hub

Examples:
    # 1. Built-in CustomVoice (0.6B or 1.7B)
    python run_onnx.py --repo iNdioNicarao/Qwen3-TTS-12Hz-0.6B-CustomVoice-ONNX \
        --speaker vivian --language en \
        --text "Local speech synthesis now runs fast on any CPU without PyTorch." \
        --out output_06b.wav

    # 2. Expressive CustomVoice with acting instructions (1.7B-CustomVoice)
    python run_onnx.py --repo iNdioNicarao/Qwen3-TTS-12Hz-1.7B-CustomVoice-ONNX \
        --speaker ryan --language en \
        --instruct "Speak in a warm, calm late-night radio host tone." \
        --text "Welcome back to the midnight broadcast." \
        --out output_17b_expressive.wav

    # 3. Natural-Language Voice Design (1.7B-VoiceDesign — create any voice from text!)
    python run_onnx.py --repo iNdioNicarao/Qwen3-TTS-12Hz-1.7B-VoiceDesign-ONNX \
        --language en \
        --instruct "A gravelly elderly sea captain with a slow, weathered cadence." \
        --text "The storm broke just before dawn over the northern ridge." \
        --out output_voicedesign.wav
"""

from __future__ import annotations

import argparse
import json
import os
import platform
import time
from dataclasses import dataclass

import numpy as np
import onnxruntime as ort
# geändert: scipy entfernt, WAV schreibt erzaehler.py
from tokenizers import Tokenizer

LANGUAGE_ALIASES = {
    "en": "english",
    "zh": "chinese",
    "zh-cn": "chinese",
    "zh-hans": "chinese",
    "es": "spanish",
    "fr": "french",
    "de": "german",
    "it": "italian",
    "ja": "japanese",
    "ko": "korean",
    "pt": "portuguese",
    "ru": "russian",
}


def resolve_thread_plan(num_threads: int | None = None) -> tuple[int, int, int]:
    """Return optimal (talker_threads, cp_threads, decoder_threads) for x64 or ARM64."""
    arch = (platform.machine() or "").strip().lower()
    is_arm64 = "arm64" in arch or "aarch64" in arch
    logical = os.cpu_count() or 4
    phys = logical if is_arm64 else max(2, logical // 2)

    if num_threads is not None:
        t = max(1, min(12, int(num_threads)))
        return (min(4, t), min(4, t), min(4, t)) if is_arm64 else (t, min(4, t), t)
    if is_arm64:
        # Snapdragon X Elite 4-core Oryon L2 clusters run ~2x faster at 2-4 threads than 12
        return (min(2, phys), min(2, phys), min(4, phys))
    talker_t = max(2, min(6, phys))
    return (talker_t, max(2, min(4, phys)), talker_t)


def bf16_u16_to_f32(arr_u16: np.ndarray) -> np.ndarray:
    return (np.asarray(arr_u16, dtype=np.uint16).astype(np.uint32) << 16).view(np.float32)


def silu(x: np.ndarray) -> np.ndarray:
    pos = x >= 0
    z = np.empty_like(x, dtype=np.float32)
    z[pos] = 1.0 / (1.0 + np.exp(-x[pos]))
    ez = np.exp(x[~pos])
    z[~pos] = ez / (1.0 + ez)
    return x * z


def sample_logits(
    logits_1d: np.ndarray,
    rng: np.random.Generator,
    *,
    do_sample: bool = True,
    temperature: float = 0.8,
    top_k: int = 50,
    top_p: float = 0.9,
    repetition_penalty: float = 1.0,
    generated_ids: list[int] | None = None,
    suppress_mask: np.ndarray | None = None,
    suppress_eos: bool = False,
    eos_token_id: int | None = None,
) -> int:
    scores = logits_1d.astype(np.float32, copy=True)
    if repetition_penalty != 1.0 and generated_ids:
        for tid in set(generated_ids):
            scores[tid] = scores[tid] * repetition_penalty if scores[tid] < 0.0 else scores[tid] / repetition_penalty
    if suppress_mask is not None:
        scores[suppress_mask] = -np.inf
    if suppress_eos and eos_token_id is not None:
        scores[eos_token_id] = -np.inf
    if not do_sample:
        return int(np.argmax(scores))
    if temperature > 0.0 and temperature != 1.0:
        scores /= float(temperature)
    vocab = scores.shape[0]
    if 0 < top_k < vocab:
        kth = np.partition(scores, -top_k)[-top_k]
        scores[scores < kth] = -np.inf
    if 0.0 < top_p < 1.0:
        sorted_idx = np.argsort(scores)[::-1]
        sorted_logits = scores[sorted_idx]
        if np.isfinite(sorted_logits[0]):
            probs_sorted = np.exp(sorted_logits - sorted_logits[0])
            probs_sorted /= np.sum(probs_sorted)
            cum = np.cumsum(probs_sorted)
            remove = (cum - probs_sorted) >= top_p
            remove[0] = False
            scores[sorted_idx[remove]] = -np.inf
    finite = np.isfinite(scores)
    if not np.any(finite):
        return int(np.argmax(logits_1d))
    probs = np.zeros_like(scores, dtype=np.float64)
    probs[finite] = np.exp(scores[finite] - np.max(scores[finite]))
    probs /= probs.sum()
    return int(rng.choice(vocab, p=probs))


@dataclass
class SynthesisStats:
    audio_sec: float
    wall_sec: float
    rtf: float
    num_frames: int


class Qwen3TtsOnnxEngine:
    """Zero-PyTorch ONNX Runtime Q8 engine for Qwen3-TTS CustomVoice & VoiceDesign."""

    sample_rate = 24000

    def __init__(self, model_dir: str, num_threads: int | None = None):
        self.model_dir = model_dir
        self.talker_threads, self.cp_threads, self.decoder_threads = resolve_thread_plan(num_threads)

        with open(os.path.join(model_dir, "config.json"), "r", encoding="utf-8") as f:
            self.config = json.load(f)
        self.tts_model_type = str(self.config.get("tts_model_type") or "custom_voice").lower()
        tcfg = self.config["talker_config"]
        self.hidden_size = int(tcfg["hidden_size"])
        self.num_talker_layers = int(tcfg["num_hidden_layers"])
        self.num_cp_layers = int(tcfg["code_predictor_config"]["num_hidden_layers"])
        self.num_kv_heads = int(tcfg.get("num_key_value_heads", 8))
        self.head_dim = int(tcfg.get("head_dim", 128))
        self.num_code_groups = int(tcfg["num_code_groups"])
        self.vocab_size = int(tcfg["vocab_size"])
        self.codec_eos_id = int(tcfg["codec_eos_token_id"])
        self.codec_pad_id = int(tcfg["codec_pad_id"])
        self.codec_bos_id = int(tcfg["codec_bos_id"])
        self.codec_think_id = int(tcfg["codec_think_id"])
        self.codec_nothink_id = int(tcfg["codec_nothink_id"])
        self.codec_think_bos_id = int(tcfg["codec_think_bos_id"])
        self.codec_think_eos_id = int(tcfg["codec_think_eos_id"])
        self.tts_bos_id = int(self.config["tts_bos_token_id"])
        self.tts_eos_id = int(self.config["tts_eos_token_id"])
        self.tts_pad_id = int(self.config["tts_pad_token_id"])
        self.spk_id = {k.lower(): int(v) for k, v in (tcfg.get("spk_id") or {}).items()}
        self.spk_is_dialect = {k.lower(): v for k, v in (tcfg.get("spk_is_dialect") or {}).items()}
        self.codec_language_id = {k.lower(): int(v) for k, v in tcfg["codec_language_id"].items()}

        self.suppress_mask = np.zeros(self.vocab_size, dtype=bool)
        self.suppress_mask[self.vocab_size - 1024 : self.vocab_size] = True
        self.suppress_mask[self.codec_eos_id] = False

        self.tokenizer = Tokenizer.from_file(os.path.join(model_dir, "tokenizer.json"))
        self.text_embed_bf16 = np.load(os.path.join(model_dir, "text_embed_bf16.npy"), mmap_mode="r")
        with np.load(os.path.join(model_dir, "text_projection.npz")) as tp:
            self.tp_fc1_w_t = np.ascontiguousarray(tp["fc1_w"].T, dtype=np.float32)
            self.tp_fc1_b = np.ascontiguousarray(tp["fc1_b"], dtype=np.float32)
            self.tp_fc2_w_t = np.ascontiguousarray(tp["fc2_w"].T, dtype=np.float32)
            self.tp_fc2_b = np.ascontiguousarray(tp["fc2_b"], dtype=np.float32)
        self.talker_codec_embed = np.load(os.path.join(model_dir, "talker_codec_embed.npy"))
        self.cp_codec_embeds = np.load(os.path.join(model_dir, "cp_codec_embeds.npy"), mmap_mode="r")
        self._cp_is_bf16 = self.cp_codec_embeds.dtype == np.uint16

        self.talker_sess = ort.InferenceSession(
            os.path.join(model_dir, "talker_q8.onnx"),
            sess_options=self._opts(self.talker_threads),
            providers=["CPUExecutionProvider"],
        )
        self.cp_bb_sess = ort.InferenceSession(
            os.path.join(model_dir, "cp_backbone_q8.onnx"),
            sess_options=self._opts(self.cp_threads),
            providers=["CPUExecutionProvider"],
        )
        so_head = self._opts(1, spin=False)
        self.cp_head_sessions = [
            ort.InferenceSession(
                os.path.join(model_dir, "cp_heads", f"head_{k}_q8.onnx"),
                sess_options=so_head,
                providers=["CPUExecutionProvider"],
            )
            for k in range(self.num_code_groups - 1)
        ]
        self.dec_sess = ort.InferenceSession(
            os.path.join(model_dir, "decoder_12hz_fp32.onnx"),
            sess_options=self._opts(self.decoder_threads),
            providers=["CPUExecutionProvider"],
        )

        self.talker_in = [i.name for i in self.talker_sess.get_inputs()]
        self.talker_out = [o.name for o in self.talker_sess.get_outputs()]
        self.cp_in = [i.name for i in self.cp_bb_sess.get_inputs()]
        self.cp_out = [o.name for o in self.cp_bb_sess.get_outputs()]
        self.run_opts = ort.RunOptions()

        empty_kv = np.zeros((1, self.num_kv_heads, 0, self.head_dim), dtype=np.float32)
        self._empty_talker_kv = [ort.OrtValue.ortvalue_from_numpy(empty_kv) for _ in range(2 * self.num_talker_layers)]
        self._empty_cp_kv = [ort.OrtValue.ortvalue_from_numpy(empty_kv) for _ in range(2 * self.num_cp_layers)]
        self._cp_pos_0 = ort.OrtValue.ortvalue_from_numpy(np.array([[0, 1]], dtype=np.int64))
        self._cp_pos_steps = [
            ort.OrtValue.ortvalue_from_numpy(np.array([[k + 1]], dtype=np.int64))
            for k in range(1, self.num_code_groups - 1)
        ]

    @staticmethod
    def _opts(threads: int, *, spin: bool = True) -> ort.SessionOptions:
        so = ort.SessionOptions()
        so.intra_op_num_threads = max(1, int(threads))
        so.inter_op_num_threads = 1
        so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        if not spin:
            so.add_session_config_entry("session.intra_op.allow_spinning", "0")
        return so

    def _encode_ids(self, text: str) -> np.ndarray:
        return np.asarray([self.tokenizer.encode(text, add_special_tokens=False).ids], dtype=np.int64)

    def _project_text(self, token_ids: np.ndarray) -> np.ndarray:
        x = bf16_u16_to_f32(self.text_embed_bf16[token_ids])
        return silu(x @ self.tp_fc1_w_t + self.tp_fc1_b) @ self.tp_fc2_w_t + self.tp_fc2_b

    def _lookup_cp_embed(self, group_idx: int, code_id: int) -> np.ndarray:
        raw = self.cp_codec_embeds[group_idx, code_id]
        arr = bf16_u16_to_f32(raw) if self._cp_is_bf16 else np.asarray(raw, dtype=np.float32)
        return arr.reshape(1, 1, self.hidden_size)

    def _build_prefill(self, text: str, speaker: str | None, language: str, instruct: str | None) -> tuple[np.ndarray, np.ndarray]:
        instruct_embed = None
        if instruct and instruct.strip():
            instruct_embed = self._project_text(self._encode_ids(f"<|im_start|>user\n{instruct.strip()}<|im_end|>\n"))

        input_ids = self._encode_ids(f"<|im_start|>assistant\n{text}<|im_end|>\n<|im_start|>assistant\n")
        special = self._project_text(np.array([[self.tts_bos_id, self.tts_eos_id, self.tts_pad_id]], dtype=np.int64))
        tts_bos, tts_eos, tts_pad = special[:, 0:1, :], special[:, 1:2, :], special[:, 2:3, :]

        lang_key = LANGUAGE_ALIASES.get((language or "auto").strip().lower(), (language or "auto").strip().lower())
        lang_id = None if lang_key == "auto" else self.codec_language_id.get(lang_key)
        spk_low = (speaker or "").strip().lower()
        if lang_key in ("chinese", "auto") and spk_low in self.spk_is_dialect and self.spk_is_dialect[spk_low]:
            dial = str(self.spk_is_dialect[spk_low]).lower()
            if dial in self.codec_language_id:
                lang_id = self.codec_language_id[dial]

        if lang_id is None:
            p_ids = np.array([[self.codec_nothink_id, self.codec_think_bos_id, self.codec_think_eos_id]], dtype=np.int64)
        else:
            p_ids = np.array([[self.codec_think_id, self.codec_think_bos_id, lang_id, self.codec_think_eos_id]], dtype=np.int64)

        c0 = self.talker_codec_embed[p_ids]
        c1 = self.talker_codec_embed[np.array([[self.codec_pad_id, self.codec_bos_id]], dtype=np.int64)]
        if spk_low and spk_low in self.spk_id:
            spk_e = self.talker_codec_embed[self.spk_id[spk_low]].reshape(1, 1, -1)
            codec_emb = np.concatenate([c0, spk_e, c1], axis=1)
        else:
            codec_emb = np.concatenate([c0, c1], axis=1)

        role_emb = self._project_text(input_ids[:, :3])
        body_prefix = np.concatenate([np.repeat(tts_pad, codec_emb.shape[1] - 2, axis=1), tts_bos], axis=1) + codec_emb[:, :-1, :]
        talker_in = np.concatenate([role_emb, body_prefix], axis=1)

        text_with_eos = np.concatenate([self._project_text(input_ids[:, 3:-5]), tts_eos], axis=1)
        pad_codec = np.repeat(self.talker_codec_embed[self.codec_pad_id].reshape(1, 1, -1), text_with_eos.shape[1], axis=1)
        bos_block = tts_pad + self.talker_codec_embed[self.codec_bos_id].reshape(1, 1, -1)
        talker_in = np.concatenate([talker_in, text_with_eos + pad_codec, bos_block], axis=1)
        if instruct_embed is not None:
            talker_in = np.concatenate([instruct_embed, talker_in], axis=1)
        return np.ascontiguousarray(talker_in, dtype=np.float32), np.ascontiguousarray(tts_pad, dtype=np.float32)

    def synthesize(
        self,
        text: str,
        *,
        speaker: str | None = "vivian",
        language: str = "en",
        instruct: str | None = None,
        seed: int = 42,
        max_new_tokens: int = 400,
        temperature: float = 0.8,
        top_k: int = 50,
        top_p: float = 0.9,
        repetition_penalty: float = 1.05,
    ) -> tuple[np.ndarray, int, SynthesisStats]:
        t0 = time.perf_counter()
        rng = np.random.default_rng(seed)
        prefill, tts_pad = self._build_prefill(text, speaker, language, instruct)
        seq_len = prefill.shape[1]

        in_vals = [
            ort.OrtValue.ortvalue_from_numpy(prefill),
            ort.OrtValue.ortvalue_from_numpy(np.ones((1, seq_len), dtype=np.int64)),
            ort.OrtValue.ortvalue_from_numpy(np.arange(seq_len, dtype=np.int64).reshape(1, seq_len)),
            *self._empty_talker_kv,
        ]
        out_vals = self.talker_sess.run_with_ort_values(self.talker_out, dict(zip(self.talker_in, in_vals)), self.run_opts)
        logits, past_hidden, talker_kv = out_vals[0].numpy()[0, 0], out_vals[1].numpy(), out_vals[2:]

        gen_c0: list[int] = []
        frames: list[list[int]] = []
        cur_pos = seq_len

        for step in range(max_new_tokens):
            c0 = sample_logits(
                logits,
                rng,
                temperature=temperature,
                top_k=top_k,
                top_p=top_p,
                repetition_penalty=repetition_penalty,
                generated_ids=gen_c0,
                suppress_mask=self.suppress_mask,
                suppress_eos=(step < 2),
                eos_token_id=self.codec_eos_id,
            )
            gen_c0.append(c0)
            if c0 == self.codec_eos_id:
                break

            c0_emb = self.talker_codec_embed[c0].reshape(1, 1, -1)
            sum_emb = c0_emb.copy()
            codes = [c0]
            cp_in0 = np.ascontiguousarray(np.concatenate([past_hidden, c0_emb], axis=1), dtype=np.float32)
            bb_out = self.cp_bb_sess.run_with_ort_values(
                self.cp_out,
                dict(zip(self.cp_in, [ort.OrtValue.ortvalue_from_numpy(cp_in0), self._cp_pos_0, *self._empty_cp_kv])),
                self.run_opts,
            )
            l_ov = self.cp_head_sessions[0].run_with_ort_values(["logits"], {"last_hidden": bb_out[0]}, self.run_opts)
            c1 = sample_logits(l_ov[0].numpy()[0, 0], rng, temperature=temperature, top_k=top_k, top_p=top_p)
            codes.append(c1)
            prev_emb = self._lookup_cp_embed(0, c1)
            sum_emb += prev_emb
            cp_kv = bb_out[1:]

            for k in range(1, self.num_code_groups - 1):
                bb_out = self.cp_bb_sess.run_with_ort_values(
                    self.cp_out,
                    dict(zip(self.cp_in, [ort.OrtValue.ortvalue_from_numpy(np.ascontiguousarray(prev_emb, dtype=np.float32)), self._cp_pos_steps[k - 1], *cp_kv])),
                    self.run_opts,
                )
                l_ov = self.cp_head_sessions[k].run_with_ort_values(["logits"], {"last_hidden": bb_out[0]}, self.run_opts)
                ck = sample_logits(l_ov[0].numpy()[0, 0], rng, temperature=temperature, top_k=top_k, top_p=top_p)
                codes.append(ck)
                prev_emb = self._lookup_cp_embed(k, ck)
                sum_emb += prev_emb
                cp_kv = bb_out[1:]

            frames.append(codes)
            if step + 1 >= max_new_tokens:
                break

            next_emb = np.ascontiguousarray(sum_emb + tts_pad, dtype=np.float32)
            in_vals = [
                ort.OrtValue.ortvalue_from_numpy(next_emb),
                ort.OrtValue.ortvalue_from_numpy(np.ones((1, cur_pos + 1), dtype=np.int64)),
                ort.OrtValue.ortvalue_from_numpy(np.array([[cur_pos]], dtype=np.int64)),
                *talker_kv,
            ]
            out_vals = self.talker_sess.run_with_ort_values(self.talker_out, dict(zip(self.talker_in, in_vals)), self.run_opts)
            logits, past_hidden, talker_kv = out_vals[0].numpy()[0, 0], out_vals[1].numpy(), out_vals[2:]
            cur_pos += 1

        if frames:
            codes_np = np.asarray(frames, dtype=np.int64).T[None, :, :]
            wav = self._decode_chunked(codes_np)
        else:
            wav = np.zeros(0, dtype=np.float32)

        wall = time.perf_counter() - t0
        dur = len(wav) / float(self.sample_rate)
        return wav, self.sample_rate, SynthesisStats(dur, wall, wall / max(1e-6, dur), len(frames))

    def _decode_chunked(self, codes_np: np.ndarray, chunk_size: int = 300, left_ctx: int = 25) -> np.ndarray:
        total_t = codes_np.shape[2]
        if total_t <= chunk_size:
            return np.ascontiguousarray(self.dec_sess.run(["wav"], {"audio_codes": codes_np})[0][0, 0], dtype=np.float32)
        parts, start, upsample = [], 0, 1920
        while start < total_t:
            end = min(start + chunk_size, total_t)
            ctx = left_ctx if start > left_ctx else start
            w = self.dec_sess.run(["wav"], {"audio_codes": np.ascontiguousarray(codes_np[:, :, start - ctx : end], dtype=np.int64)})[0]
            parts.append(w[0, 0, ctx * upsample :])
            start = end
        return np.ascontiguousarray(np.concatenate(parts, axis=0), dtype=np.float32)


