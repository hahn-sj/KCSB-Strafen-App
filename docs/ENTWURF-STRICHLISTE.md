# Entwurf „Strichliste“: neue Optik für die Strafen-App

Stand 21.12.2026. Umgesetzt am selben Tag mit den Entscheidungen in Abschnitt 7. Grundlage: zweite Impeccable-Kritik (Gegenentwurf D, Befunde F13, F18, F24). Annahmen sind mit *(Annahme)* markiert und vor dem Bau zu bestätigen.

> **Nachtrag 22.12.2026:** Die Farben hier (Schwarz, Rot, Weiß) sind überholt. Seit den Farbschemen Bierdeckel und Kreidetafel gelten die Rollen sinngemäß weiter (Akzent statt Rot, Textfarbe statt Weiß), die Werte stehen in `docs/ENTSCHEIDUNGEN.md`, Abschnitt „Farbschemen“.

## 1. Auftrag und Publikum

Der Schriftführer erfasst am Kegeltisch Strafen, einhändig, bei wenig Licht und mit Ablenkung; Mitglieder schauen zwischendurch aufs Gerät. Heute sieht die App aus wie jede dunkle Karten-App: gleiche gerundete Kacheln, Kapitälchen-Überschriften, kein Logo. Ziel ist eine Optik, die man sofort als **den KCSB-Zettel** wiedererkennt, ohne an Tempo oder Lesbarkeit zu verlieren.

## 2. Ergebnis und Beleg

- Ein Mitglied erkennt auf einen Blick, „was bei mir steht“, so wie auf dem Papier: als Fünferbündel, nicht als „3 Striche“.
- Der Schriftführer sieht beim Buchen, dass der Strich gezogen wurde, an der Stelle, an der er getippt hat.
- Wer die App neben Papierzettel und Abrechnungs-PDF der Kasse legt, sieht dieselbe Familie.

## 3. Richtung

**These: Papier ist die Messlatte, also wird Papier die Bildsprache.** Kein Skeuomorphismus (keine Papiertextur, keine Kugelschreiber-Schrift), sondern die Ordnung eines Formulars: Linien, Spalten, Bündel.

- **Kachel → Zettelspalte im Kleinen.** Name oben (Barlow Condensed), darunter die Striche als echte Fünferbündel in ruhigem Weiß, rechts unten der Betrag. Keine Karte mit Rahmen und Füllung, sondern ein Feld, das durch feine Linien vom Nachbarn getrennt ist (Raster wie die Zettel-Matrix). Leere Person: ein dünner Strich „–“ statt „0 Striche · 0,00 €“.
- **Der gezogene Strich als einziger Bewegungsmoment.** Nach dem Buchen zeichnet sich der neue Strich in die Kachel (Linie wächst von oben nach unten, etwa 250 ms; beim fünften der Querstrich). Bei reduzierter Bewegung erscheint er sofort. Die Lostrommel bleibt die zweite, bewusst verspielte Ausnahme.
- **Rot nur, wenn sich etwas gerade ändert.** Beträge stehen in Text-Weiß; nur der eben geänderte Betrag leuchtet kurz rot auf und kehrt zurück. Rot bleibt sonst für Marke (Kopflinie, Logo) und die eine Hauptaktion „Spielende“. Rosa entfällt als Dauerfarbe (löst F18).
- **Überschriften als Formularzeilen.** Statt „WEITERE VERGEHEN“ in Kapitälchen: normale Schrift, links, mit einer Linie über die ganze Breite wie die Abschnittslinien des A4-Zettels.
- **Logo im Kopf.** Das Club-Logo aus der Kasse (`kcsb_logo.svg`, nur kopieren, die Kasse nicht ändern) ersetzt das Wort „KCSB“; daneben das Datum.
- **Vorbild Kasse.** Abstände, Linienstärken und Zifferndarstellung (tabellarische Ziffern) richten sich nach dem Abrechnungs-PDF der Kasse *(Annahme: das PDF hat eine klare Formular-Optik; vor dem Bau ansehen)*.

Skizze Handy, Strafen (Ausschnitt):

```
┌──────────────────────────────────────────┐
│ [Logo]  Kegelabend 21.12.2026      Menü  │
├══════════════════════════════════════════┤  ← rote Kopflinie
│ +5 │ Getränk  │ zahlt  │ trinkt          │
├─────────────┬─────────────┬──────────────┤
│ Ulf         │ Kim         │ Niggel       │
│ ||||/ ||    │ |           │ –            │
│      3,50 € │      0,50 € │              │
├─────────────┼─────────────┼──────────────┤
│ Chris C     │ CV          │ Benno        │
│ ...                                      │
```

## 4. Umfang und Grenzen

- **Umfang:** Strafen-Seite (Handy), Tablet-Kacheln, Kopf, Überschriften, Farbrollen. Zettel-Matrix übernimmt nur Kopf, Linien und Farben (sie ist schon ein Zettel).
- **Bleibt unverändert:** alle Abläufe, die Zwei-Tipp-Geste, feste Plätze, Daumenzone, Schriften (Barlow, Barlow Condensed), Schwarz und Rot als Clubfarben, Kontraste mindestens 4,5:1, Tippziele mindestens 44 px, Export.
- **Nicht gewollt:** Papiertextur, Handschrift-Fonts, Schatten-Effekte, Verläufe, neue Farben außerhalb Schwarz/Rot/Weiß/Grün (Fußball).

## 5. Zustände und Mengen

- 2 bis 15 Personen (12 Mitglieder plus Gäste), Gastnamen bis 16 Zeichen (zweizeilig).
- 0 bis etwa 40 Striche je Person: Bündel brechen in eine zweite Zeile um; ab etwa 20 Strichen *(Annahme)* zeigt die Kachel „20+“ statt alle Bündel, damit sie nicht wächst.
- Geldbeträge und Fußball haben keine Striche: Sie zählen nur im Betrag (wie heute).
- Abgeschlossen: Raster ausgegraut, keine Bewegung.

## 6. Bedienung und Anordnung

- Tippziel bleibt die ganze Kachel; die Linien sind nur Gestaltung, die Fläche bleibt so groß wie heute.
- Gewählt (Tablet): Feld hell gefüllt wie heute, damit die Auswahl im Dunkeln sichtbar bleibt.
- Langdruck und Rückmeldung (Vibration, Toast) unverändert; der gezogene Strich ergänzt den Toast, ersetzt ihn nicht.

## 7. Entscheidungen (21.12.2026)

1. Ab 20 Strichen zeigt die Kachel nur die Zahl („23 Striche“), darunter Fünferbündel. **Zurückgenommen (21.12.2026):** Die Bündel auf den Kacheln ergeben keinen Sinn; die Kachel zeigt wieder „N Striche“, auch der gezogene Strich entfällt.
2. Logo farbig.
3. Beträge weiß; nur ein eben gestiegener Betrag leuchtet kurz rot auf.
4. Die neue Kachel gilt auch für die Tablet-Kacheln.

Ursprüngliche Fragen:

1. Bündel auf der Kachel: alle Striche (wie Papier) oder nur Bündel der letzten Vergehen? *Vorschlag: alle, mit „20+“-Grenze.*
2. Logo: farbiges Logo oder einfarbig weiß auf Schwarz? Prüfen, wie es bei 32 px Höhe wirkt.
3. Betrag in Weiß statt Rosa: bestätigt die Farbregel vom 21.12. („Rot nur für Marke und Hauptaktion“) konsequent, ändert aber das gewohnte Bild.
4. Tablet: Gilt die neue Kachel auch für die Kachel-Ansicht, oder fällt die Frage „Zettel oder Kacheln“ vorher (siehe Gegenentwurf E)?

Nicht umgesetzt: Vorbild Abrechnungs-PDF der Kasse (nicht angesehen); Zettel-Matrix unverändert bis auf Überschriften und Farben.
