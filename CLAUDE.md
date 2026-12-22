# KCSB Strafen-App – Hinweise für Claude

Handy-App, mit der der Schriftführer des KC Spritney Biers (KCSB) am Kegelabend die Strafen erfasst. Sie ersetzt den Papier-Strafenzettel samt Schnaps-Liste: ein Gerät, offline, kein Konto. Am Ende entsteht ein Export, den die KCSB-Kasse einliest.

## Zuerst lesen

1. `PRODUCT.md`: Nutzer, Clubregeln, Grenzen, Grundsätze. Maßgeblich bei jeder Frage, was die App können muss.
2. `docs/KONZEPT.md`: Bildschirme und Abläufe, Stand der Klickdummys.
3. `docs/ENTSCHEIDUNGEN.md`: was schon entschieden ist und warum. Nicht neu aufrollen, ohne nachzufragen.
4. `klickdummy/index.html` (Handy) und `klickdummy/tablet.html` (Tablet): Referenz für Verhalten und Optik. Im Browser öffnen und durchklicken.

## Stand

- Technik: PWA in `app/`, entstanden aus dem Handy-Klickdummy. HTML und JavaScript ohne Framework, ohne Build-Schritt, ohne npm-Pakete. Offline über `app/sw.js`; Stammdaten lädt die App aus `daten/stammdaten.json`. Der Abend steht im `localStorage` und wird nach jeder Aktion gespeichert.
- Auslieferung über GitHub Pages aus dem Hauptverzeichnis; die App liegt unter `/app/`.
- Erster Test am Kegeltisch auf einem iPad (Safari/Chrome). Hochkant zeigt die App die Handy-Ansicht, quer ab 1000 px Breite die Tablet-Ansicht mit Zettel-Matrix und Kacheln (umschaltbar) und der Schnaps-Leiste rechts.
- Rauchtest: `node test/smoke.mjs` (braucht `chromium` und `python3`). Prüft Anwesenheit (vorausgewählt, Rückfrage bei Einträgen), das Leseblatt aus dem Zettel, Team-Auslosung (Garfield, Überspringen, Neu auslosen, Neustart), Strich, die Sperre gegen Doppeltipps, das Farbschema (Voreinstellung, Umschalten, Neustart), die Queransicht (Zelle, Korrigieren, Kacheln), Speichern, den Neustart ohne Netz, den Export (Prüfsumme, Inhalt) und frühere Abende.
- End-to-End-Test: `node test/e2e_kasse.mjs [Ausgabeordner]` (braucht zusätzlich die KCSB-Kasse mit `.venv` daneben oder `KCSB_KASSE=<Ordner>`). Spielt einen ganzen Abend in der App durch, lädt das QR-Bildschirmfoto in eine Kasse mit Wegwerf-Datenordner, übernimmt, rechnet ab, schließt ab und prüft das PDF. Die Rechnungserkennung ist simuliert (`test/e2e_kasse.py`), die echte Bilderkennung wird nie aufgerufen. Schreibt `index.html` mit Bildschirmfotos als Protokoll.
- Export: Nach dem Abschluss zeigt die App den Code `KCSB1.<Daten>.<Prüfsumme>` als QR-Code und als Text. Format festgelegt in der KCSB-Kasse (`SPEC.md` 7.1), Felder in `docs/EXPORTFORMAT.md`; der Import dort ist gebaut. Der QR-Code kommt aus `app/qrcode.js` (fremde MIT-Bibliothek, nicht bearbeiten).

## Regeln für die Arbeit

- Oberfläche nur auf Deutsch. Bezeichner im Code deutsch, wie in der KCSB-Kasse (`mitglied`, `vergehen`, `preis_cent`).
- Geldbeträge immer als ganze Cent (Ganzzahl), nie als Gleitkommazahl.
- Kurznamen der Mitglieder und Namen der Vergehen exakt wie in `daten/stammdaten.json`, das der KCSB-Kasse entspricht. Schreibweisen wie „Fussball verloren“ nicht „korrigieren“, sonst scheitert der Import.
- Das Projekt KCSB-Kasse (`/home/hahn/Projekte/KCSB-Kasse`) nicht verändern. Gemeinsam sind nur Stammdaten und das Exportformat.
- Die Hauptgeste nicht verlängern: Ein Einzelstrich ist Person antippen, Vergehen antippen. Mehr Tipps oder Rückfragen nur, wo PRODUCT.md es verlangt.
- Bei Widerspruch zwischen Klickdummy und PRODUCT.md gilt PRODUCT.md. Dann nachfragen, statt still eine Seite anzupassen.

## Clubregeln, die leicht falsch umgesetzt werden

- **5er-Schnaps:** Die erste 5 legt nur das Getränk fest; wer sie geworfen hat, wird nicht erfasst. Die zweite 5 bestimmt, wer zahlt, die dritte, wer trinkt. Dieselbe Person darf zahlen und trinken. Fertige Runden werden als eigene Einträge gespeichert und verschieben sich nie rückwirkend. Ein angefangener Zyklus verfällt beim Abschluss. Fertige Runden lassen sich als bestellt abhaken; das ist nicht dasselbe wie Löschen: Sie bleiben erhalten und gehen als `durchgestrichen: true` an die Kasse, die sie mitzählt (auf Papier heißt Durchstreichen „erledigt“).
- **Spielende:** „verlorenes Spiel“ 1,50 € je Verlierer. Beim Fußball 5,00 € je Verlierer; „zu Null“ ersetzt das durch 10,00 €. Alle übrigen Anwesenden bekommen einen Sieg, abwählbar. Einzelwertung bucht frei addierte Beträge pro Person als Geldbetrag (Zeile „versch. Geldbeträge“) (Schnelltasten 0,25 €, 0,50 €, 1 €, 2 €).
- **Rückfrage** nur bei Vergehen ab 5,00 €.
- **Alle 9 und Kranz Hand:** Der Werfer wird angetippt, zahlt aber nicht. Alle anderen Anwesenden, auch Gäste, bekommen je einen Strich. Die Kasse rechnet nur Striche × Preis je Person, deshalb müssen die Striche bei den Zahlenden stehen. Die Striche einer Buchung hängen über `g` zusammen, der Werfer steht als `w` daran (nur auf dem Gerät, nicht im Export); Entfernen, Minus und Korrigieren nehmen nach Rückfrage immer die ganze Buchung.
- **Abschluss** sperrt den Abend. „Neuer Abend“ fragt immer nach; ein nicht abgeschlossener Abend wird verworfen, ein abgeschlossener bleibt unter „Frühere Abende“.
- Die App führt nur Strafensummen. Grundgebühr, Aufteilung der Rechnung und Zahlungen bleiben in der Kasse.

## Offene Punkte

- Welche Tablet-Ansicht bleibt: Zettel-Matrix oder Kacheln.
- Farbschemen auf iPad und Pixel bei Kneipenlicht ansehen (bisher nur Chromium); das rote Logo wirkt auf Tafelgrün etwas fremd.
- Styleguide (Artefakt in claude.ai) zeigt noch Schwarz-Rot; auf Bierdeckel und Kreidetafel umstellen.
- Ideen, noch nicht entschieden: Schnapsfeld füllt sich mit jeder 5; Gesamtbetrag zählt am Ende hoch.

## Gestaltung

- Zwei Farbschemen, beide als CSS-Variablen in `app/index.html`: **Bierdeckel** (hell, Voreinstellung) und **Kreidetafel** (dunkel). Der Sonne/Mond-Knopf im Kopf schaltet in jeder Ansicht um; die Wahl steht unter `kcsb.schema` im `localStorage`, getrennt vom Abend. Farben nur über die Variablen setzen, nie fest im Code. Die Variable `--rot` ist die Akzentfarbe (auf der Kreidetafel gelb). Farbwerte und Entscheidungen: `docs/ENTSCHEIDUNGEN.md`, Abschnitt „Farbschemen“. Das frühere Schwarz-Rot (#111111, #C8102E) ist kein Schema mehr, bleibt aber Clubfarbe in Kasse und PDF.
- Schriften: Barlow und Barlow Condensed.
- Logo-Dateien liegen in der KCSB-Kasse unter `src/kcsb_kasse/ui/statisch/`; `app/kcsb_logo.svg` ist eine Kopie davon. Gestaltungsrichtung „Strichliste“: `docs/ENTWURF-STRICHLISTE.md`.
- Für Gestaltungsarbeit ist das Impeccable-Plugin eingerichtet: PRODUCT.md liegt im Hauptverzeichnis, ein DESIGN.md gibt es noch nicht.
