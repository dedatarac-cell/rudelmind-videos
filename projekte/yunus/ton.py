"""python ton.py <Geräuschordner> <stimme.wav>: nur Naturgeräusche, KEINE Instrumente."""
import json, sys, re, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "werkzeug"))
from mischen import Mischung
D, V = sys.argv[1:3]; Z = json.loads(re.search(r"\[.*\]", open("zeiten.js", encoding="utf8").read(), re.S)[0]); A = [z["a"] for z in Z]; E = [z["b"] for z in Z]; ENDE = float(re.search(r"ENDE = ([\d.]+)", open("index.html").read())[1])
G = f"{D}/game-sound-effects/package/public/sounds/"; N = G + "freesound/" if os.path.exists(G + "freesound/ocean_wave-1.mp3") else G + "opengameart/"; I = G + "impact-sounds/"; R = G + "rpg-audio/"; F = f"{D}/fastmotion_sfx/package/sounds/"; H = os.path.expanduser("~/.claude/skills/ghost-editor/library/sfx/")
m = Mischung(ENDE); tief = "lowpass=f=420"
def unterwasser(a, b, r=-31): m.teppich(a, b, N + "water_flow-1.mp3", r, .6, tief); m.teppich(a, b, N + "ocean_wave-2.mp3", r - 2, .5, "lowpass=f=240")
unterwasser(0, A[2], -28); m.setze(0, N + "bubbles-1.mp3", -13, .4); m.setze(1.6, N + "bubbles-3.mp3", -17, .3); m.setze(0, G + "sci-fi-sounds/lowFrequency_explosion_000.mp3", -12, 0, .6, tief)
m.teppich(A[2] - .2, A[6], N + "ocean_wave-1.mp3", -31); m.teppich(A[4] - .2, A[6], N + "wind-1.mp3", -37)
for t, n in ((A[4] + .3, 1), (A[5] + .6, 2), (A[6] + .2, 3)): m.setze(t, R + f"creak{n}.mp3", -19, -.2, .8)
m.teppich(A[6] - .1, A[8], N + "ocean_wave-3.mp3", -38, .9, "lowpass=f=900")
for i in range(7): m.setze(A[6] - .12 + .05 + i * .16 + .33, I + f"impactWood_light_00{i % 5}.mp3", -9 - (i % 2) * 2, (-.3, 0, .3, -.2, .3, 0, 0)[i], .85 + .05 * (i % 3))
m.setze(A[7] + .15, I + "impactWood_heavy_001.mp3", -8, 0, .6, "lowpass=f=900", .6)
d = A[9] - A[8]; m.setze(A[8] - .1, N + "splash-2.mp3", -8, 0); unterwasser(A[8], A[9] + .2, -27); m.setze(A[8] + .3, N + "bubbles-2.mp3", -12); m.setze(A[8] + 1.1, N + "bubbles-4.mp3", -11)
m.setze(A[9] - .85, G + "sci-fi-sounds/lowFrequency_explosion_001.mp3", -3, 0, .55, "lowpass=f=300", .7); m.setze(A[9] - .7, N + "splash-4.mp3", -10, 0, .5, "lowpass=f=700", .6)
unterwasser(A[9], A[19], -33)
t = A[9] + .1
while t < A[17]: m.setze(t, H + "cinematic-heartbeat.wav", -11 if t < A[12] else -15, 0, .9, "", .25); t += 1.05 if t < A[12] else 1.35
m.setze(A[12] + .05, N + "wind-2.mp3", -17, 0, 1.2, "highpass=f=300,afade=t=in:d=0.6,atrim=0:2.2,afade=t=out:st=1.4:d=0.8", .5)
m.setze(A[17] + .2, N + "bubbles-5.mp3", -13); m.setze(A[18] + .8, N + "bubbles-2.mp3", -12, .2); m.setze(A[19] - .45, N + "splash-3.mp3", -9)
m.teppich(A[19] - .3, A[21], N + "ocean_wave-4.mp3", -29); m.setze(A[19] + .5, N + "seagull-1.mp3", -19, .4); m.setze(A[20] + 1.3, N + "bird-2.mp3", -19, -.3)
for i in range(9): m.setze(A[20] + .15 + i * .22, I + f"footstep_grass_00{i % 5}.mp3", -16, .1, 1.3)
m.teppich(A[21] - .1, A[24], N + "wind-3.mp3", -34); m.teppich(A[22], A[24], N + "campfire-1.mp3", -35)
m.teppich(A[24] - .2, ENDE, N + "crickets-2.mp3", -41, 1, "", .6, 1.2)
m.fertig(V, "assets/ton.wav")
