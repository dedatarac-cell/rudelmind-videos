"""Baukasten für Geräusche: laden, setzen, Raumhall, Stimme, Lautheit. Siehe yunus/ton.py als Beispiel.
Geräuschpakete (alle CC0) liegen nach `npm pack` entpackt in einem Ordner: game-sound-effects,
media-cut-workbench-sounds-sfx, @fastmotion/sfx (Ordner fastmotion_sfx)."""
import re, subprocess, tempfile, os, numpy as np
SR = 48000
def lade(p, rate=1.0, af=""):
    f = f"aresample={SR},asetrate={int(SR * rate)},aresample={SR}" + ("," + af if af else "")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", f, "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
class Mischung:
    def __init__(s, dauer): s.n = int(dauer * SR); s.mix = np.zeros((s.n, 2), np.float32); s.nass = np.zeros_like(s.mix); s.rng = np.random.default_rng(7); s.cache = {}
    def _l(s, *k):
        if k not in s.cache: s.cache[k] = lade(*k)
        return s.cache[k]
    def setze(s, t, p, spitze, pan=0.0, rate=1.0, af="", hall=.2):
        a = s._l(p, rate, af); a = a / max(1e-6, np.abs(a).max()) * 10 ** (spitze / 20) * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
        i = int(t * SR); a = a[: s.n - i]; s.mix[i:i + len(a)] += a; s.nass[i:i + len(a)] += a * hall
    def teppich(s, t0, t1, p, rms, rate=1.0, af="", ein=.5, aus=.6):  # Dauergeräusch, nahtlos wiederholt
        a = s._l(p, rate, af); a = a / np.sqrt((a ** 2).mean() + 1e-12) * 10 ** (rms / 20); x = min(len(a) // 4, SR // 2); n = int((t1 - t0) * SR); y = np.zeros((n + len(a), 2), np.float32); r = np.linspace(0, 1, x)[:, None] ** .5; b = a.copy(); b[:x] *= r; b[-x:] *= r[::-1]; i = 0
        while i < n: y[i:i + len(b)] += b[: len(y) - i]; i += len(b) - x
        y = y[:n]; k = np.arange(n) / SR; y *= np.minimum(1, np.minimum(k / ein, (n / SR - k) / aus))[:, None].astype(np.float32); i = int(t0 * SR); y = y[: s.n - i]; s.mix[i:i + len(y)] += y
    def fertig(s, stimme, ziel, lufs=-14.0, ducken=.55):
        v = lade(stimme, 1.0, "highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=7000:t=q:w=1.5:g=-2,acompressor=threshold=-20dB:ratio=3:attack=6:release=120")[: s.n]; v = np.pad(v, ((0, s.n - len(v)), (0, 0)))
        akt = np.abs(v).mean(1); v = v / np.sqrt((v[akt > .01] ** 2).mean()) * 10 ** (-17 / 20)
        h = np.convolve((np.abs(v).mean(1) > .012).astype(np.float32)[::480], np.ones(35) / 35, "same"); duck = 1 - ducken * np.clip(np.interp(np.arange(s.n), np.arange(len(h)) * 480, h) * 2, 0, 1)
        L = 2 ** int(np.ceil(np.log2(s.n + SR * 2))); m = int(SR * 1.2); ir = s.rng.standard_normal((m, 2)).astype(np.float32) * np.exp(-np.arange(m) / (SR * .22))[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); nass = s.nass + v * .07
        for ch in (0, 1): s.mix[:, ch] += np.fft.irfft(np.fft.rfft(nass[:, ch], L) * np.fft.rfft(ir[:, ch], L), L)[: s.n].astype(np.float32)
        y = (s.mix * duck[:, None] + v).astype(np.float32); y[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
        with tempfile.TemporaryDirectory() as d:
            roh = os.path.join(d, "roh.f32"); y.tofile(roh); E = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", roh]; gain = 0.0
            for _ in range(3):
                AF = f"volume={gain}dB,aresample=192000,alimiter=limit=-4dB:level=0:attack=2:release=60,aresample=48000"
                o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *E, "-af", AF + ",ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1]); gain += lufs - I
            AF = f"volume={gain}dB,aresample=192000,alimiter=limit=-4dB:level=0:attack=2:release=60,aresample=48000"
            subprocess.run(["ffmpeg", "-v", "error", "-y", *E, "-af", AF, "-c:a", "pcm_s16le", ziel], check=True)
