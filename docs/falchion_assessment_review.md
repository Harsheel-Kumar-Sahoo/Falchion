# Falchion Engineering Branch Interest Quiz — Review

## 1. Coverage Table

Every one of the 15 dimensions (`D1–D12`, `C1`, `C2`, `T1`) meets the minimum floor of **1 Quick** and **3 Detailed** questions.

| ID | Dimension Name | Quick (20) | Detailed (55, incl. Quick) | 
| ----- | ----- | ----- | ----- | 
| D1 | Abstract Math & Proofs | 1 | 4 | 
| D2 | Physical Laws & Modeling | 1 | 4 | 
| D3 | Molecules, Chemistry & Materials | 1 | 4 | 
| D4 | Living Systems & Healthcare | 1 | 4 | 
| D5 | Software, Logic & Algorithms | 2 | 4 | 
| D6 | Data, Evidence & Prediction | 1 | 4 | 
| D7 | Circuits, Chips & Signals | 2 | 4 | 
| D8 | Machines, Structures & Moving Things | 2 | 4 | 
| D9 | Visual Design, Form & Spatial Creativity | 1 | 3 | 
| D10 | Systems, Business & Organizing | 1 | 3 | 
| D11 | Civic, Climate & Societal Impact | 1 | 3 | 
| D12 | Hands-On Lab, Workshop & Making | 1 | 3 | 
| C1 | Work Setting Preference | 2 | 4 | 
| C2 | Degree Horizon & Depth | 1 | 3 | 
| T1 | Tolerance Check (Trade-offs) | 2 | 4 | 
| **Total** |  | **20** | **55** | 

## 2. Weak Questions to Pilot First

* **Q55** (*open degree exploration*): Proxies `C2` weakly; consider replacing once institute-level curriculum flexibility data is available.

* **Q46** (*software vs. strategy*): Mixes `D5` and `D10` and may slightly favor `IT_BUSINESS_INFO` over `DUAL_ENGG_MBA` when students like both.

* **Q18** (*5-year path comfort*): Measures commitment broadly rather than separating research (`BS-MS`) from management (`B.Tech+MBA`).

## 3. Dataset Limitations

* All 0–5 rubric scores in `branches.json` are flagged `"basis": "your judgement"` rather than sourced from two-institute syllabi.

* `D10` (Systems, Business & Organizing) and `C2` (Degree Horizon & Depth) lack dedicated numeric keys in `branches.json` and rely on indirect mapping (`teamwork and communication`, `theory and research`, and duration).

* Hybrid and newer branches (`DUAL_ENGG_MBA`, `GENERAL_ENGG_SCIENCE`, `AI_DS`, `QUANTUM_COMPUTING`) vary meaningfully across institutes.

* JoSAA 2026 row-level seat counts, truncated dropdown strings (#91, #92), and CSAB-NEUT B.Pharm names are missing from the source dataset.

* Mean-centered cosine similarity prevents higher-sum branches from dominating, but this quiz is strictly an **exploration guide** and **not a validated psychometric test**.