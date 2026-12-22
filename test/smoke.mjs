// Rauchtest der App: node test/smoke.mjs
// Startet einen lokalen Server und Headless-Chromium, legt einen Abend an, setzt einen Strich,
// beendet den Server und prüft, dass die App offline mit dem Strich wieder startet und den Export erzeugt.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const wurzel = new URL('..', import.meta.url).pathname;
const profil = mkdtempSync(join(tmpdir(), 'kcsb-'));
const server = spawn('python3', ['-m', 'http.server', '8765', '-b', '127.0.0.1'], { cwd: wurzel, stdio: 'ignore' });
const browser = spawn('chromium', ['--headless', '--remote-debugging-port=9333', '--user-data-dir=' + profil, '--window-size=412,900', 'about:blank'], { stdio: 'ignore' });
const warte = ms => new Promise(r => setTimeout(r, ms));
async function bis(f, was) {
  for (let i = 0; i < 100; i++) { try { const v = await f(); if (v) return v; } catch {} await warte(100); }
  throw new Error('Zeitüberschreitung: ' + was);
}

try {
  const seite = await bis(async () => (await (await fetch('http://127.0.0.1:9333/json/list')).json()).find(t => t.type === 'page'), 'Chromium');
  const ws = new WebSocket(seite.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  let id = 0;
  const offen = new Map(), fehler = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) offen.get(d.id)(d);
    if (d.method === 'Runtime.exceptionThrown') fehler.push(d.params.exceptionDetails);
  };
  const cdp = (method, params = {}) => new Promise((ok, nein) => {
    offen.set(++id, d => d.error ? nein(new Error(d.error.message)) : ok(d.result));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const js = async a => (await cdp('Runtime.evaluate', { expression: a, awaitPromise: true, returnByValue: true })).result.value;
  const klick = sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const benno = `document.querySelector('.kachel[data-p="Benno"]')?.getAttribute('aria-label')`;

  await cdp('Runtime.enable');
  await cdp('Page.navigate', { url: 'http://127.0.0.1:8765/app/' });
  await bis(() => js(`!!document.querySelector('[data-a="anw"]')`), 'Anwesenheit');
  assert.deepEqual(await js(`[...document.querySelectorAll('[data-a="anw"]')].map(b => b.dataset.p)`),
    ['Ulf', 'Kim', 'Niggel', 'Chris C', 'CV', 'Benno', 'Wenzel', 'Hahn', 'Reidi', 'Kuhni', 'Lomme', 'Winnie']);
  // Alle Mitglieder sind vorausgewählt; wer fehlt, wird abgetippt
  assert.equal(await js(`[...document.querySelectorAll('[data-a="anw"]')].every(b => b.getAttribute('aria-pressed') === 'true')`), true);
  for (const p of ['Ulf', 'Niggel', 'Chris C', 'CV', 'Wenzel', 'Hahn', 'Reidi', 'Kuhni', 'Lomme', 'Winnie']) await klick(`[data-a="anw"][data-p="${p}"]`);
  assert.equal(await js(`document.querySelector('.fuss [data-a="ovzu"]').textContent`), 'Los · 2 da');
  await klick('.fuss [data-a="ovzu"]');

  // Team-Auslosung: zwei Anwesende ergeben ein Team; ein Dritter bringt Garfield in den Topf und beginnt von vorn
  const teams = `[...document.querySelectorAll('.lliste li')].map(l => [...l.querySelectorAll('b')].map(b => b.textContent).sort().join('+'))`;
  const losen = async () => {
    await klick('[data-a="losen"]');
    assert.equal(await js(`document.querySelector('[data-a="losok"]').disabled`), true);
    await klick('[data-a="losskip"]');  // ein Tipp auf die Trommel überspringt die Show
    assert.equal(await js(`document.querySelector('[data-a="losok"]').disabled`), false);
    await klick('[data-a="losok"]');
  };
  // Bleiben zwei übrig, stehen sie ohne Trommel gleich als Team da
  const direkt = async () => {
    assert.equal(await js(`!document.querySelector('.dreht') && !document.querySelector('[data-a="losok"]').disabled`), true);
    await klick('[data-a="losok"]');
  };
  const ulf = async () => { await klick('[data-a="menu"]'); await klick('[data-a="start"]'); await klick('[data-a="anw"][data-p="Ulf"]'); await klick('.fuss [data-a="ovzu"]'); };
  await klick('[data-a="los"]');
  await direkt();
  assert.deepEqual(await js(teams), ['Benno+Kim']);
  assert.match(await js(`document.querySelector('.lteam').textContent`), /Alle Teams sind ausgelost/);
  await klick('[data-a="ovzu"]');
  await ulf();
  await klick('[data-a="los"]');
  assert.equal(await js(`document.querySelector('.lteam').textContent`), 'Im Topf: Ulf, Kim, Benno, Garfield');
  await losen();
  await direkt();
  assert.deepEqual((await js(teams)).flatMap(x => x.split('+')).sort(), ['Benno', 'Garfield', 'Kim', 'Ulf']);
  await klick('[data-a="losneu"]');
  await klick('[data-a="ja"]');
  assert.equal(await js(`document.querySelectorAll('.lliste li').length`), 0);
  await klick('[data-a="ovzu"]');
  await ulf();
  await klick('[data-a="los"]');
  await direkt();
  await klick('[data-a="ovzu"]');

  await klick('.kachel[data-p="Benno"]');
  await klick('[data-a="strich"][data-v="Pudel"]');
  assert.match(await js(benno), /0,25\s€/);

  // Prelltipp: Ein echter Doppeltipp auf eine Kachel öffnet nur das Blatt und bucht nichts
  await warte(400);  // nach dem Schließen des Blatts sind echte Tipps kurz gesperrt
  const [x, y] = await js(`(() => { const r = document.querySelector('.kachel[data-p="Kim"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  for (const type of ['mousePressed', 'mouseReleased', 'mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  assert.equal(await js(`document.querySelector('#t-blatt')?.textContent + (document.querySelector('.ov') ? ' mit Fenster' : '')`), 'Kim');
  await klick('[data-a="zu"]');
  assert.match(await js(`document.querySelector('.kachel[data-p="Kim"]').getAttribute('aria-label')`), /0,00\s€/);

  // Wer schon Einträge hat, wird nur nach Rückfrage abwesend
  await klick('[data-a="menu"]'); await klick('[data-a="start"]');
  await klick('[data-a="anw"][data-p="Benno"]');
  assert.equal(await js(`document.querySelector('#t-ov').textContent`), 'Benno abwesend setzen?');
  await klick('[data-a="start"]');
  assert.equal(await js(`document.querySelector('[data-a="anw"][data-p="Benno"]').getAttribute('aria-pressed')`), 'true');
  await klick('.fuss [data-a="ovzu"]');

  // Schnaps: drei Fünfen ergeben eine Runde, der Haken markiert sie als bestellt, sie bleibt aber erhalten
  await klick('[data-a="fuenfblatt"]');
  await klick('[data-a="drink"][data-g="Korn"]');
  await klick('[data-a="fuenfblatt"]');
  await klick('[data-a="fuenf"][data-p="Kim"]');
  await klick('[data-a="fuenfblatt"]');
  await klick('[data-a="fuenf"][data-p="Benno"]');
  const reiter = `document.querySelector('[data-a="view"][data-v="schnaps"]').textContent`;
  assert.match(await js(reiter), /Schnaps1/);
  await klick('[data-a="menu"]');
  await klick('[data-a="ab"]');
  assert.match(await js(`document.querySelector('.pruef').textContent`), /1 Schnaps-Runde noch nicht bestellt/);
  await klick('[data-a="zuschnaps"]');
  assert.equal(await js(`!document.querySelector('[data-a="allebestellt"]')`), true);  // erst ab zwei offenen Runden
  await klick('[data-a="bestellt"]');
  assert.equal(await js(`document.querySelector('[data-a="bestellt"]').getAttribute('aria-pressed')`), 'true');
  assert.equal(await js(reiter), 'Schnaps');
  // Name im Zettel öffnet das Blatt nur zum Lesen; „Bearbeiten“ zeigt die Vergehen
  await klick('[data-a="view"][data-v="zettel"]');
  await klick('[data-a="lesen"][data-p="Kim"]');
  assert.equal(await js(`!document.querySelector('.blatt [data-a="strich"]') && !!document.querySelector('[data-a="bearbeiten"]')`), true);
  await klick('[data-a="bearbeiten"]');
  assert.equal(await js(`!!document.querySelector('.blatt [data-a="strich"]')`), true);
  await klick('.fuss [data-a="zu"]');
  await klick('[data-a="view"][data-v="strafen"]');

  // Zettel: alle Personen gleich breit über die ganze Breite, im Hochformat wie nach dem Abschluss im Querformat
  const raster = `(() => { const b = [...document.querySelectorAll('.zettel .r1 th:not(.ecke)')].map(e => e.getBoundingClientRect().width), w = document.querySelector('.zwrap');
    return Math.max(...b) - Math.min(...b) < 1 && Math.abs(document.querySelector('.zettel').offsetWidth - w.clientWidth) <= 1; })()`;
  await cdp('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: true });
  await klick('[data-a="view"][data-v="zettel"]');
  assert.equal(await js(raster), true);
  await klick('[data-a="view"][data-v="strafen"]');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile: true });
  await bis(() => js(`!!document.querySelector('.quer .zettel')`), 'Queransicht');
  await js('S.closed = true, render()');
  assert.equal(await js(raster), true);
  await js('S.closed = false, render()');

  // iPad quer: Zelle setzt einen Strich, Korrigieren nimmt ihn zurück, Kacheln in beliebiger Reihenfolge
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile: true });
  const zelle = `document.querySelector('.z[data-p="Benno"][data-k="Pudel"]')?.textContent`;
  await bis(() => js(zelle), 'Queransicht');
  await klick('.z[data-p="Benno"][data-k="Pudel"]');
  assert.equal(await js(zelle), '||');
  await klick('[data-a="korr"]');
  await klick('.z[data-p="Benno"][data-k="Pudel"]');
  assert.equal(await js(zelle), '|');
  await klick('[data-a="tview"][data-v="kacheln"]');
  await klick('[data-a="selv"][data-k="Gasse"]');
  await klick('[data-a="selp"][data-p="Benno"]');
  assert.match(await js(`document.querySelector('[data-a="selp"][data-p="Benno"]').textContent`), /0,75/);

  // Alle 9: Benno wirft, Kim zahlt
  await klick('[data-a="tview"][data-v="zettel"]');
  await klick('.z[data-p="Benno"][data-k="Alle 9"]');
  const alle9 = `['Benno','Kim'].map(p => document.querySelector('.z[data-p="'+p+'"][data-k="Alle 9"]').textContent)`;
  assert.deepEqual(await js(alle9), ['geworfen', '|']);  // die Zelle des Werfers zeigt kurz „geworfen“
  // Korrigieren an einer Zelle der Zahlenden nimmt nach Rückfrage die ganze Buchung, Rückgängig bringt sie zurück
  await klick('[data-a="korr"]');
  await klick('.z[data-p="Kim"][data-k="Alle 9"]');
  assert.match(await js(`document.querySelector('.ov .titel').textContent`), /^Alle 9 von Benno/);
  await klick('.ov [data-a="ja"]');
  assert.equal(await js(`document.querySelector('.z[data-p="Kim"][data-k="Alle 9"]').textContent`), '');
  await klick('[data-a="toastundo"]');
  assert.equal(await js(`document.querySelector('.z[data-p="Kim"][data-k="Alle 9"]').textContent`), '|');

  // Fußball: Tor und Vorlage fest oben, auch nach dem Scrollen direkt unter der Summe
  await klick('[data-a="fbstart"]');
  assert.equal(await js(`!!document.querySelector('thead .z[data-k="tor"]') && !document.querySelector('tbody .z[data-k="tor"]')`), true);
  assert.equal(await js(`(() => { document.querySelector('.zwrap').scrollTop = 9999;
    const [s, t, v] = ['.r2 td', '.fbk td', '.fbk + .fbk td'].map(q => document.querySelector(q).getBoundingClientRect());
    return Math.abs(s.bottom - t.top) < 1.5 && Math.abs(t.bottom - v.top) < 1.5; })()`), true);
  await klick('[data-a="tview"][data-v="kacheln"]');
  assert.equal(await js(`document.querySelector('.vg .vt').dataset.k`), 'tor');
  await cdp('Emulation.clearDeviceMetricsOverride');
  await bis(() => js(benno), 'zurück zur Handy-Ansicht');
  await js('navigator.serviceWorker.ready.then(() => true)');

  // Farbschema: Bierdeckel ist voreingestellt, der Knopf im Kopf schaltet um, die Wahl übersteht den Neustart
  const farbschema = `[document.documentElement.dataset.schema, getComputedStyle(document.body).backgroundColor].join(' ')`;
  assert.equal(await js(farbschema), 'bierdeckel rgb(239, 228, 205)');
  await klick('.kopf [data-a="schema"]');
  await bis(async () => (await js(farbschema)) === 'kreidetafel rgb(20, 35, 29)', 'dunkles Schema');
  await bis(() => js(`document.querySelector('.kopf [data-a="schema"]').getAttribute('aria-pressed') === 'true'`), 'Knopf gedrückt');

  server.kill();
  await cdp('Page.reload');
  assert.match(await bis(() => js(benno), 'Neustart offline'), /0,75\s€/);
  assert.equal(await js('!!navigator.serviceWorker.controller'), true);
  assert.equal(await js(farbschema), 'kreidetafel rgb(20, 35, 29)');
  await klick('[data-a="los"]');
  assert.deepEqual(await js(teams), ['Benno+Kim']);
  await klick('[data-a="ovzu"]');
  assert.equal(await js(`document.fonts.ready.then(() => document.fonts.check('600 24px "Barlow Condensed"'))`), true);

  // Export offline: Abschluss zeigt QR-Code und Code im Format der Kasse (SPEC 7.1)
  await klick('[data-a="menu"]');
  await klick('[data-a="ab"]');
  await klick('[data-a="abok"]');
  const code = await bis(() => js(`document.querySelector('#code')?.value`), 'Exportcode');
  assert.equal(await js(`!!document.querySelector('.qr svg path')`), true);
  const [kennung, teil, pruefsumme] = code.split('.');
  assert.equal(kennung, 'KCSB1');
  assert.equal(createHash('sha256').update(teil).digest('hex').slice(0, 8), pruefsumme);
  const d = JSON.parse(gunzipSync(Buffer.from(teil, 'base64url')));
  assert.deepEqual(d.strafenzettel.spalten.map(s => [s.name, s.striche.map(x => x.vergehen + ' ' + x.anzahl).join(', '), s.siege]),
    [['Kim', 'Alle 9 1', null], ['Benno', 'Pudel 1, Gasse 1', null]]);
  assert.deepEqual(d.schnapsliste.zeilen.map(z => [z.getraenk, z.zahlt, z.trinkt, z.durchgestrichen]), [['Korn', 'Kim', 'Benno', true]]);
  // Neuer Abend nach dem Abschluss nur nach Rückfrage; der alte bleibt unter „Frühere Abende“ mit demselben Code
  await klick('[data-a="ovzu"]');
  await klick('[data-a="menu"]');
  await klick('[data-a="neu"]');
  assert.equal(await js(`document.querySelector('#t-ov').textContent`), 'Neuen Abend beginnen?');
  await klick('[data-a="ja"]');
  await klick('.fuss [data-a="ovzu"]');
  await klick('[data-a="menu"]');
  await klick('[data-a="archiv"]');
  await klick('[data-a="alt"]');
  assert.equal(await bis(() => js(`document.querySelector('#code')?.value`), 'Code des früheren Abends'), code);
  assert.deepEqual(fehler, []);
  console.log('ok: Reihenfolge, Team-Auslosung, Strich, iPad quer (Zelle, Korrigieren, Kacheln, Alle 9, Fußball oben), Speichern, Schnaps bestellt, Neustart offline mit Schriften, Export, Frühere Abende');
  ws.close();
} finally {
  server.kill();
  browser.kill();
  rmSync(profil, { recursive: true, force: true });
}
