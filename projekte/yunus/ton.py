"""python ton.py <Geräuschordner> <stimme.wav>: nur Naturgeräusche, KEINE Instrumente."""
import json, sys, re, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "werkzeug"))
from mischen import Mischung
D, V = sys.argv[1:3]; Z = json.loads(re.search(r"\[.*\]", open("zeiten.js", encoding="utf8").read(), re.S)[0]); A = [z["a"] for z in Z]; E = [z["b"] for z in Z]; ENDE = float(re.search(r"ENDE = ([\d.]+)", open("index.html").read())[1])
G = f"{D}/game-sound-effects/package/public/sounds/"; N = G + "freesound/" if os.path.exists(G + "freesound/ocean_wave-1.mp3") else G + "opengameart/"; I = G + "impact-sounds/"; R = G + "rpg-audio/"; F = f"{D}/fastmotion_sfx/package/sounds/"; H = os.path.expanduser("~/.claude/skills/ghost-editor/library/sfx/")
m = Mischung(ENDE); tief = "lowpass=f=420"
def unterwasser(a, b, r=-31): m.teppich(a, b, N + "water_flow-1.mp3", r, .6, tief); m.teppich(a, b, N + "ocean_wave-2.mp3", r - 2, .5, "lowpass=f=240")
def herz(a, b, takt, db=-12):
    t = a
    while t < b: m.setze(t, H + "cinematic-heartbeat.wav", db, 0, .9, "", .25); t += takt
unterwasser(0, A[6], -29); m.setze(0, G + "sci-fi-sounds/lowFrequency_explosion_000.mp3", -11, 0, .6, tief); herz(.35, A[4], 1.15); m.setze(A[4] - .2, N + "bubbles-1.mp3", -14, .3); m.setze(A[5], N + "bubbles-3.mp3", -16, .3)
m.teppich(A[6] - .2, A[7], N + "ocean_wave-1.mp3", -32)
m.teppich(A[7] - .2, A[9], N + "wind-1.mp3", -29)
for i in range(13): m.setze(A[7] + .02 + i * .25, I + f"footstep_grass_00{i % 5}.mp3", -17 + i * .25, (-.15, .15)[i % 2], .8)
m.teppich(A[9] - .2, A[10], N + "ocean_wave-1.mp3", -29); m.setze(A[9] + .3, R + "creak1.mp3", -18, -.2, .8); m.setze(A[9] + 1.5, R + "creak2.mp3", -19, .2, .8)
m.teppich(A[10] - .1, A[12], N + "ocean_wave-3.mp3", -37, .9, "lowpass=f=900")
for i in range(7): m.setze(A[10] - .1 + .05 + i * .16 + .33, I + f"impactWood_light_00{i % 5}.mp3", -9 - (i % 2) * 2, (-.3, 0, .3, -.2, .3, 0, 0)[i], .85 + .05 * (i % 3))
m.setze(A[11] + .15, I + "impactWood_heavy_001.mp3", -8, 0, .6, "lowpass=f=900", .6)
m.setze(A[12] - .15, N + "splash-2.mp3", -7); unterwasser(A[12] - .1, A[13], -26); m.setze(A[12] + .2, N + "bubbles-2.mp3", -12); m.setze(A[12] + 1.0, N + "bubbles-4.mp3", -11)
m.setze(A[13] - .95, G + "sci-fi-sounds/lowFrequency_explosion_001.mp3", -2, 0, .55, "lowpass=f=300", .7); m.setze(A[13] - .85, N + "splash-4.mp3", -10, 0, .5, "lowpass=f=700", .6)
unterwasser(A[13] - .1, A[21], -34); m.setze(A[13] + .1, N + "wind-2.mp3", -18, 0, 1.2, "highpass=f=300,afade=t=in:d=0.6,atrim=0:2.2,afade=t=out:st=1.4:d=0.8", .5); herz(A[14], A[19] - .4, 1.5, -16)
m.setze(A[19] + .2, N + "bubbles-5.mp3", -14); m.setze(A[20] + .8, N + "bubbles-2.mp3", -13, .2); m.setze(A[21] - .45, N + "splash-3.mp3", -9)
m.teppich(A[21] - .3, A[24], N + "ocean_wave-4.mp3", -29); m.setze(A[21] + .6, N + "seagull-1.mp3", -19, .4); m.setze(A[23] + 1.3, N + "bird-2.mp3", -19, -.3)
for i in range(9): m.setze(A[23] + .15 + i * .22, I + f"footstep_grass_00{i % 5}.mp3", -17, .1, 1.3)
m.teppich(A[24] - .1, A[27], N + "wind-3.mp3", -33); m.teppich(A[25], A[27], N + "campfire-1.mp3", -35)
m.teppich(A[27] - .2, A[30], N + "ocean_wave-1.mp3", -35); m.teppich(A[30] - .1, A[32], N + "campfire-1.mp3", -35)
m.teppich(A[32] - .2, ENDE, N + "crickets-2.mp3", -41, 1, "", .6, 1.2)
m.fertig(V, "assets/ton.wav")
