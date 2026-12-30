"""Mischt assets/ton.wav. Aufruf: python ton.py <Ordner mit npm-Paketen> <Musikdatei>
Quellen (CC0): npm game-sound-effects 0.2.6 (Kenney), media-cut-workbench-sounds-sfx 0.1.0, @fastmotion/sfx 0.7.0.
Musik: Mixkit #614 "Silent Descent", Eugenio Mininni (Mixkit Free License)."""
import sys, subprocess, numpy as np
D, MUS = sys.argv[1], sys.argv[2]; SR = 48000; N = SR * 25
K = f"{D}/game-sound-effects/package/public/sounds/"; I = K + "impact-sounds/"; R = K + "rpg-audio/"
M = f"{D}/media-cut-workbench-sounds-sfx/package/audio/"; F = f"{D}/fastmotion_sfx/package/sounds/"
cache = {}
def load(p, rate=1.0, af=""):
    k = (p, rate, af)
    if k not in cache:
        f = f"aresample={SR},asetrate={int(SR*rate)},aresample={SR}" + ("," + af if af else "")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", f, "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        cache[k] = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    return cache[k]
mix = np.zeros((N, 2), np.float32); wet = np.zeros((N, 2), np.float32)
def put(t, p, peak, pan=0.0, rate=1.0, af="", room=0.25):
    a = load(p, rate, af); a = a / max(1e-6, np.abs(a).max()) * 10 ** (peak / 20)
    a = a * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
    i = int(t * SR); a = a[: N - i]; mix[i:i+len(a)] += a; wet[i:i+len(a)] += a * room
rng = np.random.default_rng(7)
# Teller auf den Tisch
for n, t in enumerate([0.4, 0.78, 1.16, 1.54]): put(t, I + f"impactPlate_light_00{n}.mp3", -7, -0.3 + n * 0.2, 0.95); put(t, I + "impactWood_light_000.mp3", -16, 0)
for t in (0.05, 0.5, 0.9, 1.3): put(t, R + "footstep01.mp3", -20, -0.2)
# Tuer auf, drei kommen gerannt
put(2.0, R + "doorOpen_1.mp3", -8, -0.6); put(2.06, I + "impactWood_heavy_000.mp3", -9, -0.6)
def walk(t0, t1, step, lv, p0, p1):
    t, k = t0, 0
    while t < t1:
        q = (t - t0) / (t1 - t0); put(t, I + f"footstep_wood_00{k % 5}.mp3", lv + rng.uniform(-2, 1), p0 + (p1 - p0) * q, rng.uniform(.94, 1.05)); t += step * rng.uniform(.94, 1.06); k += 1
DX = 160
for g, (sx, a, o) in enumerate([(665, 2.12, 9.2), (515, 2.42, 8.98), (365, 2.76, 8.75)]):
    d = sx - DX; walk(a, a + d / 560, 0.18, -15, -0.6, 0.0); put(a + d / 560 + .05, F + "foley/foley-wood-slide.flac", -27, 0, .9)
    put(o, F + "foley/foley-wood-slide.flac", -27, 0, .85); walk(o + .3, o + .3 + d / 470, 0.22, -15, 0, -0.6)
put(3.82, M + "150-door-close.wav", -14, -0.6)
# Essen: Besteck auf Teller
t = 3.35; k = 0
while t < 5.95:
    put(t, I + f"impactPlate_light_00{k % 5}.mp3", rng.uniform(-22, -14), rng.uniform(-.4, .2), rng.uniform(1.5, 1.9)); t += rng.uniform(.1, .24); k += 1
put(6.02, F + "foley/foley-fabric-slide.flac", -25, .2); put(6.42, I + "impactPlate_medium_001.mp3", -7, .35, 1.25)
put(8.74, R + "doorOpen_2.mp3", -13, -0.6)
# Tuerknall, Bild kippt
put(11.12, M + "152-door-close.wav", -4, -0.45, .85, room=.7); put(11.12, I + "impactWood_heavy_002.mp3", -7, -.4, .8, room=.7)
for t, v in ((11.17, -14), (11.24, -19)): put(t, I + "impactPlate_light_002.mp3", v, .2, 1.1)
put(11.42, R + "creak1.mp3", -17, -.2)
# Stille: Uhr
put(11.95, F + "time/time-clock.flac", -11, .3, room=.5); put(14.0, F + "foley/foley-fabric-slide.flac", -29, .3)
put(14.93, R + "metalClick.mp3", -9, .4, 1.1, room=.4)
# Klopfen (genau im Bild)
for t, v in ((15.55, -4), (15.8, -5), (16.05, -3)): put(t, M + "158-knock.wav", v, -.5, .92, room=.5)
put(16.45, R + "doorOpen_1.mp3", -9, -.6, .9); put(16.6, R + "creak2.mp3", -15, -.6)
put(16.95, F + "foley/foley-paper-touch.flac", -15, -.1)
walk(18.38, 19.45, .23, -14, -.55, .1); put(19.48, F + "foley/foley-wood-slide.flac", -27, .1); put(19.62, R + "doorClose_2.mp3", -17, -.6)
put(19.84, R + "metalPot1.mp3", -7, .2); put(19.84, I + "impactWood_medium_001.mp3", -12, .2)
for b in (20.2, 21.0): put(b + .2, R + "metalPot3.mp3", -17, .2, 1.3); put(b + .53, I + "impactPlate_light_003.mp3", -10, .3, 1.2)
for t in (22.3, 23.15): put(t, I + "impactPlate_light_001.mp3", -18, .3, 1.6)
# kleiner Raumhall
ir = rng.standard_normal((int(SR * .5), 2)).astype(np.float32) * np.exp(-np.arange(int(SR * .5)) / (SR * .09))[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
L = 2 ** 21
for ch in (0, 1): mix[:, ch] += np.fft.irfft(np.fft.rfft(wet[:, ch], L) * np.fft.rfft(ir[:, ch], L), L)[:N].astype(np.float32) * .8
# Musik: leiser Anfang, Pause im Dunkeln, kommt mit dem Licht zurueck
m = load(MUS); env = lambda pts: np.interp(np.arange(N) / SR, *zip(*pts)).astype(np.float32)[:, None]
def onset(t0, t1):
    a = np.abs(m[int(t0 * SR):int(t1 * SR)]).mean(1); h = 960; e = np.array([a[i:i+h].mean() for i in range(0, len(a) - h, h)]); d = np.diff(np.log(e + 1e-4)); return t0 + (int(d.argmax()) + 1) * h / SR
lvl = lambda x: x / np.sqrt((x ** 2).mean())
o1, o2 = onset(8, 12), onset(66, 73); print("Musikeinsaetze", o1, o2)
a = lvl(m[int((o1 - .02) * SR):][:N]) * 10 ** (-31 / 20); mix += a * env([(0, .9), (11, .9), (11.4, .5), (13, 1), (14.85, 1), (15.0, 0)])
b = np.zeros_like(mix); s = int(16.55 * SR); q = m[int((o2 - .02) * SR):][:N - s]; b[s:s+len(q)] = lvl(q) * 10 ** (-27 / 20); mix += b * env([(16.5, 1), (24.1, 1), (25, .0)])
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", "/tmp/roh.wav"], stdin=subprocess.PIPE); p.communicate(mix.tobytes())
import re, json
AF = "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=4"
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", "/tmp/roh.wav", "-af", AF + ",ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
g = -14 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]) + .4
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/roh.wav", "-af", f"{AF},volume={g}dB,aresample=192000,alimiter=limit=-4.2dB:level=0:attack=2:release=60,aresample=48000", "-c:a", "pcm_s16le", "assets/ton.wav"], check=True)
