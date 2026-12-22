# Entscheidungen

Was bisher entschieden wurde und warum. Neueste Änderungen stehen am Ende.

## Grundlagen (Konzeptrunden, 16.11.2026)

| Thema | Entscheidung | Begründung |
| --- | --- | --- |
| Gerät | Zuerst Handy hochkant (Pixel 10), später Tablet quer | Handy ist immer dabei und einhändig bedienbar; ein iPad ist nicht nötig, ein gebrauchtes Android-Tablet reicht |
| Nutzer | Ein Schriftführer, ein Gerät | Keine Synchronisation und keine Konflikte bei 12 Leuten an einem Tisch |
| Umfang | Ganzer Zettel inklusive Schnaps-Liste | Solange ein Teil fehlt, braucht man doch wieder Papier |
| Verbindung zur Kasse | Komplett autark und offline; Export als Code, den die Kasse einliest | Unabhängig vom Netz auf der Kegelbahn; ersetzt die Bilderkennung durch exakte Daten |
| Hauptfall | Einzelstrich direkt nach Zuruf; Verlierer am Spielende gesammelt | So läuft es heute auf Papier |
| Sichtbarkeit | Zettel-Ansicht auf dem Gerät zum Herumzeigen | Ersetzt den offen liegenden Papierzettel |
| Hauptgeste | Personenkacheln zuerst, dann Vergehen | Gerufen wird „Name plus Vergehen“; 14 große Kacheln trifft man blind |
| Blatt nach Strich | Schließt sofort | Mehrere Strafen für eine Person auf einmal sind selten |
| Fußball | Tore und Vorlagen laufend während des Spiels; Teams wechseln, auch Einzelspiele und zugeloste Partner | Deshalb keine Team-Verwaltung |
| Korrigieren | Jeder Strich ein Eintrag mit Uhrzeit; „Rückgängig“; Rückfrage nur ab 5 € | Kleine Strafen ohne Bremse, teure Fehltipps abgesichert |
| Stammdaten | In der App gepflegt, Kurznamen identisch mit der Kasse | App bleibt autark, Import ordnet über Namen zu |
| Export | Textcode zum Kopieren und Datei zum Teilen, mit Prüfsumme | Ein reiner Hash enthält keine Daten |
| Technik | Native Android ist in Ordnung; endgültig erst nach Test der Klickdummys | Getrenntes Projekt, nichts in der Kasse anlegen |
| Abendstart | Alle Mitglieder vorausgewählt, Fehlende abtippen (Nachtrag 21.12.2026, vorher: Anwesende antippen), Gäste ergänzen, Großer Deckel umschalten | |
| Kachel-Reihenfolge | Wie auf dem Zettel; Vergehen seit 21.12.2026 überall in Gruppen (siehe „Zweite Design-Kritik“) | Der Schriftführer kennt sie vom Papier |
| Fußball-Modus | „Tor“ und „Vorlage“ nur während des Spiels im Blatt | |
| Spielende Fußball | Übrige Mitspieler werden automatisch Sieger; „zu Null“ ersetzt die 5 € durch 10 € | Clubregel |
| 5er-Schnaps | Erste 5 sucht aus, zweite zahlt, dritte trinkt; läuft den ganzen Abend nebenher | Clubregel |
| Versch. Geldbeträge | Für Spiele mit Einzelwertung, Beträge je nach Abschneiden | Keine festen Staffeln |
| Essen | Freitext | |
| Hauptleiste | Strafen, Schnaps, Zettel (damals noch Verlauf); Seltenes im Menü | |
| Erscheinungsbild | Zwei Farbschemen: Bierdeckel (hell, Voreinstellung) und Kreidetafel (dunkel), Bildschirm bleibt an | Bis 21.12.2026 dunkel in Schwarz und Rot, siehe „Farbschemen“ |
| Abschluss | Lückenprüfung, Summen, Sperren, Wiederöffnen möglich, frühere Abende einsehbar | |
| Schnaps-Details | Aussucher nicht exportieren; eine Person darf mehrere Rollen haben; Fünfen zählen in jedem Spiel; angefangener Zyklus verfällt | |
| Einzelwertung | Schnelltasten 0,25 €, 0,50 €, 1 €, 2 €; mehrfaches Tippen addiert | |
| Abgrenzung | Nur Strafensummen; nur Deutsch; mehr als zwei Gäste möglich, kam aber nie vor | |

## Tablet-Klickdummy (16.11.2026)

- Den Verlauf als Liste wollte der Nutzer nicht; er fiel weg.
- Die 5er-Eingabe sollte neu gedacht werden; daraus wurden drei feste Felder in einer Leiste rechts.
- Ob die Tablet-Ansicht eine Matrix bleibt, war offen. Beide Ansichten, Zettel und Kacheln, gefallen; welche bleibt, ist noch offen.
- Für das Getränk ist auch Freitext möglich.

## PRODUCT.md (17.11.2026)

- Schriftführer ist ein festes Mitglied, nicht der Kassenwart.
- Technik bleibt offen.
- PRODUCT.md lag zunächst nur im Arbeitsbereich und liegt jetzt in diesem Projekt.

## Design-Bewertung des Handy-Klickdummys (17.11.2026)

Ergebnis 29 von 40 Punkten, Details in `KRITIK-2026-11-17.md`. Entscheidungen danach:

- Zuerst die Überdeckung durch die Hinweisleiste beheben, dann alle fünf gefundenen Probleme.
- Den Verlauf auch auf dem Handy entfernen; Korrektur im Personenblatt.
- Die 5er-Eingabe über den Schnaps-Streifen statt über das Personenblatt.

## Schnaps-Regel präzisiert (17.11.2026)

- Bei der ersten 5 wird nur das Getränk festgehalten. Wer sie geworfen hat, ist unerheblich und wird nicht erfasst.
- Die zweite 5 bestimmt den Zahler, die dritte den Trinker.

## Start der Entwicklung (18.11.2026)

- **Technik: PWA.** Installierbare Web-App aus HTML und JavaScript, ohne Framework und ohne Build-Schritt. Voraussetzung: Nach der ersten Installation läuft sie komplett offline. Begründung: Der Handy-Klickdummy war schon eine vollständige Web-Seite und ließ sich direkt zur App ausbauen; ein Code für Handy und Tablet. Entschieden vor dem Test am Tisch.
- **Auslieferung über GitHub Pages**, vorerst. Im kostenlosen Tarif ist das Repo öffentlich, also auch Konzept, Klickdummys und Kurznamen.
- **Reihenfolge der Mitglieder wie in `daten/stammdaten.json`** (Ulf, Kim, Niggel, Chris C, CV, Benno, Wenzel, Hahn, Reidi, Kuhni, Lomme, Winnie). Die Excel-Listen im Ordner `Grundlage` der Kasse haben eine andere Spaltenfolge; sie gilt nicht.
- **Abgleich mit der Original-Strafenliste erledigt.** `Strafenzettel 2025 Vorlage.xlsx` und die Monatslisten 2026 stimmen in Namen, Schreibweise (auch „Fussball“), Preisen und Reihenfolge der 17 Vergehen mit `daten/stammdaten.json` überein. Für das spätere Exportformat wichtig: Dort steht „versch. Geldbeträge“ als je eine Zeile pro Betrag (0,25 / 0,50 / 1 / 2 / 3 / 5 / 10 €) mit Anzahl.
- **Erster Test am Tisch auf einem iPad** (Safari und Chrome), mit dem Handy-Layout hochkant. Das Kachelraster nutzt die volle Breite, Blätter bleiben höchstens 640 px breit und mittig. Die Tablet-Ansicht quer bleibt Stufe 4.
- **Kein Exportcode, bis das Format mit der Kasse feststeht** (überholt am 19.11.2026, siehe unten). Der Beispiel-Code aus dem Klickdummy ist nicht in der App; nach dem Abschluss gibt es nur die Zusammenfassung für die Gruppe.
- **Export als QR-Code statt Datei.** Nach dem Abschluss zeigt die App den Code als QR-Code für ein Bildschirmfoto und als Text zum Teilen; eine eigene Datei entfällt. Begründung: Der Rechner mit der Kasse hat keine Kamera, der Abend kommt per Mail dorthin. Das Bildschirmfoto lässt sich in der Kasse zusammen mit dem Foto der Rechnung als Beleg hochladen. Ein Probelauf zeigte, dass ein großer Abend mit gzip gepackt in einen QR-Code passt und sich aus einem Bild exakt zurücklesen lässt. Das genaue Format ist ein Vorschlag in `docs/EXPORTFORMAT.md`.
- **Tablet-Ansicht quer vorgezogen.** Im Querformat ab 1000 px Breite zeigt die App die Tablet-Ansicht, hochkant die Handy-Ansicht; es ist derselbe Abend. Beide Tablet-Ansichten (Zettel-Matrix und Kacheln) sind umschaltbar eingebaut, damit der Test am Tisch entscheidet. Gegenüber dem Tablet-Klickdummy übernommen aus dem Handy: Schnaps als drei Felder mit festen Runden, Rückfrage ab 5 €, „Rückgängig“; Tor und Vorlage nur während eines Fußballspiels. Schnaps in der Leiste mit einem Tipp je 5. Die Matrix teilt die Breite gleichmäßig, damit 12 Spalten ohne seitliches Wischen passen. Das Manifest erzwingt kein Hochformat mehr; auf dem Handy hilft bei Bedarf die Drehsperre des Systems.

## Änderungswünsche (19.11.2026)

- **Fußball auf dem Tablet:** Während eines Fußballspiels stehen die Zeilen Tor und Vorlage in der Zettel-Matrix fest oben im Kopf, direkt unter der Summe, und scrollen nie weg; nach Spielende wieder unten. Die Sieg-Zeile bleibt unten, weil Siege über Spielende gebucht werden. In der Kachel-Ansicht stehen Tor und Vorlage während des Spiels vorne. Bewusste Ausnahme vom Grundsatz „Tasten wechseln nie ihren Platz“, damit beim Fußball schnell erfasst werden kann.
- **Alle 9 und Kranz Hand:** Der Werfer wird angetippt, zahlt aber nicht. Alle anderen Anwesenden, auch Gäste, bekommen je einen Strich zu 1,00 €. Keine Rückfrage; „Rückgängig“ nimmt die ganze Buchung zurück. Wer geworfen hat, geht nicht in den Export (seit 22.12.2026 auf dem Gerät gespeichert, siehe unten). Begründung: Die Kasse rechnet nur Striche × Preis je Person, die Striche müssen also bei den Zahlenden stehen.

## Export eingebaut (19.11.2026)

- **Format aus der Kasse übernommen.** Es war dort schon festgelegt und als Import gebaut (`SPEC.md` 7.1, 18.11.2026); im Kasse-Projekt musste nichts ergänzt werden. Die App liefert genau die Schemas `Strafenzettel` und `Schnapsliste` der Bilderkennung.
- **Ergebnis nach dem Abschluss:** Summen, dann „Für die Kasse“ mit QR-Code, Datum und Uhrzeit darunter, „Code als Text teilen“ (Teilen-Menü, sonst Kopieren), dann „Für die Gruppe“. Der Zeitpunkt `erstellt` wird beim Abschluss festgehalten; nach „Wieder öffnen“ und neuem Abschluss entsteht ein neuer Code.
- **Gäste werden vollständig exportiert**, auch mit Strichen (etwa aus „Alle 9“); die Kasse ignoriert diese Striche mit Hinweis.
- **QR-Bibliothek:** qrcode-generator 2.0.4 (MIT) als einzelne Datei `app/qrcode.js`, Fehlerkorrektur M. Ein großer Abend ergab 137 × 137 Punkte und blieb auch auf 640 px verkleinert als JPEG lesbar.

## Schnaps bestellt (11.12.2026)

- **Fertige Runden lassen sich als bestellt abhaken.** Rechts an jeder Runde ein Haken (ein Tipp, nochmal tippen hebt es auf), darüber die offenen Runden nach Getränk gezählt mit „Alle bestellt“ (ab zwei offenen Runden, Nachtrag 21.12.2026). Bestellte Runden bleiben an ihrem Platz und erscheinen durchgestrichen. Am Handy zeigt der Reiter Schnaps die Zahl der offenen Runden. Die Lückenprüfung beim Abschluss warnt vor nicht bestellten Runden. Nach dem Abschluss gesperrt wie alles andere.
- **Export ohne Formatänderung:** bestellt wird zu `durchgestrichen: true`. In der Kasse heißt durchgestrichen schon „erledigt“, die Runde zählt mit (Kasse `SPEC.md` Abschnitt 11); dort ändert sich nichts.
- **„Runde streichen“ heißt jetzt „Runde löschen“**, damit niemand eine Runde entfernt, die nur als bestellt markiert werden sollte.

## Team-Auslosung (21.12.2026)

Wunsch aus dem ersten Kegelabend mit der App: ein Zufallsgenerator für 2er-Spiele. Er ist keine Team-Verwaltung (siehe Grundlagen): Die Teams wirken weder auf Strafen noch auf den Export.

- **Knopf:** kleiner Würfel mit der Beschriftung „Teams“ (Nachtrag 21.12.2026) links neben „Fußball starten“ und „Spielende“, am Handy unten, am Tablet unten in der Schnaps-Leiste. Er öffnet das Fenster; erst „Auslosen“ zieht. Nach dem Abschluss ist er weg wie die anderen Spielknöpfe.
- **Topf:** immer alle Anwesenden samt Gästen, ohne Abwählen. Bei ungerader Zahl liegt „Garfield“ (fiktiv) von Anfang an mit im Topf und kann in jedem Team landen.
- **Ablauf:** Die Kugeln wirbeln in der Lostrommel, eine läuft in den Auslass, fällt im Bogen auf ihren Platz und öffnet sich zum ersten Namen, dann ebenso die zweite (zusammen etwa 5 Sekunden, Nachtrag 21.12.2026). Bei reduzierter Bewegung steht die Trommel still und die Namen blenden nacheinander ein. Ein Tipp auf Trommel oder Namen überspringt die Show (Nachtrag 21.12.2026). Kein Ton, keine Vibration. Das Los gilt: Es gibt nur „Team bestätigen“, danach „Nächstes Team auslosen“. Gezogene sind raus. Sind nur noch zwei im Topf, erscheinen sie ohne Trommel sofort als Team, bestätigt wird trotzdem (Nachtrag 21.12.2026).
- **Dauer:** Die Teams bleiben stehen, auch nach einem Neustart, bis „Neu auslosen“ (mit Rückfrage). Ändert sich die Anwesenheit, beginnt die Auslosung von vorn. Ein neuer Abend beginnt ohne Teams.

## Nach der Design-Kritik (21.12.2026)

Eine Impeccable-Kritik der App ergab 29 von 40 Punkten; die schwersten Befunde betrafen falsche Beträge, die niemand bemerkt. Umgesetzt wurden alle P1- und P2-Befunde, dazu drei Änderungen an früheren Festlegungen:

- **Abendstart:** Alle Mitglieder sind vorausgewählt, wer fehlt, wird abgetippt. Meist sind 9–12 von 12 da; auf Papier streicht man auch nur, wer fehlt.
- **Ziehung:** Ein Tipp auf Trommel oder Namen springt zum Ergebnis. Die Show bleibt, hält aber die Bahn nicht auf.
- **Begriff:** „versch. Geldbeträge“ wie auf dem Papierzettel (PRODUCT.md), eine einzelne Buchung heißt „Geldbetrag“. Im Export heißt das Feld weiter `geldbetraege`, intern `sonder`.
- **Schutz vor falschen Beträgen:** Nach jedem Öffnen oder Schließen eines Blatts oder Fensters zählen echte Tipps 350 ms nicht (ein Doppeltipp buchte sonst ein Vergehen). Wer Einträge hat, wird nur nach Rückfrage abwesend. Eine halbe Auswahl in den Tablet-Kacheln verfällt nach 8 Sekunden oder beim nächsten anderen Tipp. Das Datum folgt dem Tag, solange nichts erfasst ist.
- **Farben:** Rot nur für Marke und die eine Hauptaktion je Bildschirm. Auswahl hell gefüllt, zerstörende Aktionen als rosa Umriss, Fehler-Banner in vollem Rot, das Banner „Abend abgeschlossen“ neutral.
- **Frühere Abende:** im Menü, nur zum Lesen, mit dem QR-Code des Abends. „Neuer Abend“ fragt auch nach einem Abschluss nach.
- **Kleinere Befunde (P3), zweiter Durchgang:** Einweisungstexte unter Kacheln, Zettel und Schnaps-Liste verschwinden nach dem ersten Eintrag bzw. der ersten bestellten Runde; Hinweise zum Korrigieren bleiben. Nullbeträge auf den Kacheln sind gedimmt. Großer Deckel und Schnaps-Haken sind leere Kästchen, die sich beim Antippen füllen. „Los“ zeigt die Zahl der Anwesenden und geht nicht mit null. Das Essen-Fenster hat „Abbrechen“ statt „Zurück“. Lange Gastnamen brechen auf der Kachel in zwei Zeilen um. „€“ bricht nicht mehr allein um.

## Zweite Design-Kritik (21.12.2026)

Zweite Impeccable-Kritik: 28 von 40, 1 P1 und 9 P2. Umgesetzt wurden P1 und P2, mit zwei Entscheidungen des Nutzers:

- **Nachschauen ohne Buchungsrisiko:** Ein Tipp auf einen Namen im Zettel öffnet das Personenblatt nur zum Lesen (Heute-Liste und Summe), „Bearbeiten“ zeigt die Vergehen. Die Kachel auf der Strafen-Seite bleibt der Zwei-Tipp-Buchungsweg.
- **Vergehen überall in Gruppen:** Auch der Zettel zeigt häufige, dann weitere Vergehen, „versch. Geldbeträge“, zuletzt die Spielende-Strafen bei den Fußball-Zeilen. Damit weicht der Zettel bewusst von der Reihenfolge des Papierzettels ab; Blatt, Kacheln und Zettel haben dieselbe Ordnung. Der Export ist davon nicht berührt.
- **Weiter:** QR-Code passt sich der Bildschirmhöhe an (auf dem Tablet war er abgeschnitten); flache Bildschirme (Handy quer) scrollen das ganze Blatt; Hinweis im Menü, wenn die App nur im Browser-Tab läuft (dort kann Safari den Speicher löschen); im Blattkopf steht, was heute gebucht ist; auf dem Tablet erscheint die Rückmeldung über der Matrix und die getroffene Zelle leuchtet kurz auf; der Streifen heißt „+5 · Getränk · zahlt · trinkt“.
- **Optik „Strichliste“** (umgesetzt, siehe `docs/ENTWURF-STRICHLISTE.md`): Club-Logo im Kopf (farbig, Kopie aus der Kasse); Kacheln als Raster mit feinen Linien statt Karten (auf Handy und Tablet wieder eigene Felder mit Fläche, Rand und 8 px Abstand, Nachtrag 21.12.2026: sonst heben sie sich nicht genug voneinander ab); Beträge weiß, ein gestiegener Betrag leuchtet kurz rot; Fünferbündel auf den Kacheln wieder entfernt (Nachtrag 21.12.2026: ergeben dort keinen Sinn, die Kachel zeigt nur noch Name und Strafen bisher, die Zahl der Striche ist für den Club nicht interessant); Überschriften in normaler Schrift mit Linie statt Kapitälchen. Gilt für Handy und Tablet-Kacheln.

## Farbschemen (22.12.2026)

Entstanden in einem Chat am Handy, eingespielt als Patch, danach am PC angepasst.

- **PWA bleibt.** Eine native iOS-App bringt beim Design kaum etwas, bräuchte einen Mac oder Cloud-Build und läuft kostenlos installiert nur 7 Tage.
- **Zwei Schemen:** Bierdeckel (hell) ist die Voreinstellung, Kreidetafel (dunkel) die Alternative. Das bisherige Schwarz-Rot ist nicht mehr wählbar.
- **Umschalten:** von Hand über den Sonne/Mond-Knopf im Kopf, in jeder Ansicht (Handy und Tablet), nicht nach der Geräteeinstellung. Das Symbol zeigt, wohin umgeschaltet wird. Die Wahl gehört zum Gerät: `kcsb.schema` im `localStorage`, nicht im Abend und nicht im Export.
- **Übergang:** Die neuen Farben breiten sich als Kreis vom Knopf aus (View Transitions API, eingebaut, keine Bibliothek), das Symbol dreht sich hinein. Ohne View Transitions dreht nur das Symbol; bei „Bewegung reduzieren“ wechselt es sofort.
- **Fußball** ist auf der Kreidetafel hellblau statt grün, weil Grün auf Tafelgrün untergeht.
- **Druckgefühl:** Tasten und Kacheln gehen beim Drücken in 60 ms auf 96 % und in 180 ms zurück. Zettelzellen bleiben still, sonst springen sie aus dem Raster. Entfällt bei „Bewegung reduzieren“.
- **Nicht gewollt:** fallende Kegel oder ähnliche Effekte beim Umschalten.

| Variable | Zweck | Kreidetafel | Bierdeckel |
| --- | --- | --- | --- |
| `--bg` | Seitengrund | `#14231d` | `#efe4cd` |
| `--flaeche` | Blätter, Streifen | `#1b2e27` | `#f8f0df` |
| `--kachel` | Personen, Vergehen | `#22392f` | `#fffaf0` |
| `--kachel-rand` | Ränder | `#779488` | `#867456` |
| `--flaeche2` | ruhige Knöpfe, Zeilen | `#2b463b` | `#e4d5b7` |
| `--linie` | Trennlinien | `#355246` | `#d3c2a0` |
| `--text` | Text, Füllung für gewählt | `#f4f3ea` | `#2b1d12` |
| `--leise` | Nebentext | `#b3c4ba` | `#67543f` |
| `--rot` | Akzent, Hauptaktion | `#f2cf5b` | `#b3202c` |
| `--rosa` | Akzent als Text | `#f7dc84` | `#a51b27` |
| `--gruen` | nur Fußball | `#8fd3f0` | `#23683f` |
| `--gruen-tief` | Fußball-Zeilen im Zettel | `#17394a` | `#d5e6d3` |
| `--kopf` | Kopf und Navigation | `#0d1914` | `#2b1d12` |
| `--tinte` | Text auf gewählt | `#14231d` | `#fffaf0` |
| `--auf-rot` | Text auf Akzent | `#1c1a10` | `#ffffff` |
| `--auf-gruen` | Text auf Fußballfarbe | `#06222e` | `#ffffff` |
| `--toast-knopf` | Rückgängig | `#7a5200` | `#ffb3a8` |
| `--wahl-betrag` | Betrag auf gewählt | `#5c3d00` | `#ffc9c0` |
| `--warn` | Warnhinweis | `#4a3a12` | `#f3d3c8` |

Der Name `--rot` blieb aus der Zeit der Clubfarben, damit der Umbau klein bleibt; auf der Kreidetafel ist die Farbe gelb. Kontraste für Text in Chromium mindestens 4,5:1. Ränder (`--kachel-rand`) mindestens 3:1 auf jeder Fläche, auch auf `--flaeche2` und im Kopf; dafür am 22.12.2026 nachgedunkelt bzw. aufgehellt (Bierdeckel `#94805f` → `#867456`, Kreidetafel `#6f8d80` → `#779488`). `--linie` ist reine Gestaltung und braucht das nicht. Offen: Ansicht auf iPad und Pixel bei Kneipenlicht; das rote Logo wirkt auf Tafelgrün etwas fremd.

## Bewegung beim Erfassen (22.12.2026)

Gewählt: Rückmeldung beim Erfassen und der Schnaps-Streifen. Bewusst nicht: ein Hochzählen des Gesamtbetrags am Ende.

- **Grundsatz:** Bewegung kommt nach dem Buchen und hält keinen Tipp auf. Alles mit der Web Animations API, nur `transform`, `opacity` und `clip-path`, keine Bibliothek.
- **Schließen:** Blatt und Fenster fahren als stilles Abbild in 180 ms nach unten weg (Öffnen 240 ms), der Schleier blendet aus. Das echte Blatt ist da schon weg, Tipps gehen sofort an die Seite darunter.
- **Toast** kommt in 200 ms von unten und blendet nach 5 s in 160 ms aus. **Seitenwechsel** (Reiter und Zettel/Kacheln): Inhalt in 180 ms aus der Richtung des angetippten Reiters.
- **Schnaps:** Jede 5 schreibt den Namen in 300 ms von links nach rechts ins Feld. Die dritte 5 zeigt die fertige Runde 0,9 s im Streifen, dann ist er leer; in „Fertige Runden“ leuchtet die neue Zeile kurz im Akzent auf.
- **Bewegung reduzieren:** keine Verschiebung, nur Überblendungen von 120–200 ms; die fertige Runde wird trotzdem kurz gezeigt, weil sie Information ist.

## Alle 9 und Kranz Hand als eine Buchung (22.12.2026)

Anlass: dritte Impeccable-Kritik (F2) und eine Analyse des Ablaufs. Nach Ablauf des Toasts (5 s) ließ sich eine falsche Alle-9-Buchung nur Strich für Strich bei allen Zahlenden entfernen; in der Zettel-Matrix blieb die angetippte Zelle leer, Korrigieren nahm nur einen Strich bei einer Person.

- **Eine Buchung:** Die Striche hängen über eine gemeinsame Kennung zusammen. Minus im Blatt, Korrigieren am Tablet (auf einer Zelle der Zahlenden oder des Werfers) und das Minus beim Werfer fragen „Alle 9 von Benno (22:14) entfernen?“ mit Gesamtbetrag und nehmen dann alle Striche zurück; „Rückgängig“ bringt sie wieder.
- **Werfer gespeichert:** Entscheidung des Nutzers. Der Werfer steht auf dem Gerät an der Buchung, damit sich eine Korrektur dem Wurf zuordnen lässt. Er geht nicht in den Export; die Kasse bekommt wie bisher nur die Striche der Zahlenden.
- **Sichtbar:** Im Blatt des Werfers steht „Alle 9 geworfen · 11 andere“. In der Matrix zeigt die angetippte Zelle kurz „geworfen“, die ganze Zeile leuchtet auf.
- **Randfall:** Ist außer dem Werfer niemand da, wird nichts gebucht, mit Hinweis.
- Die Regel selbst (Werfer zahlt nicht, keine Rückfrage beim Buchen) bleibt unverändert.

## Dritte Design-Kritik (22.12.2026)

Impeccable-Kritik: 30 von 40, 1 P1 und 6 P2. Umgesetzt wurden F1–F4, F6 und F7; F5 (+5 in die Aktionsleiste) bleibt bewusst offen, der Streifen bleibt oben. F2 steht im Abschnitt „Alle 9 und Kranz Hand als eine Buchung“.

- **Toast am Tablet** hat einen festen Platz in der Leiste über „Spielende“. Er verdeckt keine Zelle mehr, sonst traf der nächste Zellentipp „Rückgängig“ statt eines Strichs.
- **Korrigieren am Tablet:** roter Rahmen um Matrix oder Kacheln und oben eine Leiste mit „Abbrechen“.
- **Lückenprüfung:** Warnungen auf getönter Fläche, reine Hinweise bleiben ruhig.
- **Kurzanleitung** im Menü: Strich, mehrere Striche, Korrigieren, Alle 9, 5er-Schnaps, Spielende, Tablet, Ende. Für Vertretungen, denen die Einweisungstexte nach dem ersten Eintrag fehlen.
- **„bestellt“** steht als Spaltenkopf über den Haken der fertigen Runden.
