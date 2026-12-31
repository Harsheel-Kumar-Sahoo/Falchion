import csv, json, sys

def main():
    errors = []
    with open("programmes.csv", "r", encoding="utf-8") as f:
        csv_names = [row["official_name"] for row in csv.DictReader(f)]

    with open("programmes.json", "r", encoding="utf-8") as f:
        programmes = json.load(f)

    with open("dimensions.json", "r", encoding="utf-8") as f:
        dimensions = json.load(f)

    # 1. Check unique programmeId
    prog_ids = [p["programmeId"] for p in programmes]
    if len(prog_ids) != len(set(prog_ids)):
        errors.append("Duplicate programmeId detected in programmes.json")

    # 2. Check every official_name in programmes.csv appears exactly once in programmes.json
    json_names = [p["officialName"] for p in programmes]
    if len(csv_names) != len(json_names):
        errors.append(f"Row count mismatch: CSV={len(csv_names)} vs JSON={len(json_names)}")
    for name in csv_names:
        count = json_names.count(name)
        if count != 1:
            errors.append(f"official_name appears {count} times instead of 1: {name}")

    # 3. Check required fields on programmes.json
    req_prog = ["programmeId", "officialName", "degree", "durationYears", "branchId", "instituteTypes", "includeInPredictions"]
    for i, p in enumerate(programmes):
        for k in req_prog:
            if k not in p:
                errors.append(f"Programme[{i}] missing required key '{k}'")
        if p["branchId"] in ("arch-non-engg", "planning-non-engg") and p["includeInPredictions"] is not False:
            errors.append(f"Programme {p['programmeId']} should have includeInPredictions=false")

    # 4. Check dimensions.json unique IDs and required fields
    dim_ids = [d["dimensionId"] for d in dimensions]
    if len(dim_ids) != len(set(dim_ids)):
        errors.append("Duplicate dimensionId detected in dimensions.json")
    for i, d in enumerate(dimensions):
        for k in ["dimensionId", "label", "definition", "evidenceNote"]:
            if not d.get(k):
                errors.append(f"Dimension[{i}] missing or empty '{k}'")

    print("=== Falchion Data Validation Report ===")
    print(f"programmes.csv rows   : {len(csv_names)}")
    print(f"programmes.json rows  : {len(programmes)}")
    print(f"unique branchIds used : {len(set(p['branchId'] for p in programmes))}")
    print(f"dimensions.json rows  : {len(dimensions)}")
    if errors:
        print(f"FAILED with {len(errors)} error(s):")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    else:
        print("PASSED: All checks succeeded (0 errors).")

if __name__ == "__main__":
    main()