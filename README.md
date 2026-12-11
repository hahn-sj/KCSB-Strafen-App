# KCSB Strafen-App

Strafen am Kegelabend direkt auf dem Handy erfassen statt auf dem Papierzettel. Eigenes Projekt, getrennt von der [KCSB-Kasse](../KCSB-Kasse); gemeinsam sind nur Mitgliedernamen, Strafenkatalog und das Exportformat.

## Stand

Die App entsteht als installierbare Web-App (PWA) in `app/`, die offline läuft. Grundlage ist der Handy-Klickdummy, ergänzt um Speichern, echte Stammdaten und Offline-Betrieb. Nach dem Abschluss zeigt sie den Export für die Kasse als QR-Code und als Text.

## Inhalt

| Pfad | Inhalt |
| --- | --- |
| `PRODUCT.md` | Nutzer, Clubregeln, Grenzen, Grundsätze |
| `CLAUDE.md` | Arbeitshinweise für Claude in VS Code |
| `docs/KONZEPT.md` | Bildschirme und Abläufe, Stand der Klickdummys |
| `docs/ENTSCHEIDUNGEN.md` | Alle bisherigen Entscheidungen mit Begründung |
| `docs/KRITIK-2026-11-17.md` | Design-Bewertung des Handy-Klickdummys und was daraus umgesetzt wurde |
| `docs/EXPORTFORMAT.md` | Export an die Kasse: Weg, Format und Felder |
| `klickdummy/index.html` | Klickdummy Handy (hochkant) |
| `klickdummy/tablet.html` | Klickdummy Tablet (quer), zwei Ansichten |
| `daten/stammdaten.json` | Mitglieder und Strafenkatalog wie in der KCSB-Kasse |
| `app/` | Die App (PWA): `index.html`, Service Worker `sw.js`, Manifest, Icons, Schriften |
| `test/smoke.mjs` | Rauchtest im Headless-Chromium, auch offline |
| `test/e2e_kasse.mjs`, `test/e2e_kasse.py` | End-to-End-Test App → KCSB-Kasse mit Protokoll und Bildschirmfotos |

## App lokal starten

```
python3 -m http.server 8000
```

Dann `http://localhost:8000/app/` öffnen. Rauchtest: `node test/smoke.mjs` (braucht `chromium`). End-to-End-Test mit der KCSB-Kasse: `node test/e2e_kasse.mjs [Ausgabeordner]` (braucht die Kasse mit `.venv` im Nachbarordner).

Auf dem iPad: die Adresse von GitHub Pages in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Danach nur noch die App vom Home-Bildschirm benutzen; sie hat ihren eigenen Speicher, getrennt vom Safari-Tab.

## Klickdummys ansehen

Die Dateien laufen ohne Server direkt im Browser:

```
xdg-open klickdummy/index.html
xdg-open klickdummy/tablet.html
```

In VS Code geht es auch mit der Erweiterung „Live Preview“ von Microsoft: Datei öffnen, „Show Preview“. Für den Handy-Eindruck im Browser die Gerätesimulation öffnen (F12, dann Strg+Umschalt+M).

Veröffentlichte Fassungen zum Teilen:
- [Handy-Klickdummy](https://claude.ai/artifact/AbYnBz5G7NEYgM1tPcZacx)
- [Tablet-Klickdummy](https://claude.ai/artifact/MzxxvPaw6xBhuR77J6iZ8S)
- [Konzept als Claude-Doc](https://claude.ai/artifact/SCXY5rXZN4gpG2amGSsDj7). Nicht mehr aktuell, maßgeblich ist `docs/KONZEPT.md`.

## Nächste Schritte

1. App auf dem iPad einen Kegelabend lang parallel zum Papier bedienen und Fehltipps notieren.
2. Einen echten Abend per Bildschirmfoto in die Kasse übernehmen und mit dem Papierzettel vergleichen.
