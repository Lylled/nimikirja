import tempfile
import unittest
from pathlib import Path

import openpyxl

from first_name_share import compute_shares


def workbook(path, sheets):
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    for title, rows in sheets.items():
        ws = wb.create_sheet(title)
        ws.append(["Etunimi", "Lukumäärä"])
        for r in rows:
            ws.append(r)
    wb.save(path)


class ComputeSharesTest(unittest.TestCase):
    def test_share_is_first_name_count_divided_by_all(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "etunimet.xlsx"
            workbook(
                path,
                {
                    "Miehet kaikki": [("Juhani", 300), ("Eino", 100)],
                    "Miehet ens": [("Eino", 80)],
                    "Naiset kaikki": [("Maria", 400), (None, None)],
                    "Naiset ens": [("Maria", 100)],
                },
            )
            rows = compute_shares(path)
        self.assertIn(("mies", "Eino", 100, 80, 0.8), rows)
        self.assertIn(("nainen", "Maria", 400, 100, 0.25), rows)
        # Puuttuva ensimmäisen nimen määrä tarkoittaa nollaa.
        self.assertIn(("mies", "Juhani", 300, 0, 0.0), rows)
        # Tyhjät rivit ohitetaan.
        self.assertEqual(len(rows), 3)


if __name__ == "__main__":
    unittest.main()
