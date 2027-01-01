// Testbilder aus einem Projekt: node testbilder.js <projektordner> <ziel.png> 0,1.5,3 [maßstab]
// Das Projekt braucht window.renderAt(t), <canvas id="buehne"> und window.__hf.buildReady.schrift.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
(async () => {
  const [, , projekt, ziel, zeiten, mass] = process.argv, ts = zeiten.split(",").map(Number), sc = +(mass || 0.33);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => console.log("FEHLER", e.message));
  await p.goto("file://" + path.resolve(projekt, "index.html")); await p.evaluate(() => window.__hf.buildReady.schrift);
  const url = await p.evaluate(([ts, sc]) => { const n = Math.min(6, ts.length), w = 1080 * sc, h = 1920 * sc, o = document.createElement("canvas"); o.width = w * n; o.height = h * Math.ceil(ts.length / n); const x = o.getContext("2d"); ts.forEach((t, i) => { window.renderAt(t); x.drawImage(document.getElementById("buehne"), (i % n) * w, Math.floor(i / n) * h, w, h); x.fillStyle = "#0f0"; x.font = "22px sans-serif"; x.fillText(t, (i % n) * w + 8, Math.floor(i / n) * h + 24); }); return o.toDataURL("image/png"); }, [ts, sc]);
  fs.writeFileSync(ziel, Buffer.from(url.split(",")[1], "base64")); await b.close();
})();
