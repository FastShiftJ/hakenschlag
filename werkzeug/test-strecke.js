// node werkzeug/test-strecke.js [ersterSeed] [anzahl] [haken]   Baut Endlosstrecken und lässt den Bot hindurchfliegen.
const K = require('./kern.js'), [a, n, H] = [1, 8, 90].map((v, i) => +process.argv[2 + i] || v);
let fehler = 0, botTode = 0, haken = 0, bau = 0, max = 0, enge = 0, zurueck = 0, t0 = performance.now(); const arten = {}, hind = {};
for (let sd = a; sd < a + n && performance.now() - t0 < 40000; sd++) {
  const w = K.neueWelt(sd * 7919); let t = performance.now(), l = 1, schritte = 0;
  while (w.haken.length < H) {
    w.bau.next(); if (++schritte > H * 9000) { console.log('BAU HÄNGT', sd, w.haken.length); fehler++; break; }
    if (w.haken.length > l) { const e = performance.now() - t; bau += e; max = Math.max(max, e); t = performance.now(); l = w.haken.length; }
  }
  for (const h of w.haken) arten[h.art || 'normal'] = (arten[h.art || 'normal'] || 0) + 1;
  for (const o of w.hind) hind[o.art] = (hind[o.art] || 0) + 1;
  zurueck += w.zurueck || 0;
  let geschafft = false;
  for (const warten of [0, .4]) {
    w.t = 0; for (const h of w.haken) if (h.art === 'beweg') h.env = 1;
    const e = K.fliege(w, warten, K.zufall(sd)); if (!e.ok) { botTode++; console.log('Bot-Tod Seed', sd, JSON.stringify(e)); } else { geschafft = true; haken += H - 1; enge += e.enge; }
  }
  if (!geschafft) { fehler++; console.log('NICHT GESCHAFFT', sd); }
}
console.log(JSON.stringify({fehler, botTode, geflogeneHaken: haken, zweiterAnlauf: enge, bauMs: +(bau / (n * H)).toFixed(1), bauMaxMs: Math.round(max), zurueck, arten, hind}));
process.exitCode = fehler ? 1 : 0;
