# F.O.C.U.S.© Human Body Lab v1.4.0

Jachbit 2026. Lab results and vitals rated Normal, Borderline, High Risk or Critical and shown on an interactive body. **Educational only, not a diagnosis.** Adult ranges.

Run: `start.bat` (http://127.0.0.1:8147). Test: `node tests/test_engine.js`.

## Data
Kept only in the browser where it was typed (localStorage). The page is blocked from contacting any server. The Backup button writes a password-protected file (AES-256-GCM, PBKDF2 600,000 rounds); opening it on another device merges, newest entry wins. The copy inside the browser itself is not encrypted, so anyone who can use that browser can open it. Profiles are not logins.

Browsers keep saved data per web address, not per project. Pages under the same `name.github.io` address could read each other's saved data, so host this page on an address of its own. Moving it to a new address starts empty: save a Backup file first and open it at the new address. The local copy (`start.bat`) and an online copy also keep separate data.

## Alarms and medicines (v1.1.0)
- Medicines: times, days, Taken / Skip / Undo for today and yesterday, percent taken (30 days), pills left and a refill reminder at 7 days or less. No times = taken as needed.
- Alarms: blood pressure, sugar, weight, oxygen, meal, or your own words. "Enter it now" opens the daily log.
- They ring only while the page is open and the device is awake; every person in this browser is included. An alarm missed by under 1 hour still rings when the page comes back. Sound repeats every 30 seconds for 5 minutes. Snooze is 10 minutes (Esc).
- A dose not logged within 1 hour counts as not logged; it can still be logged later. Changing a schedule restarts its percentage.
- Handling an alarm in one tab stops it in the others. Handled alarms, snoozes and sound settings are per device; medicines, alarms and doses travel in the backup file.
- Phone calendar file (.ics): repeating events with alerts. Medicine names are left out unless ticked, because calendars are usually stored online.
- No drug interaction checks.

## Appointments (v1.4.0)
- One date and time each, with one or more reminders: 1 day, 2 hours, 1 hour, 30, 15 or 5 minutes before, or at the time. The window shows when each one rings. Times are the device's local time.
- Only the newest reminder counts. One missed while the page was closed rings when the page opens, until 1 hour after the appointment starts.
- The voice and pop-up say only that there is an appointment. The calendar file writes "Appointment" unless names are ticked, and has no past appointments.
- Remove button beside each alarm or medicine time; Delete inside each edit window; "Remove sample data and start fresh" at the top while the sample person is shown.
- A version older than 1.4.0 ignores appointments in a backup file, so update every device first.

## Trends, calculated numbers, doctor PDF (v1.2.0)
- Trends: one chart per test with 2 or more results; 30 days, 90 days, 1 year or all. Green area = normal.
- eGFR: CKD-EPI 2021, adults 18+, not in pregnancy. Normal 60+, Borderline 45-59, High Risk 15-44, Critical under 15 (stage cutoffs are KDIGO; the four level names are ours).
- BMI: CDC adult categories, age 20+. Under 18.5 or 25-29.9 = Borderline, 30+ = High Risk (level names ours).
- Average BP: last 7 days, at least 3 readings (minimum is ours). Average sugar from A1C: 28.7 x A1C - 46.7. Rough A1C from the log: the same formula reversed, 14+ readings in 90 days (minimum ours).
- Doctor PDF: always one letter page, made inside the page with no library. Follows `_TEMPLATES/jachbit_cheatsheet_template.py`. When space is short the charts are left out first, then extra medicines (it says so and names what fits). Letters outside Western alphabets print as "?". It is not password-protected. A browser cannot move older PDFs into a `superceded PDF` folder; each file has its own time stamp.
- Sources: https://www.kidney.org/professionals/kdoqi/gfr_calculator/formula , https://www.kidney.org/how-to-classify-ckd , https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html , https://professional.diabetes.org/eag , https://www.heart.org/en/news/2018/10/05/how-many-at-home-checks-does-it-take-to-diagnose-high-blood-pressure

## More tests and organ close-ups (v1.3.0)
- 15 new tests in 6 cards under the body, each with effects, what to do and what to avoid. The thyroid is new on the body.
- Click a body part for a moving close-up. The artery drawing grows plaque with the worst of LDL, total cholesterol and triglycerides. The drawings are illustrations, not measurements.
- "Pause motion" stops all movement; it starts paused when the device asks for reduced motion.
- New profile choices: heart disease or stroke, cholesterol medicine, thyroid medicine.
- Non-HDL = total - HDL (levels ours, from the ATP III goals of 130 and 190). Corrected calcium = calcium + 0.8 x (4 - albumin), shown only when albumin is under 3.5 and not with kidney disease.
- Doctor PDF: when more than 16 results are outside normal, the rest are listed in one line under the table.

## Ranges and sources
Low levels apply below the number, high levels at or above it. Sex-specific normals: creatinine, hemoglobin, HDL, ferritin.

| Test | Borderline low | High Risk low | Critical low | Normal | High Risk high | Critical high |
|---|---|---|---|---|---|---|
| Fasting sugar | - | <70 | <54 | 70-99 | 126 | 400 |
| After meal / random sugar | - | <70 | <54 | 70-139 | 200 | 400 |
| A1C | - | - | - | <5.7 | 6.5 | 10 (image) |
| Potassium | <3.5 | <3.0 | <2.8 | 3.5-5.0 | 5.5 | 6.0 |
| Magnesium | <1.7 | <1.5 | <1.0 | 1.7-2.2 | 3.0 ours | 4.5 |
| Sodium | <135 | <130 | <125 | 135-145 | 150 ours | 155 |
| WBC | <4.5 | <3.0 ours | <2.0 (image) | 4.5-11.0 | 20 ours | 30 (image) |
| Pulse | <60 | <50 ours | <40 ours | 60-100 | 120 ours | 150 ours |
| BNP | - | - | - | <100 | 400 | - |
| Creatinine | below normal | - | - | M 0.7-1.3, F 0.6-1.1 | 2.0 (image) | 4.0 ours |
| Phosphorus | <2.5 | <2.0 ours | <1.0 | 2.5-4.5 | 5.5 ours | 9.0 |
| Calcium | <8.5 | <7.5 ours | <6.6 | 8.5-10.2 | 12 ours | 13 |
| BUN | <7 | - | - | 7-20 | 40 ours | 100 ours |
| Hemoglobin | below normal | <11 | <7 | M 13.5-17.5, F 12.0-15.5 | M 18.5, F 16.5 ours | 22 |
| SpO2 | <95 | <93 | <90 (image) | 95-100 | - | - |
| Total cholesterol | - | - | - | <200 | 240 | - |
| LDL | - | - | - | <100 (100-129 is "near optimal"; Borderline is ours) | 160 | - |
| HDL | M <40, F <50 | - | - | at or above | - | - |
| Triglycerides | - | - | - | <150 | 200 | 1,000 (level ours) |
| ALT, AST | - | - | - | up to 40 | 120 ours | 400 ours |
| Bilirubin, total | - | - | - | up to 1.0 | 3 ours | 10 ours |
| Albumin | <3.5 | <3.0 ours | - | 3.5-5.5 | - | - |
| TSH | <0.5 | <0.1 | - | 0.5-4.0 | 10 | - |
| Free T4 | <0.8 | <0.5 ours | - | 0.8-1.8 | 2.5 ours | - |
| Vitamin D | <20 | <12 | - | 20-60 | 100 ours | - |
| Vitamin B12 | <350 | <180 | - | 350-800 | - | - |
| Ferritin | <30 | <15 | - | M 30-336, F 30-307 | 1,000 ours | - |
| Uric acid | <3.0 | - | - | 3.0-7.0 | 10 ours | - |
| Urine albumin ratio | - | - | - | <30 | 300 | - |

"ours" = a middle step or cutoff chosen for this project, not taken from a source checked on 2026-12-22. "image" = from the original study image.
Blood pressure: 2025 AHA/ACC categories; over 180 or over 120 is Critical (pregnancy: 160/110, ours). The low-pressure steps are ours.

- Blood pressure: https://newsroom.heart.org/news/new-high-blood-pressure-guideline-emphasizes-prevention-early-treatment-to-reduce-cvd-risk and https://www.heart.org/bplevels
- Diabetes: https://pmc.ncbi.nlm.nih.gov/articles/10725812 ; low sugar: https://professional.diabetes.org/sites/dpro/files/2025-05/hypoglycemia-hcp-5-27-25.pdf
- Critical values (they differ by hospital): https://www.houstonmethodist.org/critical-values/ , https://www.healthcare.uiowa.edu/path_handbook/Appendix/Common/UN_CRIT_LAB_VAL.html , https://pathology.vcu.edu/media/pathology/catalog/PathologyCriticalResults.pdf , https://www.urmc.rochester.edu/medialibraries/urmcmedia/urmc-labs/clinical/documents/CriticalValuesList.pdf
- Normal ranges: https://www.abim.org/Media/bfijryql/laboratory-reference-ranges.pdf ; oxygen: https://my.clevelandclinic.org/health/diagnostics/pulse-oximetry
- Cholesterol: https://medlineplus.gov/cholesterollevelswhatyouneedtoknow.html ; ATP III classes: https://webarchive.library.unt.edu/eot2008/20080917120629/http:/www.nhlbi.nih.gov/guidelines/cholesterol/atglance.htm ; triglycerides and the pancreas: https://pmc.ncbi.nlm.nih.gov/articles/PMC8436578
- Liver, thyroid, ferritin and uric acid normals: the ABIM table above. TSH 0.1 and 10: https://www.aafp.org/pubs/afp/issues/2025/0900/editorials-primary-thyroid-disease.html
- Vitamin D (NIH; the ABIM table says 30-60): https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/ ; vitamin B12: https://www.aafp.org/pubs/afp/issues/2025/0900/vitamin-b12-deficiency.html
- Ferritin 15 (WHO): https://www.who.int/tools/elena/interventions/ferritin-concentrations ; 30 (read in a news report, not the guideline itself): https://www.news-medical.net/news/20261009/New-iron-deficiency-guidelines-raise-key-blood-test-cutoffs.aspx
- Urine albumin ratio: https://www.kidney.org/kidney-topics/urine-albumin-creatinine-ratio-uacr ; corrected calcium: https://www.merckmanuals.com/iframe/manual/medical-calculators/calciumalbumin.htm
- The effects, to-do and avoid texts are general health education written for this project. They have not been reviewed by a clinician.

## Next phases
Not approved yet: putting it online (GitHub Pages), fitness data, optional cloud login.
