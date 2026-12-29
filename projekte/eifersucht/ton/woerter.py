"""Wort-Zeiten: Whisper liefert die Zeiten, der Text kommt aus saetze.json (keine Whisper-Fehler)."""
import json
from faster_whisper import WhisperModel
S=json.load(open("saetze.json")); m=WhisperModel("small",device="cpu",compute_type="int8")
W=[w for s in m.transcribe("sprecher.wav",language="de",word_timestamps=True,initial_prompt=" ".join(s["text"] for s in S))[0] for w in s.words]
print(" ".join(w.word.strip() for w in W))
T=[(w,s) for s in S for w in s["text"].split()]; print(len(W),len(T)); assert len(W)==len(T)
out=[dict(w=t,s=round(max(w.start,s["start"]),3),e=round(min(w.end,s["end"]),3),satz=S.index(s)) for w,(t,s) in zip(W,T)]
for s in range(len(S)):
    g=[o for o in out if o["satz"]==s]; g[0]["s"]=S[s]["start"]; g[-1]["e"]=S[s]["end"]
json.dump(out,open("woerter.json","w"),ensure_ascii=False)
for o in out: print(o["satz"],o["s"],o["e"],o["w"])
