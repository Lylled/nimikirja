"""Skriptien yhteiset polut ja apufunktiot."""

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DATA = ROOT / "src" / "data"

# Selaimen nimiaineistot; tyylit ja kuvaukset tarkistetaan näitä vasten.
DATA_FILES = [
    SRC_DATA / f
    for f in ("names.json", "historical.json", "suomenruotsalainen.json", "ortodoksinen.json")
]


def read_csv(path, delimiter=","):
    """Lukee CSV:n tai TSV:n sanakirjoina. TSV:ssä lainausmerkit ovat tekstiä."""
    quoting = csv.QUOTE_NONE if delimiter == "\t" else csv.QUOTE_MINIMAL
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter=delimiter, quoting=quoting))


def write_json(path, data, summary):
    """Kirjoittaa tiiviin JSONin selaimelle ja tulostaa yhteenvedon."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print(f"{summary} → {path.relative_to(ROOT)}")


def count_names(data):
    """Nimirivien määrä names.json-muotoisessa aineistossa."""
    return sum(len(rows) for by_period in data["nimet"].values() for rows in by_period.values())


def data_names(datasets):
    """Kaikki aineistojen etunimet."""
    return {
        row[0]
        for data in datasets
        for by_period in data["nimet"].values()
        for rows in by_period.values()
        for row in rows
    }


def read_data_names():
    return data_names(json.loads(p.read_text(encoding="utf-8")) for p in DATA_FILES)


def match_names(entries, names, missing_label):
    """
    Tarkistaa, että jokaisella aineiston nimellä on merkintä eikä merkintöjä
    ole tuntemattomille nimille. Palauttaa merkinnät aakkosjärjestyksessä.
    """
    missing = sorted(names - entries.keys())
    if missing:
        raise ValueError(f"{missing_label}: {', '.join(missing)}")
    extra = sorted(entries.keys() - names)
    if extra:
        raise ValueError(f"nimet puuttuvat datasta: {', '.join(extra)}")
    return {name: entries[name] for name in sorted(entries)}
