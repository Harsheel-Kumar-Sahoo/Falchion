"""Add CSAB Special Round ranks to src/data/cutoffs.json.

Run from the project folder:  python scripts/add_csab.py CSAB_R1.txt CSAB_R2.txt
Safe to run again: CSAB rows for the same year and round are replaced.
DASA rows are left out. Ranks written like 1.08617e+006 are already rounded
in the source file, so they can be off by a few places. The files must be named ..._R<round>.txt
"""
import json, re, sys
from pathlib import Path

YEAR = 2026
DATA = Path(__file__).resolve().parent.parent / "src" / "data" / "cutoffs.json"
QUOTAS = {"All India": "AI", "Home State": "HS", "Other State": "OS",
          "Home State for Goa": "GO", "Jammu & Kashmir (UT)": "JK", "Ladakh (UT)": "LA"}

def clean(text):
    return re.sub(r"\s+", " ", text).strip()

def index_of(names, name):
    if name not in names:
        names.append(name)
    return names.index(name)

def main(paths):
    data = json.loads(DATA.read_text(encoding="utf-8"))
    for path in map(Path, paths):
        rnd = int(re.search(r"R(\d+)", path.stem).group(1))
        data["rows"] = [r for r in data["rows"] if not (r[5] == "CSAB" and r[6] == YEAR and r[7] == rnd)]
        added = 0
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            cells = [clean(c) for c in line.split("\t")]
            if len(cells) != 7 or cells[0] == "Institute" or cells[2].startswith("DASA"):
                continue
            institute, programme, quota, seat, gender, _, closing = cells
            if quota not in QUOTAS or not re.fullmatch(r"\d+|\d\.\d+e\+\d+", closing):
                sys.exit(f"{path.name}: unexpected quota or rank: {line}")
            data["rows"].append([index_of(data["institutes"], institute), index_of(data["programmes"], programme),
                                 QUOTAS[quota], seat, gender, "CSAB", YEAR, rnd, int(float(closing))])
            added += 1
        name = f"csab-{YEAR}-r{rnd}.txt"
        if name not in data["files"]:
            data["files"].append(name)
        print(f"{path.name}: added {added} rows as CSAB {YEAR} round {rnd}")
    DATA.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"Total rows now: {len(data['rows'])}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
