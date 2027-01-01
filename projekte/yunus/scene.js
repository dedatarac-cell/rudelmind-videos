// Yunus (Friede sei mit ihm). Der Prophet wird NIE gezeigt: nur Meer, Fisch, Licht, Schrift.
// Das goldene Licht steht für das Bittgebet, nicht für die Person.
(() => {
const cv = document.getElementById("buehne"), W = 1080, H = 1920, c = cv.getContext("2d"), Z = window.ZEILEN, K = window.KORAN;
const ENDE = window.ENDE, GOLD = "#f5c451", TAU = 6.28318;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, io = (k) => k * k * (3 - 2 * k);
const seg = (t, a, b) => io(clamp((t - a) / (b - a))), rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)), mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(",")})`; };
const rgba = (h, a) => `rgba(${hex(h).join(",")},${clamp(a)})`;
const A = (i) => Z[i].a, E = (i) => Z[i].b;
let boil = 0;
const j = (i, amp = 2) => (rnd(i * 13.7 + boil * 91) - 0.5) * 2 * amp;
const path = (p, close) => { c.beginPath(); p.forEach((q, i) => { if (!i) return c.moveTo(...q); const r = p[i - 1]; c.quadraticCurveTo(r[0], r[1], (r[0] + q[0]) / 2, (r[1] + q[1]) / 2); }); c.lineTo(...p[p.length - 1]); if (close) c.closePath(); };
const glow = (x, y, r, col, a, m = "screen") => { const o = c.globalCompositeOperation; c.globalCompositeOperation = m; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.42)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.globalCompositeOperation = o; };
const vgrad = (y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); return g; };

// ---------- Wasser
function wasser(t, top, bot, rays = 1, snow = 1) {
  c.fillStyle = vgrad(0, H, [[0, top], [0.75, bot], [1, "#02060d"]]); c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = "screen";
  for (let i = 0; i < 7; i++) { const x = 120 + i * 150 + Math.sin(t * 0.25 + i * 2) * 50, w = 40 + rnd(i) * 70, a = rays * (0.05 + 0.04 * Math.sin(t * 0.6 + i * 1.7)); const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, `rgba(130,215,235,${Math.max(0, a * 1.7)})`); g.addColorStop(1, "rgba(130,215,235,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + w, -20); c.lineTo(x + w * 2.4 - 260, 1350); c.lineTo(x - 330, 1350); c.fill(); }
  c.restore();
  for (let i = 0; i < 70 * snow; i++) { const d = 0.3 + rnd(i + 50) * 0.9, x = (rnd(i) * 1200 + Math.sin(t * 0.5 + i) * 18 - t * 14 * d + 3000) % 1200 - 60, y = (rnd(i + 99) * 2000 + t * 22 * d) % 2000 - 40; c.fillStyle = `rgba(190,225,235,${0.14 + 0.25 * rnd(i + 7)})`; c.beginPath(); c.arc(x, y, 1.5 + d * 2.2, 0, 7); c.fill(); }
}
function blasen(x, y, t, n, s = 1, h = 700) { for (let i = 0; i < n; i++) { const p = (t * (0.22 + rnd(i) * 0.2) + rnd(i + 30)) % 1, r = (5 + rnd(i + 3) * 15) * s * (0.5 + p); const bx = x + Math.sin(p * 9 + i * 2) * 26 * s + (rnd(i + 8) - 0.5) * 110 * s, by = y - p * h; c.globalAlpha = Math.sin(p * 3.14) * 0.8; c.lineWidth = 3 * s; c.strokeStyle = "#b9e6ef"; c.fillStyle = "rgba(150,220,235,.14)"; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(bx - r * 0.35, by - r * 0.35, r * 0.22, 0, 7); c.fillStyle = "#e9fbff"; c.fill(); } c.globalAlpha = 1; }
function schwarm(t, x, y, n, s, dir, seed = 0, a = 1) { for (let i = 0; i < n; i++) { const px = x + (rnd(i + seed) - 0.5) * 420 * s, py = y + (rnd(i + seed + 40) - 0.5) * 200 * s + Math.sin(t * 3 + i) * 7, l = (17 + rnd(i + 5) * 14) * s, w = Math.sin(t * 15 + i * 2) * 5 * s; c.fillStyle = `rgba(6,22,34,${a})`; c.beginPath(); c.ellipse(px, py, l, l * 0.34, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(px - dir * l * 0.8, py); c.lineTo(px - dir * l * 1.6, py - l * 0.42 + w); c.lineTo(px - dir * l * 1.6, py + l * 0.42 + w); c.fill(); } }

// ---------- Der große Fisch: u läuft vom Schwanz (0) zur Schnauze (1)
const TOP = [[0, .012], [.06, .016], [.16, .04], [.3, .088], [.48, .135], [.64, .15], [.78, .135], [.9, .092], [.97, .045], [1, .008]];
const BOT = [[0, .012], [.06, .018], [.16, .05], [.3, .11], [.48, .168], [.64, .19], [.78, .17], [.9, .118], [.97, .055], [1, .01]];
const prof = (P, u) => { for (let i = 1; i < P.length; i++) if (u <= P[i][0]) return lerp(P[i - 1][1], P[i][1], io((u - P[i - 1][0]) / (P[i][0] - P[i - 1][0])) * 0.5 + 0.5 * (u - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
function fisch(t, o) {
  const { x, y, L, rot = 0, flip = 1, mund = 0, licht = 0, auge = 1, xray = 0, hell = 0 } = o;
  const bend = (u) => Math.sin(t * 1.7 - u * 3.4) * L * 0.075 * Math.pow(1 - u, 1.6) * (o.swim ?? 1);
  const P = (u, v) => [(u - 0.5) * L, v * L * (v === 0 ? 0 : 1) + bend(u)];
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(flip, 1);
  const lw = Math.max(1.2, L * 0.0052), INK = "#04101b", HU = 0.735, hy = 0.045;
  const cTop = mix("#2f6178", "#7fa9b5", hell), cBot = mix("#163a50", "#4d7c8c", hell), cBauch = mix("#6d98a5", "#c9dedd", hell);
  // Schwanzflosse
  const f = Math.sin(t * 1.7 + 0.5) * 0.35, sx = P(0.03, 0); c.save(); c.translate(...sx); c.rotate(f * 0.5);
  path([[L * .02, 0], [-L * .03, -L * .012], [-L * .1, -L * .085], [-L * .165, -L * .135], [-L * .15, -L * .07], [-L * .115, 0], [-L * .15, L * .07], [-L * .165, L * .135], [-L * .1, L * .085], [-L * .03, L * .012], [L * .02, 0]], true); c.fillStyle = cBot; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.restore();
  const N = 34, up = [], low = [];
  for (let i = 0; i <= N; i++) { const u = i / N; up.push(P(u, -prof(TOP, u))); if (u <= HU) low.push(P(u, prof(BOT, u))); }
  const hinge = P(HU, hy), nose = P(1, 0.006), maul = [nose, P(.94, .018), P(.86, .03), hinge];
  // Maulhöhle und Unterkiefer
  const g = c.createLinearGradient(0, -L * .15, 0, L * .19); g.addColorStop(0, cTop); g.addColorStop(.5, cBot); g.addColorStop(.8, mix("#3b6a7d", "#9dbfc4", hell)); g.addColorStop(1, cBauch);
  const a = mund * 0.62, rotJ = (q) => { const dx = q[0] - hinge[0], dy = q[1] - hinge[1]; return [hinge[0] + dx * Math.cos(a) - dy * Math.sin(a), hinge[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const kTop = [hinge, P(.86, .034), P(.94, .022), P(.995, .012)].map(rotJ), kBot = []; for (let u = 1; u >= HU; u -= 0.03) kBot.push(rotJ(P(u, prof(BOT, u) + 0.004)));
  if (mund > 0.02) { c.beginPath(); [...maul.slice().reverse(), ...kTop.slice().reverse()].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fillStyle = "#14060c"; c.fill(); }
  const kiefer = [...kTop, ...kBot, P(HU - 0.03, prof(BOT, HU - .03))]; path(kiefer, true); c.fillStyle = g; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; path([...kTop, ...kBot]); c.stroke();
  // Körper
  const koerper = [...up, ...maul, ...low.slice().reverse()]; path(koerper, true); c.fillStyle = g; c.fill(); c.save(); c.clip();
  c.lineWidth = lw * .6; c.strokeStyle = rgba("#0b2636", .55); for (let k = 0; k < 6; k++) { const q = []; for (let u = .34; u <= HU + .02; u += .05) q.push(P(u, prof(BOT, u) * (0.5 + k * 0.095))); path(q); c.stroke(); }
  for (let i = 0; i < 46; i++) { const u = .2 + rnd(i) * .72, v = -prof(TOP, u) * (.15 + rnd(i + 60) * .8), q = P(u, v); c.fillStyle = rgba("#bfe0e4", .1 + .16 * rnd(i + 9)); c.beginPath(); c.arc(q[0], q[1], L * (.0016 + rnd(i + 4) * .0042), 0, 7); c.fill(); }
  c.lineWidth = lw * 1.6; c.strokeStyle = rgba("#a9dbe4", .33); path(up.map(([a, b]) => [a, b + lw * 1.7])); c.stroke();
  if (xray > 0) { // Blick in den Bauch
    c.globalAlpha = xray; c.fillStyle = "#12060b"; c.fillRect(-L, -L, 2 * L, 2 * L);
    for (let k = 0; k < 15; k++) { const u = .2 + k * .042; path([P(u + .015, -prof(TOP, u)), P(u - .012, -prof(TOP, u) * .45), P(u - .017, .02), P(u - .01, prof(BOT, u) * .6), P(u + .015, prof(BOT, u))]); c.lineWidth = L * .0125; c.strokeStyle = "#35141b"; c.stroke(); c.lineWidth = L * .004; c.strokeStyle = "#5b2829"; c.stroke(); }
    c.fillStyle = "#1e0b12"; path([P(.16, .2), P(.2, .1), P(.4, .135), P(.6, .15), P(.8, .12), P(.84, .2)], true); c.fill(); c.globalAlpha = 1; }
  if (licht > 0) { const q = P(.52, .055); glow(q[0], q[1], L * .2, "#ffb347", licht * .95); glow(q[0], q[1], L * .065, "#ffe9b0", licht); }
  c.restore(); c.lineWidth = lw; c.strokeStyle = INK; path([...up, nose]); c.stroke(); path(low); c.stroke();
  c.lineWidth = lw * 1.1; c.lineCap = "round"; path([...maul, P(HU - .012, hy + .018)]); c.stroke();
  if (auge && xray < .9) { c.globalAlpha = 1 - xray; const q = P(.765, -.012); c.beginPath(); c.ellipse(q[0], q[1], L * .0155, L * .0135, 0, 0, 7); c.fillStyle = "#e8e2c8"; c.fill(); c.lineWidth = lw * .9; c.stroke(); c.beginPath(); c.arc(q[0] + L * .003, q[1] + L * .001, L * .0085, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(q[0] + L * .006, q[1] - L * .003, L * .0025, 0, 7); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.arc(q[0], q[1] - L * .002, L * .021, 3.5, 5.9); c.lineWidth = lw; c.stroke(); c.globalAlpha = 1; }
  // Brustflosse
  const r = P(.6, .1), s = Math.sin(t * 1.3) * .16; c.save(); c.translate(...r); c.rotate(s); c.globalAlpha = 1 - xray * .97; path([[L * .035, -L * .01], [L * .0, L * .05], [-L * .07, L * .15], [-L * .125, L * .185], [-L * .105, L * .11], [-L * .055, L * .01], [L * .035, -L * .01]], true); c.fillStyle = cBot; c.fill(); c.lineWidth = lw; c.stroke(); c.restore();
  c.restore();
}

// ---------- Himmel, Wellen, Schiff
function sterne(t, h, a = 1, seed = 0) { for (let i = 0; i < 90; i++) { const x = rnd(i + seed) * W, y = rnd(i + seed + 200) * h, r = .9 + rnd(i + 7) * 2; c.fillStyle = `rgba(255,246,220,${a * (.35 + .5 * rnd(i + 3) + .15 * Math.sin(t * 2 + i * 3))})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
function mond(x, y, r) { glow(x, y, r * 5, "#dfe7ff", .3); c.save(); c.beginPath(); c.rect(x - r * 2, y - r * 2, r * 4, r * 4); c.arc(x + r * .42, y - r * .16, r * .84, 0, 7); c.clip("evenodd"); c.fillStyle = "#f4ecd2"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
const wy = (x, t, k, amp) => Math.sin(x * .0062 + t * (1 + k * .12) + k * 2.1) * amp + Math.sin(x * .0137 - t * 1.4 + k) * amp * .38;
function welle(y, t, k, amp, col, kante) { c.beginPath(); c.moveTo(-60, H + 20); for (let x = -60; x <= W + 60; x += 18) c.lineTo(x, y + wy(x, t, k, amp)); c.lineTo(W + 60, H + 20); c.fillStyle = col; c.fill(); c.beginPath(); for (let x = -60; x <= W + 60; x += 18) { const q = y + wy(x, t, k, amp); x < 0 ? c.moveTo(x, q) : c.lineTo(x, q); } c.lineWidth = 5; c.strokeStyle = kante; c.stroke(); }
function schiff(x, y, s, rot, t) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = c.lineCap = "round"; const I = "#0a0d16"; c.strokeStyle = I;
  c.lineWidth = 15; c.beginPath(); c.moveTo(10, -60); c.lineTo(10, -520); c.stroke(); c.lineWidth = 7; c.strokeStyle = "#5b3d2a"; c.stroke(); c.strokeStyle = I;
  const b = Math.sin(t * 1.4) * 12; path([[-170, -470], [-60, -500], [190, -478], [215 + b, -330], [180, -165], [20, -150], [-165, -175], [-130 + b, -320], [-170, -470]], true); c.fillStyle = "#cdb991"; c.fill(); c.lineWidth = 7; c.stroke();
  c.strokeStyle = "rgba(90,65,40,.4)"; c.lineWidth = 4; for (const q of [-395, -300, -225]) { path([[-140 + b, q], [20, q + 12], [195 + b, q]]); c.stroke(); }
  // volles Schiff: Kopf an Kopf, nur Umrisse
  for (let i = 0; i < 15; i++) { const px = -228 + i * 33 + j(i, 1), py = -98 - (i % 3) * 13 + Math.sin(t * 1.6 + i) * 3; c.fillStyle = ["#1b2233", "#222a3d", "#171d2c"][i % 3]; c.beginPath(); c.arc(px, py - 26, 17, 0, 7); c.fill(); c.beginPath(); c.ellipse(px, py + 20, 25, 34, 0, 0, 7); c.fill(); }
  path([[-300, -92], [-262, -58], [0, -48], [255, -60], [318, -120], [285, 10], [205, 76], [-195, 76], [-272, 20], [-300, -92]], true); c.fillStyle = "#6a4228"; c.fill(); c.lineWidth = 8; c.strokeStyle = I; c.stroke(); c.lineWidth = 4; c.strokeStyle = "rgba(20,10,6,.5)"; for (const q of [-18, 20, 52]) { path([[-268, q - 14], [0, q], [278, q - 20]]); c.stroke(); }
  for (const q of [-238, 262]) { c.strokeStyle = I; c.lineWidth = 6; c.beginPath(); c.moveTo(q, -70); c.lineTo(q, -150); c.stroke(); c.fillStyle = "#ffcf70"; c.fillRect(q - 12, -182, 24, 32); glow(q, -166, 150, "#ffb347", .6); }
  c.restore();
}

// ---------- Szenen
function s1(t, q, d) { // Fisch zieht vorbei, Licht im Bauch
  wasser(t, "#1d6076", "#062235", 1); schwarm(t, 830 - q * 75, 330, 24, 1, 1, 0, .75); schwarm(t, 200 + q * 95, 1130, 18, 1.2, 1, 90, .8);
  const k = clamp(q / d); fisch(t + 1, { x: lerp(190, 440, io(k)), y: 790 + Math.sin(t) * 12, L: lerp(1200, 1235, k), rot: -.05 + Math.sin(t * .8) * .015, licht: .55 + .45 * seg(t, A(5) + .3, A(5) + 1.2) + .1 * Math.sin(t * 5), xray: .0 }); blasen(960, 760, t, 9, 1, 700);
}
function s2(t, q) { // Name als Schrift über dem nächtlichen Meer
  c.fillStyle = vgrad(0, 1300, [[0, "#0b1030"], [.7, "#27306a"], [1, "#5a4a86"]]); c.fillRect(0, 0, W, H); sterne(t, 1050); mond(190, 470, 62); glow(540, 690, 560, "#f5b451", .3 * seg(q, 0, .6));
  for (let k = 0; k < 4; k++) welle(1060 + k * 75, t, k, 16 + k * 4, ["#1c2a55", "#16244a", "#101b3b", "#0a122a"][k], "rgba(160,180,230,.2)");
  const k = seg(q, .05, .6); c.save(); c.globalAlpha = k; c.textAlign = "center"; c.direction = "rtl"; c.font = '270px "Quran"'; c.shadowColor = GOLD; c.shadowBlur = 50; c.fillStyle = GOLD; c.fillText("يُونُس", 540, 800 - 20 * (1 - k)); c.direction = "ltr"; c.shadowBlur = 0; c.restore();
}
function s3(t, q, d) { // volles Schiff fährt von der Küste weg
  c.fillStyle = vgrad(0, 1150, [[0, "#0a0e2a"], [.6, "#232c5f"], [1, "#4c4478"]]); c.fillRect(0, 0, W, H); sterne(t, 900, 1, 300); mond(250, 400, 50, "#141a45"); const k = clamp(q / d), fx = -k * 210;
  c.save(); c.translate(fx, 0); c.fillStyle = "#0d1230"; path([[-40, 1010], [20, 880], [130, 835], [250, 870], [340, 905], [470, 985], [560, 1020], [-40, 1020]], true); c.fill(); for (let i = 0; i < 17; i++) { const x = 20 + rnd(i) * 380, y = 905 + rnd(i + 9) * 85; c.fillStyle = "#171d40"; c.fillRect(x - 15, y - 26, 34, 50); c.fillStyle = `rgba(255,196,96,${.55 + .3 * Math.sin(t * 3 + i)})`; c.fillRect(x - 4, y - 12, 9, 13); } c.restore();
  welle(990, t, 0, 13, "#1a2550", "rgba(150,170,230,.22)"); welle(1050, t, 1, 18, "#15204a", "rgba(150,170,230,.22)");
  const x = lerp(470, 640, io(k)), y = 1115 + wy(x, t, 2, 22); schiff(x, y, 1.12, Math.cos(x * .0062 + t * 1.24 + 4.2) * .06, t);
  welle(1165, t, 2, 24, "#0f1838", "rgba(170,190,240,.28)"); welle(1260, t, 3, 26, "#0a1128", "rgba(150,170,230,.2)");
}
function s4(t, q) { // Lose fallen auf die Planken, eines leuchtet
  const sw = Math.sin(t * 1.1) * .025; c.fillStyle = "#1c120c"; c.fillRect(0, 0, W, H); c.save(); c.translate(540, 800); c.rotate(sw); c.scale(1.12, 1.12); c.translate(-540, -800);
  for (let i = -1; i < 9; i++) { c.fillStyle = ["#4b3020", "#54371f", "#462b1b"][(i + 3) % 3]; c.fillRect(-100, i * 190, 1300, 184); c.strokeStyle = "rgba(20,10,5,.5)"; c.lineWidth = 4; for (let k = 0; k < 3; k++) { path([0, 1, 2, 3, 4, 5].map((n) => [-100 + n * 260, i * 190 + 40 + k * 50 + Math.sin(n * 2 + i * 3 + k) * 9])); c.stroke(); } }
  const tr = A(11) - A(10), pos = [[290, 560, -.5], [520, 500, .2], [770, 575, .6], [350, 830, .35], [790, 850, -.35], [560, 1010, -.15], [555, 750, .08]], hit = seg(q, tr + .15, tr + .55);
  pos.forEach(([x, y, r], i) => { const a = .05 + i * .16, k = clamp((q - a) / .34); if (k <= 0) return; const e = k * k, win = i === 6, h = (1 - e) * 560; c.save(); c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x + 8 + h * .1, y + 20 + h * .1, 78, 30, r, 0, 7); c.fill(); c.translate(x, y - h); c.rotate(r + (1 - e) * 4); c.scale(1 + (1 - e) * .5 + (win ? hit * .35 : 0), 1 + (1 - e) * .5 + (win ? hit * .35 : 0)); c.globalAlpha = win ? 1 : 1 - hit * .5;
    path([[-88, -24], [70, -30], [96, 0], [72, 28], [-88, 25], [-88, -24]], true); c.fillStyle = win ? mix("#c9a067", "#ffdf94", hit) : "#b98f58"; c.fill(); c.lineWidth = 7; c.lineJoin = "round"; c.strokeStyle = "#140b06"; c.stroke(); c.lineWidth = 6; c.strokeStyle = win ? mix("#6d4622", "#a35a00", hit) : "#6d4622"; if (win && hit > 0) { c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fillStyle = "#a35a00"; c.fill(); } else for (let m = 0; m < 1 + (i % 3); m++) { c.beginPath(); c.moveTo(-22 + m * 20, -12); c.lineTo(-22 + m * 20, 12); c.stroke(); } c.restore(); });
  c.restore(); glow(540, 740, 900, "#ffb04d", .2); c.fillStyle = `rgba(5,4,8,${.25 + hit * .32})`; c.fillRect(0, 0, W, H); if (hit) glow(555, 745, 420, "#ffc65a", hit * .75);
}
function s5(t, q, d) { // der Fisch kommt von unten
  wasser(t, "#1f6c86", "#041a2a", 1.2); c.fillStyle = "rgba(200,240,250,.25)"; c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, 250 + wy(x, t * 1.4, 1, 14)); c.lineTo(W + 20, -20); c.lineTo(-20, -20); c.fill();
  c.fillStyle = "#08131d"; path([[735, 205], [765, 290], [870, 322], [1010, 322], [1140, 285], [1180, 195], [735, 205]], true); c.fill();
  const k = clamp(q / d), ly = lerp(330, 760, io(clamp(q / 1.3))), lx = 540 + Math.sin(t * 1.5) * 16, z = seg(q, d - .75, d - .2);
  c.save(); c.translate(540, 800); c.scale(1 + z * 2.2, 1 + z * 2.2); c.translate(-540, -800);
  blasen(lx, ly + 40, t, 14, .8, 420); if (z < .5) { glow(lx, ly, 210, "#ffb347", .7); glow(lx, ly, 60, "#fff0c0", .95); }
  const up = Math.pow(clamp((q - .1) / (d - .6)), 1.5), y = lerp(2330, 1400, up), m = seg(q, .45, 1.2) * (1 - seg(q, d - .62, d - .3)); schwarm(t, 540 + (q * 320), 1050 - q * 90, 22, 1.1, 1, 40, .8);
  fisch(t * 1.5, { x: 470, y, L: 1560, rot: -1.5708, flip: 1, mund: m * 1.15, swim: 1.1 }); c.restore(); c.fillStyle = `rgba(2,3,7,${seg(q, d - .42, d - .1)})`; c.fillRect(0, 0, W, H);
}
// eine Welt: Nacht, Meer, Fisch; nur die Kamera bewegt sich
function welt(t, o) {
  const { z, cx = 0, cy = 0, fy = 0, rot = 0, licht = .6, tag = 0, strahl = 0 } = o, SEE = -1500; const Y = (y) => 790 + (y - cy) * z, X = (x) => 540 + (x - cx) * z;
  c.fillStyle = vgrad(Y(SEE), Y(1500), [[0, mix("#17506a", "#4fb0b4", tag)], [.45, mix("#072438", "#1c6f86", tag)], [1, mix("#020a14", "#0a3348", tag)]]); c.fillRect(0, 0, W, H);
  const sy = Y(SEE); if (sy > -60) { c.save(); c.beginPath(); c.moveTo(-10, -10); for (let x = -10; x <= W + 10; x += 15) c.lineTo(x, sy + wy(x, t, 1, 30 * z)); c.lineTo(W + 10, -10); c.closePath(); c.fillStyle = vgrad(sy - 1000 * z - 200, sy, [[0, mix("#090d2a", "#5a86b8", tag)], [1, mix("#2c3164", "#ffc38a", tag)]]); c.fill(); c.clip(); sterne(t, Math.max(50, sy), 1 - tag, 500); if (tag < .6) { c.globalAlpha = 1 - tag * 1.6; mond(X(480), sy - 125, 34, "#151a44"); c.globalAlpha = 1; } else glow(540, sy, 520, "#fff0c0", tag * .8); c.restore(); c.beginPath(); for (let x = -10; x <= W + 10; x += 15) c.lineTo(x, sy + wy(x, t, 1, 30 * z)); c.lineWidth = 6; c.strokeStyle = "rgba(200,230,240,.5)"; c.stroke(); }
  for (let i = 0; i < 55; i++) { const x = X((rnd(i) - .5) * 2700 / Math.max(.4, Math.min(1, z))), y = Y(-1400 + rnd(i + 70) * 3800 + Math.sin(t + i) * 20); if (y > sy + 20) { c.fillStyle = `rgba(180,220,235,${.12 + rnd(i + 5) * .25})`; c.beginPath(); c.arc(x, y, 1.5 + rnd(i) * 2.4, 0, 7); c.fill(); } }
  if (strahl > 0) { const x0 = X(22), y0 = Y(fy + 50), y1 = -60, top = lerp(y0, y1, strahl); c.save(); c.globalCompositeOperation = "screen"; const g = c.createLinearGradient(x0 - 70, 0, x0 + 70, 0); g.addColorStop(0, "rgba(245,190,80,0)"); g.addColorStop(.5, "rgba(255,215,130,.75)"); g.addColorStop(1, "rgba(245,190,80,0)"); c.fillStyle = g; c.fillRect(x0 - 70, top, 140, y0 - top); for (let i = 0; i < 34; i++) { const p = (t * .55 + rnd(i)) % 1, y = lerp(y0, top, p); glow(x0 + Math.sin(p * 11 + i) * 34, y, 20, "#ffe2a0", .95 * Math.sin(p * 3.14)); } c.restore(); glow(x0, top, 260, "#ffd58a", .7 * strahl); }
  const xr = seg(z, 1.6, 4.2); fisch(t, { x: X(0), y: Y(fy), L: 1100 * z, rot, licht, xray: xr, swim: lerp(1, .12, xr), hell: tag * .8 });
}
function s6(t, q, d) { const k = io(clamp(q / (d * .93))); welt(t, { z: Math.exp(lerp(Math.log(8.5), Math.log(.43), k)), cx: lerp(22, 0, k), cy: lerp(55, 0, k), licht: lerp(.1, .55, k * k) + .03 * Math.sin(t * 3) }); }
function anfang(t, q, d) { const k = io(clamp((t - 1.2) / (A(4) + .9 - 1.2))); welt(t, { z: Math.exp(lerp(Math.log(8.5), Math.log(.72), k)) * (1 - .012 * t), cx: lerp(22, 0, k), cy: lerp(55, -90, k), licht: lerp(.1, .75, k) + .04 * Math.sin(t * 3) }); c.fillStyle = `rgba(2,1,5,${.5 * (1 - k)})`; c.fillRect(0, 0, W, H); }
function tief(t, q, d) { const k = io(clamp(q / d)); welt(t, { z: lerp(1.15, .3, k), cy: lerp(20, 260, k), fy: lerp(0, 420, k), licht: lerp(.9, .6, k) }); c.fillStyle = `rgba(1,4,10,${.15 + .4 * k})`; c.fillRect(0, 0, W, H); }
function spuren(t, q, d) { // nur Fußspuren, die vom Ort wegführen: der Prophet wird nicht gezeigt
  c.fillStyle = vgrad(0, 800, [[0, "#0a0e2a"], [.6, "#2a2f66"], [1, "#64507f"]]); c.fillRect(0, 0, W, H); sterne(t, 620, 1, 640); mond(215, 430, 54); glow(600, 740, 520, "#ffb04d", .3);
  c.fillStyle = "#141a3c"; path([[-20, 790], [150, 700], [380, 745], [640, 690], [860, 740], [1100, 700], [1350, 700], [1350, 900], [-20, 900]], true); c.fill();
  for (let i = 0; i < 26; i++) { const x = 250 + rnd(i) * 620, h = 46 + rnd(i + 5) * 80, w = 44 + rnd(i + 8) * 44, y = 835 - rnd(i + 2) * 40; c.fillStyle = ["#1d2349", "#232a55", "#191f42"][i % 3]; c.fillRect(x - w / 2, y - h, w, h + 40); c.fillStyle = `rgba(255,198,100,${.6 + .3 * Math.sin(t * 3 + i * 2)})`; c.fillRect(x - 6, y - h * .62, 12, 18); if (i % 3 === 0) c.fillRect(x + 10, y - h * .62, 9, 15); }
  const wind = t * 34; c.fillStyle = vgrad(840, 1450, [[0, "#6d5a70"], [1, "#3a2f4a"]]); path([[-20, 865], [220, 845], [520, 872], [800, 848], [1100, 868], [1350, 868], [1350, H], [-20, H], [-20, 865]], true); c.fill();
  c.strokeStyle = "rgba(255,225,190,.09)"; c.lineWidth = 5; for (let k = 0; k < 9; k++) { const y = 915 + k * 52; path([0, 1, 2, 3, 4, 5, 6].map((n) => [-40 + n * 195, y + Math.sin(n * 1.7 + k * 2) * 15])); c.stroke(); }
  const n = 13; for (let i = 0; i < n; i++) { const k = clamp((q - .15 - i * .25) / .16); if (!k) continue; const p = i / (n - 1), y = 885 + Math.pow(p, 1.25) * 430, sz = lerp(.3, 1.25, p), x = lerp(575, 455, p) + Math.sin(p * 4) * 45 + (i % 2 ? 1 : -1) * 34 * sz; c.save(); c.translate(x, y); c.rotate(Math.PI + .14 + (i % 2 ? -.1 : .1)); c.scale(sz, sz * .72); c.globalAlpha = k; for (const [dx, dy, col] of [[3, -5, "rgba(255,225,190,.2)"], [0, 0, "#1f1830"]]) { c.fillStyle = col; c.beginPath(); c.ellipse(dx, -16 + dy, 19, 29, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(dx, 30 + dy, 14, 17, 0, 0, 7); c.fill(); } c.restore(); }
  for (let i = 0; i < 46; i++) { const x = ((rnd(i) * 1200 + wind * (3 + rnd(i + 3) * 5)) % 1200) - 60, y = 870 + rnd(i + 33) * 440; c.fillStyle = `rgba(255,225,190,${.1 + rnd(i + 4) * .2})`; c.fillRect(x, y, 16 + rnd(i) * 26, 2.4); }
}
function vers(t, q, d) { // derselbe Vers, zweiter Teil: das Versprechen
  const k = seg(t, A(29) - .2, A(29) + 1.3); c.fillStyle = vgrad(0, 1250, [[0, mix("#070b24", "#34589a", k)], [.7, mix("#1e2659", "#eda584", k)], [1, mix("#433a72", "#ffdc9c", k)]]); c.fillRect(0, 0, W, H); sterne(t, 1000, 1 - k * .8, 210); glow(540, 1030, 420 + 480 * k, "#ffd791", .25 + .65 * k);
  for (let i = 0; i < 4; i++) welle(1075 + i * 72, t, i, 14 + i * 4, [mix("#1b2853", "#b9788a", k), mix("#16234a", "#8f6184", k), mix("#101a3b", "#5f4a78", k), mix("#0a122a", "#3a3564", k)][i], rgba("#ffe2b0", .18 + .3 * k));
  const z = (s, y, size, a, f) => { const p = seg(t, a, a + .9); if (p <= 0) return; c.save(); c.textAlign = "center"; c.direction = "rtl"; c.font = `${size}px "Quran"`; c.globalAlpha = p * f; c.lineJoin = "round"; c.shadowColor = "rgba(20,10,40,.9)"; c.shadowBlur = 26; c.lineWidth = 9; c.strokeStyle = "#3a2148"; c.strokeText(s, 540, y + 22 * (1 - p)); c.shadowBlur = 0; c.fillStyle = "#fff6da"; c.fillText(s, 540, y + 22 * (1 - p)); c.restore(); };
  const w = seg(t, A(27), A(29)); glow(540, 700, 260 + 240 * w, "#ffcf7a", .18 + .3 * w); for (let i = 0; i < 46; i++) { const p = (t * (.1 + .08 * rnd(i + 2)) + rnd(i)) % 1; if (rnd(i + 70) < .25 + w) glow(540 + (rnd(i + 4) - .5) * (900 - 420 * p), 1120 - p * 760, 10 + 16 * rnd(i + 6), "#ffdf9a", .95 * Math.sin(p * 3.14)); }
  z(K.antwort, 730 - 40 * w, 126 + 8 * w, A(27) + .1, clamp(1 - k * 2.2)); z(K.versprechen, 740, 118, A(29) + .25, 1); }
function s7(t, q, d) { welt(t, { z: .43, licht: .75 + .25 * Math.sin(t * 4), strahl: seg(q, .1, 1.25) }); }
function s8(t, q, d) { const hell = (seg(t, A(14), A(14) + 1) + seg(t, A(15), A(15) + .6) + seg(t, A(16), A(16) + 1)) / 3; welt(t, { z: lerp(5.2, 6.4, q / d), cx: 22, cy: 75, licht: .35 + .5 * hell + .05 * Math.sin(t * 3) }); glow(540, 800, 900, "#ff9a3c", .1 + .22 * hell); c.fillStyle = `rgba(6,3,8,${.5 - .15 * hell})`; c.fillRect(0, 0, W, H);
  const zeig = (s, y, size, i, aus) => { const a = A(i) - .15, k = seg(t, a, a + .8); if (k <= 0) return; c.save(); c.textAlign = "center"; c.direction = "rtl"; c.font = `${size}px "Quran"`; c.globalAlpha = k; c.shadowColor = "#ff9d2e"; c.shadowBlur = 38; c.fillStyle = "#ffdf95"; c.fillText(s, 540, y + 24 * (1 - k)); c.restore(); };
  zeig(K.dua[0], 640, 124, 14); zeig(K.dua[1], 845, 124, 15); zeig(K.dua[2], 1050, 104, 16); }
function s9(t, q, d) { const k = io(clamp(q / d)); welt(t, { z: lerp(.5, .78, k), cy: lerp(120, -830, k), fy: lerp(0, -1010, k), rot: -.42 * Math.sin(k * 3.14) - .1, licht: .9, tag: seg(q, .3, d * .9) });
  const a = A(20) - .1, b = seg(t, a, a + .7); if (b > 0) { c.save(); c.globalAlpha = b; c.textAlign = "center"; c.direction = "rtl"; c.font = '124px "Quran"'; c.lineJoin = "round"; c.lineWidth = 20; c.strokeStyle = "rgba(4,24,38,.55)"; c.strokeText(K.antwort, 540, 1180); c.fillStyle = "#fff0c4"; c.fillText(K.antwort, 540, 1180); c.restore(); } }
function blatt(x, y, s, r, col) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); path([[0, 0], [-34, -30], [-78, -36], [-88, -84], [-58, -112], [-52, -148], [0, -160], [52, -148], [58, -112], [88, -84], [78, -36], [34, -30], [0, 0]], true); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = "#12301f"; c.lineJoin = "round"; c.stroke(); c.lineWidth = 4; c.strokeStyle = "rgba(18,48,31,.55)"; for (const a of [0, -58, 58]) { c.beginPath(); c.moveTo(0, -8); c.lineTo(a, -118 + Math.abs(a) * .5); c.stroke(); } c.restore(); }
function s10(t, q, d) { // kahler Strand, dann die Pflanze (Koran 37:145-146)
  c.fillStyle = vgrad(0, 900, [[0, "#5b86b5"], [.55, "#f0b79a"], [1, "#ffd9a0"]]); c.fillRect(0, 0, W, H); glow(300, 800, 620, "#fff2c4", .85); c.fillStyle = "#fff6d8"; c.beginPath(); c.arc(300, 800, 74, 0, 7); c.fill();
  c.fillStyle = vgrad(800, 1000, [[0, "#6fb2b8"], [1, "#2e7c92"]]); c.fillRect(0, 800, W, 260); for (let i = 0; i < 22; i++) { const y = 812 + i * 8, x = 300 + (rnd(i) - .5) * (80 + i * 26) + Math.sin(t * 2 + i) * 9; c.fillStyle = "rgba(255,245,210,.55)"; c.fillRect(x - 20 - i, y, 40 + i * 2, 4); }
  const w = Math.sin(t * .9) * 18; c.fillStyle = "#e9f6f2"; path([[-20, 960 + w], [200, 985 + w], [480, 968 + w], [760, 992 + w], [1100, 965 + w], [1300, 965 + w], [1300, 1100], [-20, 1100], [-20, 960 + w]], true); c.fill(); c.fillStyle = vgrad(980, 1500, [[0, "#e5bd84"], [1, "#8a5f3c"]]); path([[-20, 1005 + w * .6], [200, 1022 + w * .6], [480, 1000 + w * .6], [760, 1018 + w * .6], [1100, 990 + w * .6], [1300, 990 + w * .6], [1300, H], [-20, H], [-20, 1005 + w * .6]], true); c.fill();
  for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(110,70,40,.28)"; c.beginPath(); c.ellipse(rnd(i) * W, 1060 + rnd(i + 8) * 330, 8, 3, 0, 0, 7); c.fill(); }
  const fl = clamp(q / 1.9); if (fl < 1) { c.save(); c.beginPath(); c.rect(0, 0, W, 868); c.clip(); c.translate(770, 800 + fl * fl * 200); c.rotate(Math.sin(t * 2) * .08); path([[-16, 70], [-12, 10], [-50, -38], [-128, -62], [-82, -12], [-22, 30], [0, 22], [22, 30], [82, -12], [128, -62], [50, -38], [12, 10], [16, 70]], true); c.fillStyle = "#1d4a5e"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#04101b"; c.lineJoin = "round"; c.stroke(); c.restore(); }
  glow(600, 1120, 300, "#ffd27a", .5 + .12 * Math.sin(t * 3)); glow(600, 1120, 80, "#fff3cf", .8); // Licht = Bittgebet, keine Person
  const q0 = A(23) - A(21), g = clamp((q - q0 - .1) / 2.0); c.fillStyle = `rgba(70,35,20,${.3 * g})`; c.beginPath(); c.ellipse(600, 1190, 330 * g, 42, 0, 0, 7); c.fill();
  const st = (u) => [820 - 520 * Math.pow(u, 1.5) + Math.sin(u * 9) * 20, 1190 - 600 * Math.sin(Math.min(1, u * 1.12) * 1.75)]; if (g > 0) { const p = []; for (let u = 0; u <= g; u += .03) p.push(st(u)); if (p.length > 1) { path(p); c.lineCap = "round"; c.lineWidth = 27; c.strokeStyle = "#12301f"; c.stroke(); c.lineWidth = 14; c.strokeStyle = "#5c9444"; c.stroke(); }
    const sz = (u) => { const k = clamp((g - u) / .16); return k <= 0 ? 0 : (1 + .5 * Math.sin(k * 3.14) * (1 - k)) * k; };
    [[.2, .9, .9], [.3, 1, -1.2], [.42, 1.25, .8], [.5, 1.2, -1], [.6, 1.45, .25], [.68, 1.4, -.9], [.76, 1.45, .5], [.84, 1.3, -.5], [.91, 1.2, -1.4], [.95, 1.0, -2.1]].forEach(([u, s, r], i) => { const k = sz(u); if (k) blatt(...st(u), s * k * 1.05, r + Math.sin(t * 1.5 + i) * .05, ["#6bab4d", "#5a9a45", "#7dbb58"][i % 3]); });
    [[.47, 30], [.72, 20]].forEach(([u, dx], i) => { const k = sz(u + .05); if (!k) return; const [x, y] = st(u); c.save(); c.translate(x + dx, y + 105 * k); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 54, 62, 0, 0, 7); c.fillStyle = "#eda33b"; c.fill(); c.lineWidth = 7; c.strokeStyle = "#4a2508"; c.stroke(); c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 24, 62, 0, 0, 7); c.stroke(); c.lineWidth = 12; c.strokeStyle = "#3f6b2e"; c.beginPath(); c.moveTo(0, -60); c.lineTo(3, -90); c.stroke(); c.restore(); }); }
}
function s11(t, q, d) { // das Volk: Umrisse von hinten, Licht für Licht
  const hell = seg(t, A(26) - .2, A(26) + .9); c.fillStyle = vgrad(0, 1000, [[0, mix("#151a40", "#6a8fc0", hell)], [.6, mix("#3c3566", "#f3a884", hell)], [1, mix("#73507a", "#ffdc9a", hell)]]); c.fillRect(0, 0, W, H); sterne(t, 600, 1 - hell, 800); glow(540, 800, 300 + 600 * hell, "#ffe2a0", .25 + .7 * hell); c.fillStyle = mix("#1a1c3c", "#7d5a6e", hell); path([[-20, 830], [180, 760], [420, 800], [640, 745], [880, 795], [1100, 755], [1100, 1100], [-20, 1100], [-20, 830]], true); c.fill();
  const t2 = t - A(25); c.fillStyle = mix("#15183a", "#4d3654", hell * .9); c.fillRect(0, 815, W, 1100); for (let r = 0; r < 17; r++) { const p = r / 16, y = lerp(805, 1330, Math.pow(p, 1.5)), s = lerp(.13, 1.15, Math.pow(p, 1.35)), n = Math.ceil(W / (88 * s)) + 2; for (let i = 0; i < n; i++) { const id = r * 97 + i, x = (i - .5) * 88 * s + (r % 2) * 44 * s + (rnd(id) - .5) * 26 * s, yy = y + (rnd(id + 5) - .5) * 24 * s, on = clamp((t2 - (1 - p) * 1.25 - rnd(id + 3) * .5) * 4), kopf = 23 + rnd(id + 2) * 5; c.fillStyle = mix(["#23274d", "#1e2244", "#2a2b55"][id % 3], ["#5d3f58", "#4d3654", "#6c4657"][id % 3], hell * .9); c.beginPath(); c.ellipse(x, yy + 62 * s, 43 * s, 62 * s, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, yy - 8 * s, kopf * s, 0, 7); c.fill(); if (s > .5) { c.lineWidth = 3.5 * s; c.strokeStyle = "rgba(6,8,24,.55)"; c.beginPath(); c.arc(x, yy - 8 * s, kopf * s, 0, 7); c.stroke(); }
      if (on > 0 && rnd(id + 11) > .42) { const lx = x + 30 * s, ly = yy + 26 * s; if (s > .32) glow(lx, ly, 78 * s, "#ffb347", .8 * on); c.fillStyle = rgba("#ffe7a8", on); c.beginPath(); c.arc(lx, ly, Math.max(2, 8 * s), 0, 7); c.fill(); } } }
}
function s12(t, q) { // du: Zimmer bei Nacht, von hinten
  const h = seg(t, A(33) - .1, A(33) + 1.1); c.fillStyle = vgrad(0, 1300, [[0, "#0a0d1f"], [1, "#151a34"]]); c.fillRect(0, 0, W, H); c.fillStyle = "#0b0e1e"; c.fillRect(0, 1130, W, 800);
  c.save(); c.beginPath(); c.rect(330, 330, 420, 520); c.fillStyle = vgrad(330, 850, [[0, "#111a4a"], [1, "#35407e"]]); c.fill(); c.clip(); sterne(t, 850, 1, 40); mond(620, 450, 44, "#16205a"); c.restore(); c.lineWidth = 20; c.strokeStyle = "#262c4c"; c.strokeRect(330, 330, 420, 520); c.lineWidth = 11; c.beginPath(); c.moveTo(540, 330); c.lineTo(540, 850); c.moveTo(330, 575); c.lineTo(750, 575); c.stroke();
  c.save(); c.globalCompositeOperation = "screen"; c.fillStyle = "rgba(90,110,200,.13)"; c.beginPath(); c.moveTo(330, 850); c.lineTo(750, 850); c.lineTo(940, 1420); c.lineTo(140, 1420); c.fill(); c.restore();
  glow(540, 880, 240 + 560 * h, "#ffb55a", .12 + .68 * h); c.beginPath(); c.moveTo(250, 1215); c.lineTo(830, 1215); c.lineTo(930, 1335); c.lineTo(150, 1335); c.closePath(); c.fillStyle = "#5c2433"; c.fill(); c.lineWidth = 7; c.strokeStyle = GOLD; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1;
  const b = Math.sin(t * 1.6) * 4, I = "#070916"; c.lineJoin = c.lineCap = "round"; const fig = (col, lw) => { c.strokeStyle = I; c.fillStyle = col; path([[335, 1290], [350, 1190], [425, 1130], [420, 1010 + b], [455, 945 + b], [540, 925 + b], [625, 945 + b], [660, 1010 + b], [655, 1130], [730, 1190], [745, 1290], [540, 1312], [335, 1290]], true); c.fill(); c.lineWidth = lw; c.stroke(); c.beginPath(); c.arc(540, 862 + b, 76, 0, 7); c.fill(); c.stroke(); };
  for (const s of [-1, 1]) { path([[540 + s * 92, 985 + b], [540 + s * 172, 1035 + b], [540 + s * 166, 930 + b], [540 + s * 128, 872 + b]]); c.lineWidth = 62; c.strokeStyle = I; c.stroke(); c.lineWidth = 46; c.strokeStyle = "#2c3358"; c.stroke(); c.beginPath(); c.ellipse(540 + s * 124, 850 + b, 22, 34, s * .3, 0, 7); c.fillStyle = "#b98a66"; c.fill(); c.lineWidth = 7; c.strokeStyle = I; c.stroke(); }
  fig("#2c3358", 9); c.save(); c.beginPath(); c.arc(540, 862 + b, 76, 0, 7); c.fillStyle = "#1d1a24"; c.fill(); c.lineWidth = 8; c.strokeStyle = I; c.stroke(); c.restore(); c.lineWidth = 7; c.strokeStyle = rgba("#ffcf80", h * .9); c.beginPath(); c.arc(540, 862 + b, 79, 3.4, 6.05); c.stroke(); path([[424, 1000 + b], [457, 943 + b], [512, 925 + b]]); c.stroke(); path([[656, 1000 + b], [623, 943 + b], [568, 925 + b]]); c.stroke();
  for (let i = 0; i < 26; i++) { const p = (t * .2 + rnd(i)) % 1; glow(540 + (rnd(i + 4) - .5) * 420, 920 - p * 520, 15, "#ffdd94", h * Math.sin(p * 3.14)); }
}

// ---------- Ablauf: [Start, Szene, Quelle]
const S = [[0, anfang, "Koran 21:87 · 37:142"], [A(5) - .15, s1, "Koran 37:142–144"], [A(6) - .15, s2, "Koran 37:139"], [A(7) - .15, spuren, "Koran 21:87"], [A(9) - .15, s3, "Koran 37:140"], [A(10) - .15, s4, "Koran 37:141"], [A(12) - .2, s5, "Koran 37:142"], [A(13) - .3, s7, "Koran 21:87"], [A(14) - .15, s8, "Koran 21:87 · Übersetzung: Rowwad"], [A(17) - .15, tief, "Koran 37:143–144"], [A(19) - .15, s9, "Koran 21:88 · Übersetzung: Rowwad"], [A(21) - .15, s10, "Koran 37:145–146"], [A(24) - .15, s11, "Koran 37:147–148"], [A(27) - .15, vers, "Koran 21:88 · Übersetzung: Rowwad"], [A(30) - .15, s11, "Koran 21:88"], [A(32) - .15, s12, ""], [ENDE, null]];
window.SZENEN = S.map((s) => +s[0].toFixed(3));
const WICHTIG = /^(stockdunkel|Meer|Bauch|wirklich|Yunus|wütend|verließ|voll|gelost|Los|verschlingt|Finsternis|Dir|Gepriesen|Ungerechten|gepriesen|Auferstehung|erretteten|Krank|Pflanze|Zorn|Hunderttausend|glaubten|genau|erretten|Gläubigen|dunkel|Ihn)[.!?:,]*$/;
// Untertitel: kurze Häppchen, Umbruch nach höchstens ~17 Zeichen
const CAP = Z.flatMap((z, n) => { // gleichmäßig lange Häppchen, kein einzelnes Wort am Ende
  if (n === Z.length - 1) return []; const w = z.w, max = [14, 15, 16, 20, 29].includes(n) ? 25 : 20, len = (a, b) => w.slice(a, b).map((q) => q[0]).join(" ").length, best = [[0, []]];
  for (let b = 1; b <= w.length; b++) { best[b] = [1e9, []]; for (let a = 0; a < b; a++) { const l = len(a, b), k = best[a][0] + (l > max && b - a > 1 ? 1e5 : 0) + 150 + Math.pow(Math.max(0, 14 - l), 2) * 2 + (/[,.!?:]$/.test(w[b - 1][0]) ? -60 : 0); if (k < best[b][0]) best[b] = [k, [...best[a][1], [a, b]]]; } }
  const out = best[w.length][1].map(([a, b]) => w.slice(a, b)); return out.map((g, i) => ({ g, a: g[0][1] - (i ? 0 : .06), b: i < out.length - 1 ? out[i + 1][0][1] : z.b + .22 })); });
function schrift(teile, y, size, k = 1, font = '900 SZpx "Titel"') { c.save(); c.font = font.replace("SZ", size); let w = teile.reduce((s, p, i) => s + c.measureText(p[0] + (i < teile.length - 1 ? " " : "")).width, 0); const f = Math.min(1, 860 / w); c.translate(520, y); c.scale(f * k, f * k); c.lineJoin = "round"; for (const pass of [0, 1]) { let x = -w / 2; teile.forEach((p) => { if (pass) { c.fillStyle = p[1] ? GOLD : "#fff"; c.fillText(p[0], x, 0); } else { c.lineWidth = 24; c.strokeStyle = "#04060c"; c.strokeText(p[0], x, 0); } x += c.measureText(p[0] + " ").width; }); } c.restore(); }
function quelle(s, a) { if (!s || a <= 0) return; c.save(); c.globalAlpha = a * .92; c.font = '900 30px "Titel"'; const w = c.measureText(s).width + 48; c.fillStyle = "rgba(6,9,20,.62)"; c.beginPath(); c.roundRect(540 - w / 2, 246, w, 56, 28); c.fill(); c.lineWidth = 2; c.strokeStyle = rgba(GOLD, .6); c.stroke(); c.fillStyle = "#f4ead0"; c.textAlign = "center"; c.fillText(s, 540, 284); c.restore(); }
const korn = [0, 1, 2].map((q) => { const g = document.createElement("canvas"); g.width = 270; g.height = 480; const x = g.getContext("2d"), d = x.createImageData(270, 480); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = rnd(i * .13 + q * 977) * 255; d.data[i + 3] = 11; } x.putImageData(d, 0, 0); return g; });
function bild(i, T) { const t = Math.floor(T * 30 + .01) / 30; c.save(); S[i][1](t, t - S[i][0], S[i + 1][0] - S[i][0]); c.restore(); }
window.renderAt = (T) => {
  const f = Math.floor(clamp(T, 0, ENDE - .001) * 30 + .01); T = f / 30; boil = Math.floor(T * 8) % 97; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.direction = "ltr"; c.textAlign = "left"; c.shadowBlur = 0;
  const titel = f === 0; let i = 0; while (i < S.length - 2 && T >= S[i + 1][0]) i++;
  if (titel) { wasser(2, "#1d6076", "#062235", 1); schwarm(2, 760, 330, 24, 1, 1, 0, .75); fisch(2.2, { x: 440, y: 800, L: 1235, rot: -.05, licht: 1 }); blasen(940, 740, 2, 9); }
  else bild(i, T);
  c.fillStyle = vgrad(1120, 1500, [[0, "rgba(3,5,11,0)"], [.75, "rgba(3,5,11,.9)"], [1, "rgba(3,5,11,1)"]]); c.fillRect(0, 1120, W, 800); c.fillStyle = vgrad(0, 330, [[0, "rgba(3,5,11,.55)"], [1, "rgba(3,5,11,0)"]]); c.fillRect(0, 0, W, 330);
  c.drawImage(korn[Math.floor(T * 8) % 3], 0, 0, W, H);
  if (titel) { schrift([["VERSCHLUCKT."]], 1320, 122); schrift([["UND GERETTET.", 1]], 1448, 122); return; }
  quelle(S[i][2], seg(T, S[i][0] + .1, S[i][0] + .4) * (1 - seg(T, S[i + 1][0] - .2, S[i + 1][0])));
  for (const h of CAP) if (T >= h.a && T < h.b) schrift(h.g.map(([w]) => [w, WICHTIG.test(w)]), 1405, h.g.length > 3 ? 84 : 96, lerp(.86, 1, io(clamp((T - h.a) / .12))));
  const e = A(34); if (T > e - .05) { schrift([["Wofür"], ["betest", 1]], 1345, 118, lerp(.85, 1, seg(T, e - .05, e + .15))); if (T > Z[34].w[2][1]) schrift([["du"], ["heute?"]], 1470, 118); }
};
})();
