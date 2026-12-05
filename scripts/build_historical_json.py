"""Muuntaa käsin kootut nimiarviot selaimen käyttämäksi JSONiksi.

Lähteinä ovat historialliset arviot (data/historical/arviot.txt) ja
nimiperinteiden arviot (data/traditions/*.txt), joissa nimet ovat jaksoittain
arvioidussa yleisyysjärjestyksessä. Lukumääriä ei ole, joten nimen paino johdetaan
sijoituksesta Zipfin lain mukaan (paino = 1 / sija). Se vastaa karkeasti
historiallista nimistöä, jossa muutama nimi kattoi suuren osan kastetuista.

Tulosteet: src/data/historical.json, src/data/suomenruotsalainen.json ja
src/data/ortodoksinen.json (sama rakenne kuin names.json, ks.
docs/data-schema.md)

Käyttö:
    python3 scripts/build_historical_json.py
"""

import re

from common import ROOT, SRC_DATA, count_names, write_json

IN_FILE = ROOT / "data" / "historical" / "arviot.txt"

# (lähde, tuloste, tekijänmerkintä)
JOBS = [
    (
        IN_FILE,
        SRC_DATA / "historical.json",
        "Arvio, joka perustuu nimihistorian yleistietoon, HisKi-otokseen "
        "vuodelta 1890 ja julkaistuihin nimitutkimuksiin",
    ),
    (
        ROOT / "data" / "traditions" / "suomenruotsalainen.txt",
        SRC_DATA / "suomenruotsalainen.json",
        "Arvio, joka perustuu nimihistorian yleistietoon ja DVV:n "
        "tiedotteisiin ruotsinkielisille lapsille annetuista nimistä",
    ),
    (
        ROOT / "data" / "traditions" / "ortodoksinen.txt",
        SRC_DATA / "ortodoksinen.json",
        "Arvio, joka perustuu Outi Patronen (Virittäjä 2020) ja Denis "
        "Kuzminin tutkimuksiin karjalaisten ortodoksien nimistä",
    ),
]
SEXES = ("nainen", "mies")
HEADER = re.compile(r"^\[(\d{4})-(\d{4}) (nainen|mies)\]$")
NAME = re.compile(r"^(\S+)(?: \(([^()]+)\))?$")


def parse(text):
    """Palauttaa {(alku, loppu): {sukupuoli: [(nimi, kirjattu | None)]}}."""
    periods = {}
    current = None
    for number, raw in enumerate(text.splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        header = HEADER.match(line)
        if header:
            start, end, sex = int(header[1]), int(header[2]), header[3]
            current = periods.setdefault((start, end), {}).setdefault(sex, [])
            if current:
                raise ValueError(f"rivi {number}: jakso toistuu: {line}")
            continue
        name = NAME.match(line)
        if current is None or not name:
            raise ValueError(f"rivi {number}: tuntematon rivi: {line}")
        if any(n == name[1] for n, _ in current):
            raise ValueError(f"rivi {number}: nimi toistuu: {name[1]}")
        current.append((name[1], name[2]))
    return periods


def build(periods, source):
    ordered = sorted(periods)
    for (start, end), (next_start, _) in zip(ordered, ordered[1:]):
        if next_start != end + 1:
            raise ValueError(f"jaksot eivät jatku: {end} → {next_start}")
    names = {sex: {} for sex in SEXES}
    for (start, end), by_sex in periods.items():
        for sex in SEXES:
            if sex not in by_sex:
                raise ValueError(f"jaksolta {start}-{end} puuttuu: {sex}")
            names[sex][str(start)] = [
                # Arviot koskevat ensimmäistä etunimeä, joten osuus on 1.
                [name, round(1 / rank, 4), 1] + ([recorded] if recorded else [])
                for rank, (name, recorded) in enumerate(by_sex[sex], start=1)
            ]
    return {
        "lahde": source,
        "jaksot": [{"alku": s, "loppu": e} for s, e in ordered],
        "nimet": names,
    }


def main():
    for in_file, out_file, source in JOBS:
        data = build(parse(in_file.read_text(encoding="utf-8")), source)
        write_json(out_file, data, f"{count_names(data)} nimeä")


if __name__ == "__main__":
    main()
