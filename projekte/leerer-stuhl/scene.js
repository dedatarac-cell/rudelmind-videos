// Der leere Stuhl: alles wird aus der Zeit t gezeichnet, ohne Zufall zur Laufzeit.
(() => {
const cv = document.getElementById("buehne"), W = 1080, H = 1920;
const main = cv.getContext("2d");
const mk = (w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const dark = mk(), dx = dark.getContext("2d");
let c = main, boil = 0, sid = 0;

// ---------- Helfer
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const io = (k) => k * k * (3 - 2 * k);
const seg = (t, a, b) => io(clamp((t - a) / (b - a)));
const outBack = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const pop = (t, a, d = 0.25) => (t < a ? 0 : outBack(clamp((t - a) / d)));
const key = (t, ks) => { // [[zeit, wert], ...] weich verbunden
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], io((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
};
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, "0")).join(""); };

// ---------- wackelige Linie: neu gezeichnet 8x pro Sekunde
const INK = "#0b0c11";
function wob(pts, closed, amp = 2.2) {
  const id = ++sid, out = [], n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(1, Math.round(L / 46));
    for (let k = 0; k < s; k++) out.push([lerp(a[0], b[0], k / s), lerp(a[1], b[1], k / s)]);
  }
  if (!closed) out.push(pts[n - 1]);
  const q = out.map((p, i) => [p[0] + (rnd(id * 31 + i * 7 + boil * 101) - 0.5) * 2 * amp, p[1] + (rnd(id * 57 + i * 13 + boil * 89) - 0.5) * 2 * amp]);
  c.beginPath();
  if (closed) {
    const l = q.length, s0 = [(q[l - 1][0] + q[0][0]) / 2, (q[l - 1][1] + q[0][1]) / 2];
    c.moveTo(...s0);
    for (let i = 0; i < l; i++) { const nx = q[(i + 1) % l]; c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + nx[0]) / 2, (q[i][1] + nx[1]) / 2); }
    c.closePath();
  } else {
    c.moveTo(...q[0]);
    for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    c.lineTo(...q[q.length - 1]);
  }
}
const sharp = (pts, amp = 1.8) => { const id = ++sid; c.beginPath(); pts.forEach((p, i) => { const x = p[0] + (rnd(id * 31 + i * 7 + boil * 101) - 0.5) * 2 * amp, y = p[1] + (rnd(id * 57 + i * 13 + boil * 89) - 0.5) * 2 * amp; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); };
const paint = (fill, lw = 7, st = INK) => { c.lineJoin = c.lineCap = "round"; if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.stroke(); } };
const ell = (x, y, rx, ry, a0 = 0) => { const p = []; const n = Math.max(8, Math.round((rx + ry) / 12)); for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.2832; p.push([x + Math.cos(a) * rx * 1.02, y + Math.sin(a) * ry * 1.02]); } return p; };
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function limb(pts, w, col, o = 7) {
  const s = sid; c.lineCap = c.lineJoin = "round";
  wob(pts, false, 1.3); c.lineWidth = w + o * 2; c.strokeStyle = INK; c.stroke();
  sid = s; wob(pts, false, 1.3); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function ik(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.hypot(dx, dy));
  if (d >= l1 + l2) return [a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], b];
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * dir;
  return [a, [a[0] + (dx * x) / d - (dy * h) / d, a[1] + (dy * x) / d + (dx * h) / d], b];
}

// ---------- Figur
const FLOOR = 1192;
const WHITE = "#f1ede4", GREY = "#6f7889", ORANGE = "#ff993c";
function fig(f) {
  const { x, col, sit = 0, ph = 0, walk = 0, lean = 0, look = [0, 0], brow = 0, blink = 0, happy = 0, hd = [0, 0], eye = 1, far = 0 } = f;
  const back = mix(col, "#15171f", 0.38);
  const bob = walk * Math.abs(Math.cos(ph)) * 12, br = Math.sin(f.t * 2.1 + x) * 2;
  const hip = [x, FLOOR - 262 + sit * 75 - bob], sh = [x + lean, FLOOR - 425 + sit * 75 - bob + br];
  const head = [x + lean * 1.35 + hd[0], FLOOR - 502 + sit * 75 - bob + br + hd[1]];
  if (sit < 0.6) for (const s of [1, 0]) {
    const p = ph + s * Math.PI, fx = x + lerp(s ? 16 : -16, Math.sin(p) * 62, walk), fy = FLOOR - walk * Math.max(0, Math.cos(p)) * 38;
    limb(ik([hip[0] + (s ? 8 : -8), hip[1]], [fx, fy - 14], 128, 126, f.dir > 0 ? -1 : 1), 34, s ? back : col);
  }
  const arm = (h, s) => { // Ellbogen zeigt nach außen und unten, Länge verkürzt sich perspektivisch
    const a = [sh[0] + s * 20, sh[1] + 14], b = h || [x + s * 40, hip[1] - 4], l = clamp(Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.57, 60, 104);
    const score = (q) => q[1][0] * s + q[1][1] * 0.75, p = ik(a, b, l, l, 1), q = ik(a, b, l, l, -1);
    limb(score(p) > score(q) ? p : q, 27, col);
  };
  if (!f.lf) arm(f.l, -1); if (!f.rf) arm(f.r, 1);
  limb([hip, [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2], sh], 58, col);
  f.after && (f.after.push(() => { if (f.lf) arm(f.l, -1); if (f.rf) arm(f.r, 1); f.held && f.held(); }));
  // Kopf
  wob(ell(head[0], head[1], 61, 63), true, 1.5); paint(col, 7.5);
  c.save(); c.clip(); c.fillStyle = "rgba(10,12,30,.17)"; c.beginPath(); c.rect(head[0] - 90, head[1] - 90, 180, 180); c.arc(head[0] + 13, head[1] - 13, 63, 0, 7); c.fill("evenodd"); c.restore();
  const ex = head[0] + look[0] * 24, ey = head[1] + 4 + look[1] * 15;
  for (const s of [-1, 1]) {
    const px = ex + s * 20;
    c.fillStyle = c.strokeStyle = INK; c.lineCap = "round";
    if (happy > 0.5) { c.lineWidth = 6; c.beginPath(); c.arc(px, ey + 5, 10, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
    else { c.beginPath(); c.ellipse(px, ey, 6.6 * eye, Math.max(1.2, 10 * eye * (1 - blink)), 0, 0, 7); c.fill(); }
    // brow: -1 traurig, 0 neutral, 1 froh
    const up = brow > 0 ? brow * 9 : 0, tilt = brow < 0 ? -brow * 9 : -brow * 2;
    c.lineWidth = 5.5; c.beginPath(); c.moveTo(px - s * 11, ey - 23 - up - tilt); c.quadraticCurveTo(px, ey - 27 - up - (brow > 0 ? 4 : 0), px + s * 12, ey - 21 - up + tilt * 0.7); c.stroke();
  }
  return { head, sh };
}

// ---------- Kulisse
const SEAT = [365, 515, 665, 815], TOP = 966;
function room(t, s) {
  c.fillStyle = "#23273a"; c.fillRect(-600, -400, 2400, 3000);
  c.fillStyle = "#171a27"; c.fillRect(-600, FLOOR - 26, 2400, 1500);
  // Bleistift-Schraffur an der Wand
  c.strokeStyle = "rgba(160,175,220,.055)"; c.lineWidth = 3;
  for (let i = 0; i < 90; i++) { const x = -200 + rnd(i) * 1500, y = 230 + rnd(i + 200) * 860, l = 40 + rnd(i + 400) * 90; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * 0.6, y - l); c.stroke(); }
  wob([[-300, FLOOR - 26], [1400, FLOOR - 26]], false, 2); paint(null, 6);
  // Tür
  const o = s.door;
  sharp(box(56, 536, 206, 632)); paint(s.warm > 0 ? mix("#0a0d18", "#ffc06a", s.warm) : "#0a0d18", 9);
  if (s.warm > 0) { const g = c.createRadialGradient(160, 900, 20, 160, 900, 360); g.addColorStop(0, `rgba(255,240,200,${s.warm})`); g.addColorStop(1, "rgba(255,170,80,0)"); c.save(); c.beginPath(); c.rect(60, 540, 198, 624); c.clip(); c.fillStyle = g; c.fillRect(56, 536, 206, 632); c.restore(); }
}
function doorPanel(s) {
  const o = s.door, w = lerp(206, 34, o), k = o * 26;
  sharp([[56, 536], [56 + w, 536 - k], [56 + w, 1168 + k], [56, 1168]]); paint("#4a3b33", 8);
  if (o < 0.5) { sharp([[56 + w * 0.16, 590], [56 + w * 0.84, 590], [56 + w * 0.84, 820], [56 + w * 0.16, 820]]); paint("#40322b", 5); sharp([[56 + w * 0.16, 870], [56 + w * 0.84, 870], [56 + w * 0.84, 1110], [56 + w * 0.16, 1110]]); paint("#40322b", 5); }
  c.beginPath(); c.arc(56 + w * 0.88, 846, 9, 0, 7); paint("#b9a27a", 5);
  // Bild an der Wand, kippt beim Türknall
}
function deco(t, s) {
  c.save(); c.translate(430, 455); c.rotate(s.tilt); sharp(box(-72, 8, 144, 112)); paint("#3a3f55", 8); sharp(box(-54, 26, 108, 76)); paint("#8b90a5", 4);
  [-30, -10, 12, 32].forEach((x, i) => { c.beginPath(); c.arc(x, 58 + (i % 2) * 4, 8, 0, 7); c.fillStyle = "#2b2f42"; c.fill(); c.fillRect(x - 3, 64, 6, 30); });
  c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(-46, 8); c.lineTo(0, -26); c.lineTo(46, 8); c.stroke(); c.restore();
  // Uhr
  wob(ell(800, 505, 62, 62), true, 1.4); paint("#d9d4c6", 9);
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.lineWidth = i % 3 ? 3 : 6; c.beginPath(); c.moveTo(800 + Math.cos(a) * 46, 505 + Math.sin(a) * 46); c.lineTo(800 + Math.cos(a) * 53, 505 + Math.sin(a) * 53); c.stroke(); }
  const hand = (a, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(800, 505); c.lineTo(800 + Math.sin(a) * l, 505 - Math.cos(a) * l); c.stroke(); };
  hand((s.clock / 12) * 6.2832, 28, 8); hand(s.clock * 6.2832, 42, 5);
  // Lichtschalter
  sharp(box(934, 772, 40, 60), 1); paint("#c9c4b8", 5); c.fillStyle = INK; c.fillRect(948, s.lamp > 0.02 ? 784 : 802, 12, 18);
}
function chair(x) { limb([[x - 50, 1100], [x - 50, 838]], 12, "#6b4a35", 5); limb([[x + 50, 1100], [x + 50, 838]], 12, "#6b4a35", 5); for (const y of [856, 896]) limb([[x - 50, y], [x + 50, y]], 14, "#7a553c", 5); }
function lamp(t, s) {
  const sw = Math.sin(t * 1.3) * 5 + s.jolt * Math.sin(t * 26) * 14; c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(590, -300); c.quadraticCurveTo(590, 150, 590 + sw, 318); c.stroke();
  c.beginPath(); c.arc(590 + sw, 392, 21, 0, 7); paint(s.lamp > 0.05 ? mix("#7d7a70", "#fff0c4", clamp(s.lamp)) : "#4a4a4c", 5);
  sharp([[562 + sw, 316], [618 + sw, 316], [676 + sw, 388], [504 + sw, 388]]); paint("#3d4359", 8);
}
function table() {
  sharp([[300, 944], [905, 944], [945, 990], [262, 990]], 1.5); paint("#8a6346", 8);
  sharp([[266, 990], [941, 990], [941, 1300], [266, 1300]], 1.5); paint("#5f4331", 8);
  c.strokeStyle = "rgba(11,12,17,.4)"; c.lineWidth = 4; for (const y of [1060, 1140, 1220]) { wob([[272, y], [934, y]], false, 2.5); c.stroke(); }
}
function plate(x, y, food, sc = 1, lift = 0) {
  c.save(); c.translate(x, y - lift); c.scale(sc, sc);
  wob(ell(0, 0, 60, 17), true, 1); paint("#e6e2d8", 6); wob(ell(0, -1, 37, 9), true, 0.8); paint("#cfcabd", 3, "#9d9889");
  if (food > 0.03) { const k = Math.sqrt(food); c.beginPath(); c.moveTo(-34 * k, 0); c.bezierCurveTo(-32 * k, -34 * k, -8, -40 * k, 2, -34 * k); c.bezierCurveTo(16 * k, -44 * k, 34 * k, -22 * k, 34 * k, 0); c.quadraticCurveTo(0, 9, -34 * k, 0); paint("#c98a4b", 5); c.fillStyle = "#8fa05a"; for (let i = 0; i < 4 * food; i++) { c.beginPath(); c.arc(-18 * k + i * 12 * k, -12 * k - (i % 2) * 9 * k, 4.5, 0, 7); c.fill(); } }
  else { c.fillStyle = "#a78255"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-20 + i * 13, -3 + (i % 2) * 4, 1.8, 0, 7); c.fill(); } }
  c.restore();
}
function steam(x, y, t, a) { if (a <= 0) return; c.save(); c.lineCap = "round"; c.lineWidth = 8; for (let i = 0; i < 3; i++) { const p = (t * 0.55 + i / 3) % 1; c.strokeStyle = `rgba(255,244,225,${a * 0.5 * Math.sin(p * Math.PI)})`; c.beginPath(); for (let k = 0; k <= 6; k++) { const yy = y - p * 95 - k * 8, xx = x + (i - 1) * 26 + Math.sin(k * 0.9 + t * 3 + i * 2) * 8; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); }
function pot(x, y, t, a = 1) {
  c.lineWidth = 9; c.strokeStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 58, y - 42, 12, 0, 7); c.stroke(); }
  sharp([[x - 56, y - 62], [x + 56, y - 62], [x + 48, y], [x - 48, y]]); paint("#b9482c", 7);
  wob(ell(x, y - 62, 57, 13), true, 1); paint("#8f3522", 6); wob(ell(x, y - 61, 45, 8), true, 0.6); paint("#d99a55", 0);
  steam(x, y - 72, t, a);
}
const fork = (p, a) => { c.save(); c.translate(p[0], p[1]); c.rotate(a); c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 18); c.lineTo(0, -40); c.stroke(); c.strokeStyle = "#cdd2dc"; c.lineWidth = 6; c.stroke(); c.beginPath(); c.moveTo(-8, -56); c.lineTo(-8, -42); c.lineTo(8, -42); c.lineTo(8, -56); c.moveTo(0, -56); c.lineTo(0, -40); c.lineWidth = 4; c.stroke(); c.restore(); };

// ---------- Ablauf
const LAY = [0.3, 0.68, 1.06, 1.44];
const G = [ // drei Graue: Sitz, kommt, geht
  { seat: 2, in: 2.12, out: 9.2, f: 2.35, c: "#6f7889" }, { seat: 1, in: 2.42, out: 8.98, f: 2.8, c: "#626b7c" }, { seat: 0, in: 2.76, out: 8.75, f: 2.55, c: "#7d8698" }];
const DOORX = 160;
function camera(t) {
  if (t < 2) return [lerp(575, 600, t / 2), 880, lerp(1.42, 1.34, t / 2)];
  if (t < 4.25) return [540, 830, lerp(1.04, 1.09, (t - 2) / 2.25)];
  if (t < 5.75) return [lerp(500, 520, (t - 4.25) / 1.5), 862, lerp(1.5, 1.6, (t - 4.25) / 1.5)];
  if (t < 7.35) return [735, 872, lerp(1.86, 1.96, (t - 5.75) / 1.6)];
  if (t < 8.6) return [815, 862, lerp(2.35, 2.55, (t - 7.35) / 1.25)];
  if (t < 11.55) return [540, 830, 1.06];
  if (t < 14.95) return [lerp(610, 700, seg(t, 11.55, 14.9)), lerp(800, 850, seg(t, 11.55, 14.9)), lerp(1.12, 1.4, seg(t, 11.55, 14.9))];
  if (t < 16.55) return [540, 830, 1.08];
  if (t < 19.75) return [lerp(480, 520, (t - 16.55) / 3.2), 830, lerp(1.1, 1.16, (t - 16.55) / 3.2)];
  return [lerp(715, 738, seg(t, 19.75, 24)), 852, lerp(1.42, 1.72, seg(t, 19.75, 24.4))];
}
const doorOpen = (t) => key(t, [[1.95, 0], [2.1, 1], [3.6, 1], [3.85, 0], [8.7, 0], [8.95, 1], [11.0, 1], [11.13, 0], [16.5, 0], [16.85, 1], [19.2, 1], [19.7, 0.0]]);
function lampAt(t) {
  if (t >= 14.95) return 0;
  let l = 1; if (t > 11.13 && t < 11.7) l = [1, 0.35, 0.9, 0.25, 0.8][Math.floor((t - 11.13) * 10) % 5];
  if (t > 11.7) l = lerp(0.86, 0.6, seg(t, 11.7, 14.5)) * (rnd(Math.floor(t * 9)) > 0.86 ? 0.6 : 1);
  return l;
}
const KNOCK = [15.55, 15.8, 16.05];
const blinkAt = (t, o) => { const p = (t + o) % 2.9; return p < 0.14 ? 1 : 0; };

function scene(t, T) {
  const s = { door: doorOpen(t), lamp: lampAt(T), warm: t > 16 ? 1 : 0, tilt: t < 11.1 ? 0.02 : 0.02 + 0.26 * (1 - Math.exp(-(t - 11.1) * 7) * Math.cos((t - 11.1) * 17)), jolt: t > 11.1 ? Math.exp(-(t - 11.1) * 3) : t > 2.05 && t < 6 ? 0.4 * Math.exp(-(t - 2.05) * 3) : 0,
    clock: t < 11.7 ? 6.95 + t * 0.012 : 7.1 + 3.4 * seg(t, 11.9, 14.3) };
  const after = [], held = [];
  room(t, s); deco(t, s);
  doorPanel(s);
  const walkers = [], sitters = [];

  // --- Graue
  for (const g of G) {
    const sx = SEAT[g.seat], D = sx - DOORX, dur = D / 560, a0 = g.in, a1 = a0 + dur, outDur = D / 470, o0 = g.out + 0.3, o1 = o0 + outDur;
    if (t < a0 || t > o1 + 0.12) continue;
    let x, walk = 0, dir = 1;
    if (t < a1) { x = lerp(DOORX, sx, clamp((t - a0) / dur)); walk = 1; } else if (t < o0) x = sx; else { x = lerp(sx, DOORX, clamp((t - o0) / outDur)); walk = 1; dir = -1; }
    const sit = clamp((t - a1) / 0.18) * (1 - seg(t, g.out, g.out + 0.28)), ph = (x - DOORX) / 58 + g.seat;
    const eat = t > a1 + 0.25 && t < 7.6, cyc = (t - a1) * g.f, up = 0.5 - 0.5 * Math.cos(cyc * 6.2832);
    let r = null, l = null, look = [dir * 0.7, 0], hd = [0, 0], lean = walk * dir * 16;
    if (walk) { r = [x + 34 + Math.sin(ph) * -62, 905]; l = [x - 34 + Math.sin(ph) * 62, 905]; }
    if (eat) { r = [sx + lerp(30, 24, up), lerp(948, 795, up)]; l = [sx - 62, 948]; look = [0.1, lerp(0.9, 0.3, up)]; hd = [0, (1 - up) * 16]; held.push(() => fork(r, lerp(0.5, -0.5, up) - 0.2)); }
    else if (!walk) { r = [sx + 50, 950]; l = [sx - 50, 950]; look = [g.seat === 2 && t > 7.6 ? -0.8 : -0.7, 0]; }
    if (g.seat === 2 && t > 5.95 && t < 7.35) { // greift auf den fremden Teller
      const k = key(t, [[5.95, 0], [6.3, 1], [6.42, 1], [6.8, 0]]), k2 = seg(t, 6.48, 6.85);
      r = k2 > 0 ? [lerp(SEAT[3] - 8, sx + 26, k2), lerp(938, 812, k2) - Math.sin(k2 * 3.14) * 40] : [lerp(sx + 30, SEAT[3] - 8, k), lerp(948, 938, k) - Math.sin(k * 3.14) * 70];
      lean = 34 * Math.max(k, 0) * (1 - k2 * 0.5); look = k2 > 0.5 ? [0, 0.4] : [0.95, 0.6]; hd = [0, 0]; held.pop();
      if (k2 > 0 && k2 < 1) { const p = r; held.push(() => { c.save(); c.translate(p[0], p[1] - 14); wob(ell(0, 0, 34, 24), true, 1); paint("#c98a4b", 5); c.restore(); }); }
      else if (k2 === 0) { const p = r; held.push(() => fork(p, 2.4)); }
    }
    const F = { t, x, col: g.c, sit, ph, walk, dir, lean, look, hd, r, l, rf: sit > 0.5, lf: sit > 0.5, brow: 0, blink: blinkAt(t, g.seat * 0.9), after, fade: walk ? clamp(dir > 0 ? (t - a0) / 0.12 : (o1 + 0.12 - t) / 0.12) : 1 };
    (sit > 0.5 ? sitters : walkers).push(F);
  }

  // --- Hauptfigur
  const m = { t, col: WHITE, after, rf: true, lf: true, dir: 1, blink: blinkAt(t, 0.6), look: [0, 0.2], brow: 0.3, sit: 1, x: SEAT[3] };
  if (t < 2.55) { // deckt den Tisch
    m.x = key(t, [[0, 385], [0.3, 400], [0.68, 520], [1.06, 640], [1.44, 745], [1.95, 745], [2.55, SEAT[3]]]); m.sit = seg(t, 2.35, 2.55); m.walk = t < 1.44 || t > 1.95 ? 0.5 : 0; m.ph = m.x / 40; m.lean = t < 1.6 ? 14 : 0;
    const i = LAY.findIndex((a) => t < a + 0.1), n = i < 0 ? 3 : i, prev = n ? LAY[n - 1] + 0.1 : -0.1, k = clamp((t - prev) / (LAY[n] - prev));
    const hx = lerp(m.x + 20, SEAT[n], io(k)), hy = lerp(850, TOP - 14, k * k);
    m.r = t < 1.6 ? [hx + 8, hy] : [m.x + 60, lerp(950, 905, seg(t, 1.6, 1.8))]; m.l = t < 1.6 ? [m.x - 46, 880] : [m.x - 45, 905];
    if (t < 1.54) { const left = 3 - n; held.push(() => { for (let q = 0; q < left; q++) plate(m.x - 40, 868 - q * 11, q === left - 1 ? 0.9 : 0, 0.8); if (k < 1) plate(hx, hy - 4, 0.9); }); }
    m.brow = 0.9; m.look = t < 1.75 ? [0.5, 0.8] : [-0.9, -0.1];
  } else {
    m.look = key(t, [[4.1, 0], [4.3, 1]]) ? [-0.8, 0.1] : [-0.85, -0.1]; m.brow = t < 4.2 ? 1 : 0.6;
    m.r = [SEAT[3] + 52, 946]; m.l = [SEAT[3] - 58, 946];
    if (t > 4.9 && t < 6.45) { const k = seg(t, 4.9, 5.4); m.r = [SEAT[3] + lerp(52, 36, k), lerp(946, 890, k)]; const p = m.r; held.push(() => fork(p, -0.3)); }
    if (t > 6.2) { m.look = [-0.5, 0.9]; m.brow = lerp(0.6, -0.9, seg(t, 6.25, 6.7)); m.hd = [0, 6 * seg(t, 6.3, 6.8)]; }
    if (t > 7.35) { m.look = t < 8.05 ? [0, 0.95] : [lerp(0, -0.7, seg(t, 8.05, 8.25)), lerp(0.95, 0, seg(t, 8.05, 8.25))]; m.brow = -1; m.hd = [0, t < 8.05 ? 12 : 4]; if (t > 7.7 && t < 7.84) m.blink = 1; }
    if (t > 8.6) { m.look = [-0.9, -0.05]; m.brow = -0.7; m.hd = [0, 0];
      const k = seg(t, 9.35, 9.7) * (1 - seg(t, 11.15, 12.0)); m.l = [SEAT[3] - lerp(58, 104, k), lerp(946, 790 + Math.sin(t * 9) * 12 * (t < 10.6 ? 1 : 0), k)]; }
    if (t > 11.3) { const k = seg(t, 11.7, 13.2); m.look = [lerp(-0.9, 0, k), lerp(0, 0.95, k)]; m.brow = -1; m.hd = [lerp(0, -4, k), 26 * k]; m.lean = -4 * k; }
    if (t > 14.2 && t < 16.5) { const k = seg(t, 14.3, 14.75) * (1 - seg(t, 15.05, 15.4)); m.r = [lerp(SEAT[3] + 52, 950, k), lerp(946, 812, k)]; m.look = [lerp(0, 0.8, k), lerp(0.95, 0, k)]; m.hd = [6 * k, lerp(26, 8, seg(t, 14.3, 14.75))]; m.lean = 14 * k; }
    if (t > 15.6) { m.look = [-0.95, 0]; m.brow = 0.6; m.eye = 1.3; m.hd = [-4, 0]; m.blink = 0; m.lean = 0; }
    if (t > 16.85) { m.eye = lerp(1.3, 1.1, seg(t, 16.9, 17.3)); m.brow = key(t, [[16.9, 0.9], [18.2, -0.6], [19.4, -0.6], [20.7, 0.2]]); m.hd = [t > 18.1 && t < 18.75 ? Math.sin((t - 18.1) * 19) * 9 : 0, 0]; m.look = [-0.9, 0]; }
    if (t > 19.6) { m.eye = 1; m.look = key(t, [[20.2, 0], [20.4, 1], [21.35, 1], [21.55, 0], [22.6, 0], [22.8, 1]]) > 0.5 ? [-0.35, 0.95] : [-0.85, 0]; m.brow = key(t, [[19.6, -0.5], [21, 0], [22, 0.7]]); m.blink = blinkAt(t, 0.2); }
    if (t > 22.0) { const k = t < 24 ? Math.max(0, Math.sin((t - 22.0) * 3.2)) : 0; m.r = [SEAT[3] + lerp(44, 22, k), lerp(944, 838, k)]; const p = m.r; held.push(() => fork(p, lerp(0.4, -0.5, k))); m.look = k > 0.3 ? [-0.1, 0.5] : [-0.85, 0]; m.happy = t > 22.45 && k > 0.5 ? 1 : t > 23.7 ? 1 : 0; m.brow = 0.8; if (t > 23.4) m.look = [-0.7, 0]; m.hd = [t > 23.2 ? -10 * seg(t, 23.2, 23.8) : 0, 0]; }
  }
  (m.sit > 0.5 ? sitters : walkers).push(m);

  // --- Orange
  let ox = 0;
  if (t > 16.45) {
    const a0 = 18.35, a1 = 19.45, k = clamp((t - a0) / (a1 - a0)); ox = lerp(DOORX, SEAT[2], k); const w = t > a0 && t < a1 ? 1 : 0, sit = seg(t, a1, a1 + 0.22);
    const o = { t, x: ox, col: ORANGE, after, walk: w, ph: (ox - DOORX) / 58, dir: 1, lean: w * 12, sit, rf: true, lf: true, look: [0.85, 0.05], brow: 0.5, blink: blinkAt(t, 1.7) };
    const put = seg(t, 19.55, 19.85), px = lerp(ox + 62, 742, put), py = lerp(FLOOR - 262 + sit * 40, TOP - 12, put);
    if (t < 19.95) { o.r = [px + 50, py - 34]; o.l = [px - 50, py - 34]; }
    else { o.l = [SEAT[2] - 50, 948]; const L = [20.2, 21.0]; let hx = 700, hy = 940, full = 0;
      for (const b of L) if (t > b && t < b + 0.75) { const q = t - b; hx = key(q, [[0, 700], [0.18, 738], [0.32, 738], [0.55, SEAT[3] - 30], [0.75, 720]]); hy = key(q, [[0, 940], [0.12, 862], [0.22, 888], [0.36, 846], [0.55, 878], [0.75, 900]]); full = q > 0.22 && q < 0.56 ? 1 : 0; const p = [hx, hy]; held.push(() => { limb([[p[0], p[1]], [p[0] + 22, p[1] + 34]], 6, "#cdd2dc", 4); wob(ell(p[0] + 24, p[1] + 40, 17, 11), true, 0.8); paint(full ? "#c98a4b" : "#cdd2dc", 5); }); }
      o.r = [hx, hy]; if (t > 21.8) { o.r = [SEAT[2] + 50, 948]; o.brow = 0.8; o.happy = t > 23.3 ? 1 : 0; o.hd = [8 * seg(t, 22.4, 23), 0]; } else if (t > 20.15) o.look = [0.6, 0.8]; }
    const P = () => pot(px, py, t); if (put < 1) held.push(P); else s.pot = () => pot(px, TOP - 12, t);
    (sit > 0.5 ? sitters : walkers).push(o);
  }

  for (const f of walkers.filter((f) => f.col !== ORANGE || f.x < 250)) {
    c.save(); const clipDoor = f.fade !== undefined && f.x < 190; c.globalAlpha = f.fade ?? 1; if (f.sit <= 0.5) { const own = []; fig({ ...f, after: own }); own.forEach((q) => q()); } c.restore();
  }
  SEAT.forEach(chair);
  for (const f of walkers.filter((f) => f.col === ORANGE && f.x >= 250)) { const own = []; fig({ ...f, after: own }); own.forEach((q) => q()); }
  sitters.sort((a, b) => a.x - b.x).forEach(fig);
  table();
  if (s.pot) s.pot();
  // Teller
  SEAT.forEach((x, i) => {
    if (t < LAY[i] + 0.1) return;
    const g = G.find((q) => q.seat === i); let food = 0.9;
    if (g) food = 0.9 * (1 - clamp((t - g.in - 1.15) / 2.5)); else food = t < 6.44 ? 0.9 : t < 20.72 ? 0 : t < 21.52 ? 0.5 : t < 22.4 ? 1 : 0.8;
    const hit = t - LAY[i] - 0.1, h2 = t > 11.13 ? t - 11.13 : 9; plate(x, TOP + (hit < 0.1 ? 3 : 0) - (h2 < 0.12 ? 6 : 0), food);
    if (i === 3 && t > 21) steam(x, TOP - 38, t, 0.7);
  });
  after.forEach((q) => q()); held.forEach((q) => q());
  // Krümel beim Essen
  if (t > 3.9 && t < 7) for (let i = 0; i < 16; i++) { const p = (t * 1.9 + rnd(i)) % 1, n = Math.floor(t * 1.9 + rnd(i)), sx = SEAT[i % 3] + (rnd(i * 9 + n) - 0.5) * 60, vx = (rnd(i * 5 + n) - 0.5) * 130; c.fillStyle = "#c98a4b"; c.beginPath(); c.arc(sx + vx * p, 850 - 70 * p + 200 * p * p, 5, 0, 7); c.fill(); }
  lamp(t, s);
  s.ox = ox; return s;
}

// ---------- Licht
function light(t, s, cam) {
  const [cx, cy, z] = cam, tr = (g) => g.setTransform(z, 0, 0, z, 540 - cx * z, 760 - cy * z);
  dx.setTransform(1, 0, 0, 1, 0, 0); dx.globalCompositeOperation = "source-over"; dx.clearRect(0, 0, W, H);
  const L = s.lamp, night = 1 - L, arrive = t > 16.5 ? seg(t, 16.5, 16.9) : 0;
  dx.fillStyle = `rgba(5,6,13,${lerp(0.6, t > 15 ? 0.9 : 0.84, night)})`; dx.fillRect(0, 0, W, H);
  tr(dx); dx.globalCompositeOperation = "destination-out";
  if (L > 0.01) {
    const g = dx.createLinearGradient(0, 380, 0, 1300); g.addColorStop(0, `rgba(0,0,0,${0.95 * L})`); g.addColorStop(1, `rgba(0,0,0,${0.72 * L})`); dx.fillStyle = g;
    dx.filter = "blur(14px)"; dx.beginPath(); dx.moveTo(515, 385); dx.lineTo(665, 385); dx.lineTo(1040, 1300); dx.lineTo(150, 1300); dx.fill(); dx.filter = "none";
    const r = dx.createRadialGradient(590, 800, 60, 590, 800, 720); r.addColorStop(0, `rgba(0,0,0,${0.6 * L})`); r.addColorStop(1, "rgba(0,0,0,0)"); dx.fillStyle = r; dx.fillRect(-600, -400, 2400, 3000);
  }
  if (arrive) {
    const o = doorOpen(t); dx.filter = "blur(10px)"; dx.fillStyle = `rgba(0,0,0,${0.85 * o})`; dx.fillRect(60, 536, 200, 640); dx.fillStyle = `rgba(0,0,0,${0.5 * o})`; dx.beginPath(); dx.moveTo(258, 540); dx.lineTo(1200, 420); dx.lineTo(1200, 1500); dx.lineTo(258, 1168); dx.fill(); dx.filter = "none";
    const gx = Math.max(s.ox, 160), R = lerp(420, 760, seg(t, 19.2, 21)), r = dx.createRadialGradient(gx + 60, 860, 30, gx + 60, 860, R); r.addColorStop(0, `rgba(0,0,0,${0.97 * arrive})`); r.addColorStop(0.45, `rgba(0,0,0,${0.75 * arrive})`); r.addColorStop(1, "rgba(0,0,0,0)"); dx.fillStyle = r; dx.fillRect(-600, -400, 2400, 3000);
  }
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(dark, 0, 0);
  tr(c); c.globalCompositeOperation = "screen";
  if (L > 0.01) { const g = c.createRadialGradient(590, 400, 8, 590, 400, 330); g.addColorStop(0, `rgba(255,236,190,${0.5 * L})`); g.addColorStop(1, "rgba(255,220,160,0)"); c.fillStyle = g; c.fillRect(200, 0, 800, 900); }
  if (arrive) { const o = doorOpen(t), gx = Math.max(s.ox, 160) + 60, g = c.createRadialGradient(gx, 880, 20, gx, 880, 620); g.addColorStop(0, `rgba(255,140,50,${0.34 * arrive})`); g.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = g; c.fillRect(-600, 0, 2400, 2000);
    const b = c.createLinearGradient(258, 0, 1100, 0); b.addColorStop(0, `rgba(255,170,80,${0.26 * o})`); b.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = b; c.beginPath(); c.moveTo(258, 540); c.lineTo(1200, 420); c.lineTo(1200, 1500); c.lineTo(258, 1168); c.fill(); }
  c.globalCompositeOperation = "source-over";
  // im Dunkeln: warmer Spalt um die Tür, zuckt beim Klopfen
  if (t > 15.3 && t < 16.9) { const k = seg(t, 15.3, 15.5) * (1 - doorOpen(t)); let j = 0; for (const n of KNOCK) if (t >= n) j = Math.max(j, Math.exp(-(t - n) * 14)); c.save(); c.shadowColor = ORANGE; c.shadowBlur = 40; c.strokeStyle = `rgba(255,170,80,${k * (0.75 + 0.25 * j)})`; c.lineWidth = 7 + 8 * j; c.beginPath(); c.moveTo(62, 1170); c.lineTo(258, 1170); c.lineTo(262, 540); c.stroke(); const g = c.createRadialGradient(160, 1172, 6, 160, 1172, 230); g.addColorStop(0, `rgba(255,150,60,${0.4 * k})`); g.addColorStop(1, "rgba(255,150,60,0)"); c.shadowBlur = 0; c.fillStyle = g; c.fillRect(-100, 1170, 540, 240); c.restore();
    // Klopf-Striche
    for (const n of KNOCK) if (t >= n && t < n + 0.2) { c.strokeStyle = ORANGE; c.lineWidth = 9; c.lineCap = "round"; for (let i = -1; i < 2; i++) { const a = i * 0.5, r = 34 + (t - n) * 120; c.beginPath(); c.moveTo(286 + Math.cos(a) * r, 820 + Math.sin(a) * r); c.lineTo(286 + Math.cos(a) * (r + 36), 820 + Math.sin(a) * (r + 36)); c.stroke(); } } }
}

// ---------- Schrift
function word(parts, y, size, t, a, b, font = "Hand", weight = "", lw = 24) {
  if (t < a || t >= b) return; const k = pop(t, a, 0.22);
  c.save(); c.font = `${weight} ${size}px "${font}"`; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.lineJoin = "round";
  const w = parts.reduce((s, p) => s + c.measureText(p[0]).width, 0);
  c.translate(540, y); c.rotate(font === "Hand" ? -0.022 + (rnd(boil + 5) - 0.5) * 0.006 : 0); c.scale(lerp(0.8, 1, k), lerp(0.8, 1, k)); c.globalAlpha = clamp((t - a) / 0.08);
  let x = -w / 2; for (const p of parts) { c.lineWidth = lw; c.strokeStyle = "#050609"; c.strokeText(p[0], x, 0); x += c.measureText(p[0]).width; }
  x = -w / 2; for (const p of parts) { c.fillStyle = p[1] ? ORANGE : "#fbf8f0"; c.fillText(p[0], x, 0); if (font === "Hand") { c.lineWidth = 3.5; c.strokeStyle = c.fillStyle; c.strokeText(p[0], x, 0); } x += c.measureText(p[0]).width; }
  c.restore();
}
function sign(t) {
  const a = 16.95, b = 18.8; if (t < a || t > b) return; const k = pop(t, a, 0.28);
  c.save(); c.translate(500, 330); c.rotate(-0.03); c.scale(k, k); sharp(box(-300, -118, 600, 236), 2.5); paint("#f3eee2", 9);
  sharp([[-190, 112], [-120, 112], [-214, 178]], 2); paint("#f3eee2", 0); c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.moveTo(-190, 116); c.lineTo(-214, 178); c.lineTo(-120, 116); c.stroke();
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 3; c.textAlign = "center"; c.font = '98px "Hand"'; for (const [s, y] of [["Hast du schon", -14], ["gegessen?", 84]]) { c.fillText(s, 0, y); c.strokeText(s, 0, y); } c.restore();
}
const grain = [0, 1, 2].map((q) => { const g = mk(270, 480), x = g.getContext("2d"), d = x.createImageData(270, 480); for (let i = 0; i < d.data.length; i += 4) { const v = rnd(i * 0.13 + q * 977) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 11; } x.putImageData(d, 0, 0); return g; });

window.renderAt = (T) => {
  T = clamp(T, 0, 24.999); const f = Math.floor(T * 30 + 0.01); T = f / 30;
  const cover = f === 0, t = cover ? 7.7 : Math.floor(T * 15 + 0.01) / 15; // Figuren auf 15 Bilder/s: wie von Hand gezeichnet
  boil = Math.floor(t * 8) % 97; sid = 0; c = main; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.fillStyle = "#08090d"; c.fillRect(0, 0, W, H);
  const cam = cover ? [600, 835, 1.18] : camera(T); let sx = 0, sy = 0;
  if (!cover) for (const [a, p] of [[2.05, 12], [11.1, 20], ...LAY.map((l) => [l + 0.1, 5]), ...KNOCK.map((n) => [n, 5])]) if (T >= a && T < a + 0.4) { const e = Math.exp(-(T - a) * 11) * p; sx += Math.sin(T * 91) * e; sy += Math.cos(T * 77) * e; }
  sx += Math.sin(T * 0.9) * 3; sy += Math.sin(T * 1.27 + 1) * 3;
  const C = [cam[0] + sx, cam[1] + sy, cam[2]];
  c.save(); c.setTransform(C[2], 0, 0, C[2], 540 - C[0] * C[2], 760 - C[1] * C[2]); const s = scene(t, cover ? 7.7 : T); c.restore();
  c.save(); light(cover ? 7.7 : T, s, C); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const g = c.createLinearGradient(0, 1130, 0, 1420); g.addColorStop(0, "rgba(5,6,10,0)"); g.addColorStop(1, "rgba(5,6,10,1)"); c.fillStyle = g; c.fillRect(0, 1130, W, 800);
  c.imageSmoothingEnabled = true; c.drawImage(grain[Math.floor(T * 8) % 3], 0, 0, W, H);
  if (cover) { c.fillStyle = "rgba(5,6,10,.25)"; c.fillRect(0, 0, W, H); word([["ALLE SIND SATT."]], 1330, 104, 1, 0, 9, "Titel", 900, 26); word([["NUR ER NICHT.", 1]], 1450, 118, 1, 0, 9, "Titel", 900, 26); return; }
  const Y = 1385, S = 122;
  word([["Er deckt für "], ["alle.", 1]], Y, S, T, 0.1, 2.0);
  word([["Alle "], ["kommen.", 1]], Y, S, T, 2.3, 4.25);
  word([["Alle werden "], ["satt.", 1]], Y, S, T, 4.4, 6.2);
  word([["Nur er "], ["nicht.", 1]], Y, S, T, 7.45, 8.9);
  word([["Keiner "], ["fragt.", 1]], Y, S, T, 9.7, 11.5);
  word([["Dann wird es "], ["still.", 1]], Y, S, T, 12.0, 14.6);
  sign(T);
  word([["Wer bringt "], ["dir", 1]], 1330, 128, T, 22.0, 26);
  word([["etwas mit?"]], 1455, 128, T, 22.35, 26);
};
})();
