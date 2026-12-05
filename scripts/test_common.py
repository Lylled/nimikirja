import tempfile
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path

from common import ROOT, count_names, data_names, match_names, read_csv, write_json


class ReadCsvTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def test_reads_csv_rows_as_dicts(self):
        path = self.dir / "a.csv"
        path.write_text('nimi,kuvaus\nAino,"pilkku, lainausmerkeissä"\n', encoding="utf-8")
        self.assertEqual(read_csv(path), [{"nimi": "Aino", "kuvaus": "pilkku, lainausmerkeissä"}])

    def test_tsv_keeps_quotes_as_text(self):
        path = self.dir / "a.tsv"
        path.write_text('nimi\tkuvaus\nAino\t"Lempi" eli rakkaus\n', encoding="utf-8")
        rows = read_csv(path, delimiter="\t")
        self.assertEqual(rows[0]["kuvaus"], '"Lempi" eli rakkaus')


class WriteJsonTest(unittest.TestCase):
    def test_writes_compact_utf8_json_with_newline(self):
        # Yhteenveto tulostaa polun suhteessa ROOT:iin, joten tiedosto sen alle.
        with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
            path = Path(tmp) / "uusi" / "a.json"
            with redirect_stdout(StringIO()) as out:
                write_json(path, {"nimi": "Äijä", "n": [1, 2]}, "1 nimi")
            self.assertEqual(path.read_text(encoding="utf-8"), '{"nimi":"Äijä","n":[1,2]}\n')
            self.assertIn("1 nimi →", out.getvalue())


class NameHelpersTest(unittest.TestCase):
    DATA = {
        "nimet": {
            "nainen": {"1900": [["Aino", 1], ["Helmi", 1]]},
            "mies": {"1900": [["Eino", 1]], "1910": [["Eino", 1]]},
        }
    }

    def test_count_names_counts_rows(self):
        self.assertEqual(count_names(self.DATA), 4)

    def test_data_names_collects_unique_names(self):
        self.assertEqual(data_names([self.DATA]), {"Aino", "Helmi", "Eino"})

    def test_match_names_sorts_and_checks_both_directions(self):
        names = {"Aino", "Eino"}
        self.assertEqual(
            list(match_names({"Eino": 1, "Aino": 2}, names, "puuttuu")), ["Aino", "Eino"]
        )
        with self.assertRaisesRegex(ValueError, "puuttuu: Eino"):
            match_names({"Aino": 1}, names, "puuttuu")
        with self.assertRaisesRegex(ValueError, "puuttuvat datasta: Olli"):
            match_names({"Aino": 1, "Eino": 1, "Olli": 1}, names, "puuttuu")


if __name__ == "__main__":
    unittest.main()
