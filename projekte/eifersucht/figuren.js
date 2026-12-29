// Wiederverwendbare TIEFSEELE-Bausteine (Canvas 2D). Alles hängt nur von den Parametern ab.
(function(){
const INK="#0a0b10", TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,k)=>a+(b-a)*k;
const io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2, out=k=>1-Math.pow(1-k,3);
const back=k=>{const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
// kf(t,[[zeit,wert,ease?],...]) – Werte sind Zahlen oder [x,y]
function kf(t,K){ if(t<=K[0][0])return K[0][1]; for(let i=1;i<K.length;i++) if(t<K[i][0]){const a=K[i-1],b=K[i],k=(b[2]||io)(clamp((t-a[0])/(b[0]-a[0])));
  return Array.isArray(a[1])?a[1].map((v,j)=>mix(v,b[1][j],k)):mix(a[1],b[1],k)} return K[K.length-1][1]; }
function tube(g,P,w,col){ g.lineCap=g.lineJoin="round"; const p=()=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))};
  p();g.strokeStyle=INK;g.lineWidth=w+11;g.stroke(); p();g.strokeStyle=col;g.lineWidth=w;g.stroke(); }
// Zwei-Gelenk-Kette: liefert [Anfang, Gelenk, Ende]; das Ende wird auf Reichweite begrenzt
function ik(a,b,l,dir){ let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,m=2*l*.995; if(d>m){b=[a[0]+dx/d*m,a[1]+dy/d*m];dx=b[0]-a[0];dy=b[1]-a[1];d=m}
  const h=Math.sqrt(Math.max(0,l*l-d*d/4)); return [a,[a[0]+dx/2-dy/d*h*dir,a[1]+dy/2+dx/d*h*dir],b]; }
const FARBEN={weiss:["#efece4","#8f8f8c","#c9c6bf"],grau:["#767d8b","#4a505c","#5d6370"]};
// o: x,y(Boden),s,farbe,lean,blick(-1..1),blickY,braue(-1 besorgt,0 neutral,1 wütend),laune,hand,handF,fuss,fussF,elle,elleF,zu
function figur(g,o,teil){ const s=o.s||1.1,[c,f,sh]=FARBEN[o.farbe||"weiss"],y=o.y,le=o.lean||0,cr=o.hocke||0;
  const hip=[o.x+(o.huft||0),y-(206-cr)*s-14],sho=[hip[0]+Math.sin(le)*138*s,hip[1]-Math.cos(le)*138*s];
  const hd=[sho[0]+Math.sin(le*1.3)*78*s+(o.kopf||0),sho[1]-78*s];
  const F=o.fuss||[24,0],G=o.fussF||[-24,0], kd=o.knie||-1;
  const hN=o.hand||[sho[0]+20*s,sho[1]+158*s],hF=o.handF||[sho[0]-20*s,sho[1]+158*s];
  if(teil!=="arm"){
    if(o.schatten!==0){g.save();g.globalAlpha*=.45;g.fillStyle="#000";g.beginPath();g.ellipse(o.x,y+8,95*s,15*s,0,0,TAU);g.fill();g.restore();}
    tube(g,ik([sho[0]-5*s,sho[1]+20*s],hF,84*s,o.elleF||1),31*s,f);
    tube(g,ik([hip[0]-4*s,hip[1]],[o.x+G[0]*s,y-14+G[1]],104*s,kd),35*s,f);
    tube(g,[sho,hip],46*s,c);
    tube(g,ik([hip[0]+4*s,hip[1]],[o.x+F[0]*s,y-14+F[1]],104*s,kd),35*s,c);
    const r=56*s,gr=g.createRadialGradient(hd[0]-r*.3,hd[1]-r*.35,r*.2,hd[0],hd[1],r*1.05); gr.addColorStop(0,c);gr.addColorStop(.6,c);gr.addColorStop(1,sh);
    g.beginPath();g.arc(hd[0],hd[1],r,0,TAU);g.fillStyle=gr;g.fill();g.lineWidth=5.5;g.strokeStyle=INK;g.stroke();
    const b=(o.blick||0)*23*s,by=(o.blickY||0)*14*s,e=17*s;
    for(const q of [-1,1]){ const ex=hd[0]+b+q*e,ey=hd[1]+by+2*s; g.fillStyle=INK;g.strokeStyle=INK;g.lineCap="round";
      if(o.zu>.5){g.lineWidth=5*s;g.beginPath();g.moveTo(ex-8*s,ey);g.quadraticCurveTo(ex,ey+(o.froh?-9:7)*s,ex+8*s,ey);g.stroke()}
      else{g.beginPath();g.ellipse(ex,ey,6.2*s,9*s,0,0,TAU);g.fill()}
      if(o.braue!==undefined&&o.braue!==null){const a=-o.braue*7*s*q; g.lineWidth=5.5*s;g.beginPath();g.moveTo(ex-11*s,ey-21*s-a);g.lineTo(ex+11*s,ey-21*s+a);
        g.stroke();} }
  }
  if(teil!=="koerper") tube(g,ik([sho[0]+4*s,sho[1]+20*s],hN,84*s,o.elle||1),31*s,c);
  return {sho,hip,hd};
}
function schild(g,txt,x,y,o={}){ g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(o.sc??1,o.sc??1);g.globalAlpha*=o.a??1; const z=o.gr||38;
  g.font=`900 ${z}px Figtree`;const w=g.measureText(txt).width+z*.95,h=z*1.6;g.beginPath();g.roundRect(-w/2,-h/2,w,h,7);g.fillStyle=o.bg||"#efece4";g.fill();g.lineWidth=5.5;g.strokeStyle=INK;g.stroke();
  g.fillStyle=INK;g.textAlign="center";g.textBaseline="middle";g.fillText(txt,0,z*.05);g.restore(); }
function funke(g,x,y,o){ const {t,I}=o,r=33*(o.gr||1); g.save();g.translate(x,y);
  g.globalCompositeOperation="lighter"; const R=r*(3+5*I),a=g.createRadialGradient(0,0,0,0,0,R);a.addColorStop(0,`rgba(255,165,70,${.75*clamp(I)})`);a.addColorStop(.35,`rgba(255,140,50,${.28*clamp(I)})`);a.addColorStop(1,"rgba(255,120,40,0)");g.fillStyle=a;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.globalCompositeOperation="source-over";
  const fl=Math.sin(t*34)*.5*(o.flug??1); for(const q of[-1,1]){g.save();g.rotate(q*(.75+fl*.55));g.beginPath();g.ellipse(0,-r*1.35,r*.42,r*.85,0,0,TAU);g.fillStyle=`rgba(255,226,180,${.3+.5*clamp(I)})`;g.fill();g.lineWidth=3.5;g.strokeStyle=INK;g.stroke();g.restore()}
  const k=clamp(I*1.15),c=g.createRadialGradient(-r*.2,-r*.25,r*.1,0,0,r);const m=(p,q)=>`rgb(${p.map((v,i)=>Math.round(mix(v,q[i],k))).join()})`;
  c.addColorStop(0,m([128,92,66],[255,240,200]));c.addColorStop(1,m([84,58,44],[255,153,60]));g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=c;g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();
  const bx=(o.blick||0)*7; g.fillStyle=g.strokeStyle=INK;g.lineCap="round"; for(const q of[-1,1]){const ex=bx+q*10,ey=o.zu?5:1; g.beginPath(); if(o.zu||o.froh){g.lineWidth=4;g.moveTo(ex-5,ey);g.quadraticCurveTo(ex,ey+(o.froh?-7:5),ex+5,ey);g.stroke()}else{g.ellipse(ex,ey,3.8,5.6,0,0,TAU);g.fill()}
    if(o.traurig&&!o.froh){g.lineWidth=3.5;g.beginPath();g.moveTo(ex-6,ey-11-q*2.5);g.lineTo(ex+6,ey-11+q*2.5);g.stroke()} } g.restore(); }
function glasPfad(g,x,y,w,h){ const n=w*.4,sh=h*.17; g.beginPath();g.moveTo(x-n,y-h);g.lineTo(x-n,y-h+sh*.45);g.quadraticCurveTo(x-w/2,y-h+sh*.6,x-w/2,y-h+sh*1.5);g.lineTo(x-w/2,y-22);g.quadraticCurveTo(x-w/2,y,x-w/2+22,y);g.lineTo(x+w/2-22,y);g.quadraticCurveTo(x+w/2,y,x+w/2,y-22);g.lineTo(x+w/2,y-h+sh*1.5);g.quadraticCurveTo(x+w/2,y-h+sh*.6,x+n,y-h+sh*.45);g.lineTo(x+n,y-h);g.closePath(); }
function glas(g,x,y,w,h){ g.save();glasPfad(g,x,y,w,h);g.fillStyle="rgba(150,185,225,.13)";g.fill();g.lineWidth=11;g.strokeStyle=INK;g.stroke();g.lineWidth=5;g.strokeStyle="rgba(190,212,238,.85)";g.stroke();
  g.lineCap="round";g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=w*.05;g.beginPath();g.moveTo(x-w*.36,y-h*.62);g.lineTo(x-w*.36,y-h*.3);g.stroke();g.beginPath();g.moveTo(x-w*.36,y-h*.2);g.lineTo(x-w*.36,y-h*.17);g.stroke();g.restore(); }
function deckel(g,x,y,w,rot=0){ g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.roundRect(-w/2,-19,w,38,8);g.fillStyle="#5d6370";g.fill();g.lineWidth=5.5;g.strokeStyle=INK;g.stroke();g.lineWidth=3;g.strokeStyle="#3c424d";for(let i=-3;i<4;i++){g.beginPath();g.moveTo(i*w/8,-10);g.lineTo(i*w/8,11);g.stroke()}g.restore(); }
window.TS={INK,TAU,clamp,mix,io,out,back,kf,tube,ik,figur,schild,funke,glas,deckel};
})();
