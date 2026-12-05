import json
import unittest

from build_names_json import LAST_YEAR, build
from common import SRC_DATA


def row(jakso, sukupuoli, nimi, maara, osuus="0.5"):
    return {
        "jakso": str(jakso),
        "sukupuoli": sukupuoli,
        "nimi": nimi,
        "lukumaara_korjattu": str(maara),
        "osuus_ensimmaisena": osuus,
    }


class BuildTest(unittest.TestCase):
    def test_groups_by_gender_and_period_sorted_by_count(self):
        data = build(
            [
                row(1900, "nainen", "Helmi", 10),
                row(1900, "nainen", "Aino", 20, "0.12345"),
                row(1900, "mies", "Eino", 5),
            ]
        )
        self.assertEqual(
            data["nimet"]["nainen"]["1900"], [["Aino", 20, 0.123], ["Helmi", 10, 0.5]]
        )
        self.assertEqual(data["nimet"]["mies"]["1900"], [["Eino", 5, 0.5]])

    def test_equal_counts_are_sorted_alphabetically(self):
        data = build([row(1900, "mies", "Väinö", 5), row(1900, "mies", "Aarne", 5)])
        self.assertEqual([r[0] for r in data["nimet"]["mies"]["1900"]], ["Aarne", "Väinö"])

    def test_names_with_zero_corrected_count_are_dropped(self):
        data = build([row(1900, "nainen", "Aino", 3), row(1900, "nainen", "Sofia", 0)])
        self.assertEqual([r[0] for r in data["nimet"]["nainen"]["1900"]], ["Aino"])

    def test_last_period_ends_at_last_year(self):
        data = build([row(1900, "nainen", "Aino", 1), row(2020, "nainen", "Aino", 1)])
        self.assertEqual(data["jaksot"], [{"alku": 1900, "loppu": 1909}, {"alku": 2020, "loppu": LAST_YEAR}])

    def test_committed_json_matches_schema(self):
        data = json.loads((SRC_DATA / "names.json").read_text(encoding="utf-8"))
        self.assertEqual(len(data["jaksot"]), 13)
        for by_period in data["nimet"].values():
            self.assertEqual(len(by_period), 13)
            for rows in by_period.values():
                counts = [r[1] for r in rows]
                self.assertEqual(counts, sorted(counts, reverse=True))


if __name__ == "__main__":
    unittest.main()
