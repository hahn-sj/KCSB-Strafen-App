// End-to-End-Test: ein kompletter Abend in der Strafen-App, Abschluss mit QR-Code, Bildschirmfoto in die KCSB-Kasse
// hochladen, prüfen und übernehmen, Rechnung, Abrechnung, Abschluss und PDF „Kegelstrafen“.
// Aufruf: node test/e2e_kasse.mjs [Ausgabeordner]
// Braucht chromium, python3 und die KCSB-Kasse mit .venv daneben (oder KCSB_KASSE=<Ordner>).
// Die Kasse läuft mit eigenem Home- und Datenordner: echte Daten, Bilderkennung und NAS bleiben unberührt.
// Ergebnis: protokoll.html mit Bildschirmfotos im Ausgabeordner; Rückgabewert 1, wenn eine Prüfung scheitert.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { isDeepStrictEqual } from 'node:util';

const wurzel = new URL('..', import.meta.url).pathname;
const kasse = resolve(process.env.KCSB_KASSE || join(wurzel, '../KCSB-Kasse'));
const aus = resolve(process.argv[2] || mkdtempSync(join(tmpdir(), 'kcsb-e2e-')));
const tmp = mkdtempSync(join(tmpdir(), 'kcsb-e2e-lauf-'));
const daten = join(tmp, 'daten');
const PORT_APP = 8781, PORT_KASSE = 8782, PORT_CDP = 9341;
mkdirSync(aus, { recursive: true });
mkdirSync(join(tmp, 'home'));
// Nur das Nötigste an die Kasse weitergeben, also auch keinen API-Schlüssel aus der Umgebung
const kasseEnv = { PATH: process.env.PATH, HOME: join(tmp, 'home'), XDG_CONFIG_HOME: join(tmp, 'config'), LANG: 'de_DE.UTF-8', PYTHONDONTWRITEBYTECODE: '1' };
const py = (...a) => JSON.parse(execFileSync(join(kasse, '.venv/bin/python'), ['-I', '-B', join(wurzel, 'test/e2e_kasse.py'), ...a], { cwd: tmp, env: kasseEnv, encoding: 'utf8' }));
const warte = ms => new Promise(r => setTimeout(r, ms));
async function bis(f, was, mal = 150) {
  for (let i = 0; i < mal; i++) { try { const v = await f(); if (v) return v; } catch {} await warte(100); }
  throw new Error('Zeitüberschreitung: ' + was);
}
const euro = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
const cent = t => +String(t).replace(/[^\d-]/g, '');

// --- Der simulierte Abend und was nach den Clubregeln herauskommen muss (unabhängig vom App-Code gerechnet) ---
const ST = JSON.parse(readFileSync(join(wurzel, 'daten/stammdaten.json'), 'utf8'));
const preis = Object.fromEntries(ST.vergehen.map(v => [v.name, v.preis_cent]));
const MITGLIEDER = ST.mitglieder.sort((a, b) => a.zettel_position - b.zettel_position).map(m => m.kurzname);
const GRUNDGEBUEHR = 1000;  // Kasse, SPEC 5.1; steht nicht in den Stammdaten der App
const GAST = 'Willi';
const ANWESEND = ['Ulf', 'Kim', 'Niggel', 'Chris C', 'CV', 'Benno', 'Hahn', 'Kuhni', 'Winnie'];
const ABWESEND = MITGLIEDER.filter(m => !ANWESEND.includes(m));
const DA = [...ANWESEND, GAST];
const DECKEL = ['Ulf', 'Kim', 'Benno', 'Hahn', 'Kuhni', GAST];
const ESSEN = { Ulf: 'Schnitzel', Kim: 'Schnitzel', Benno: 'Currywurst', [GAST]: 'Schnitzel' };
const SCHNAPS = [['Korn', 'Ulf', 'Kim'], ['Ouzo', GAST, 'Benno'], ['Korn', 'Kim', 'Kim']];
const RECHNUNG = { datei: 'rechnung.png', trinkgeld_cent: 1000, summe: '154,10', posten: [
  { menge: 1, bezeichnung: 'Kegelbahn', einzelpreis: '30,00', gesamt: '30,00', art: 'sonstiges' },
  { menge: 3, bezeichnung: 'Schnitzel Wiener Art', einzelpreis: '14,90', gesamt: '44,70', art: 'essen' },
  { menge: 1, bezeichnung: 'Currywurst Pommes', einzelpreis: '9,50', gesamt: '9,50', art: 'essen' },
  { menge: 24, bezeichnung: 'Pils 0,3l', einzelpreis: '2,60', gesamt: '62,40', art: 'getraenk' },
  { menge: 2, bezeichnung: 'Korn 2cl', einzelpreis: '2,00', gesamt: '4,00', art: 'getraenk' },
  { menge: 1, bezeichnung: 'Ouzo 2cl', einzelpreis: '2,50', gesamt: '2,50', art: 'getraenk' },
  { menge: 2, bezeichnung: 'Mayo', einzelpreis: '0,50', gesamt: '1,00', art: 'sonstiges' },
] };
// Einzeln laut Rechnung: eigenes Essen + Schnäpse, die man zahlt + Mayo geteilt auf alle mit Essen (100 / 4)
const EINZELN = { Ulf: 1490 + 200 + 25, Kim: 1490 + 200 + 25, Benno: 950 + 25, [GAST]: 1490 + 250 + 25 };
const soll = { striche: {}, geld: {}, tor: {}, vorlage: {}, sieg: {} };
const plusStrich = (p, v, n = 1) => { const s = soll.striche[p] ??= {}; s[v] = (s[v] || 0) + n; };
const plusGeld = (p, c) => { const s = soll.geld[p] ??= {}; s[c] = (s[c] || 0) + 1; };
const plusFb = (k, p) => { soll[k][p] = (soll[k][p] || 0) + 1; };
const strafe = p => Object.entries(soll.striche[p] || {}).reduce((a, [v, n]) => a + n * preis[v], 0)
  + Object.entries(soll.geld[p] || {}).reduce((a, [c, n]) => a + +c * n, 0);

// --- Protokoll ---
const stationen = [], fehlerListe = [];
let st;
const station = (titel, text) => { st = { titel, text, bilder: [], pruefungen: [] }; stationen.push(st); };
function pruefe(was, sollWert, ist) {
  const ok = isDeepStrictEqual(sollWert, ist);
  st.pruefungen.push({ was, ok, soll: sollWert, ist });
  if (!ok) fehlerListe.push(st.titel + ': ' + was);
}

const server = spawn('python3', ['-m', 'http.server', String(PORT_APP), '-b', '127.0.0.1'], { cwd: wurzel, stdio: 'ignore' });
const profil = mkdtempSync(join(tmpdir(), 'kcsb-e2e-chromium-'));
const browser = spawn('chromium', ['--headless', `--remote-debugging-port=${PORT_CDP}`, '--user-data-dir=' + profil, 'about:blank'], { stdio: 'ignore' });
let kasseProzess;
let cdp, js;

async function foto(datei, titel, voll = false) {
  await warte(500);
  let p = { format: 'png' };
  if (voll) {
    const m = await cdp('Page.getLayoutMetrics');
    p = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(m.cssContentSize.height, 3200), scale: 1 } };
  }
  writeFileSync(join(aus, datei), Buffer.from((await cdp('Page.captureScreenshot', p)).data, 'base64'));
  st.bilder.push({ datei, titel });
  return join(aus, datei);
}

try {
  const seite = await bis(async () => (await (await fetch(`http://127.0.0.1:${PORT_CDP}/json/list`)).json()).find(t => t.type === 'page'), 'Chromium');
  const ws = new WebSocket(seite.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  let id = 0;
  const offen = new Map(), ausnahmen = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) offen.get(d.id)(d); if (d.method === 'Runtime.exceptionThrown') ausnahmen.push(d.params.exceptionDetails.text); };
  cdp = (method, params = {}) => new Promise((ok, nein) => { offen.set(++id, d => d.error ? nein(new Error(method + ': ' + d.error.message)) : ok(d.result)); ws.send(JSON.stringify({ id, method, params })); });
  js = async a => { const r = await cdp('Runtime.evaluate', { expression: a, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result.value; };
  const klick = async sel => { await bis(() => js(`!!document.querySelector(${JSON.stringify(sel)})`), sel, 50); await js(`document.querySelector(${JSON.stringify(sel)}).click()`); };
  const handy = () => cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await cdp('Runtime.enable');
  await cdp('Page.enable');

  // ===== 1. Strafen-App: der Abend =====
  station('1 · Strafen-App: der Abend am Kegeltisch', 'Alles über die Bedienoberfläche in iPhone-Größe, wie der Schriftführer tippt.');
  await handy();
  await cdp('Page.navigate', { url: `http://127.0.0.1:${PORT_APP}/app/` });
  await bis(() => js(`!!document.querySelector('[data-a="anw"]')`), 'Startseite der App');
  // Alle Mitglieder sind vorausgewählt; wer fehlt, wird abgetippt
  for (const p of await js(`[...document.querySelectorAll('[data-a="anw"]')].map(b => b.dataset.p)`)) if (!ANWESEND.includes(p)) await klick(`[data-a="anw"][data-p="${p}"]`);
  await js(`document.querySelector('#gast').value = ${JSON.stringify(GAST)}`);
  await klick('[data-a="gast"]');
  for (const p of DECKEL) await klick(`[data-a="deckel"][data-p="${p}"]`);
  await foto('01-app-anwesenheit.png', 'Abend starten: 9 Mitglieder und Gast Willi anwesend, Großer Deckel bei 6');
  await klick('.fuss [data-a="ovzu"]');

  const strich = async (p, v) => {
    await klick(`.kachel[data-p="${p}"]`);
    await klick(`[data-a="strich"][data-v="${v}"]`);
    if (preis[v] >= ST.regeln.rueckfrage_ab_cent) await klick('[data-a="ja"]');
    if (!['Alle 9', 'Kranz Hand'].includes(v)) plusStrich(p, v);
    else DA.filter(x => x !== p).forEach(x => plusStrich(x, v));
  };
  // Mehrere Striche bei offenem Blatt
  await klick('.kachel[data-p="Ulf"]');
  await klick('[data-a="sticky"]');
  for (let i = 0; i < 3; i++) { await klick('[data-a="strich"][data-v="Pudel"]'); plusStrich('Ulf', 'Pudel'); }
  await klick('.blatt [data-a="zu"]');
  for (const [p, v] of [['Kim', 'Gasse'], ['Kim', 'Gasse'], ['Niggel', 'Kackstuhl'], ['CV', 'Königsmord'], ['Benno', 'Glockenläuten'],
    ['Winnie', 'übers Seil springen'], ['Chris C', 'Handy rumspielen'], [GAST, 'Pudel'], ['Kuhni', 'Lustwurf'], ['Hahn', 'Pudel'], ['Hahn', 'Pudel']]) await strich(p, v);
  // Korrektur: ein Pudel bei Hahn war falsch
  await klick('.kachel[data-p="Hahn"]');
  await klick('[data-a="minus"][data-k="Pudel"]');
  soll.striche.Hahn.Pudel--;
  await klick('.blatt [data-a="zu"]');
  await strich('Benno', 'Alle 9');
  // Sonderbetrag 0,50 + 0,25
  await klick('.kachel[data-p="Kim"]');
  await klick('.blatt [data-a="sonder"]');
  await klick('[data-a="plus"][data-c="50"]');
  await klick('[data-a="plus"][data-c="25"]');
  await klick('[data-a="sonderok"]');
  plusGeld('Kim', 75);
  // Spielende: verlorenes Spiel
  await klick('[data-a="ende"]');
  for (const p of ['Niggel', 'CV']) { await klick(`[data-a="sel"][data-p="${p}"]`); plusStrich(p, 'verlorenes Spiel'); }
  await klick('[data-a="endeok"]');
  // Fußball mit Toren und Vorlage, zu Null verloren
  await klick('[data-a="fbstart"]');
  for (const [p, t] of [['Ulf', 'tor'], ['Ulf', 'tor'], ['Kim', 'tor'], ['Benno', 'vorlage']]) {
    await klick(`.kachel[data-p="${p}"]`); await klick(`[data-a="fb"][data-t="${t}"]`); plusFb(t, p);
  }
  await klick('[data-a="ende"]');
  for (const p of ['Hahn', 'Winnie']) { await klick(`[data-a="sel"][data-p="${p}"]`); plusStrich(p, 'Fussball zu Null'); }
  await klick('[data-a="nul"]');
  await foto('02-app-fussball-ende.png', 'Spielende Fußball: Hahn und Winnie verlieren zu Null, alle anderen bekommen einen Sieg');
  await klick('[data-a="endeok"]');
  DA.filter(p => !['Hahn', 'Winnie'].includes(p)).forEach(p => plusFb('sieg', p));
  // Einzelwertung
  await klick('[data-a="ende"]');
  await klick('[data-a="art"][data-v="einzel"]');
  await klick('[data-a="bp"][data-p="Kuhni"][data-c="200"]'); plusGeld('Kuhni', 200);
  await klick('[data-a="bp"][data-p="Chris C"][data-c="50"]'); plusGeld('Chris C', 50);
  await klick('[data-a="endeok"]');
  // Schnaps: drei Fünfen je Runde
  const fuenf = async (drink, zahlt, trinkt) => {
    await klick('[data-a="fuenfblatt"]'); await klick(`[data-a="drink"][data-ziel="aktuell"][data-g="${drink}"]`);
    if (!zahlt) return;
    await klick('[data-a="fuenfblatt"]'); await klick(`[data-a="fuenf"][data-p="${zahlt}"]`);
    await klick('[data-a="fuenfblatt"]'); await klick(`[data-a="fuenf"][data-p="${trinkt}"]`);
  };
  await fuenf(...SCHNAPS[0]);
  await fuenf(...SCHNAPS[1]);
  const reiter = `document.querySelector('[data-a="view"][data-v="schnaps"]').textContent`;
  pruefe('Reiter Schnaps zeigt 2 offene Runden', 'Schnaps2 nicht bestellt', await js(reiter));
  await klick('[data-a="view"][data-v="schnaps"]');
  await foto('03-app-schnaps-offen.png', 'Zwei fertige Runden, noch nicht bestellt; der Gast zahlt den Ouzo');
  await klick('[data-a="allebestellt"]');
  await klick('[data-a="view"][data-v="strafen"]');
  await fuenf(...SCHNAPS[2]);
  await fuenf('Korn');  // angefangene Runde, verfällt beim Abschluss
  // Essen
  await klick('[data-a="menu"]');
  await klick('[data-a="essen"]');
  for (const [p, g] of Object.entries(ESSEN)) {
    await klick(`[data-a="essenp"][data-p="${p}"]`);
    await js(`document.querySelector('#gericht').value = ${JSON.stringify(g)}`);
    await klick('[data-a="essenok"]');
  }
  await klick('.fuss [data-a="ovzu"]');
  // Zettel-Matrix auf dem Tablet quer, zum Vergleich mit dem Papier
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 2, mobile: true });
  await bis(() => js(`!!document.querySelector('.zettel.tipp')`), 'Tablet-Ansicht');
  await foto('04-app-zettel-tablet.png', 'Zettel-Matrix vor dem Abschluss (iPad quer)');
  await handy();
  await bis(() => js(`!!document.querySelector('.kachel[data-p="Ulf"]')`), 'Handy-Ansicht');

  // ===== Abschluss in der App =====
  station('2 · Strafen-App: Abschluss und QR-Code', 'Lückenprüfung, Abschluss und der QR-Code, dessen Bildschirmfoto in die Kasse geht.');
  await klick('[data-a="menu"]');
  await klick('[data-a="ab"]');
  const luecken = await js(`document.querySelector('.pruef').innerText`);
  await foto('05-app-lueckenpruefung.png', 'Lückenprüfung: Essen fehlt, eine Runde nicht bestellt, eine angefangene Runde verfällt');
  pruefe('Lückenprüfung meldet die nicht bestellte Runde', true, luecken.includes('1 Schnaps-Runde noch nicht bestellt'));
  pruefe('Lückenprüfung meldet die angefangene Runde', true, luecken.includes('Angefangene Schnaps-Runde (1 von 3 Fünfen)'));
  await klick('[data-a="zuschnaps"]');
  await klick('[data-a="bestellt"][aria-pressed="false"]');
  await klick('[data-a="menu"]');
  await klick('[data-a="ab"]');
  await klick('[data-a="abok"]');
  const code = await bis(() => js(`document.querySelector('#code')?.value`), 'Exportcode');
  const summen = Object.fromEntries((await js(`[...document.querySelectorAll('.ov .summen tr')].map(r => [r.cells[0].textContent, r.cells[1].textContent])`)).map(([p, b]) => [p, cent(b)]));
  pruefe('Summen im Ergebnis der App = Sollwerte', Object.fromEntries(DA.map(p => [p, strafe(p)])), Object.fromEntries(DA.map(p => [p, summen[p]])));
  await js(`document.querySelector('.qr').scrollIntoView({ block: 'center' }), true`);
  const qrBild = await foto('06-app-qr-bildschirmfoto.png', 'Das Bildschirmfoto mit dem QR-Code (iPhone, 1170 × 2532), genau diese Datei geht in die Kasse');
  pruefe('Keine Skriptfehler in der App', [], ausnahmen);

  // Inhalt des Codes gegen die Sollwerte
  const [kennung, teil, pruefsumme] = code.split('.');
  pruefe('Kennung und Prüfsumme des Codes', ['KCSB1', pruefsumme], [kennung, createHash('sha256').update(teil).digest('hex').slice(0, 8)]);
  const d = JSON.parse(gunzipSync(Buffer.from(teil, 'base64url')));
  const sp = Object.fromEntries(d.strafenzettel.spalten.map(s => [s.name, s]));
  pruefe('Spalten im Code: alle Anwesenden in Zettel-Reihenfolge, Gast am Ende', [...MITGLIEDER.filter(m => ANWESEND.includes(m)), GAST], d.strafenzettel.spalten.map(s => s.name));
  pruefe('Striche im Code = Sollwerte', Object.fromEntries(DA.map(p => [p, soll.striche[p] || {}])),
    Object.fromEntries(DA.map(p => [p, Object.fromEntries(sp[p].striche.map(x => [x.vergehen, x.anzahl]))])));
  pruefe('Sonderbeträge im Code', { Kim: { '0,75': 1 }, 'Chris C': { '0,50': 1 }, Kuhni: { '2,00': 1 } },
    Object.fromEntries(DA.filter(p => sp[p].geldbetraege.length).map(p => [p, Object.fromEntries(sp[p].geldbetraege.map(x => [x.betrag, x.anzahl]))])));
  pruefe('Großer Deckel, Essen, Siege/Tore/Vorlagen im Code',
    Object.fromEntries(DA.map(p => [p, [DECKEL.includes(p), ESSEN[p] || '', soll.sieg[p] || 0, soll.tor[p] || 0, soll.vorlage[p] || 0]])),
    Object.fromEntries(DA.map(p => [p, [sp[p].grosser_deckel, sp[p].essen, sp[p].siege, sp[p].tore, sp[p].vorlagen]])));
  pruefe('Schnaps-Liste im Code: 3 fertige Runden, alle bestellt (durchgestrichen), die angefangene fehlt',
    SCHNAPS.map(r => [...r, true]), d.schnapsliste.zeilen.map(z => [z.getraenk, z.zahlt, z.trinkt, z.durchgestrichen]));
  const [jahr, monat] = d.datum.split('-').map(Number);

  // ===== 3. Kasse: Bildschirmfoto hochladen =====
  station('3 · Kasse: Bildschirmfoto hochladen', 'Frische Kasse in einem Wegwerf-Ordner, Mitglieder und Katalog aus ihren Startdaten. Das QR-Bildschirmfoto und ein Foto der Rechnung werden zusammen hochgeladen, wie am Rechner.');
  const { abend_id } = py('vorbereiten', daten, String(jahr), String(monat));
  writeFileSync(join(tmp, 'rechnung.json'), JSON.stringify(RECHNUNG));
  py('rechnungsbild', join(tmp, RECHNUNG.datei), join(tmp, 'rechnung.json'));
  kasseProzess = spawn(join(kasse, '.venv/bin/kcsb-kasse'), ['--daten', daten, '--ohne-browser', '--port', String(PORT_KASSE)], { cwd: tmp, env: kasseEnv, stdio: 'ignore' });
  const K = `http://127.0.0.1:${PORT_KASSE}`;
  await bis(async () => (await fetch(K + '/')).ok, 'Kasse startet', 300);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.setDownloadBehavior', { behavior: 'deny' });
  const geheZu = async (pfad, merkmal) => {
    await cdp('Page.navigate', { url: K + pfad });
    await bis(() => js(`document.readyState === 'complete' && !!document.querySelector(${JSON.stringify(merkmal)})`), pfad);
    await warte(800);
  };
  // endet: Text, auf den die Beschriftung endet (davor steht das Icon), oder ein Muster
  const knopf = async (endet, bereich = 'body') => {
    const muster = endet instanceof RegExp ? endet.source : endet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$';
    return bis(() => js(`(() => {
    const b = [...document.querySelectorAll(${JSON.stringify(bereich + ' button')})].find(b => b.getClientRects().length && new RegExp(${JSON.stringify(muster)}).test(b.innerText.trim()));
    if (b) b.click(); return !!b; })()`), 'Knopf „' + endet + '“', 100);
  };
  await geheZu(`/abend/${abend_id}?reiter=belege`, 'input[type=file]');
  const { root } = await cdp('DOM.getDocument');
  const { nodeId } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: 'input[type=file]' });
  await cdp('DOM.setFileInputFiles', { nodeId, files: [qrBild, join(tmp, RECHNUNG.datei)] });
  let stand = await bis(() => { const s = py('stand', daten); return s.belege.length >= 3 && s; }, 'Belege in der Kasse', 60);
  // Die Kacheln erscheinen erst, wenn die Kasse beide Uploads verarbeitet hat; notfalls neu laden
  if (!await bis(() => js(`document.querySelectorAll('.kcsb-kachel').length >= 3`), 'Kacheln', 100).catch(() => false)) {
    st.text += ' Die dritte Kachel erschien erst nach dem Neuladen der Seite.';
    await geheZu(`/abend/${abend_id}?reiter=belege`, '.kcsb-kachel');
  }
  await foto('07-kasse-belege.png', 'Reiter Belege nach dem Hochladen: Strafenzettel und Schnaps-Liste aus dem QR-Code erkannt, die Rechnung wartet auf die Erkennung', true);
  const beleg = Object.fromEntries(stand.belege.map(b => [b.typ || 'neu', b]));
  pruefe('QR-Code im Bildschirmfoto gefunden: zwei Belege „erkannt“ aus der Strafen-App, Rechnung „neu“',
    [['strafenzettel_neu', 'erkannt', true], ['schnapsliste', 'erkannt', true], [null, 'neu', false]],
    stand.belege.map(b => [b.typ, b.status, b.erkannt_mit === 'Strafen-App ' + d.erstellt]));

  // ===== 4. Kasse: prüfen und übernehmen =====
  station('4 · Kasse: prüfen und übernehmen', 'Jeder Beleg wird in der Prüfansicht angesehen und mit „In den Abend übernehmen“ eingetragen, erst der Strafenzettel, dann die Schnaps-Liste. Die Rechnung kommt aus einer simulierten Erkennung (kein Aufruf der Bilderkennung).');
  py('rechnung', daten, join(tmp, 'rechnung.json'));
  const hinweise = [];
  for (const [typ, name, ziel] of [['strafenzettel_neu', 'Strafenzettel', 'strafen'], ['schnapsliste', 'Schnaps-Liste', 'schnaps'], ['neu', 'Rechnung', 'rechnung']]) {
    await geheZu(`/beleg/${beleg[typ].id}`, '.q-btn');
    await foto(`08-kasse-pruefen-${ziel}.png`, `Prüfansicht ${name}: so liest die Kasse die Daten` + (ziel === 'schnaps' ? '. Der zahlende Gast ist rosa markiert, weil er kein Mitglied ist; die Übernahme ordnet ihn dem Gast zu' : ''), true);
    await knopf('In den Abend übernehmen');
    await knopf('Übernehmen', '.q-dialog');
    // Hinweise der Übernahme erscheinen kurz als Meldung, bevor die Kasse zum Reiter wechselt
    for (let i = 0; i < 40 && !(await js('location.search').catch(() => '')).includes('reiter'); i++) {
      for (const t of await js(`[...document.querySelectorAll('.q-notification__message')].map(n => n.innerText)`).catch(() => [])) if (!hinweise.includes(name + ': ' + t)) hinweise.push(name + ': ' + t);
      await warte(50);
    }
    await bis(() => js(`location.search.includes('reiter=${ziel}') && document.readyState === 'complete' && !!document.querySelector('.q-tab')`), 'Reiter ' + ziel);
    await warte(1000);
    if (ziel === 'rechnung') {
      await foto('09-kasse-rechnung-vorschlag.png', 'Rechnung übernommen; die Kasse schlägt die Essen vom Strafenzettel als Zuordnung vor', true);
      await knopf('Übernehmen', '.kcsb-hinweisbox');
      await bis(() => js(`!document.querySelector('.kcsb-hinweisbox')?.innerText.includes('Essen vom Strafenzettel')`), 'Essen zugeordnet');
      await foto('10-kasse-rechnung-zugeordnet.png', 'Essen zugeordnet; Rest geht auf den großen Deckel', true);
    } else await foto(`09-kasse-${ziel}.png`, `Reiter „${ziel === 'strafen' ? 'Anwesenheit & Strafen' : 'Schnaps-Liste'}“ nach der Übernahme`, true);
  }
  st.hinweise = hinweise;
  pruefe('Kasse meldet beim Übernehmen den Gast (Striche von Gästen zählt sie nicht)', true, hinweise.some(h => h.includes(`„${GAST}“ ist kein Mitglied – als Gast übernommen`)));
  stand = py('stand', daten);
  pruefe('Anwesenheit, Großer Deckel und Essen der Mitglieder',
    Object.fromEntries(ANWESEND.map(p => [p, { anwesend: true, suffi: DECKEL.includes(p), essen: ESSEN[p] || '' }])),
    Object.fromEntries(MITGLIEDER.filter(p => stand.teilnahmen[p]).map(p => [p, stand.teilnahmen[p]])));
  pruefe('Gast: als Gast übernommen, Essen und „beim großen Deckel mitrechnen“', { [GAST]: { essen: ESSEN[GAST], mitrechnen: true } }, stand.gaeste);
  pruefe('Striche der Mitglieder = Sollwerte (Striche des Gastes ignoriert die Kasse)',
    Object.fromEntries(ANWESEND.filter(p => soll.striche[p]).map(p => [p, soll.striche[p]])), stand.striche);
  pruefe('Sonderbeträge als versch. Geldbeträge', { Kim: { 75: 1 }, 'Chris C': { 50: 1 }, Kuhni: { 200: 1 } },
    Object.fromEntries(Object.entries(stand.geldbetraege).map(([p, g]) => [p, Object.fromEntries(Object.entries(g).map(([c, n]) => [+c, n]))])));
  pruefe('Fußball Siege/Tore/Vorlagen der Mitglieder', Object.fromEntries(ANWESEND.map(p => [p, [soll.sieg[p] || 0, soll.tor[p] || 0, soll.vorlage[p] || 0]])), stand.fussball);
  pruefe('Schnaps-Liste: Zahler (auch der Gast), Trinker, Rechnungsposten, durchgestrichen',
    [['Korn', 'Ulf', 'Kim', 'Korn 2cl', true], ['Ouzo', GAST, 'Benno', 'Ouzo 2cl', true], ['Korn', 'Kim', 'Kim', 'Korn 2cl', true]],
    stand.schnaepse.map(x => [x.getraenk, x.zahlt, x.trinkt, x.posten, x.durchgestrichen]));
  pruefe('Essen der Rechnung den Personen zugeordnet', { 'Schnitzel Wiener Art': ['Kim', 'Ulf', GAST], 'Currywurst Pommes': ['Benno'] },
    Object.fromEntries(stand.posten.filter(p => p.an.length).map(p => [p.bezeichnung, p.an])));

  // ===== 5. Kasse: Abrechnung, Abschluss, PDF =====
  station('5 · Kasse: Auswertung und Strafenliste', 'Fußball und Abrechnung ansehen, dann abschließen; die Kasse erzeugt das PDF „Kegelstrafen“.');
  await geheZu(`/abend/${abend_id}?reiter=fussball`, '.q-tab');
  await foto('11-kasse-fussball.png', 'Reiter Fußball', true);
  await geheZu(`/abend/${abend_id}?reiter=abrechnung`, '.q-tab');
  await foto('12-kasse-abrechnung.png', 'Reiter Abrechnung vor dem Abschluss', true);
  const aktuell = Object.fromEntries(ANWESEND.map(p => [p, strafe(p) + GRUNDGEBUEHR]));
  const schnitt = Math.round(Object.values(aktuell).reduce((a, b) => a + b, 0) / ANWESEND.length);
  const deckel = RECHNUNG.posten.reduce((a, p) => a + cent(p.gesamt), 0) - Object.values(EINZELN).reduce((a, b) => a + b, 0) + RECHNUNG.trinkgeld_cent;
  const proSuffi = Math.round(deckel / DECKEL.length);
  const sollZeile = p => {
    const z = { aktuelle_strafen: aktuell[p] || 0, durchschnitt: ABWESEND.includes(p) ? schnitt : 0, gesamtsuff: DECKEL.includes(p) ? proSuffi : 0, einzeln: EINZELN[p] || 0 };
    return { ...z, gesamt: z.aktuelle_strafen + z.durchschnitt + z.gesamtsuff + z.einzeln };
  };
  await knopf(/Abschließen( \(\d+ offen\) …)?$/);  // mit offenen Punkten nennt die Kasse deren Zahl
  await knopf('bschließen', '.q-dialog');
  await bis(() => js(`document.body.innerText.includes('ist abgeschlossen')`), 'Abschluss in der Kasse', 150);
  await foto('13-kasse-abgeschlossen.png', 'Abend in der Kasse abgeschlossen, PDF erzeugt');
  stand = py('stand', daten);
  pruefe('Abend in der Kasse gesperrt', true, stand.gesperrt);
  pruefe('Abrechnung je Mitglied (Aktuelle Strafen = Strafen aus der App + 10 € Grundgebühr, Durchschnitt für Abwesende, Gesamtsuff, Einzeln)',
    Object.fromEntries(MITGLIEDER.map(p => [p, sollZeile(p)])), stand.abrechnung);
  pruefe('Großer Deckel: 6 Suffis (inkl. Gast) und Betrag pro Suffi', [DECKEL.length, proSuffi], [stand.anzahl_suffis, stand.pro_suffi]);
  pruefe('Gast zahlt Essen, Ouzo, Mayo-Anteil und Gesamtsuff direkt', { einzeln: EINZELN[GAST], gesamtsuff: proSuffi },
    { einzeln: stand.gaeste_abrechnung[GAST]?.einzeln, gesamtsuff: stand.gaeste_abrechnung[GAST]?.gesamtsuff });
  const pdfDatei = join(daten, 'pdf', String(jahr), `Kegelstrafen ${jahr}-${String(monat).padStart(2, '0')}.pdf`);
  pruefe('PDF „Kegelstrafen“ erzeugt', true, existsSync(pdfDatei));
  if (existsSync(pdfDatei)) {
    const pdf = py('pdf', pdfDatei, join(aus, '14-pdf-seite'));
    pdf.seiten.forEach((s, i) => st.bilder.push({ datei: s.split('/').pop(), titel: `PDF „Kegelstrafen“, Seite ${i + 1}` }));
    pruefe('Jeder Gesamtbetrag aus der Abrechnung steht im PDF', [],
      MITGLIEDER.filter(p => !pdf.text.includes((stand.abrechnung[p].gesamt / 100).toFixed(2).replace('.', ','))));
  }
  station.ende = { aktuell, schnitt, proSuffi, summen, abrechnung: stand.abrechnung };
} catch (e) {
  if (!st) station('Ablauf', '');
  st.pruefungen.push({ was: 'Ablauf abgebrochen: ' + e.message, ok: false, soll: '', ist: '' });
  fehlerListe.push('Ablauf: ' + e.message);
} finally {
  server.kill();
  browser.kill();
  kasseProzess?.kill();
  await warte(300);
  rmSync(profil, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
}

// ===== Protokoll schreiben =====
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const alle = stationen.flatMap(s => s.pruefungen);
const qrFoto = stationen.flatMap(s => s.bilder).find(b => b.datei.startsWith('06-'));
const kette = station.ende ? DA.map(p => {
  const a = station.ende.abrechnung?.[p];
  return `<tr><td>${esc(p)}</td><td>${euro(strafe(p))}</td><td>${station.ende.summen[p] != null ? euro(station.ende.summen[p]) : '–'}</td><td>${a ? euro(a.aktuelle_strafen - GRUNDGEBUEHR) : 'Gast, nicht in der Abrechnung'}</td><td>${a ? euro(a.gesamt) : '–'}</td></tr>`;
}).join('') : '';
writeFileSync(join(aus, 'index.html'), `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>E2E-Protokoll Strafen-App Kasse</title>
<meta name="claude:search" content="Testprotokoll eines End-to-End-Tests: ein simulierter Kegelabend in der Strafen-App, Übergabe per QR-Code-Bildschirmfoto an die Kegelkasse, Abrechnung und PDF. Zeigt bestandene und fehlgeschlagene Prüfungen, eine Tabelle der Beträge pro Person und Bildschirmfotos jeder Station. Dunkler Kopf in Schwarz und Rot.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;600&family=Barlow+Condensed:wght@600;700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#111);--ink:light-dark(#151515,#eee);--leise:light-dark(#5c5c5c,#aaa);--linie:light-dark(#ddd,#333);--fl:light-dark(#f5f3f2,#1c1a1a);--rot:#c8102e;--gruen:light-dark(#1e7a46,#46b874)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
h1,h2{font-family:"Barlow Condensed",Barlow,sans-serif;font-weight:700;line-height:1.05}
header{background:#111;color:#f2f2f2;border-bottom:6px solid var(--rot)}
.kopf{max-width:1240px;margin:0 auto;padding:32px max(4vw,16px);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,300px);gap:32px;align-items:center}
header h1{font-size:clamp(34px,5vw,52px);margin:0 0 12px}
header .leise{color:#b5b5b5}
.urteil{font:700 clamp(26px,3.4vw,36px)/1.1 "Barlow Condensed",sans-serif;margin:8px 0;color:${fehlerListe.length ? '#ff6b7f' : '#5fd08d'}}
header ol{list-style:none;padding:0;margin:20px 0 0;display:flex;flex-wrap:wrap;gap:8px}
header ol a{display:block;color:#f2f2f2;text-decoration:none;border:1px solid #444;border-radius:8px;padding:8px 12px;min-height:44px}
header ol a:hover,header ol a:focus-visible{border-color:var(--rot);outline:none}
header img{width:100%;max-height:60vh;object-fit:contain;border-radius:12px;display:block}
main{max-width:1240px;margin:0 auto;padding:8px max(4vw,16px) 64px}
h2{font-size:32px;margin:48px 0 6px}
.leise{color:var(--leise)}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:16px;font-variant-numeric:tabular-nums}
th,td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--linie);vertical-align:top}
td:not(:first-child),th:not(:first-child){text-align:right;white-space:nowrap}
td:last-child{font-weight:600}
ul.p{list-style:none;padding:0;margin:12px 0}
ul.p li{padding:6px 0;border-bottom:1px solid var(--linie)}
ul.p b{display:inline-block;width:1.6em}
.ok b{color:var(--gruen)}.nein b{color:var(--rot)}
pre{background:var(--fl);padding:8px;border-radius:8px;white-space:pre-wrap;font-size:13px;overflow-x:auto}
.bilder{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:16px;margin-top:16px}
figure{margin:0;background:var(--fl);border:1px solid var(--linie);border-radius:10px;padding:8px}
figure img{width:100%;max-height:520px;object-fit:contain;object-position:top;display:block;background:#fff;border-radius:6px}
figcaption{font-size:15px;margin-top:6px}
@media(max-width:760px){.kopf{grid-template-columns:minmax(0,1fr)}header img{max-height:50vh}}
</style></head><body>
<header><div class="kopf"><div>
<h1>Strafen-App → KCSB-Kasse: ein Abend von Anfang bis Ende</h1>
<p class="urteil">${fehlerListe.length ? `${fehlerListe.length} von ${alle.length} Prüfungen fehlgeschlagen` : `Alle ${alle.length} Prüfungen bestanden`}</p>
<p class="leise">Lauf vom ${new Date().toLocaleString('de-DE')}. Simulierter Abend, frische Kasse in einem Wegwerf-Ordner; keine echten Daten, keine Bilderkennung.</p>
${fehlerListe.length ? '<ul>' + fehlerListe.map(f => `<li>${esc(f)}</li>`).join('') + '</ul>' : ''}
<ol>${stationen.map((s, i) => `<li><a href="#s${i + 1}">${esc(s.titel)}</a></li>`).join('')}</ol>
</div>${qrFoto ? `<img src="${esc(qrFoto.datei)}" alt="${esc(qrFoto.titel)}">` : ''}</div></header>
<main>
${kette ? `<h2>Die Kette in Zahlen</h2><p>Strafen pro Person von den Sollwerten (aus den Clubregeln gerechnet) über die App bis in die Abrechnung der Kasse.</p>
<div class="scroll"><table><thead><tr><th>Person</th><th>Soll</th><th>App, Ergebnis</th><th>Kasse, Strafen ohne Grundgebühr</th><th>Kasse, Gesamt</th></tr></thead><tbody>${kette}</tbody></table></div>
<p class="leise">Gast ${esc(GAST)}: ${euro(strafe(GAST))} Strafen in der App; die Kasse berechnet Gästen keine Striche (Pauschale, SPEC Abschnitt Gäste) und zeigt das beim Übernehmen als Hinweis. Abwesend: ${esc(ABWESEND.join(', '))}; sie zahlen den Durchschnitt von ${euro(station.ende.schnitt)}. Großer Deckel pro Suffi: ${euro(station.ende.proSuffi)}.</p>` : ''}
${stationen.map((s, i) => `<h2 id="s${i + 1}">${esc(s.titel)}</h2><p>${esc(s.text)}</p>
<ul class="p">${s.pruefungen.map(p => `<li class="${p.ok ? 'ok' : 'nein'}"><b>${p.ok ? '✓' : '✗'}</b>${esc(p.was)}${p.ok ? '' : `<pre>Soll: ${esc(JSON.stringify(p.soll))}\nIst:  ${esc(JSON.stringify(p.ist))}</pre>`}</li>`).join('')}</ul>
${s.hinweise?.length ? `<p><b>Meldungen der Kasse bei der Übernahme:</b></p><ul>${s.hinweise.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
<div class="bilder">${s.bilder.map(b => `<figure><a href="${esc(b.datei)}"><img src="${esc(b.datei)}" alt="${esc(b.titel)}" loading="lazy"></a><figcaption>${esc(b.titel)}</figcaption></figure>`).join('')}</div>`).join('')}
</main></body></html>`);
console.log((fehlerListe.length ? `${fehlerListe.length} von ${alle.length} Prüfungen fehlgeschlagen` : `ok: alle ${alle.length} Prüfungen bestanden`) + '\nProtokoll: ' + join(aus, 'index.html'));
if (fehlerListe.length) { fehlerListe.forEach(f => console.log('  ✗ ' + f)); process.exitCode = 1; }
