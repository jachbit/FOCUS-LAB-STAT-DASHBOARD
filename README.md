# F.O.C.U.S.© Human Body Lab v2.7.0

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

## Foods (v1.5.0)
- "What to eat" under each abnormal result, and a Foods button: by result, nutrient or goal, diabetes food lists, natural supplements. Whole foods first; no doses anywhere.
- Amount in a serving = USDA amount per 100 g x serving grams / 100, compared with the FDA daily value. Serving weights are typical sizes. Foods without a stored amount (oats, tofu, beef, liver, quinoa and others) say so.
- Foods are left out, with the reason, using Profile and every latest result: potassium 200 mg or more a serving (National Kidney Foundation line) for kidney disease, high creatinine, low eGFR, high potassium, or a BP pill that raises potassium; phosphorus 150 mg (ours); magnesium, calcium, vitamin D, iron and sodium at 20% of the daily value (the FDA "high" line). Also purines, star fruit, grapefruit, and liver in pregnancy.
- With a kidney problem no list is given for eating more potassium, phosphorus, magnesium, calcium, vitamin D or protein. A Critical result shows "get care first" instead of a list, except low sugar, which shows fast sugar.
- Exotic fruits and gourds with no checked potassium amount are left out for people who must limit it.
- The food and supplement texts are general education, not reviewed by a clinician. General knowledge without a source checked here: raw-food safety, liver in pregnancy, alcohol, thyroid medicine timing, and the garlic, turmeric, tart cherry, amla, jamun and licorice-potassium cautions, bitter melon with diabetes medicine or in pregnancy, and fish oil with an uneven heartbeat.
- Sources read as search summaries, not full pages, on 2026-12-22. Amounts: https://fdc.nal.usda.gov ; daily values: https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels
- Kidney: https://www.kidney.org/kidney-topics/potassium-your-ckd-diet , https://www.kidney.org/kidney-topics/phosphorus-and-your-ckd-diet , https://www.kidney.org/kidney-topics/why-you-should-avoid-eating-starfruit
- Diabetes: https://diabetes.org/food-nutrition/food-and-blood-sugar/diabetes-superstar-foods ; low sugar: https://www.cdc.gov/diabetes/treatment/treatment-low-blood-sugar-hypoglycemia.html ; with kidney disease: https://albertahealthservices.ca/assets/info/nutrition/if-nfs-low-blood-sugar-and-kidney-disease.pdf
- DASH: https://www.nhlbi.nih.gov/education/dash/living-with-dash ; gout: https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/gout-diet/art-20048524 ; low phosphorus: https://www.msdmanuals.com/professional/nephrology/electrolyte-disorders/hypophosphatemia
- Grapefruit: https://www.health.harvard.edu/heart-health/grapefruit-and-medication-a-cautionary-note ; warfarin: https://www.cedars-sinai.org/health-topics/for-warfarin-eating-a-consistent-vitamin-k-diet
- Supplements: https://www.nccih.nih.gov/health/providers/digest/type-2-diabetes-and-dietary-supplements-science , https://nccih.nih.gov/health/fenugreek , https://www.nccih.nih.gov/health/in-the-news-berberine , https://www.nccih.nih.gov/health/red-yeast-rice , https://www.nccih.nih.gov/health/omega3-supplements-in-depth , https://ods.od.nih.gov/factsheets/Magnesium-Consumer/ , https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101/subpart-E/section-101.81 (psyllium)

## Exercise, drinks, videos and reading (v1.6.0)
- Exercise: 24 exercises (15, plus 9 for the legs in v2.4.0) with moving figures, by body part or by result; steps, how much, and an easier version. The figures stop with "Pause motion", which then shows both positions.
- No exercises are shown for: any Critical result (except A1C, creatinine, BUN and triglycerides, which ask for a doctor's OK and gentle ones only); potassium, magnesium, sodium, calcium, oxygen or a fast pulse at High Risk; BP 180 or 110 and up, or very low; low sugar, or sugar over 300. A newer, safer reading opens the list again. The 110 is ours (stricter than the source's 120), and so is the choice of tests.
- Gentle ones only, after a doctor's OK: heart failure, heart disease or stroke, pregnancy, lung disease, and High Risk hemoglobin, BNP, free T4, phosphorus, WBC, albumin, pulse or low TSH.
- New Profile choices leave unsafe moves out, with the reason: falls or poor balance, joint or back problems, weak bones, nerve damage or foot sores, eye damage from diabetes.
- Log: aerobic minutes in the last 7 days / 150 = percent, and strength days out of 2 (CDC goal for adults). Reminder type "Time to exercise".
- Drinks: good drinks, ask first, and limit or avoid, checked against Profile and latest results. A fluid limit note comes first with heart failure, a kidney problem or low sodium.
- Videos and reading: plain links that open in a new tab; nothing plays inside the page, so it still contacts no server. Each video's owner was checked on 2026-12-22 (the videos were not watched).
- General education, not reviewed by a clinician. General knowledge without a source checked here: breath-holding, creatine, ginger with warfarin, licorice, hibiscus in pregnancy, tooth enamel, tea and iron, caffeine and pulse.
- Exercise sources (mostly read as search summaries): https://www.cdc.gov/physical-activity-basics/guidelines/adults.html , https://www.ihs.gov/diabetes/clinician-resources/soc/physical-activity1/ , https://pmc.ncbi.nlm.nih.gov/articles/PMC6908414/ , https://www.sutterhealth.org/health/exercising-with-high-blood-pressure , https://www.lung.org/lung-health-diseases/wellness/breathing-exercises , https://www.bonehealthandosteoporosis.org/wp-content/uploads/MovingSafely.pdf
- Drink sources: https://www.kidney.org/news-stories/healthy-hydration-your-kidneys-what-to-sip-and-what-to-skip and https://www.kidneyfund.org/article/top-5-healthy-drinks-people-kidney-disease (read in full), https://www.kidney.org/kidney-topics/herbal-supplements-and-kidney-disease , https://www.nccih.nih.gov/health/green-tea , https://www.health.harvard.edu/nutrition/the-health-benefits-of-3-herbal-teas

## How to use guide (v1.7.0)
- "New here? How to use" is the first button. It blinks once every 1.5 seconds until the guide is opened on that device, then stays as a plain "How to use" button. With "Pause motion" on it stays orange and does not blink.
- 8 short steps with Back and Next, and buttons that open the window each step describes.

## Body lessons (v1.8.0)
- Sugar: 5 moving scenes (why we need it, insulin as the key, low to high, years of high sugar, taking control), a 6-question quiz, and when to get help.
- Potassium, sodium, magnesium, calcium, phosphorus, iron, vitamin D and B12: what each does, a slider from too low to too high with a moving drawing, the body parts it can affect, what to do, and one question.
- The sliders use the same ranges and advice as the results. "Show my number" puts the latest saved result on the slider.
- Teaching drawings, not predictions. The meal and habit curves are ours: start + rise x (t / peak) x e^(1 - t / peak). Their sizes are chosen to show the idea, not measured. The early / later / late steps carry no years, because the time differs for each person.
- Not reviewed by a clinician. General knowledge without a source checked here: how each nutrient drawing looks (water moving in and out of cells, bone, nerve coating), how high sugar feels at each step, and metformin or acid reducers lowering B12.
- Sources read 2026-12-22: insulin, types and A1C goal https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes and .../managing-diabetes ; low sugar .../preventing-problems/low-blood-glucose-hypoglycemia ; eyes, kidneys, feet, heart: the matching pages under https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems
- 76 / 50 / 60 percent (type 1): https://www.niddk.nih.gov/about-niddk/research-areas/diabetes/blood-glucose-control-studies-type-1-diabetes-dcct-edic ; 58 percent: https://www.niddk.nih.gov/about-niddk/research-areas/diabetes/diabetes-prevention-program-dpp ; ketoacidosis: https://medlineplus.gov/ency/article/000320.htm ; very high sugar: https://medlineplus.gov/ency/article/000304.htm
- Brain, 2 and 20 percent: https://pmc.ncbi.nlm.nih.gov/articles/PMC3900881/ (read as a search summary). Nutrient jobs: https://medlineplus.gov/ency/article/002413.htm (potassium), 002423 (magnesium), 002412 (calcium), 002424 (phosphorus), 002422 (iron), 002405 (vitamin D), 002403 (B12), https://medlineplus.gov/sodium.html

## Narrow windows (v1.8.1)
- Cards and their lines stay beside the body down to a window 760 pixels wide (it was 1,060). Below that, and on phones, the cards sit under the body without lines.

## CSV export, import and restore (v2.3.0)
- A new device starts empty. "I have a file to restore" on the first screen opens a backup (.json, with its password) or a CSV file.
- Export CSV saves one person: profile, own ranges, results, daily logs, medicines, doses, alarms and appointments. **It has no password.** Deleted entries are left out. Sound settings and the theme stay with each device.
- Import shows what is new, changed or already here, and saves nothing until you press Add. The newest edit wins, and the same file twice adds nothing. A row with a bad date, number or unit is skipped and named.
- A blank form lets you type old results in a spreadsheet.
- Files are made and read on the device. Nothing is sent anywhere.

## Talking clock (v2.2.0)
- Alarms say the time first: "It's 8 PM. Sam, time for your medicine."
- Sound and voice > Talking clock says the time every 15, 30 or 60 minutes. Off by default. Quiet hours (10 PM to 7 AM to start) stop the time only; alarms still ring.
- Each repeating alarm can speak your own words, off by default. Medicine and appointment names are still never spoken.

## Voice alerts (v2.1.0)
- Saving a result outside normal plays a chime and speaks the test, the number and the level, most serious first. For Critical it also reads the "What to do now" line. Any result can be spoken again or stopped with a button.
- Sound and voice: volume, mute, speed, voice, private voice, a switch for each level and one for each of the 31 tests. They change sound only: colors, warnings and instructions always show.
- Only voices stored on the device speak names and results. If the browser has none, the voice says general words only. Medicine and appointment names are never spoken.
- An alarm waits while a result is being spoken.

## Phones (v2.0.1)
- Shorter menu: the main buttons show, the rest open with More.
- Shorter results list: every Critical and High Risk result always shows, and at least 3 in all. "Show all" opens the rest.
- A Feet button in the body parts list opens the daily foot check.
- A notice appears when the page is opened inside Messenger, Facebook, Instagram or a similar app, because results typed there may not be kept.

## Picture body (v2.0.0)
- The body is now a detailed picture (made by Jachbit with an AI image tool), in a light and a dark version, built into the page so nothing loads from outside. See-through shapes on top of it click, take the level color and move: the heart beats, the lungs breathe and the blood flows.
- The brain, eyes, thyroid, kidneys, pancreas, spine and muscles are drawn on top, because the picture does not show them clearly. From the front the kidneys and pancreas sit behind the gut; they are drawn in front so they can be seen and pressed.
- A normal organ keeps a calm color. Yellow, orange and red tints with rings mean a result outside normal. Organ close-ups are still our own drawings.

## Full-body figure (v1.9.0)
- The figure is redrawn from head to toes, with legs, knees, ankles and feet, branching vessels, and target circles where the card lines land. It is our own drawing (SVG), with no picture file. All 14 parts still click, change color and move.
- Press the feet for the daily foot check. Source: NIDDK, Diabetes and Foot Problems.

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
Not approved yet: fitness data, optional cloud login.

## Rebuild leg muscle (v2.4.0)
- Opens from Exercise, the Muscles window, Your feet and the guide. Press Thighs, Hips and buttocks, Calves, or Feet and shins (or that part of the leg picture) to light it up and see its moves.
- 9 new exercises: straight leg raise, pillow squeeze, mini squat, standing leg curl, bridge, side leg raise, seated heel raises, toe raises, towel curls. They pass the same health check as every other exercise.
- Levels: 1 seated or lying, 1 set; 2 standing with support, 2 sets; 3 the harder version, 3 sets; each set 8 to 12 repetitions. Falls, nerve damage or foot sores, and anyone who needs a doctor's OK first stay at level 1. The split into levels, the sets per level and "12 easy repetitions in 2 sessions" are ours, built on 2 to 3 days a week, up to 3 sets of 8 to 12 and about 48 hours between sessions.
- Leg week: sets are added up and leg days counted, for example `4 + 5 = 9 sets on 2 days; 2 / 3 days = 67%`. A leg day also counts as a strength day. The day after a leg day is a rest day.
- Progress check: a 30-second timer for chair stands, and calf size. Chair stands are compared with the CDC table (ages 60 to 94, by sex); outside those ages only your own trend is shown. Calf size under 34 cm (men) or 33 cm (women) can be a sign of low muscle; swelling, body fat or a small frame can mislead it. Neither is rated as a lab level. Falls, nerve damage, joint or back problems, pregnancy, or a doctor's OK needed: the chair test is not offered.
- Protein foods come from the Foods rules, so a kidney problem shows a warning in place of the list. No powders and no gram target.
- "See your doctor first" list, and a warning about one calf that is suddenly swollen, painful, warm or red.
- Sets, chair stands, calf size and the level are kept in the backup file and the CSV.
- Sources: https://www.orthoinfo.org/en/recovery/knee-conditioning-program/ , https://www.orthoinfo.org/en/recovery/foot-and-ankle-conditioning-program/ , https://www.orthoinfo.org/en/recovery/hip-conditioning-program/ , https://www.nhs.uk/live-well/exercise/strength-exercises/ , https://medlineplus.gov/ency/article/003188.htm , https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-30Sec-508.pdf (read). Search summaries only: https://pubmed.ncbi.nlm.nih.gov/33742191 (calf size), https://www.unm.edu/~lkravitz/Article%20folder/NSCApositionstand.html (sets and days). General knowledge without a source checked here: pillow squeeze, bridge, toe raises, seated heel raises, the calf clot warning. Not reviewed by a clinician.

## Relief and pressure points (v2.5.0)
- Comfort and learning only. Four parts: Headache, Calm breathing for BP, Eye comfort, and Foot relaxation map. Every timer stops when its window closes.
- Headache: two points with drawings, LI 4 (between thumb and first finger) and GB 20 (base of the skull, at the back), 30 seconds each, up to 5 times a day (VA handout). When to call 911 and when to see a doctor are on the same screen.
- Calm breathing: 5 seconds in, 5 seconds out, 60 / 10 = 6 breaths a minute, for 1, 5 or 10 minutes, with an optional soft sound. The page says plainly that 60 seconds does not fix blood pressure. Readings before and after are saved as daily logs and compared, for example `142 - 135 = 7, 7 lower`.
- Eye comfort: 20-20-20 with a timer, blinking, screen distance, a warm cloth with no pressure, eye exams, and eye emergencies. There is no optic nerve or eyeball massage: the nerve is behind the eye and pressing can harm it.
- Foot relaxation map: 6 traditional reflexology areas, marked "Tradition, not proven".
- Never shown: any point on the eyes or on the front or side of the neck.
- Left out or stopped: LI 4 in pregnancy; GB 20 with heart disease or a past stroke; foot massage with nerve damage, foot sores or a blood clot; pressure points and foot massage under 18; everything but eye comfort after a reading over 180 or over 120 (160 or 110 in pregnancy), which shows what to do instead; breathing when the last BP is already low.
- New Profile condition: "Blood clot in a leg or lung, now or in the last 6 months". It also keeps exercise to the gentle ones after a doctor's OK. The 6 months is ours.
- Read in full: the VA handout https://www.va.gov/PAINMANAGEMENT/Veteran_Public/Veteran_docs/AcupressureforHeadaches.pdf , https://www.takingcharge.csh.umn.edu/survivorship/general-headache-acupoints , https://medlineplus.gov/ency/article/003024.htm , https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/retinal-detachment , https://www.nccih.nih.gov/health/reflexology , https://www.harvardhealth.org/preventive-care/breathing-exercises-to-lower-your-blood-pressure
- Search summaries only: https://pubmed.ncbi.nlm.nih.gov/22398346/ (5-minute breathing, 23 people), https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7901106/ (stroke after self neck massage), https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure , https://aao.org/newsroom/news-releases/detail/protect-your-eyes-in-home-office , https://www.health.gov.au/sites/default/files/2025-03/natural-therapies-review-2024-reflexology-evidence-evaluation.pdf , https://sharedfiles.mayoclinic.org/bedside/ope/GNT-20232852.html (when not to massage)
- General knowledge without a source checked here: the warm cloth, LI 4 avoided in pregnancy (tradition), the reflexology areas, light touch with warfarin, the heart failure, weak bone and lung cautions, some eye emergency signs, and leaving out GB 20 after a stroke (ours). Not reviewed by a clinician.

## Downloads (v2.6.0)
- Four charts of our own, drawn in the page at letter size, 2,550 x 3,300 dots (300 an inch): Diabetes Food List (eat, limit, avoid), Diabetes Grocery List (boxes to tick), Fruit and Diabetes, Vegetables and Diabetes. Each saves as a PDF or a PNG picture, with date and time in the file name.
- They are made from the same lists as Foods and drinks (`DLIST`), so page and paper agree; the tests check it. Carbs per serving use the USDA amounts already here, for example an apple: `13.8 g per 100 g x 182 g / 100 = 25 g`. A food with no number is not in our data.
- Printed warnings: K (high in potassium, or not checked), V (vitamin K and warfarin), star fruit and kidney problems, grapefruit and medicines, and low blood sugar.
- "Leave out foods that clash with ..." makes a version for the person on screen. No name or condition is printed, only the foods left out.
- Most food pictures are emoji drawn by the device, so they look a little different on each phone or PC. The others are our own drawings. No outside pictures are used.

## My links (v2.6.0)
- Save videos and pages in groups you name. Add, rename, move up or down, and delete groups; deleting a group moves its links to Ungrouped. Edit, move, find and delete links.
- Kept in this browser, shared by all its people, and included in the password backup (not in the CSV, which is for one person). When two devices are joined, the newest edit wins.
- Only http and https addresses are accepted. The page never opens or checks a link by itself, so a title has to be typed.

## Share my links (v2.7.0)
- In My links: tick all, one group or single links, then copy them as text for a message, or save a links file (`FOCUS_MyLinks_<group>_<date>_<time>.json`) for someone who uses this page.
- Only titles, addresses and group names go out. Notes are left out unless "Include my notes" is turned on, and the text is shown first. No names, results, medicines or conditions.
- "Open a links file" (or Restore in Backup and CSV) shows the list first. Links already here are skipped, addresses that are not http or https are left out, a group with the same name is reused, and nothing already here is changed.
