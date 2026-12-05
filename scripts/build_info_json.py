"""Muuntaa nimien kuvaukset selaimen käyttämäksi JSONiksi.

Lähde on data/info/kuvaukset.tsv (sarakkeet nimi, alkupera, kuvaus;
sarkaimella erotettuina). Kuvaukset on kirjoitettu tekoälyn avustamana, ja
niitä korjataan suoraan TSV:hen.

Skripti tarkistaa, että jokaisella src/data-hakemiston nimiaineiston nimellä
on kuvaus, että alkuperä on sallittu ja ettei TSV:ssä ole tuntemattomia nimiä.

Tuloste: src/data/info.json, muotoa {"nimi": ["alkuperä", "kuvaus"]}

Käyttö:
    python3 scripts/build_info_json.py
"""

from common import ROOT, SRC_DATA, match_names, read_csv, read_data_names, write_json

IN_FILE = ROOT / "data" / "info" / "kuvaukset.tsv"
OUT_FILE = SRC_DATA / "info.json"

ORIGINS = (
    "heprea",
    "aramea",
    "kreikka",
    "latina",
    "germaaninen",
    "muinaispohjoismainen",
    "kelttiläinen",
    "slaavilainen",
    "suomi",
    "karjala",
    "unkari",
    "arabia",
    "persia",
    "uudismuodoste",
    "epäselvä",
)
MAX_LENGTH = 260


def read_info(rows):
    info = {}
    for row in rows:
        name, origin, text = row["nimi"].strip(), row["alkupera"].strip(), row["kuvaus"].strip()
        if name in info:
            raise ValueError(f"nimi toistuu: {name}")
        if origin not in ORIGINS:
            raise ValueError(f"tuntematon alkuperä nimellä {name}: {origin}")
        if not text or len(text) > MAX_LENGTH:
            raise ValueError(f"kuvaus puuttuu tai on liian pitkä: {name}")
        info[name] = [origin, text]
    return info


def build(info, names):
    return match_names(info, names, "kuvaamattomat nimet")


def main():
    info = read_info(read_csv(IN_FILE, delimiter="\t"))
    data = build(info, read_data_names())
    write_json(OUT_FILE, data, f"{len(data)} nimeä")


if __name__ == "__main__":
    main()
