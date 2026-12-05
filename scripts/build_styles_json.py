"""Muuntaa nimien tyylitagit selaimen käyttämäksi JSONiksi.

Lähde on data/styles/tyylit.csv (sarakkeet nimi, tyylit; tyylit välilyönnillä
erotettuina). Tagit on tehty käsin, ja niitä voi korjata suoraan CSV:hen.
Tyylien määritelmät ovat tiedostossa docs/tyylit.md.

Skripti tarkistaa, että jokaisella src/data-hakemiston nimiaineiston
nimellä on vähintään yksi tyyli ja ettei CSV:ssä ole tuntemattomia nimiä tai
tyylejä. Näin uudet nimet eivät jää huomaamatta tagaamatta.

Tuloste: src/data/styles.json, muotoa {"nimi": ["tyyli", ...]}

Käyttö:
    python3 scripts/build_styles_json.py
"""

from common import ROOT, SRC_DATA, match_names, read_csv, read_data_names, write_json

IN_FILE = ROOT / "data" / "styles" / "tyylit.csv"
OUT_FILE = SRC_DATA / "styles.json"

STYLES = (
    "luonto",
    "raamatullinen",
    "kansallisromanttinen",
    "hyve",
    "perinteinen",
    "saatylainen",
    "kansainvalinen",
)


def read_tags(rows):
    tags = {}
    for row in rows:
        name, styles = row["nimi"].strip(), row["tyylit"].split()
        if name in tags:
            raise ValueError(f"nimi toistuu: {name}")
        if not styles:
            raise ValueError(f"nimellä ei ole tyyliä: {name}")
        unknown = [s for s in styles if s not in STYLES]
        if unknown:
            raise ValueError(f"tuntematon tyyli nimellä {name}: {', '.join(unknown)}")
        tags[name] = sorted(set(styles), key=STYLES.index)
    return tags


def build(tags, names):
    return match_names(tags, names, "tagaamattomat nimet")


def main():
    data = build(read_tags(read_csv(IN_FILE)), read_data_names())
    write_json(OUT_FILE, data, f"{len(data)} nimeä")


if __name__ == "__main__":
    main()
