// node werkzeug/test-spiel.js [Bilderordner]   Spielt im echten Browser (braucht Playwright).
const {chromium} = require('playwright'), path = require('path'), K = require('./kern.js');
const U = 'file://' + path.join(__dirname, '../index.html'), D = process.argv[2];
let schlecht = 0; const ok = (n, b, x = '') => { if (!b) schlecht++; console.log(b ? 'OK   ' : 'FEHLT', n, x); };
// Bot im Browser: plant wie werkzeug/kern.js, drückt aber echte Tasten
const BOT = `(() => { const o = takt; let n = 0, ph = 0, pl; window.bot = 1; const k = t => dispatchEvent(new KeyboardEvent(t, {key: ' ', code: 'Space'}));
  const plane = h0 => { for (let r = 0; r < 1; r++) { const q = kopie(s), h = {...h0}, bahn = []; if (!haken) einhaengen(q, h); let war = false; const gr = h.art === 'broeckel' ? BRUCH - (h.bruch | 0) - 2 : 700;
    for (let m = 1; m < gr; m++) { if (h.art === 'beweg') hakenTakt(h, welt.t + m, true); schritt(q, h); if (treffer(welt, q, 1)) break; const auf = q.x > h.x && q.vx > 0; if (auf && m % 2 === 0) bahn.push({n: m, s: kopie(q)}); if (war && !auf) break; war = auf; window.letztN = m; }
    const b = welt.haken[welt.haken.indexOf(h0) + 1]; if (!b) return {n: 1e9}; const g = fenster(welt, bahn, b, h0); let e; do e = g.next(); while (!e.done); return e.value[e.value.length >> 1] || {n: window.letztN, nochmal: 1}; } };
  takt = function () { if (!window.bot || modus !== 'lauf' && modus !== 'bereit') return o();
    if (ph === 0) { ph = 1; n = 0; const h = welt.haken[0]; const v = kopie(s); s.vx = START.vx; s.vy = START.vy; pl = plane(h); Object.assign(s, v); k('keydown'); }
    if (ph === 1 && n >= pl.n) { if (pl.nochmal) { pl = plane(haken); n = 0; } else { k('keyup'); ph = 2; n = 0; } }
    if (ph === 2 && n === pl.g.k) { pl = plane(naechsterHaken(welt, s)); k('keydown'); ph = 1; n = 0; }
    n++; o(); if (modus === 'tot' || modus === 'ziel') { ph = 0; k('keyup'); } }; window.botNeu = () => { ph = 0; }; })()`;
const VOR = m => `(() => { const t = performance.now(); while (weit < ${m} * 40 && modus !== 'tot' && modus !== 'ziel' && performance.now() - t < 25000) weiter(1 / 60); zeichne(0); return modus; })()`;
(async () => {
  const b = await chromium.launch(), fehler = [];
  const auf = async o => { const x = await b.newContext(o); const p = await x.newPage(); p.on('pageerror', e => fehler.push(e.message)); await p.goto(U); await p.waitForTimeout(400); p.still = () => p.evaluate('bildlauf = () => {}; zumMenue(); 0'); p.foto = n => D && p.screenshot({path: path.join(D, n + '.png')}); return p; };
  const endlos = async () => {
    const p = await auf({viewport: {width: 1100, height: 700}}); await p.foto('menue'); await p.still(); await p.evaluate(BOT); await p.evaluate('druck()');
    for (const m of [60, 143, 200, 296, 370, 520]) { const e = await p.evaluate(VOR(m)); await p.foto('m' + m); if (e === 'tot') break; }
    const g = await p.evaluate('JSON.stringify([weit / 40 | 0, geld, modus])'); console.log('Bot endlos', g, 'ms je Bild', await p.evaluate('(() => { const t = performance.now(); for (let i = 0; i < 100; i++) zeichne(0); c.getImageData(0, 0, 1, 1); return ((performance.now() - t) / 100).toFixed(1); })()'));
    await p.evaluate(`bot = 0; los(); for (let i = 0; i < 900 && modus !== 'tot'; i++) weiter(1 / 60); for (let i = 0; i < 30; i++) weiter(1 / 60); 0`); await p.waitForTimeout(350); await p.foto('tot');
    ok('Münzen gutgeschrieben', await p.evaluate('konto.geld >= geld && geld > 0'), await p.evaluate('konto.geld'));
    const r = await p.evaluate('konto.rekord'); await p.reload(); await p.waitForTimeout(400); ok('Rekord und Geist gespeichert', r === await p.evaluate('konto.rekord') && await p.evaluate('geistLager().m') === r, r);
    await p.click('#mGeist'); ok('Geistmodus auf derselben Strecke', await p.evaluate('welt.seed === geistLager().seed && !!geist')); await p.evaluate('bildlauf = () => {}; 0');
    await p.evaluate(`druck(); for (let i = 0; i < 70; i++) weiter(1 / 60); zeichne(0); 0`); await p.foto('geist');
    ok('Geist fliegt die Aufnahme nach', await p.evaluate('(() => { const i = Math.floor((welt.t - 1) / 6 - 1) * 4; return geist.da && Math.abs(geist.x - geist.d[i]) < 120; })()'));
  };
  const level = async (von, bis) => {
    const p = await auf({viewport: {width: 900, height: 700}}); await p.still(); await p.evaluate(BOT); const e = [];
    for (let n = von; n <= bis; n++) { await p.evaluate(`zumMenue({art: 'level', nr: ${n}}); botNeu(); druck()`); const m = await p.evaluate(VOR(1e6)); e.push(n + ':' + (m === 'ziel' ? await p.evaluate(`konto.level[${n}].sterne + '*'`) : m)); }
    ok(`Level ${von} bis ${bis} im Browser geschafft`, e.every(x => x.endsWith('*')), e.join(' '));
    if (von === 1) { await p.evaluate('for (let i = 0; i < 50; i++) weiter(1 / 60); zeichne(0); 0'); await p.waitForTimeout(350); await p.foto('ziel'); await p.reload(); await p.waitForTimeout(300); await p.click('#mLevel'); await p.foto('level');
      ok('Level freigeschaltet und gesperrt', await p.evaluate(`!document.querySelector('[data-nr="${bis + 1}"]').disabled && document.querySelector('[data-nr="${bis + 2}"]').disabled`));
      await p.click('[data-nr="2"]'); ok('Level aus der Liste startet', await p.evaluate('spiel.nr === 2 && modus === "bereit" && !!geist')); await p.foto('bereit'); }
  };
  const menue = async () => {
    const p = await auf({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true, deviceScaleFactor: 2}); await p.foto('h-menue');
    await p.evaluate('konto.geld = 300; menueText(); 0'); await p.tap('#mShop'); await p.foto('h-shop'); ok('Knopf startet keine Runde', await p.evaluate('modus === "bereit"'));
    await p.tap('#k-figur-fuchs'); await p.tap('#k-seil-zucker'); ok('Kauf zieht Münzen ab und legt an', await p.evaluate('konto.geld === 60 && konto.wahl.figur === "fuchs" && konto.wahl.seil === "zucker"'));
    ok('Zu teuer ist gesperrt', await p.evaluate('document.getElementById("k-figur-gold").disabled'));
    ok('Shop läuft nicht quer', await p.evaluate('document.getElementById("blatt").scrollWidth <= innerWidth && document.getElementById("blatt").scrollHeight > innerHeight'));
    const cdp = await p.context().newCDPSession(p); const T = (type, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: y ? [{x: 200, y}] : []}); await p.evaluate('document.getElementById("blatt").scrollTop = 0'); await T('touchStart', 600); for (let y = 580; y > 200; y -= 20) { await T('touchMove', y); await p.waitForTimeout(16); } await T('touchEnd'); await p.waitForTimeout(200); ok('Shop lässt sich wischen', await p.evaluate('document.getElementById("blatt").scrollTop > 100')); await p.foto('h-shop2');
    await p.tap('#blattZu'); await p.tap('#mAuftrag'); await p.foto('h-auftrag'); ok('Drei Aufträge', await p.evaluate('document.querySelectorAll(".auftrag").length === 3')); await p.tap('#blattZu');
    ok('Auftrag zahlt einmal aus', await p.evaluate(`(() => { const a = tagesliste()[0], g = konto.geld; melde(a.id, 999); melde(a.id, 999); return konto.geld === g + a.lohn; })()`));
    ok('Neuer Tag, neue Aufträge', await p.evaluate(`(() => { konto.auftrag.tag = 1; return tagesliste().length === 3 && konto.auftrag.tag > 1 && konto.auftrag.liste.every(a => a.wert === 0); })()`));
    await p.touchscreen.tap(200, 380); await p.waitForTimeout(60); ok('Tippen startet Endlosrunde', await p.evaluate('modus === "lauf"')); await p.tap('#halt'); ok('Pauseknopf', await p.evaluate('angehalten')); await p.tap('#pause .zumenue'); ok('Pause führt ins Menü', await p.evaluate('modus === "bereit" && !angehalten'));
    const q = await auf({viewport: {width: 844, height: 390}}); await q.foto('flach'); ok('Menü passt ins flache Querformat', await q.evaluate(`[...document.querySelectorAll('#start button')].every(b => b.getBoundingClientRect().bottom <= innerHeight)`));
    const w = await auf({viewport: {width: 900, height: 700}}); await w.keyboard.down('Space'); await w.waitForTimeout(400); ok('Leertaste startet und hängt', await w.evaluate('!!haken')); await w.keyboard.up('Space');
    await w.waitForFunction('modus === "tot"', null, {timeout: 9000}); await w.waitForTimeout(400); await w.keyboard.press('a'); ok('Taste startet sofort neu', await w.evaluate('modus === "lauf"')); await w.keyboard.up('a');
    await w.keyboard.down('Space'); await w.waitForTimeout(300); await w.evaluate('s.y = 795; 0'); await w.waitForFunction('modus === "tot"'); await w.waitForTimeout(400); await w.keyboard.up('Space'); await w.keyboard.down('Space'); await w.waitForTimeout(80); ok('Nach Tod am Seil greift der erste Druck', await w.evaluate('!!haken')); await w.keyboard.up('Space');
    ok('Bröckelhaken bricht', await w.evaluate(`(() => { bildlauf = () => {}; zumMenue({art: 'level', nr: 5}); const h = welt.haken.find(h => h.art === 'broeckel'); druck(); s.x = h.x - 150; s.y = h.y + 150; stand = false; s.vx = 300; s.vy = 0; haken = null; gegriffen = false; let n = 0; while (!h.kaputt && n < 400 && modus === 'lauf') { takt(); n++; } return h.kaputt && haken === null && n >= 200; })()`));
    const alt = await b.newContext(); await alt.addInitScript(() => { if (!localStorage.length) { localStorage.setItem('hakenschlag.rekord', '123'); localStorage.setItem('hakenschlag.laeufe', '9'); } }); const v = await alt.newPage(); await v.goto(U); ok('Alter Rekord wird übernommen', await v.evaluate('konto.rekord === 123'));
  };
  await Promise.all([endlos(), level(1, 10), level(11, 20), menue()].map(q => q.catch(e => { schlecht++; console.log('ABBRUCH', e.message.split('\n').slice(0, 3).join(' | ')); })));
  ok('Keine Skriptfehler', !fehler.length, fehler.slice(0, 3).join(' | ')); await b.close(); process.exitCode = schlecht ? 1 : 0;
})();
