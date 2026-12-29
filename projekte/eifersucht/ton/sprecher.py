"""Sprecherspur: ein Satz pro Zeile, Pausen in Sekunden. Aufruf: python sprecher.py <stimme.onnx>"""
import sys, wave, subprocess, json, numpy as np, os
from piper_tts import PiperVoice, SynthesisConfig
Z=[("Jeder, der hinschaut, ist für ihn ein Dieb.",.30),
("Also versteckt er sein Licht.",.30),
("Erst hinter der Hand.",.22),
("Dann in einem Glas.",.22),
("Dann macht er den Deckel zu.",.42),
("Jetzt gehört es nur noch ihm.",.28),
("Aber es wird immer dunkler.",.45),
("Kein Dieb.",.28),("Seine Eifersucht.",.65),
("Da macht er den Deckel auf.",.35),
("Es fliegt weg.",.95),
("Und kommt von allein zurück.",.40),
("Liebe braucht keinen Deckel.",.45),
("Wen hältst du gerade zu fest?",.0)]
v=PiperVoice.load(sys.argv[1]); sr=v.config.sample_rate; out=[np.zeros(int(.03*sr),np.float32)]; t=.03; info=[]
for s,p in Z:
    a=np.concatenate([c.audio_float_array for c in v.synthesize(s,SynthesisConfig(length_scale=1.13,noise_scale=.5,noise_w_scale=.6))])
    i=np.where(abs(a)>.012)[0]; a=a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)]; a=a/np.abs(a).max()*.8
    n=int(.008*sr); a[:n]*=np.linspace(0,1,n); a[-n:]*=np.linspace(1,0,n)
    info.append(dict(text=s,start=round(t,3),end=round(t+len(a)/sr,3))); out+=[a,np.zeros(int(p*sr),np.float32)]; t+=len(a)/sr+p
x=np.concatenate(out); w=wave.open("roh.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype("<i2").tobytes()); w.close()
json.dump(info,open("saetze.json","w"),ensure_ascii=False,indent=0)
for i in info: print(i)
