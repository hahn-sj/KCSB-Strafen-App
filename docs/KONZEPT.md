# KCSB Strafen-App – UX/UI-Konzept

Stand 18.11.2026. Entspricht den Klickdummys `klickdummy/index.html` (Handy) und `klickdummy/tablet.html` (Tablet). Ersetzt die erste Fassung vom 16.11. im Claude-Doc.

## Ziel und Rahmen

Die App ersetzt den Papier-Strafenzettel samt Schnaps-Liste: Der Schriftführer erfasst jeden Strich am Abend mit zwei Tipps auf dem Handy, und am Ende entsteht ein Code, den die Kasse einliest.

| Punkt | Festlegung |
| --- | --- |
| Gerät | Android-Handy im Hochformat (Pixel 10 als Referenz), später gebrauchtes Android-Tablet im Querformat |
| Nutzer | Ein festes Mitglied als Schriftführer, ein Gerät |
| Netz | Komplett offline, keine Anmeldung, kein Server |
| Umfang | Anwesenheit, Großer Deckel, 17 Vergehen, versch. Geldbeträge, Essen, Fußball (Sieg, Tor, Vorlage), Schnaps-Liste |
| Abgrenzung | Nur Strafensummen. Grundgebühr, Deckel-Aufteilung und Zahlungen bleiben in der Kasse |
| Projekt | Eigenes Vorhaben, getrennt von der KCSB-Kasse; gleiche Namen, Vergehen und Preise |
| Sprache | Deutsch |

Maßstab für den Erfolg: Ein Strich darf nicht länger dauern als auf Papier, also höchstens zwei Tipps und unter zwei Sekunden.

## Gestaltungsgrundsätze

Jeder Bildschirm folgt diesen Regeln, abgeleitet aus der Situation am Kegeltisch: eine Hand, wenig Licht, Ablenkung, Zeitdruck.

| Grundsatz | Umsetzung in der App |
| --- | --- |
| Daumenzone | Alles Häufige liegt unten: Hauptleiste, Aktionsleiste, in jedem Blatt der feste untere Teil mit den häufigen Strafen bzw. Personen. Oben stehen nur Anzeige und Menü |
| Große Trefferflächen | Kacheln 88 px hoch, Vergehen-Tasten mindestens 56 px, alle Ziele mindestens 44 px, 8 px Abstand |
| Ortsfestigkeit | Kacheln und Tasten wechseln am Abend nie ihren Platz. Reihenfolge wie auf dem Zettel. Einzige Ausnahme: Während eines Fußballspiels stehen Tor und Vorlage auf dem Tablet fest oben (Matrix) bzw. vorne (Kacheln) |
| Wiedererkennen statt Merken | Zettel-Ansicht mit Strichbündeln wie auf Papier; Vergehen heißen exakt wie im Katalog |
| Sofortige Rückmeldung | Jeder Strich: kurze Vibration, Zähler und Betrag auf der Kachel ändern sich, Hinweisleiste mit Name, Vergehen, Betrag und „Rückgängig“ |
| Fehler verzeihen statt verhindern | Keine Rückfragen bei kleinen Strafen; Korrektur jederzeit im Personenblatt. Rückfrage nur ab 5 € |
| Eine Ebene zur Zeit | Öffnet sich ein Blatt oder Dialog, verschwindet die Hinweisleiste, damit nichts übereinander liegt |
| Ein Modus zur Zeit | Fußball-Tasten erscheinen nur, solange ein Fußballspiel läuft; der Kopf zeigt „Fußball läuft“ |

## Aufbau der App (Handy)

Drei Bereiche in der Hauptleiste unten decken den laufenden Abend ab; alles Seltene liegt im Menü oben rechts.

| Bereich | Inhalt |
| --- | --- |
| Strafen (Start) | 5er-Streifen („+5“ · Getränk · zahlt · trinkt), Personenkacheln als Raster mit Name und Strafen bisher, Aktionsleiste „Fußball starten“ und „Spielende“ |
| Schnaps | Laufende Runde mit drei Feldern und „5 eintragen“, darunter die fertigen Runden (neueste oben) |
| Zettel | Übersicht in Papierform: Vergehen als Zeilen (gruppiert wie im Personenblatt: häufige, weitere, versch. Geldbeträge, Spielende mit den Fußball-Zeilen), Personen als Spalten, Strichbündel. Namenszeile und Summe bleiben beim Scrollen stehen; Namen antippen öffnet das Blatt nur zum Lesen, „Bearbeiten“ zeigt die Vergehen |
| Menü | Anwesenheit und Gäste, Essen, Abend abschließen, Frühere Abende, abgesetzt darunter „Neuen Abend beginnen“ |

### Personenblatt

Öffnet sich beim Tipp auf eine Kachel oder einen Namen im Zettel und dient zugleich als „Heute bei mir“ für Mitglieder. Aufbau von oben nach unten:

1. **Kopf:** Name, Tagessumme, bei offenem Blatt die letzte Aktion mit „Rückgängig“.
2. **Weitere Vergehen:** Lustwurf, Schnapszahl, 3 Getränke, Handy rumspielen, Handy laut, Perle auf der Bahn.
3. **Sonst über Spielende:** verlorenes Spiel, Fussball verloren, Fussball zu Null.
4. **Heute:** jedes Vergehen mit Anzahl und Betrag, Geldbeträge, Tore, Vorlagen, Siege. Jede Zeile hat einen Knopf, der einen Eintrag entfernt. Steht unter den Vergehen, damit diese immer an derselben Stelle liegen; die Tagessumme zeigt der Kopf.
5. **Fester unterer Teil:** im Fußball-Modus „Tor“ und „Vorlage“, darunter die acht häufigen Strafen (Pudel, Gasse, Kackstuhl, Königsmord, Glockenläuten, Alle 9, Kranz Hand, übers Seil springen), ganz unten „Geldbetrag“, „Offen lassen“ und „Schließen“ bzw. „Fertig“.

Schließen: nach unten wischen, Zurück-Geste, Esc oder Tipp über das Blatt.

## Abläufe

### Abend starten

1. „Neuer Abend“ (Menü). Ist der laufende Abend nicht abgeschlossen, nennt die Rückfrage Einträge, Personen, Schnaps-Runden und Betrag. Ist er abgeschlossen, fragt sie, ob der Code schon bei der Kasse ist; der Abend bleibt unter „Frühere Abende“.
2. Alle 12 Mitglieder stehen in Zettel-Reihenfolge als anwesend bereit; wer fehlt, wird abgetippt. Darüber steht das Datum des Abends, änderbar. Solange nichts erfasst ist, folgt es dem heutigen Tag.
   Wer schon Einträge hat, wird nur nach Rückfrage abwesend; die Einträge bleiben gespeichert, fehlen aber in Summen und Export, bis die Person wieder anwesend ist.
3. Großer Deckel: Kästchen rechts neben jeder anwesenden Person, darüber der Spaltenkopf. Gäste mit Namen hinzufügen (bis 16 Zeichen, auf der Kachel bis zu zwei Zeilen); Gäste ohne Einträge lassen sich wieder entfernen.
4. „Los · 9 da“, inaktiv, solange niemand anwesend ist. Nur Anwesende erscheinen als Kacheln. Nachzügler über „+ Weitere Person“.

### Einzelstrich

1. Person antippen, das Blatt fährt hoch.
2. Vergehen antippen. Der Strich ist gesetzt, das Blatt schließt sich, die Hinweisleiste zeigt „Benno · Pudel · 0,25 €“ mit „Rückgängig“ (5 Sekunden).

Ab 5 € fragt die App einmal nach, mit Person und Vergehen im Titel („CV: Handy laut?“) und dem Betrag groß. Mehrere Striche für eine Person: Kachel lang drücken oder im Blatt „Offen lassen“; dann bleibt das Blatt offen und der Kopf zeigt die letzte Aktion.

Bei „Alle 9“ und „Kranz Hand“ zahlt der Werfer nicht: Alle anderen Anwesenden, auch Gäste, bekommen je einen Strich. Erfasst wird mit denselben zwei Tipps (Werfer, Vergehen). Die Buchung bleibt eine Einheit: Im Blatt des Werfers steht „Alle 9 geworfen · 11 andere“, und Minus, Korrigieren oder das Minus bei einem Zahlenden fragen „Alle 9 von Benno (22:14) entfernen?“ und nehmen dann alle Striche zurück. In der Zettel-Matrix zeigt die angetippte Zelle kurz „geworfen“, die ganze Zeile leuchtet auf. Die Hinweisleiste zeigt „Benno · Alle 9 · 11 andere je 1,00 €“; „Rückgängig“ nimmt die ganze Buchung zurück. Neben dem Preis steht „alle anderen“.

### Fußball

1. „Fußball starten“ in der Aktionsleiste; der Kopf zeigt „Fußball läuft“.
2. Während des Spiels stehen „Tor“ und „Vorlage“ im festen unteren Teil jedes Personenblatts.
3. „Spielende“ beendet den Modus. Ein Spiel ohne Wertung lässt sich dort ebenfalls beenden.

### Spielende

Eine Taste, drei Arten:

| Art | Schritte | Ergebnis |
| --- | --- | --- |
| Spiel | Verlierer antippen, buchen | 1,50 € je Verlierer |
| Fußball | Verlierer antippen, bei Bedarf „Zu Null“, buchen | 5,00 € je Verlierer, mit „Zu Null“ stattdessen 10,00 €. Alle übrigen Anwesenden bekommen einen Sieg, abwählbar |
| Einzelwertung | Pro Mitspieler Schnelltasten +0,25 / +0,50 / +1 / +2 aufaddieren, „0“ setzt zurück | Geldbetrag pro Person (Zeile „versch. Geldbeträge“); wer leer bleibt, zahlt nichts |

„Buchen“ ist inaktiv, solange nichts gewählt ist. Eine Sammelbuchung lässt sich über die Hinweisleiste als Ganzes zurücknehmen.

### 5er-Schnaps

Jede geworfene 5 ist ein Tipp auf den 5er-Streifen. Die App führt den Dreier-Zyklus:

1. **Erste 5:** „Welcher Schnaps?“ Getränk aus Vorschlägen antippen oder als Freitext eingeben. Wer geworfen hat, wird nicht erfasst.
2. **Zweite 5:** „Wer zahlt?“ Person antippen. Das Getränk lässt sich hier noch ändern.
3. **Dritte 5:** „Wer trinkt?“ Person antippen. Die Runde ist fertig, der Zyklus beginnt neu.

Dieselbe Person darf zahlen und trinken. Fünfen zählen in jedem Spiel, auch beim Fußball. „Letzte 5 zurücknehmen“ wirkt nur auf die laufende Runde. Fertige Runden sind eigene Einträge: Sie lassen sich im Bereich Schnaps antippen, um das Getränk zu ändern oder die Runde zu löschen, und verschieben sich dabei nie gegenseitig. Ist eine Runde bestellt, hakt man sie im leeren Kästchen rechts mit einem Tipp ab. Ab zwei offenen Runden steht darüber, was noch offen ist (etwa „2× Korn, 1× Ouzo“), mit „Alle bestellt“ für alle auf einmal. Bestellte Runden bleiben an ihrem Platz, erscheinen durchgestrichen und gehen als `durchgestrichen` an die Kasse, wo sie mitzählen. Am Handy zeigt der Reiter Schnaps die Zahl der offenen Runden. Ein angefangener Zyklus verfällt beim Abschluss.

### Team-Auslosung

Für Spiele mit zugelosten 2er-Teams. Der Knopf „Teams“ (Würfel) neben „Spielende“ öffnet das Fenster mit der Lostrommel; im Topf sind alle Anwesenden, bei ungerader Zahl zusätzlich Garfield. „Auslosen“ dreht die Trommel und zeigt nacheinander zwei Namen (die Taste zeigt so lange „Zieht …“), „Team bestätigen“ setzt das Team in die Liste, „Nächstes Team auslosen“ zieht weiter. Sind nur noch zwei im Topf, stehen sie ohne Trommel sofort als letztes Team da und werden wie jedes Team bestätigt. „Neu auslosen“ fragt nach und beginnt von vorn, ebenso jede Änderung der Anwesenheit. Die Teams haben keine Folgen für Strafen oder Export.

### Essen

Menü, „Essen“: Liste der Anwesenden, Gericht als Freitext. Bereits eingegebene Gerichte erscheinen als Tasten; solange es keine gibt, steht der Cursor gleich im Feld. „Abbrechen“ verwirft die Eingabe.

### Korrigieren

- Direkt danach: „Rückgängig“ in der Hinweisleiste bzw. im Blattkopf.
- Später: Person antippen, unter „Heute“ den Eintrag mit dem Knopf daneben entfernen. Der Blattkopf bietet danach „Rückgängig“ an.
- Schnaps: laufende Runde über „Letzte 5 zurücknehmen“, fertige Runden im Bereich Schnaps.

Einen eigenen Verlauf gibt es nicht; jeder Eintrag trägt intern weiter seine Uhrzeit.

## Abschluss und Export

1. Menü, „Abend abschließen“. Ein Satz erklärt, dass Abschließen sperrt, den Code erstellt und sich wieder öffnen lässt. Dann die Lückenprüfung: fehlendes Essen (führt zum Eintragen und zurück), nicht bestellte Schnaps-Runden (führt zum Schnaps), laufendes Fußballspiel (ohne Wertung beenden), Abwesende mit Einträgen (führt zur Anwesenheit), angefangene Schnaps-Runde (verfällt). Bei Lücken heißt die Taste „Trotzdem abschließen“.
2. Summen pro Person und gesamt.
3. „Abschließen“ sperrt den Abend. Ein Banner zeigt „Abend abgeschlossen“ mit „Ergebnis“ (Taste) und „Wieder öffnen“ (Textlink); Aktionsleiste und 5er-Streifen verschwinden, Personenblätter sind nur noch lesbar.
4. Ergebnis: Gesamtbetrag groß, darunter gleich der QR-Code für die Kasse mit Anleitung, dann Personen nach Betrag sortiert und die Zusammenfassung:

| Form | Zweck | Weg |
| --- | --- | --- |
| QR-Code | Import in die Kasse, Sicherung | Bildschirmfoto, per Mail an den eigenen Rechner, in der Kasse mit den Belegen hochladen |
| Textcode | Ersatzweg für den Import | „Code teilen“, per Mail an sich selbst, in der Kasse einfügen |
| Lesbare Zusammenfassung | Club-Gruppe | „Zusammenfassung kopieren“: Strafen pro Person, Schnaps-Runden |

Der Textcode enthält die vollständigen Daten des Abends und endet mit einer Prüfsumme, damit die Kasse abgeschnittene oder veränderte Codes erkennt. Eine eigene Datei gibt es nicht. Das Format steht in `docs/EXPORTFORMAT.md` und in der Kasse unter `SPEC.md` 7.1. Wiederöffnen ist möglich; beim nächsten Abschluss entsteht ein neuer Code.

## Tablet (Querformat)

Zwei Ansichten, umschaltbar im Kopf; beide gefallen, welche bleibt, ist offen. Umgesetzt in `app/index.html`: Die App zeigt sie automatisch im Querformat ab 1000 px Breite, hochkant die Handy-Ansicht. Beide nutzen denselben Abend.

- **Zettel:** Matrix wie der Papierzettel, ein Tipp in eine Zelle setzt einen Strich. Zeilen für Vergehen, versch. Geldbeträge, Fußball (Sieg, Tor, Vorlage) und Essen; Summenzeile unten fest.
- **Kacheln:** links die Personen, rechts alle Vergehen als große Tasten, gruppiert wie im Personenblatt (häufige zuerst, dann „Weitere Vergehen“, zuletzt „Sonst über Spielende“). Person und Vergehen in beliebiger Reihenfolge antippen; eine halbe Auswahl verfällt nach 8 Sekunden oder beim nächsten anderen Tipp.
- **Rechte Leiste:** Schnaps mit drei Feldern. Bei der ersten 5 stehen dort Getränke-Tasten mit „+ Anderes“, danach die Namen für Zahler und Trinker. Darunter die fertigen Runden und unten „Spielende“.
- **Korrigieren:** Taste im Kopf. Der nächste Tipp auf eine Zelle oder ein Vergehen entfernt dort einen Strich, danach schaltet sich der Modus ab. Solange er an ist, rahmt ein roter Rand Matrix oder Kacheln, oben steht eine Leiste mit „Abbrechen“. Der Toast hat am Tablet einen festen Platz in der Leiste über „Spielende“ und verdeckt keine Zelle.

## Daten und Stammdaten

Die App führt eigene Stammdaten (`daten/stammdaten.json`) und speichert jeden Strich als einzelnen Eintrag; die Verbindung zur Kasse läuft allein über gleiche Namen.

- **Mitglieder:** 12 Kurznamen in Zettel-Reihenfolge, in der App pflegbar, identisch mit der Kasse.
- **Vergehen:** 17 Einträge mit Preis wie in der Kasse. Der beim Strich gültige Preis wird mitgespeichert.
- **Gäste:** pro Abend frei anlegbar.
- **Einträge:** Art (Strich, Geldbetrag, Tor, Vorlage, Sieg), Person, Uhrzeit, Betrag in Cent, entfernt ja/nein. Zähler und Summen werden daraus berechnet.
- **Schnaps:** laufende Runde (Getränk, zahlt) und fertige Runden (Getränk, zahlt, trinkt, Uhrzeit) getrennt von den Einträgen.
- **Speichern:** nach jedem Eintrag sofort auf dem Gerät.

## Erscheinungsbild

- **Farben:** zwei Schemen, umschaltbar über den Sonne/Mond-Knopf im Kopf. Bierdeckel (hell, Voreinstellung): Pappbeige, Kacheln heller mit Rand, Rot für die Hauptaktion. Kreidetafel (dunkel): Tafelgrün, Gelb als Akzent, Fußball hellblau. Beträge in Textfarbe, Auswahl in Textfarbe gefüllt. Werte in `docs/ENTSCHEIDUNGEN.md`, Abschnitt „Farbschemen“.
- **Schrift:** Barlow Condensed für Namen und Zahlen in Kacheln, Barlow für Text. Beträge in Tabellenziffern. Keine Schrift unter 14 px.
- **Bewegung:** Blätter fahren in etwa 0,2 s hoch und beim Schließen schneller wieder nach unten weg (auch nach dem Wischen). Der Toast kommt von unten, ein Seitenwechsel schiebt den Inhalt kurz aus der Richtung des Reiters herein. Jede 5 schreibt ihren Namen wie Tinte ins Schnapsfeld; die dritte zeigt die fertige Runde kurz im Streifen, in der Liste leuchtet sie auf. Bei reduzierter Bewegung bleiben nur kurze Überblendungen. Vibration kurz beim Strich, doppelt bei Sammelbuchung.
- **Gerät:** Handy hochkant, Tablet quer; die App erzwingt keine Ausrichtung mehr, weil dasselbe Manifest für beide gilt. Bildschirm bleibt während eines offenen Abends an.

## Ausbaustufen und offene Entscheidungen

| Stufe | Inhalt | Papier noch nötig? |
| --- | --- | --- |
| 0 | Klickdummys (erledigt) | Ja |
| 1 | Abend starten, Einzelstrich, Personenblatt mit Korrektur, Zettel-Ansicht, Speichern | Für Schnaps, Essen, Fußball |
| 2 | Spielende mit drei Arten, Fußball-Modus, Sonderbetrag, Essen | Für Schnaps |
| 3 | 5er-Schnaps, Abschluss, Export als QR-Code und Text | Nein |
| 4 | Tablet-Ansicht, Import in der Kasse | Nein |

Offen:

- [x] **Technik:** installierbare Web-App (PWA), entschieden am 18.11.2026.
- [x] **Exportformat** und Prüfsumme, festgelegt mit dem Import in der Kasse; Export in der App gebaut am 19.11.2026.
- [x] **Abgleich** mit der Original-Strafenliste im Ordner „Grundlage“ der Kasse, erledigt am 18.11.2026.
- [ ] **Tablet-Ansicht:** Zettel oder Kacheln.
- [ ] **Test am Tisch:** Klickdummy einen Abend parallel zum Papier bedienen und Fehltipps zählen.
