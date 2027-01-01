#!/usr/bin/env python3
"""Koranstellen nachschlagen: python3 koran.py 21:87-88 37:139-148
Zeigt Arabisch und zwei deutsche Übersetzungen (Rowwad/QuranEnc und Abu Rida). Immer VOR dem Skript benutzen."""
import json, os, sqlite3, subprocess, sys, urllib.parse
DB = "/usr/share/othman/quran.db"
C = os.path.expanduser("~/.cache/koran"); os.makedirs(C, exist_ok=True)
B = "https://huggingface.co/datasets/alcoder01/Quran_Translations/resolve/main/"
def lade(n):
    p = f"{C}/{n}.json"
    if not os.path.exists(p):
        subprocess.run(["curl", "-fsSL", "-o", p + ".teil", B + urllib.parse.quote(f"الألمانية Deutsch/{n}/{n}.json")], check=True); os.rename(p + ".teil", p)
    return json.load(open(p, encoding="utf8"))
def verse(d, out=None):  # flach machen, egal wie die Datei aufgebaut ist
    out = {} if out is None else out
    if isinstance(d, dict):
        s = d.get("sura", d.get("surah", d.get("chapter"))); a = d.get("aya", d.get("ayah", d.get("verse")))
        if s is not None and a is not None and not isinstance(a, (list, dict)): out[int(s), int(a)] = d
        else: [verse(v, out) for v in d.values()]
    elif isinstance(d, list): [verse(v, out) for v in d]
    return out
if __name__ == "__main__":
    rw = verse(lade("german_rwwad")); ab = lade("de.aburida"); assert len(rw) == len(ab) == 6236
    quellen = {"german_rwwad": rw, "de.aburida": {k: {"text": t} for k, t in zip(sorted(rw), ab)}}
    for arg in sys.argv[1:]:
        s, r = arg.split(":"); a, *b = r.split("-")
        for v in range(int(a), int(b[0] if b else a) + 1):
            print(f"\n== {s}:{v}")
            if os.path.exists(DB):
                c = sqlite3.connect(DB); z = c.execute("select starting_row from SuraInfo where rowid=?", (int(s),)).fetchone()[0]
                o, im = c.execute("select othmani,imlai from Quran where id=?", (z + v - 1,)).fetchone()
                print(f"[arabisch, Uthmani] {o}\n[arabisch, einfach] {im}")
            else: print("(Arabisch fehlt: apt-get install -y python3-othman)")
            for n, q in quellen.items():
                d = q.get((int(s), v)) or sys.exit(f"{s}:{v} fehlt in {n}")
                print(f"[{n}] {d['text']}")
