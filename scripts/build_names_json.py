"""Muuntaa data/processed/decades.csv:n selaimen käyttämäksi JSONiksi.

Mukaan otetaan Nimipalvelun virheen osalta korjattu lukumäärä
(build_decades.py). Nimet, joiden korjattu määrä on 0, jätetään pois.
Rakenne on kuvattu tiedostossa docs/data-schema.md.

Tuloste: src/data/names.json

Käyttö:
    python3 scripts/build_names_json.py
"""

from common import ROOT, SRC_DATA, count_names, read_csv, write_json

IN_FILE = ROOT / "data" / "processed" / "decades.csv"
OUT_FILE = SRC_DATA / "names.json"

LAST_YEAR = 2026
SOURCE = (
    "Digi- ja väestötietovirasto, Nimipalvelu (aineisto päivitetty 12.10.2026) "
    "ja Väestötietojärjestelmän suomalaisten nimiaineistot (CC BY 4.0)"
)


def build(rows):
    periods = sorted({int(r["jakso"]) for r in rows})
    names = {"nainen": {}, "mies": {}}
    for r in rows:
        count = int(r["lukumaara_korjattu"])
        if count == 0:
            continue
        names[r["sukupuoli"]].setdefault(r["jakso"], []).append(
            [r["nimi"], count, round(float(r["osuus_ensimmaisena"]), 3)]
        )
    for by_period in names.values():
        for entries in by_period.values():
            entries.sort(key=lambda e: (-e[1], e[0]))
    return {
        "lahde": SOURCE,
        "jaksot": [
            {"alku": p, "loppu": min(p + 9, LAST_YEAR)} for p in periods
        ],
        "nimet": names,
    }


def main():
    data = build(read_csv(IN_FILE))
    write_json(OUT_FILE, data, f"{count_names(data)} nimeä")


if __name__ == "__main__":
    main()
