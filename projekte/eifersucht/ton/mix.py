"""Musik und Geräusche komplett selbst erzeugt (keine fremden Rechte), dann Mischung auf -14 LUFS."""
import json,wave,subprocess,numpy as np
SR=48000;D=22.5;N=int(D*SR);S=json.load(open("saetze.json"));W=json.load(open("woerter.json"));rng=np.random.default_rng(4)
def wort(s,n):return [w for w in W if w["satz"]==s][n]["s"]
T=lambda d:np.arange(int(d*SR))/SR
mus=np.zeros((N,2));fx=np.zeros((N,2))
def add(b,x,t,g=1,pan=0):
    i=int(t*SR); 
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.4;b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.4
f=lambda m:440*2**((m-69)/12)
def pad(ms,d,hell):
    t=T(d);x=0
    for m in ms:
        for det in(-.06,.05):
            for h in range(1,7):x=x+np.sin(2*np.pi*f(m+det)*h*t+rng.random()*6)*(hell**h)/h
    return x*np.clip(t/.9,0,1)*np.clip((d-t)/.9,0,1)/len(ms)
def klavier(m,d=2.6):
    t=T(d);return sum(np.sin(2*np.pi*f(m)*h*t*(1+.0004*h*h))*np.exp(-t*(1.3+h*.9))*a for h,a in((1,1),(2,.45),(3,.2),(4,.08)))*np.clip(t/.006,0,1)
def rausch(d,lo,hi):
    x=rng.standard_normal(int(d*SR));X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);X*=np.exp(-((np.log(np.maximum(q,1))-np.log((lo*hi)**.5))/np.log(hi/lo)*2)**2);x=np.fft.irfft(X,len(x));return x/abs(x).max()
def wusch(d=.4,lo=300,hi=2500):t=T(d);x=rausch(d,lo,hi)[:len(t)];return x*np.sin(np.pi*t/d)**2
def klirr(gr=1700,d=.9):t=T(d);return sum(np.sin(2*np.pi*gr*r*t)*np.exp(-t*k)*a for r,k,a in((1,7,1),(2.32,10,.6),(3.9,16,.35),(5.6,24,.2)))
def dumpf(f0=70,d=.7):t=T(d);return np.sin(2*np.pi*(f0*t+f0*.12*(1-np.exp(-t*20))))*np.exp(-t*7)
def funkel(t0,n=9,auf=1):
    for i in range(n):m=[76,79,81,84,88][i%5]+12*(i//5);add(fx,klavier(m if auf else 100-i*2,.9),t0+i*.075,.045,rng.uniform(-.6,.6))
# Akkorde: erst gespannt (a-Moll), beim Dunkelwerden fast leer, mit der Rückkehr C-Dur
a,b,c=S[6]["start"],S[9]["start"],S[11]["start"]
for t0,t1,ms,h,v in((-.8,3.4,(45,57,60,64),.42,.10),(2.6,6.9,(41,53,57,60),.42,.10),(6,a+.7,(40,52,56,59),.42,.10),(a,b+.7,(33,45,52),.3,.12),(b,c+.5,(41,53,57,64),.38,.10),(c-.2,S[13]["start"]+.6,(48,55,60,64),.55,.12),(S[13]["start"]-.2,D+.8,(45,52,57,64),.45,.11)):
    p=pad(ms,t1-t0,h);add(mus,p,t0,v,-.15);add(mus,pad(ms,t1-t0,h),t0,v*.6,.3)
t=.0;i=0;mot=[69,72,76,72,65,69,72,69,64,68,71,68]
while t<a:add(mus,klavier(mot[i%12]),t,.10,.2);t+=.6;i+=1
for q,m in((b+.2,65),(b+.8,69),(b+1.4,72),(c,72),(c+.4,76),(c+.8,79),(c+1.2,84),(S[12]["start"]+.2,79),(S[12]["start"]+.8,76),(S[12]["start"]+1.3,72),(S[13]["start"]+.1,69),(S[13]["start"]+.7,72),(S[13]["start"]+1.3,76)):add(mus,klavier(m,3),q,.13,.1)
# Geräusche auf sichtbare Aktionen
add(fx,wusch(.45),wort(0,2)+.05,.30,-.3)
for k,n in enumerate((3,5,7)):add(fx,dumpf(150,.2),wort(0,n),.22,.4)
for k in range(4):add(fx,dumpf(95,.15),S[1]["start"]+.05+k*.27,.13,-.2)
add(fx,wusch(.3,200,1200),wort(2,3)-.05,.2)
add(fx,klirr(),wort(3,3)+.1,.10,.1)
zu=wort(4,5)+.05;add(fx,dumpf(85,.5),zu,.55);add(fx,klirr(1250,.6),zu,.10);add(fx,rausch(.05,900,4000)*np.linspace(1,0,int(.05*SR)),zu,.25)
t=T(1.5);add(fx,np.sin(2*np.pi*np.cumsum(np.linspace(420,130,len(t)))/SR)*np.sin(np.pi*t/1.5)**2,S[6]["start"],.06)
for k in range(3):add(fx,wusch(.3,300,1500),wort(7,1)+.05+k*.09,.12,.4)
e=wort(8,1);add(fx,wusch(.25,400,3000),e-.12,.25);add(fx,dumpf(52,1.4),e+.12,.6)
o=wort(9,4)-.05;t=T(.18);add(fx,np.sin(2*np.pi*(260*t+1500*t*t))*np.exp(-t*18),o,.35);add(fx,klirr(1500,.6),o+.03,.07);funkel(o+.25,6)
add(fx,wusch(.8,600,5000),S[10]["start"]-.05,.22,.4);funkel(S[10]["start"]+.05,7)
add(fx,wusch(.8,600,5000),S[11]["start"]-.1,.2,.2);funkel(S[11]["start"]+.1,12)
d=wort(12,3)+.42;add(fx,dumpf(120,.3),d,.4,-.2);add(fx,klirr(900,.4),d,.05,-.2)
q=wort(13,5)+.1;add(fx,dumpf(70,.6),q,.55);add(fx,klirr(1100,.5),q,.09)
def lies(p):
    w=wave.open(p);x=np.frombuffer(w.readframes(-1),"<i2")/32768.;return x[:N] if w.getnchannels()==1 else x.reshape(-1,2).mean(1)[:N]
v=lies("sprecher.wav");v=np.pad(v,(0,N-len(v)));v=v/abs(v).max()*.8
h=np.convolve(abs(v),np.ones(4800)/4800,"same");duck=1-.45*np.clip(h/.06,0,1)
n=int(1.1*SR);ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*5)[:,None];M=1<<int(np.ceil(np.log2(N+n)))
hall=lambda x:np.stack([np.fft.irfft(np.fft.rfft(x[:,k],M)*np.fft.rfft(ir[:,k],M),M)[:N] for k in(0,1)],1)*.012
mus+=hall(mus)*1.2;fx+=hall(fx)
x=v[:,None]+mus*.78*duck[:,None]+fx*(.75*(1-.6*np.clip(h/.06,0,1)))[:,None];x[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None];x/=abs(x).max()/.85
print("Stimme zu Musik dB:",round(20*np.log10(v[abs(v)>.02].std()/(mus*.78*duck[:,None]).std()),1))
w=wave.open("vor.wav","wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype("<i2").tobytes());w.close()
def I(p,af="anull"):
    r=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af",af+",ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr;return float(r.split("I:")[-1].split()[0]),float(r.split("Peak:")[-1].split()[0])
g=-14-I("vor.wav")[0]
for _ in range(5):
    af=f"volume={g}dB,alimiter=limit=0.74:attack=3:release=60:level=false";g+=-14-I("vor.wav",af)[0]
af=f"volume={g}dB,alimiter=limit=0.74:attack=3:release=60:level=false";print(I("vor.wav",af))
subprocess.run(["ffmpeg","-v","error","-y","-i","vor.wav","-af",af,"-ar","48000","../assets/mix.wav"],check=True)
