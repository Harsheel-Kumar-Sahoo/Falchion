# JoSAA cutoff update

Year **2026**, round **5**. The year appears in the pasted page heading and the user confirmed Round 5. The source attachment was named Pasted text.txt. The output file list uses josaa-2026-r5.txt as its logical name.

## Processing
- Source table data rows read: 12936.
- Rows kept: 12763.
- Rows skipped: 173.
  - Preparatory rank in opening or closing: 173.
- Existing JoSAA 2026 rows removed: 38771. Other rows retained: 11793.
- Closing ranks with an exact .0 suffix normalized to integers: 4.
  - Source line 7543: 1390116.0 → 1390116.
  - Source line 7577: 1062087.0 → 1062087.
  - Source line 7587: 1132006.0 → 1132006.
  - Source line 7588: 1497038.0 → 1497038.
- Institutes: 138 before, 138 after.
- Courses: 286 before, 286 after.

## Names and mappings
- New institute names: 0.
- New course names in cutoff list: 0.
- All source institute and course names matched existing cutoff names exactly. No renamed names were merged.
- State and location additions: none. Existing entries were preserved.
- Branch mappings added: none. The archive contains no branches.json to verify new branch IDs against.

### Courses without a programmes.json or extra mapping
- Petroleum Engineering (4 Years, Bachelor of Technology)
- Pharmaceutical Engineering & Technology (4 Years, Bachelor of Technology)

### Institutes without a home-state list
Empty existing lists were preserved.
- Indian Institute of Technology Bhubaneswar
- Indian Institute of Technology Bombay
- Indian Institute of Technology Mandi
- Indian Institute of Technology Delhi
- Indian Institute of Technology Indore
- Indian Institute of Technology Kharagpur
- Indian Institute of Technology Hyderabad
- Indian Institute of Technology Jodhpur
- Indian Institute of Technology Kanpur
- Indian Institute of Technology Madras
- Indian Institute of Technology Gandhinagar
- Indian Institute of Technology Patna
- Indian Institute of Technology Roorkee
- Indian Institute of Technology (ISM) Dhanbad
- Indian Institute of Technology Ropar
- Indian Institute of Technology (BHU) Varanasi
- Indian Institute of Technology Guwahati
- Indian Institute of Technology Bhilai
- Indian Institute of Technology Goa
- Indian Institute of Technology Palakkad
- Indian Institute of Technology Tirupati
- Indian Institute of Technology Jammu
- Indian Institute of Technology Dharwad
- Indian Institute of Science, Bangalore
- Atal Bihari Vajpayee Indian Institute of Information Technology & Management Gwalior
- Indian Institute of Information Technology (IIIT)Kota, Rajasthan
- Indian Institute of Information Technology Guwahati
- Indian Institute of Information Technology(IIIT) Kalyani, West Bengal
- Indian Institute of Information Technology(IIIT) Kilohrad, Sonepat, Haryana
- Indian Institute of Information Technology(IIIT) Una, Himachal Pradesh
- Indian Institute of Information Technology (IIIT), Sri City, Chittoor
- Indian Institute of Information Technology(IIIT), Vadodara, Gujrat
- Indian Institute of Information Technology, Allahabad
- Indian Institute of Information Technology, Design & Manufacturing, Kancheepuram
- Pt. Dwarka Prasad Mishra Indian Institute of Information Technology, Design & Manufacture Jabalpur
- INDIAN INSTITUTE OF INFORMATION TECHNOLOGY SENAPATI MANIPUR
- Indian Institute of Information Technology Tiruchirappalli
- Indian Institute of Information Technology Lucknow
- Indian Institute of Information Technology(IIIT) Dharwad
- Indian Institute of Information Technology Design & Manufacturing Kurnool, Andhra Pradesh
- Indian Institute of Information Technology(IIIT) Kottayam
- Indian Institute of Information Technology (IIIT) Ranchi
- Indian Institute of Information Technology (IIIT) Nagpur
- Indian Institute of Information Technology (IIIT) Pune
- Indian Institute of Information Technology Bhagalpur
- Indian Institute of Information Technology Bhopal
- Indian Institute of Information Technology Surat
- Indian Institute of Information Technology, Agartala
- Indian institute of information technology, Raichur, Karnataka
- Indian Institute of Information Technology, Vadodara International Campus Diu (IIITVICD)
- Birla Institute of Technology, Mesra, Ranchi
- Gurukula Kangri Vishwavidyalaya, Haridwar
- Indian Institute of Carpet Technology, Bhadohi
- Institute of Infrastructure, Technology, Research and Management-Ahmedabad
- School of Studies of Engineering and Technology, Guru Ghasidas Vishwavidyalaya, Bilaspur
- J.K. Institute of Applied Physics & Technology, Department of Electronics & Communication, University of Allahabad- Allahabad
- National Institute of Electronics and Information Technology, Aurangabad (Maharashtra)
- National Institute of Advanced Manufacturing Technology, Ranchi
- Sant Longowal Institute of Engineering and Technology
- Mizoram University, Aizawl
- School of Engineering, Tezpur University, Napaam, Tezpur
- School of Planning & Architecture, Bhopal
- School of Planning & Architecture, New Delhi
- School of Planning & Architecture: Vijayawada
- Shri Mata Vaishno Devi University, Katra, Jammu & Kashmir
- International Institute of Information Technology, Naya Raipur
- University of Hyderabad
- Jawaharlal Nehru University, Delhi
- International Institute of Information Technology, Bhubaneswar
- Central institute of Technology Kokrajar, Assam
- Central University of Rajasthan, Rajasthan
- National Institute of Food Technology Entrepreneurship and Management, Kundli
- National Institute of Food Technology Entrepreneurship and Management, Thanjavur
- North Eastern Regional Institute of Science and Technology, Nirjuli-791109 (Itanagar),Arunachal Pradesh
- Indian Institute of Handloom Technology(IIHT), Varanasi
- Chhattisgarh Swami Vivekanada Technical University, Bhilai (CSVTU Bhilai)
- North-Eastern Hill University, Shillong
- Central University of Jammu
- Institute of Engineering and Technology, Dr. H. S. Gour University. Sagar (A Central University)
- Central University of Haryana
- Indian Institute of Handloom Technology, Salem
- Gati Shakti Vishwavidyalaya, Vadodara
- CU Jharkhand
- National Institute of Electronics and Information Technology, Ropar (Punjab)
- National Institute of Electronics and Information Technology, Patna (Bihar)
- National Institute of Electronics and Information Technology, Ajmer (Rajasthan)
- National Institute of Electronics and Information Technology, Gorakhpur (UP)
- Rajiv Gandhi National Aviation University, Fursatganj, Amethi (UP)
- Shri G. S. Institute of Technology and Science Indore
- National Institute of Technical Teachers Training and Research Bhopal
- Central University of Karnataka
- National Institute of Electronics and Information Technology, Agartala
- National Institute of Electronics and Information Technology, Aizawl
- National Institute of Electronics and Information Technology, Imphal
- National Institute of Electronics and Information Technology, Calicut
- National Institute of Electronics and Information Technology, Kohima
- National Institute of Electronics and Information Technology, Srinagar
- Central University of Punjab, Bathinda

### Institutes without a location state
None.

## Checks run
- PASS: all cutoff indices are in range and closing ranks are positive integers.
- PASS: no duplicate institute/course/quota/seat/gender/counselling/year/round keys.
- Across-round repeats when round is omitted: 4413. Existing CSAB rounds are retained as required.
- PASS: all four JSON files parse; existing state, location and extra mapping entries are unchanged.
- PASS: decoded output rows equal the processed source rows plus retained prior rows.
- PASS: 15 randomly selected rows checked against the source (seed 202603).

### Random source checks
- Line 1485: Indian Institute of Technology Kanpur | Electrical Engineering (4 Years, Bachelor of Technology) | AI | OPEN | Female-only (including Supernumerary) | 3452 — verified.
- Line 9519: Visvesvaraya National Institute of Technology, Nagpur | Electronics Engineering (VLSI Design and Technology) (4 Years, Bachelor of Technology) | OS | ST (PwD) | Gender-Neutral | 70 — verified.
- Line 7804: National Institute of Technology, Rourkela | Computer Science and Engineering (4 Years, Bachelor of Technology) | OS | SC (PwD) | Gender-Neutral | 58 — verified.
- Line 597: Indian Institute of Technology Delhi | Electrical Engineering (Power and Automation) (4 Years, Bachelor of Technology) | AI | SC | Female-only (including Supernumerary) | 704 — verified.
- Line 9683: National Institute of Technology, Andhra Pradesh | Computer Science and Engineering (4 Years, Bachelor of Technology) | OS | OPEN (PwD) | Gender-Neutral | 259 — verified.
- Line 11209: Indian Institute of Information Technology Bhopal | Computer Science and Engineering (Artificial Intelligence) (4 Years, Bachelor of Technology) | AI | ST | Gender-Neutral | 4447 — verified.
- Line 5229: National Institute of Technology Durgapur | Civil Engineering (4 Years, Bachelor of Technology) | HS | OPEN (PwD) | Gender-Neutral | 1358 — verified.
- Line 7144: National Institute of Technology, Kurukshetra | Civil Engineering (4 Years, Bachelor of Technology) | HS | OPEN | Female-only (including Supernumerary) | 56576 — verified.
- Line 1331: Indian Institute of Technology Jodhpur | Electrical Engineering (4 Years, Bachelor of Technology) | AI | EWS | Female-only (including Supernumerary) | 2299 — verified.
- Line 5599: National Institute of Technology Hamirpur | Electronics and Communication Engineering (4 Years, Bachelor of Technology) | HS | EWS | Female-only (including Supernumerary) | 10908 — verified.
- Line 11707: National Institute of Advanced Manufacturing Technology, Ranchi | Computer Science and Engineering (4 Years, Bachelor of Technology) | AI | OBC-NCL (PwD) | Gender-Neutral | 1265 — verified.
- Line 4204: Maulana Azad National Institute of Technology Bhopal | Mechanical Engineering (4 Years, Bachelor of Technology) | HS | OPEN | Female-only (including Supernumerary) | 50554 — verified.
- Line 5886: National Institute of Technology Karnataka, Surathkal | Information Technology (4 Years, Bachelor of Technology) | OS | OPEN | Gender-Neutral | 3088 — verified.
- Line 7609: National Institute of Technology, Mizoram | Mechanical Engineering (4 Years, Bachelor of Technology) | OS | EWS | Gender-Neutral | 8993 — verified.
- Line 11768: Sant Longowal Institute of Engineering and Technology | Civil Engineering (4 Years, Bachelor of Technology) | AI | ST | Gender-Neutral | 4413 — verified.

## Independent verification

- All 12763 JoSAA Round 5 rows matched the source.
- All other-year and CSAB rows were preserved.
- The requested duplicate key without round has 4413 extra rows, all from existing CSAB rounds. These were preserved. Including round, no duplicate keys were found.
