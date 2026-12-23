// node werkzeug/level-bauen.js   Baut die 20 festen Level neu und schreibt sie in index.html.
const fs = require('fs'), path = require('path'), K = require('./kern.js');
const S = 'schleuder', B = 'beweg', X = 'broeckel';
const PLAN = [ // Name, Welt, Haken, Schwierigkeit, Hakenarten, Anteil Hindernisse
  ['Erster Sprung', 'schlucht', 8, 0, [], 0], ['Rhythmus', 'schlucht', 10, .1, [], 0], ['Volle Schleuder', 'schlucht', 11, .15, [S], 0],
  ['Auf Rollen', 'schlucht', 12, .22, [B], 0], ['Nichts wie weg', 'schlucht', 13, .28, [X], 0],
  ['Kalte Pfoten', 'eis', 12, .25, [], .7], ['Glatteis', 'eis', 13, .32, [S], .7], ['Zapfenstreich', 'eis', 14, .4, [B], .9],
  ['Dünnes Eis', 'eis', 15, .45, [X], .8], ['Polarnacht', 'eis', 17, .52, [S, B, X], .9],
  ['Über den Dächern', 'stadt', 14, .4, [], .7], ['Gegenverkehr', 'stadt', 15, .46, [B], .8], ['Kran an Kran', 'stadt', 16, .52, [S, X], .8],
  ['Drohnenflug', 'stadt', 17, .58, [S, B], 1], ['Stromausfall', 'stadt', 19, .64, [S, B, X], .9],
  ['Weltreise', '', 19, .6, [S, B, X], .8], ['Bröckelbahn', '', 20, .68, [X], .8], ['Schleudertrauma', '', 21, .76, [S], .9],
  ['Ohne Netz', '', 23, .86, [S, B, X], 1], ['Hakenschlag', '', 26, 1, [S, B, X], 1],
];
const r = Math.round, ARTEN = [undefined, S, B, X];
const nur = process.argv[2] ? process.argv[2].split('-').map(Number) : [1, 20];
const aus = {};
for (let nr = nur[0]; nr <= nur[1]; nr++) {
  const [name, thema, n, schwer, arten, hind] = PLAN[nr - 1], laenge = 3200;
  for (let seed = nr * 1000; ; seed++) {
    if (seed > nr * 1000 + 60) throw Error('Level ' + nr + ' nicht baubar');
    const w = K.neueWelt(seed, {thema: thema || undefined, laenge, schwer, arten, hind});
    let k = 0; while (w.haken.length < n && k++ < 60000) w.bau.next();
    if (w.haken.length < n) continue;
    if (arten.some(a => w.haken.filter(h => h.art === a).length < (arten.length > 1 ? 2 : 3)) || w.haken[n - 1].art || (hind && w.hind.length < n * .2)) continue;
    const l = {name, thema: thema || undefined, laenge, ziel: r(w.haken[n - 1].x + 20), s: [0, 0],
      h: w.haken.map(h => { const e = [r(h.x0 ?? h.x), r(h.y0 ?? h.y), r(h.L), r(h.v)], a = ARTEN.indexOf(h.art); if (a) e.push(a); if (h.art === B) e.push(+h.quer, r(h.amp), +h.w.toFixed(4)); return e; }),
      d: w.decke.flatMap(p => [r(p.x), r(p.y)]), m: w.muenzen.flatMap(p => [r(p.x), r(p.y)]),
      o: w.hind.map(o => o.art === 'drohne' ? [1, r(o.x), r(o.y1), r(o.y2), +o.w.toFixed(4)] : [0, r(o.x), r(o.y), r(o.len)])};
    for (const h of l.h) if (h.length === 4) h.push(0);
    // Beweis mit den gerundeten Daten: einmal im Fluss, dreimal mit Trödeln
    const flug = [0, .4, .4, .7].map((t, i) => K.fliege(K.typLevel(l), t, K.zufall(seed + i)));
    if (flug.some(f => !f.ok)) continue;
    l.s = [Math.ceil(flug[0].zeit * 1.5), Math.ceil(flug[0].zeit * 11.5) / 10];
    aus[nr] = l; console.error(nr, name, 'Seed', seed, 'Bot', flug.map(f => f.zeit.toFixed(1)).join(' '), 'Sterne', l.s.join('/'), 'Münzen', l.m.length / 2);
    break;
  }
}
if (process.argv[2]) console.log(JSON.stringify(aus));
else {
  const datei = path.join(__dirname, '../index.html'), t = fs.readFileSync(datei, 'utf8');
  const zeilen = Object.values(aus).map(l => '  ' + JSON.stringify(l)).join(',\n');
  fs.writeFileSync(datei, t.replace(/(\/\*LEVEL-ANFANG\*\/)[^]*(\/\*LEVEL-ENDE\*\/)/, (_, a, b) => `${a}\nconst LEVEL = [\n${zeilen}\n];\n${b}`));
}
