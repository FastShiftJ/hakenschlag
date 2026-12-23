// Lädt Physik und Weltbau aus index.html, damit Tests exakt den Code des Spiels prüfen.
const fs = require('fs'), path = require('path');
const text = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const kern = text.split('/*KERN-ANFANG')[1].split('/*KERN-ENDE*/')[0].replace(/^.*\n/, '');
const K = new Function(kern + ';return {DT,LAVA,R,METER,START,BRUCH,kopie,schritt,treffer,einhaengen,loslassen,hakenTakt,weltTakt,fenster,neueWelt,baueBis,naechsterHaken,zufall,thema,typLevel:typeof ladeLevel==="function"?ladeLevel:null,LEVEL:typeof LEVEL!=="undefined"?LEVEL:null}')();

/* Unabhängiger Spieler: plant an jedem Haken aus seinem echten Zustand heraus und fliegt in der echten Welt
   (mit laufenden Drohnen, Zapfen und beweglichen Haken). warten = Anteil der Haken, an denen er erst trödelt. */
K.fliege = (w, warten = 0, z = Math.random, bis = w.haken.length - 1) => {
  const s = K.kopie(K.START); let i = 0, enge = 0;
  const aus = grund => ({ok: false, i, grund, art: w.haken[i].art, thema: K.thema(w, s.x)});
  while (i < bis) {
    const a = w.haken[i], b = w.haken[i + 1];
    if (K.naechsterHaken(w, s) !== a) return aus('falsches Ziel');
    K.einhaengen(s, a);
    let n = 0; const troedel = a.art !== 'broeckel' && z() < warten ? 60 + z() * 500 | 0 : 0;
    for (; n < troedel; n++) { const t = K.weltTakt(w, s, a); if (t) return aus('Hängen ' + t); }
    let plan = null;
    for (let versuch = 0; versuch < 8 && !plan; versuch++) {
      // Vorausschau auf den nächsten Vorwärtsschwung
      const q = K.kopie(s), h = {...a}, bahn = []; let m = 0, war = false;
      const grenze = a.art === 'broeckel' ? K.BRUCH - n - 2 : 700;
      while (m < grenze) {
        m++; if (h.art === 'beweg') K.hakenTakt(h, w.t + m, true); K.schritt(q, h);
        if (K.treffer(w, q, 1)) break;
        const auf = q.x > h.x && q.vx > 0; if (auf && m % 2 === 0) bahn.push({n: m, s: K.kopie(q)}); if (war && !auf) break; war = auf;
      }
      const g = K.fenster(w, bahn, b, a); let e; do e = g.next(); while (!e.done);
      if (e.value.length) plan = e.value[e.value.length >> 1];
      else { if (a.art === 'broeckel') return aus('kein Weg vor dem Bruch'); enge++; for (let k = 0; k < m; k++) { const t = K.weltTakt(w, s, a); if (t) return aus('Schwung ' + t); } }
    }
    if (!plan) return aus('kein Weg');
    for (let k = 0; k < plan.n; k++) { const t = K.weltTakt(w, s, a); if (t) return aus('Halten ' + t); }
    K.loslassen(s, a);
    for (let k = 0; k < plan.g.k; k++) { const t = K.weltTakt(w, s, null); if (t) return aus('Flug ' + t); }
    i++;
  }
  // bis zur Ziellinie am letzten Haken
  const l = w.haken[i]; K.einhaengen(s, l);
  for (let k = 0; k < 160; k++) { const t = K.weltTakt(w, s, l); if (t) return aus('Ziel ' + t); if (s.x > (w.ziel || l.x + 20)) return {ok: true, zeit: w.t * K.DT, enge}; }
  return aus('Ziel verfehlt');
};
module.exports = K;
