(function(){
const {INK,TAU,clamp,mix,io,out,back,kf,figur,schild,funke,glas,deckel}=TS;
const cv=document.getElementById("bild"),g=cv.getContext("2d"),W=1080,H=1920,BODEN=1165;
const S=SAETZE.map(s=>s.start),E=SAETZE.map(s=>s.end),wort=(i,n)=>WOERTER.filter(w=>w.satz===i)[n].s;
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const STX=610,STY=1000,GW=196,GH=236; // Baumstumpf und Glas
const spr=(t,t0,d=.28)=>back(clamp((t-t0)/d));
function hintergrund(t,L,I){
  const q=g.createLinearGradient(0,0,0,BODEN);q.addColorStop(0,"#07080f");q.addColorStop(1,"#1a2036");g.fillStyle=q;g.fillRect(-400,-500,W+800,H+1000);
  for(let i=0;i<46;i++){g.globalAlpha=(.25+.5*rnd(i))*(.7+.3*Math.sin(t*1.5+i));g.fillStyle="#cfd8ee";g.beginPath();g.arc(rnd(i+50)*W*1.3-160,rnd(i+90)*760-60,1+rnd(i+7)*2.3,0,TAU);g.fill()}g.globalAlpha=1;
  g.fillStyle="#10152a";for(let i=0;i<15;i++){const x=i*98-190+rnd(i)*50,h=210+rnd(i+3)*190;g.beginPath();for(let k=0;k<3;k++){const y=BODEN-h+k*h*.24,w=(46+k*26);g.moveTo(x,y);g.lineTo(x+w,y+h*.4);g.lineTo(x-w,y+h*.4)}g.fill();g.fillRect(x-8,BODEN-60,16,70)}
  const f=g.createLinearGradient(0,BODEN-10,0,BODEN+330);f.addColorStop(0,"#262d47");f.addColorStop(1,"#05060a");g.fillStyle=f;g.fillRect(-400,BODEN-8,W+800,1300);
  g.save();g.globalCompositeOperation="lighter";const R=760*Math.sqrt(clamp(I,0,1.4)),a=g.createRadialGradient(L[0],L[1],0,L[0],L[1],Math.max(1,R));a.addColorStop(0,`rgba(255,150,60,${.42*clamp(I,0,1.2)})`);a.addColorStop(.45,`rgba(230,110,40,${.15*clamp(I,0,1.2)})`);a.addColorStop(1,"rgba(200,90,30,0)");g.fillStyle=a;g.fillRect(-400,-500,W+800,H+1000);
  g.translate(L[0],BODEN+45);g.scale(1,.16);const b=g.createRadialGradient(0,0,0,0,0,430);b.addColorStop(0,`rgba(255,175,90,${.55*clamp(I)})`);b.addColorStop(1,"rgba(255,140,50,0)");g.fillStyle=b;g.fillRect(-430,-430,860,860);g.restore(); }
function stumpf(){ const x=STX,w=236; g.fillStyle="#4a3526";g.beginPath();g.moveTo(x-w/2,STY+8);g.lineTo(x-w/2-14,BODEN+12);g.quadraticCurveTo(x,BODEN+34,x+w/2+14,BODEN+12);g.lineTo(x+w/2,STY+8);g.closePath();g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
  g.lineWidth=4;g.strokeStyle="#33241a";for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(x+i*42,STY+48);g.lineTo(x+i*45,BODEN-4-Math.abs(i)*8);g.stroke()}
  g.beginPath();g.ellipse(x,STY+6,w/2,27,0,0,TAU);g.fillStyle="#8a6642";g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.lineWidth=3;g.strokeStyle="#6b4c2f";for(const k of[.66,.35]){g.beginPath();g.ellipse(x,STY+6,w/2*k,27*k,0,0,TAU);g.stroke()} }
const GR=[[815,1.02],[925,1.1],[1030,1.04]];
function graue(t,o={}){ GR.forEach(([x,s],i)=>{const a=o.arm?o.arm(i):0,X=x+(o.dx||0),sh=[X-20,BODEN-370*s];
  figur(g,{x:X,y:BODEN,s,farbe:"grau",lean:-.02-.1*a,blick:-.75,braue:null,hand:a?[mix(sh[0]+20,sh[0]-170,a),mix(sh[1]+190,sh[1]+(o.ziel||35)+i*14,a)+Math.sin(t*5+i*2)*5]:undefined,handF:a?[mix(sh[0]-20,sh[0]-150,a),mix(sh[1]+190,sh[1]+75+i*12,a)]:undefined,elle:-1,elleF:-1,fuss:[17,0],fussF:[-17,0],knie:1})}) }
const atem=t=>Math.sin(t*2.6)*2.5;
function kamera(zx,zy,z,wackel=0,t=0){g.translate(W/2+Math.sin(t*71)*wackel,700+Math.cos(t*83)*wackel);g.scale(z,z);g.translate(-zx,-zy)}
const LG=[STX,STY-88]; // Licht im Glas
function umarmt(t,I,o={}){ // Figur hält das Glas fest
  const x=o.x||432; hintergrund(t,LG,I);if(o.graue)graue(t,o.graue);stumpf();
  const p={x,y:BODEN+4,lean:.1+atem(t)*.002,blick:o.blick??.6,blickY:o.blickY??.5,braue:o.braue??-1,hand:[STX+4,STY-150+atem(t)],handF:[STX+66,STY-196+atem(t)],elle:-1,elleF:-1,zu:o.zu,fuss:[34,0],fussF:[-30,0]};
  if(o.pose)Object.assign(p,o.pose);
  figur(g,p,"koerper");funke(g,LG[0]+(o.lx||0),LG[1]+(o.ly||0),{t,I,blick:o.lb??-.6,traurig:true,flug:o.flug??.6,zu:o.lzu});glas(g,STX,STY+8,GW,GH);if(o.deckel!==0)deckel(g,STX,STY-GH+2,GW*.92);figur(g,{...p},"arm"); }
const SZ=[
 // 0 Jeder, der hinschaut, ist für ihn ein Dieb
 [0,S[1]-.12,t=>{ const z=kf(t,[[0,0],[wort(0,2)+.1,0],[wort(0,2)+.42,1,out]]),L=kf(t,[[0,[505,800]],[.5,[520,790]],[wort(0,2)+.1,[512,795]],[wort(0,2)+.42,[205,850],out],[3,[196,846]]]),I=1.05+.06*Math.sin(t*9);
   kamera(kf(t,[[0,590],[2.7,602]]),kf(t,[[0,770],[2.7,790]]),kf(t,[[0,1.02],[2.7,1.1]]),t>wort(0,2)+.1&&t<wort(0,2)+.4?5:0,t);
   hintergrund(t,L,I);graue(t,{arm:()=>kf(t,[[0,.45],[.75,1],[1.2,1],[1.9,.55]])});
   figur(g,{x:mix(345,325,z),y:BODEN,lean:mix(.06,-.13,z),blick:mix(.75,.95,z),braue:mix(-.4,1,clamp(z*2)),hand:mix2([L[0]-46,L[1]+52],[300,985],z),handF:mix2([440,960],[L[0]+42,L[1]+48],z),elle:mix(-1,-1,z),elleF:z>.5?1:-1,fuss:[34,0],fussF:[-34,0]});
   funke(g,L[0],L[1],{t,I,blick:mix(.8,.3,z),traurig:z>.3});
   GR.forEach(([x,s],i)=>{const t0=[wort(0,3),wort(0,5),wort(0,7)][i]; if(t>t0)schild(g,"DIEB!",x-[50,14,-6][i]-20,[615,540,640][i],{rot:[-.07,.04,.08][i],sc:spr(t,t0),gr:36})}) }],
 // 1 Also versteckt er sein Licht
 [S[1]-.12,S[2]-.12,(t,a,b)=>{ const x=kf(t,[[a,150],[b-.25,405]]),ph=(x-150)/255*TAU*1.6,go=clamp((b-.25-t)*6),sw=Math.sin(ph)*48*go,L=[x+128,875+Math.abs(Math.cos(ph))*7],I=.95;
   kamera(kf(t,[[a,480],[b,520]]),840,1.14);hintergrund(t,L,I);stumpf();
   const lf=(q)=>Math.max(0,Math.cos(ph+(q?Math.PI:0)))*-26*go, p={x,y:BODEN+4,lean:.1,blick:kf(t,[[a,-.9],[a+.6,-.9],[a+.9,.6]]),braue:-1,fuss:[14+sw,lf(0)],fussF:[-14-sw,lf(1)],hand:[L[0]+18,L[1]+48],handF:[L[0]+30,L[1]-46],elle:-1,elleF:-1};
   figur(g,p,"koerper");funke(g,L[0],L[1],{t,I,blick:.1,traurig:true});figur(g,p,"arm") }],
 // 2 Erst hinter der Hand
 [S[2]-.12,S[3]-.12,(t,a)=>{ const k=kf(t,[[a+.1,0],[wort(2,3)+.12,1,out]]),I=mix(1,.5,k),L=[STX+20,STY-78];
   kamera(545,840,kf(t,[[a,1.3],[a+1.2,1.4]]));hintergrund(t,L,I);stumpf();
   const p={x:405,y:BODEN+4,lean:.12,blick:.85,blickY:.5,braue:-1,hand:mix2([470,1010],[L[0]+30,L[1]+18],k),handF:mix2([440,1000],[L[0]+26,L[1]-14],k),elle:-1,elleF:-1,fuss:[34,0],fussF:[-30,0]};
   figur(g,p,"koerper");funke(g,L[0],L[1],{t,I:mix(1,.62,k),blick:-.7,traurig:true});
   figur(g,p,"arm");if(k>.02){const q=mix2([440,1000],[L[0]+26,L[1]-14],k);g.save();g.globalAlpha=clamp(k*5);TS.tube(g,[[q[0]-62,q[1]+4],q],34,"#8f8f8c");g.restore();TS.tube(g,[[L[0]-60+(1-k)*-60,L[1]+16+(1-k)*60],[mix(470,L[0]+30,k),mix(1010,L[1]+18,k)]],34,"#efece4")} }],
 // 3 Dann in einem Glas
 [S[3]-.12,S[4]-.12,(t,a)=>{ const k=kf(t,[[a+.2,0],[wort(3,3)+.12,1]]),L=mix2([STX,STY-330],LG,k),I=mix(.95,.6,k),hz=kf(t,[[a+.2,0],[wort(3,3)+.12,1],[wort(3,3)+.45,.35]]);
   kamera(545,kf(t,[[a,800],[a+1.2,840]]),1.3,t>wort(3,3)+.1&&t<wort(3,3)+.25?5:0,t);hintergrund(t,L,I);stumpf();
   const p={x:405,y:BODEN+4,lean:.12,blick:.85,blickY:mix(-.1,.6,k),braue:-1,hand:t<wort(3,3)+.12?[STX-10,mix(STY-385,STY-280,hz)]:mix2([STX-10,STY-280],[STX-14,STY-262],kf(t,[[wort(3,3)+.12,0],[wort(3,3)+.4,1]])),handF:[STX-108,STY-120],elle:-1,elleF:1,fuss:[34,0],fussF:[-30,0]};
   figur(g,p,"koerper");funke(g,L[0],L[1],{t,I,blick:-.6,traurig:true});glas(g,STX,STY+8,GW,GH);figur(g,p,"arm") }],
 // 4 Dann macht er den Deckel zu
 [S[4]-.12,S[5]-.12,(t,a)=>{ const zu=wort(4,5)+.05,k=kf(t,[[a,0],[zu-.3,.25],[zu,1,x=>x*x*x]]),D=mix2([STX-30,STY-430],[STX,STY-GH+2],k),I=kf(t,[[a,.6],[zu,.6],[zu+.12,.42]]);
   kamera(560,810,kf(t,[[a,1.35],[zu,1.45],[zu+.1,1.38]]),t>zu&&t<zu+.2?10:0,t);hintergrund(t,LG,I);stumpf();
   const p={x:408,y:BODEN+4,lean:.12,blick:.85,blickY:.3,braue:-.5,hand:[D[0]-18,D[1]-36],handF:[STX-108,STY-120],elle:-1,elleF:1,fuss:[34,0],fussF:[-30,0]};
   figur(g,p,"koerper");funke(g,LG[0],LG[1]+(t>zu?Math.sin((t-zu)*30)*8*Math.exp(-(t-zu)*6):0),{t,I,blick:-.2,traurig:true});glas(g,STX,STY+8,GW,GH);deckel(g,D[0],D[1],GW*.92,mix(-.25,0,k));figur(g,p,"arm") }],
 // 5 Jetzt gehört es nur noch ihm
 [S[5]-.12,S[6]-.12,(t,a)=>{kamera(520,kf(t,[[a,800],[a+1.4,790]]),kf(t,[[a,1.0],[a+1.4,1.08]]));umarmt(t,kf(t,[[a,.46],[a+1.4,.4]]),{lb:.8,blick:kf(t,[[a+.2,.7],[a+.45,-.9],[a+.85,-.9],[a+1.1,.7]]),blickY:.1,braue:kf(t,[[a+.2,.2],[a+.45,.9]])})}],
 // 6 Aber es wird immer dunkler
 [S[6]-.12,S[7]-.12,(t,a)=>{const I=kf(t,[[a+.1,.42],[wort(6,4)+.45,.07]]);kamera(kf(t,[[a,560],[a+1.6,590]]),kf(t,[[a,840],[a+1.6,870]]),kf(t,[[a,1.35],[a+1.6,1.75]]));umarmt(t,I,{lb:-.2,ly:kf(t,[[a+.4,0],[wort(6,4)+.5,50]]),lzu:t>wort(6,4)+.35,flug:clamp(I*2-.1)})}],
 // 7+8 Kein Dieb. Seine Eifersucht.
 [S[7]-.12,S[9]-.14,(t,a)=>{ const e=wort(8,1),f=t-wort(7,1)-.05;kamera(kf(t,[[a,560],[e-.2,560],[e,520,out]]),790,kf(t,[[a,1.0],[e-.2,1.02],[e,1.16,out],[e+1.4,1.2]]),t>e&&t<e+.25?12:0,t);
   umarmt(t,.09,{graue:{},ly:50,lzu:1,flug:0,blick:kf(t,[[a,.9],[a+.5,.9],[e+.25,.6]]),blickY:kf(t,[[a,0],[e+.1,0],[e+.5,.7]]),braue:kf(t,[[a,.7],[e,.7],[e+.3,-1.2]])});
   GR.forEach(([x],i)=>{const q=Math.max(0,f-i*.09);schild(g,"DIEB!",x-[50,14,-6][i]-20,[615,540,640][i]+1500*q*q,{rot:[-.07,.04,.08][i]+q*(i-1.3)*2,gr:36,a:clamp(1-q*1.7)})});
   if(t>e)schild(g,"EIFERSUCHT",432,585,{gr:50,bg:"#ff993c",rot:-.05,sc:kf(t,[[e,2.6],[e+.13,1,x=>x*x],[e+.2,1.06],[e+.3,1]]),a:clamp((t-e)*14)}) }],
 // 9 Da macht er den Deckel auf
 [S[9]-.14,S[10]-.1,(t,a)=>{ const au=wort(9,4)-.05,k=kf(t,[[a+.35,0],[au,.06],[wort(9,5)+.12,1,out]]),D=mix2([STX,STY-GH+2],[STX-60,STY-440],k),I=kf(t,[[a,.09],[au,.12],[a+1.4,.62]]),wach=t>au+.1;
   kamera(550,820,kf(t,[[a,1.3],[a+1.4,1.42]]));hintergrund(t,LG,I);stumpf();
   const p={x:408,y:BODEN+4,lean:.1,blick:.85,blickY:.6-.5*k,braue:-1,hand:[D[0]-14,D[1]-36],handF:[STX-108,STY-120],elle:-1,elleF:1,fuss:[34,0],fussF:[-30,0]};
   figur(g,p,"koerper");funke(g,LG[0],LG[1]+kf(t,[[au,50],[a+1.4,0]]),{t,I,zu:!wach,blick:-.1,flug:wach?1:0});glas(g,STX,STY+8,GW,GH);deckel(g,D[0],D[1],GW*.92,-.3*k);figur(g,p,"arm") }],
 // 10 Es fliegt weg – 11 Und kommt von allein zurück
 [S[10]-.1,S[12]-.12,(t,a)=>{ const w=wort(10,1),r=S[11]-.1,la=wort(11,4)+.12;
   const hin=clamp((t-a-.05)/(E[10]+.12-a)),her=clamp((t-r)/(la-r)),kh=hin*hin*(1.6-.6*hin),kr=out(her);
   const HD=[548,752],P=t<r?[mix(STX,1190,kh)+Math.sin(hin*7)*60*(1-hin),mix(LG[1],250,out(hin))]:[mix(1180,HD[0],kr)+Math.sin(kr*TAU)*95*(1-kr),mix(230,HD[1]-50,kr)-Math.sin(kr*Math.PI)*70];
   const I=t<r?kf(t,[[a,.65],[a+.5,1]]):kf(t,[[r,.8],[la,1.25],[la+.4,1.1]]),leer=t>E[10]+.1&&t<r+.05,schau=clamp((P[0]-400)/500,-.2,1);
   kamera(kf(t,[[a,560],[E[10]+.3,585],[r,585],[la,530]]),kf(t,[[a,800],[E[10]+.3,770],[la,800]]),kf(t,[[a,1.12],[E[10]+.3,.98],[r,.98],[la,1.14]]));
   hintergrund(t,P,leer?.0:I);stumpf(); const an=kf(t,[[r+.1,0],[la-.2,1]]),ab=kf(t,[[a+.2,1],[E[10]+.35,0]]);
   const p={x:392,y:BODEN+4,lean:.03-.05*an,blick:leer?mix(.9,.35,kf(t,[[E[10]+.2,0],[E[10]+.6,1]])):mix(.95,.6,her),blickY:leer?kf(t,[[E[10]+.2,-.7],[E[10]+.6,.9]]):-.7+.6*her,braue:an>.6?null:-1.1,froh:1,zu:t>la+.35?1:0,hand:mix2(mix2([412,975],[590,720],ab),[HD[0]+4,HD[1]+16],an),elle:-1,fuss:[24,0],fussF:[-24,0]};
   figur(g,p,"koerper");glas(g,STX,STY+8,GW,GH);
   g.save();g.translate(0,0);deckel(g,STX+185,BODEN+16,GW*.92,0);g.restore();
   if(!leer)for(let i=9;i>0;i--){const tt=t-i*.035;if(t<r?tt<a+.05:tt<r)continue;const h2=clamp((tt-a-.05)/(E[10]+.12-a)),k2=out(clamp((tt-r)/(la-r))),q=t<r?[mix(STX,1190,h2*h2*(1.6-.6*h2))+Math.sin(h2*7)*60*(1-h2),mix(LG[1],250,out(h2))]:[mix(1180,HD[0],k2)+Math.sin(k2*TAU)*95*(1-k2),mix(230,HD[1]-50,k2)-Math.sin(k2*Math.PI)*70];g.globalAlpha=.32*(1-i/10);g.fillStyle="#ffb25e";g.beginPath();g.arc(q[0],q[1],17*(1-i/12),0,TAU);g.fill();g.globalAlpha=1}
   figur(g,p,"arm");if(!leer)funke(g,P[0],P[1]+(t>la?Math.sin((t-la)*5)*5:0),{t,I,blick:t<r?.6:-.7,froh:t>la-.1}) }],
 // 12 Liebe braucht keinen Deckel
 [S[12]-.12,S[13]-.14,(t,a)=>{ const u=(t-a),w=u*3.4+2.6,L=[430+Math.cos(w)*200,562+Math.sin(w)*30],vorn=Math.sin(w)>0,I=1.2,k=kf(t,[[wort(12,3)-.1,0],[wort(12,3)+.42,1,x=>x*x]]);
   kamera(540,kf(t,[[a,800],[a+1.6,780]]),kf(t,[[a,.98],[a+1.6,1.06]]),t>wort(12,3)+.42&&t<wort(12,3)+.55?6:0,t);hintergrund(t,L,I);
   graue(t,{dx:40});stumpf();glas(g,STX,STY+8,GW,GH);if(!vorn)funke(g,L[0],L[1],{t,I,froh:1,blick:Math.sin(w)*-.8});
   figur(g,{x:430,y:BODEN+4,lean:0,blick:Math.cos(w)*.8,blickY:-.2,braue:null,froh:1,zu:1,hand:[mix(520,545,k),mix(860,905,k)],elle:-1,fuss:[24,0],fussF:[-24,0]});
   deckel(g,mix(538,500,k),mix(842,BODEN+34,k),GW*.92,k*(1-k)*3);if(vorn)funke(g,L[0],L[1],{t,I,froh:1,blick:Math.sin(w)*-.8}) }],
 // 13 Wen hältst du gerade zu fest?
 [S[13]-.14,99,(t,a)=>{ const I=.45+.12*Math.sin(t*4),z=kf(t,[[a,1.0],[a+1.8,1.12]]);kamera(540,850,z);hintergrund(t,[540,930],I);
   const x=540,y=1192,w=430,h=560;g.fillStyle="rgba(0,0,0,.45)";g.beginPath();g.ellipse(x,y+6,250,30,0,0,TAU);g.fill();
   g.save();g.setLineDash([15,13]);g.lineDashOffset=-t*14;g.lineWidth=6;g.lineCap="round";g.strokeStyle="#ffb366";const b=atem(t)*1.5;
   g.translate(0,140);g.beginPath();g.arc(x,735+b,62,0,TAU);g.stroke();g.beginPath();g.moveTo(x,800+b);g.lineTo(x,915+b);g.lineTo(x-46,1018);g.moveTo(x,915+b);g.lineTo(x+46,1018);g.moveTo(x,828+b);g.lineTo(x-78,772+b);g.moveTo(x,828+b);g.lineTo(x+78,772+b);g.stroke();
   g.fillStyle="#ff993c";g.font="900 84px Figtree";g.textAlign="center";g.textBaseline="middle";g.fillText("?",x,740+b);g.restore();
   glas(g,x,y,w,h);const d=kf(t,[[a,-26],[wort(13,4),-26],[wort(13,5)+.1,0,q=>q*q]]);deckel(g,x,y-h-8+d,w*.9,0);
   const dr=clamp((t-a)/.3); for(const q of[-1,1])TS.tube(g,[[x+q*760,1130],[x+q*mix(420,236,dr),960+(t>wort(13,4)?Math.sin(t*60)*2:0)]],64,"#efece4") }]
];
function mix2(a,b,k){return[mix(a[0],b[0],k),mix(a[1],b[1],k)]}
// Untertitel: 1–3 Wörter, Schlüsselwort orange
const KEY=new Set(["Dieb.","Licht.","Hand.","Glas.","Deckel","Deckel.","ihm.","dunkler.","Eifersucht.","zurück.","allein","Liebe","fest?","weg."]);
const GRP=[];{let c=[];WOERTER.forEach((w,i)=>{c.push(w);const n=WOERTER[i+1],len=c.map(q=>q.w).join(" ").length;if(!n||n.satz!==w.satz||c.length===3||/[,.?]$/.test(w.w)||len+n.w.length+1>15){GRP.push(c);c=[]}})}
function untertitel(t){ const i=GRP.findLastIndex(c=>c[0].s-.04<=t);if(i<0)return;const c=GRP[i],n=GRP[i+1],ende=Math.min(n?n[0].s-.04:99,c[c.length-1].e+.35);if(t>ende)return;
  const k=clamp((t-c[0].s+.04)/.12),sc=mix(.86,1,back(k));zeile(c.map(w=>[w.w,KEY.has(w.w)]),1395,98,sc); }
function zeile(ws,y,gr,sc=1){ g.save();g.translate(W/2,y);g.font=`900 ${gr}px Figtree`;g.textBaseline="middle";g.textAlign="left";g.lineJoin="round";const sp=gr*.25;let b=ws.map(w=>g.measureText(w[0]).width),tot=b.reduce((a,v)=>a+v,0)+sp*(ws.length-1);sc*=Math.min(1,900/tot);g.scale(sc,sc);
  let x=-tot/2;ws.forEach((w,i)=>{g.strokeStyle="#07080c";g.lineWidth=gr*.27;g.strokeText(w[0],x,0);x+=b[i]+sp});x=-tot/2;ws.forEach((w,i)=>{g.fillStyle=w[1]?"#ff993c":"#fff";g.fillText(w[0],x,0);x+=b[i]+sp});g.restore(); }
function verlauf(){const v=g.createLinearGradient(0,1190,0,1530);v.addColorStop(0,"rgba(3,4,8,0)");v.addColorStop(.6,"rgba(3,4,8,.8)");v.addColorStop(1,"#030408");g.fillStyle=v;g.fillRect(0,1190,W,H-1190)}
function zeichne(t){ g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle="#07080f";g.fillRect(0,0,W,H);
  if(t<1/60){ g.save();kamera(585,760,1.12);umarmt(7,.75,{graue:{arm:()=>1,dx:30,ziel:20},lb:.2,blick:.9,blickY:0,braue:.9});g.restore();verlauf();zeile([["IST DAS LIEBE",0]],1290,96);zeile([["ODER EIFERSUCHT?",1]],1405,104);return }
  const s=SZ.find(s=>t>=s[0]&&t<s[1])||SZ[SZ.length-1];g.save();s[2](t,s[0],s[1]);g.restore();verlauf();untertitel(t); }
window.zeichne=zeichne;
window.addEventListener("hf-seek",e=>zeichne(e.detail.time));
document.fonts.load("900 50px Figtree").then(()=>zeichne(0));
})();
