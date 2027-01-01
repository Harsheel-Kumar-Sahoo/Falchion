# JoSAA cutoff update

Year **2026**, round **4**. The year appears in the pasted page heading and the user confirmed Round 4. The source attachment was named Pasted text.txt. The output file list uses josaa-2026-r4.txt as its logical name.

## Processing
- Source table data rows read: 12968.
- Rows kept: 12793.
- Rows skipped: 175.
  - Preparatory rank in opening or closing: 175.
- Existing JoSAA 2026 rows removed: 38771. Other rows retained: 0.
- Closing ranks with an exact .0 suffix normalized to integers: 5.
  - Source line 7555: 1390116.0 → 1390116.
  - Source line 7589: 1062087.0 → 1062087.
  - Source line 7599: 1132006.0 → 1132006.
  - Source line 7600: 1497038.0 → 1497038.
  - Source line 7617: 1428960.0 → 1428960.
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
- PASS: no duplicate institute/course/quota/seat/gender/counselling/year keys.
- PASS: all four JSON files parse; existing state, location and extra mapping entries are unchanged.
- PASS: decoded output rows equal the processed source rows plus retained prior rows.
- PASS: 15 randomly selected rows checked against the source (seed 202603).

### Random source checks
- Line 1489: Indian Institute of Technology Kanpur | Electrical Engineering (4 Years, Bachelor of Technology) | AI | OPEN | Female-only (including Supernumerary) | 3425 — verified.
- Line 9521: Visvesvaraya National Institute of Technology, Nagpur | Electronics Engineering (VLSI Design and Technology) (4 Years, Bachelor of Technology) | HS | SC | Female-only (including Supernumerary) | 4068 — verified.
- Line 7806: National Institute of Technology, Rourkela | Computer Science and Engineering (4 Years, Bachelor of Technology) | OS | OPEN | Female-only (including Supernumerary) | 6896 — verified.
- Line 598: Indian Institute of Technology Delhi | Electrical Engineering (Power and Automation) (4 Years, Bachelor of Technology) | AI | SC | Female-only (including Supernumerary) | 704 — verified.
- Line 9685: National Institute of Technology, Andhra Pradesh | Computer Science and Engineering (4 Years, Bachelor of Technology) | HS | OPEN (PwD) | Gender-Neutral | 602 — verified.
- Line 11211: Indian Institute of Information Technology Bhopal | Computer Science and Engineering (4 Years, Bachelor of Technology) | AI | OPEN (PwD) | Gender-Neutral | 1615 — verified.
- Line 5231: National Institute of Technology Durgapur | Chemistry (5 Years, Integrated Master of Science) | OS | OPEN | Gender-Neutral | 53587 — verified.
- Line 7146: National Institute of Technology, Kurukshetra | Artificial Intelligence and Machine Learning (4 Years, Bachelor of Technology) | OS | OPEN | Female-only (including Supernumerary) | 17274 — verified.
- Line 1334: Indian Institute of Technology Jodhpur | Electrical Engineering (4 Years, Bachelor of Technology) | AI | EWS | Female-only (including Supernumerary) | 2299 — verified.
- Line 5601: National Institute of Technology Hamirpur | Electrical Engineering (4 Years, Bachelor of Technology) | OS | SC | Gender-Neutral | 4731 — verified.
- Line 11709: National Institute of Electronics and Information Technology, Aurangabad (Maharashtra) | Computer Science and Engineering (4 Years, Bachelor of Technology) | AI | OPEN (PwD) | Gender-Neutral | 2593 — verified.
- Line 4206: Maulana Azad National Institute of Technology Bhopal | Mathematics and Data Science (5 Years, Bachelor and Master of Technology (Dual Degree)) | OS | OBC-NCL | Female-only (including Supernumerary) | 11468 — verified.
- Line 5888: National Institute of Technology Karnataka, Surathkal | Information Technology (4 Years, Bachelor of Technology) | HS | OPEN | Female-only (including Supernumerary) | 7176 — verified.
- Line 7611: National Institute of Technology, Mizoram | Electronics and Communication Engineering (4 Years, Bachelor of Technology) | OS | ST | Gender-Neutral | 2675 — verified.
- Line 11770: Sant Longowal Institute of Engineering and Technology | Artificial Intelligence and Data Science (4 Years, Bachelor of Technology) | AI | ST | Gender-Neutral | 6929 — verified.

## Project package

- Base project: Falchion-main-2.zip.
- The source paste is included as data/josaa-2026-r4.txt.
- The project contains no branches.json. No new branch IDs were assigned.
