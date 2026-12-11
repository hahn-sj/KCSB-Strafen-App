"""Kassenseite des End-to-End-Tests (test/e2e_kasse.mjs).

Läuft mit dem Python der KCSB-Kasse und arbeitet nur in einem Wegwerf-Datenordner, der als erstes Argument kommt.
Die Kasse selbst wird nicht verändert. Befehle:
  vorbereiten <daten> <jahr> <monat>         Mitglieder und Katalog aus den Startdaten der Kasse, dazu der Abend
  rechnungsbild <png> <rechnung.json>        Foto einer Wirtsrechnung (nur zum Hochladen, erfunden)
  rechnung <daten> <rechnung.json>           simulierte Bilderkennung: Ergebnis an den hochgeladenen Beleg schreiben
  stand <daten>                              alles, was die Kasse zum Abend gespeichert und gerechnet hat, als JSON
  pdf <pdf> <png-präfix>                     PDF-Seiten als Bilder und Text
"""

import json
import sys
from pathlib import Path


def sitzung(daten: str):
    from kcsb_kasse import einstellungen
    from kcsb_kasse.db import sitzungen, verbinden

    return sitzungen(verbinden(einstellungen.db_datei(Path(daten)))).begin()


def vorbereiten(daten: str, jahr: str, monat: str) -> dict:
    from kcsb_kasse import kasse, stammdaten

    Path(daten).mkdir(parents=True, exist_ok=True)
    with sitzung(daten) as s:
        stammdaten.anlegen(s)
        return {"abend_id": kasse.abend_anlegen(s, int(jahr), int(monat)).id}


def rechnungsbild(png: str, datei: str) -> dict:
    from PIL import Image, ImageDraw, ImageFont

    r = json.loads(Path(datei).read_text())
    zeilen = ["Wirtshaus Muster (erfunden)", ""] + [
        f"{p['menge']:>3} x {p['bezeichnung']:<24}{p['einzelpreis']:>8}{p['gesamt']:>9}" for p in r["posten"]
    ] + ["", f"{'Summe':<38}{r['summe']:>9} EUR"]
    schrift = ImageFont.load_default(size=30)
    bild = Image.new("RGB", (1000, 120 + 46 * len(zeilen)), "white")
    for i, text in enumerate(zeilen):
        ImageDraw.Draw(bild).text((50, 60 + 46 * i), text, fill="black", font=schrift)
    bild.save(png)
    return {"png": png}


def rechnung(daten: str, datei: str) -> dict:
    from sqlalchemy import select

    from kcsb_kasse.db.modelle import Abend, Beleg
    from kcsb_kasse.erkennung.modelle import Rechnung

    r = json.loads(Path(datei).read_text())
    ergebnis = Rechnung.model_validate({
        "posten": [p | {"sicher": True} for p in r["posten"]], "summe": r["summe"], "summe_sicher": True, "hinweise": [],
    }).model_dump(mode="json")
    with sitzung(daten) as s:
        beleg = s.scalar(select(Beleg).where(Beleg.originalname == r["datei"]))
        beleg.typ, beleg.status, beleg.ergebnis, beleg.erkannt_mit = "rechnung", "erkannt", ergebnis, "Test (simuliert)"
        s.get(Abend, beleg.abend_id).trinkgeld_cent = r["trinkgeld_cent"]
        return {"beleg_id": beleg.id}


def stand(daten: str) -> dict:
    from sqlalchemy import select

    from kcsb_kasse import kasse
    from kcsb_kasse.db.modelle import Abend, Beleg, Mitglied, Vergehen

    with sitzung(daten) as s:
        abend = s.scalar(select(Abend))
        m = {x.id: x.kurzname for x in s.scalars(select(Mitglied))}
        v = {x.id: x.name for x in s.scalars(select(Vergehen))}
        g = {x.id: x.name for x in abend.gaeste}
        posten = {p.id: p.bezeichnung for p in abend.posten}
        name = lambda mid, gid=None: m.get(mid) or g.get(gid) or ""
        ergebnis = kasse.Kasse(s).berechne(abend).ergebnis
        zeile = lambda z: dict(aktuelle_strafen=z.aktuelle_strafen, durchschnitt=z.durchschnitt,
                               gesamtsuff=z.gesamtsuff, einzeln=z.einzeln, gesamt=z.gesamt)
        striche, geld, fussball = {}, {}, {}
        for x in abend.striche:
            striche.setdefault(m[x.mitglied_id], {})[v[x.vergehen_id]] = x.anzahl
        for x in abend.geldbetraege:
            geld.setdefault(m[x.mitglied_id], {})[str(x.betrag_cent)] = x.anzahl
        for x in abend.fussball:
            fussball[m[x.mitglied_id]] = [x.siege, x.tore, x.vorlagen]
        return {
            "gesperrt": abend.gesperrt,
            "belege": [dict(id=b.id, name=b.originalname, typ=b.typ, status=b.status, erkannt_mit=b.erkannt_mit)
                       for b in s.scalars(select(Beleg).order_by(Beleg.id))],
            "teilnahmen": {m[t.mitglied_id]: dict(anwesend=t.anwesend, suffi=t.suffi, essen=t.essen) for t in abend.teilnahmen},
            "gaeste": {x.name: dict(essen=x.essen, mitrechnen=x.beim_deckel_mitrechnen) for x in abend.gaeste if x.name},
            "striche": striche, "geldbetraege": geld, "fussball": fussball,
            "schnaepse": [dict(getraenk=x.getraenk, zahlt=name(x.zahlt_id, x.zahlt_gast_id), trinkt=name(x.trinkt_id),
                               posten=posten.get(x.posten_id, ""), durchgestrichen=x.durchgestrichen)
                          for x in sorted(abend.schnaepse, key=lambda x: x.position)],
            "posten": [dict(bezeichnung=p.bezeichnung, gesamt=p.gesamt_cent,
                            an=sorted(name(z.mitglied_id, z.gast_id) for z in p.zuordnungen for _ in range(z.menge)))
                       for p in abend.posten],
            "rechnungssumme": abend.rechnungssumme_cent, "trinkgeld": abend.trinkgeld_cent,
            "abrechnung": {m[z.schluessel]: zeile(z) for z in ergebnis.zeilen},
            "gaeste_abrechnung": {g[z.schluessel[1]]: zeile(z) for z in ergebnis.gaeste},
            "durchschnitt": ergebnis.durchschnitt, "anzahl_suffis": ergebnis.anzahl_suffis, "pro_suffi": ergebnis.pro_suffi,
            "hinweise": ergebnis.hinweise,
        }


def pdf(datei: str, praefix: str) -> dict:
    import pypdfium2

    dokument = pypdfium2.PdfDocument(datei)
    seiten, text = [], []
    for i, seite in enumerate(dokument):
        ziel = f"{praefix}-{i + 1}.png"
        seite.render(scale=2).to_pil().save(ziel)
        seiten.append(ziel)
        text.append(seite.get_textpage().get_text_range())
    return {"seiten": seiten, "text": "\n".join(text)}


if __name__ == "__main__":
    befehl, *argumente = sys.argv[1:]
    print(json.dumps({"vorbereiten": vorbereiten, "rechnungsbild": rechnungsbild, "rechnung": rechnung,
                      "stand": stand, "pdf": pdf}[befehl](*argumente), ensure_ascii=False))
