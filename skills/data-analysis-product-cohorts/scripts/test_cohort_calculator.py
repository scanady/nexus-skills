#!/usr/bin/env python3
"""Hand-computed fixtures for cohort_calculator.py. Run: python3 scripts/test_cohort_calculator.py"""

import json
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cohort_calculator.py")

EVENTS = """user_id,cohort_date,activity_date
a,2024-01-01,2024-01-01
a,2024-01-01,2024-01-08
b,2024-01-01,2024-01-01
c,2024-01-08,2024-01-08
c,2024-01-08,2024-01-15
d,2024-01-08,2024-01-08
"""

FUNNEL = """user_id,stage,ts
a,visit,2024-01-01
a,signup,2024-01-02
b,visit,2024-01-01
b,signup,2023-12-31
"""


def run(csv_text, *args):
    with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False) as handle:
        handle.write(csv_text)
        path = handle.name
    try:
        out = subprocess.run(
            [sys.executable, SCRIPT, args[0], path, *args[1:], "--format", "json"],
            capture_output=True, text=True, check=True,
        )
    finally:
        os.unlink(path)
    return json.loads(out.stdout)


class CohortFixtures(unittest.TestCase):
    def test_matrix_rates_and_censoring(self):
        data = run(EVENTS, "matrix", "--grain", "week", "--max-period", "2", "--as-of", "2024-01-28")
        first = data["cohorts"][0]
        self.assertEqual(first["size"], 2)
        self.assertEqual([c["rate"] for c in first["cells"]], [1.0, 0.5, 0.0])

    def test_unfinished_periods_are_not_churn(self):
        data = run(EVENTS, "matrix", "--grain", "week", "--max-period", "2", "--as-of", "2024-01-10")
        cells = {c["age"]: c["rate"] for c in data["cohorts"][1]["cells"]}
        self.assertEqual(cells, {0: None, 1: None, 2: None})

    def test_funnel_strict_order_drops_out_of_order_user(self):
        data = run(FUNNEL, "funnel", "--stages", "visit,signup", "--time-column", "ts")
        self.assertEqual([s["users"] for s in data["stages"]], [2, 1])


if __name__ == "__main__":
    unittest.main()
