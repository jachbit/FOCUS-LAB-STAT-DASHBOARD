// node tests/test_engine.js  - checks the rating rules inside index.html
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const E = new Function(src + '; return { toCSV, readCSV, planImport, csvTemplate, csvDate, csvTime, few, inApp, sayTime, isQuiet, talkDue, nextTalk, ringWords, soundSet, heard, spoken, PRIVATE, LESSON, LESSONOF, lesVal, lesPos, MEALS, HABITS, habitCurve, sugarAt, DAMAGE, feelOf, SUGARQUIZ, DRINKS, DRINKNO, drinks, fluidNote, drinkGoal, EX, EXORG, EXFOR, exGate, exPlan, exWeek, LEGS, LEGEX, legPlan, legWeek, chairRate, calfRate, chairNo, CHAIRAVG, NUMKEYS, RELIEF, NEVER, POINTS, HEADHELP, EYEHELP, ZONES, bpCrisis, reliefPlan, bpDiff, breathAt, CHARTS, chartData, CNOTE, picturePDF, linkURL, linkHost, linkSame, cleanLinks, mergeLinks, linkView, shareText, shareFile, readShare, addShared, SHAREAPP, LINKS, TOPICS, ORGTOPIC, topicOf, whyNot, PLANOF, TESTS, CARDS, GUIDE, ORGANS, FLAGS, rate, bands, limits, tips, notes, guide, merge, cleanProfiles, latest, organLevels, ageOf, slots, apptSlots, ringing, nextAlarm, adherence, supply, calendar, slotKey, egfr, calcs, series, yScale, change, foodPlan, foodRank, foodRules, foodCheck, foodMath, foodLists, supplements, FOODS, NUT, NKEYS, PLAN, NEED, SUPPS, DLIST, doctorPDF, wrapText, textW, askIdeas };')();
const P = (x = {}) => ({ sex: 'M', flags: [], ranges: {}, entries: [], meds: [], alarms: [], doses: [], ...x });
const lv = (k, v, p = P()) => { const r = E.rate(k, v, p); return r.level + r.side; };
const eq = (k, table, p) => { for (const [v, want] of table) assert.equal(lv(k, v, p), want, `${k} ${JSON.stringify(v)}`); };

eq('gluF', [[53, '3low'], [54, '2low'], [69, '2low'], [70, '0'], [99, '0'], [100, '1high'], [125, '1high'], [126, '2high'], [399, '2high'], [400, '3high']]);
eq('gluR', [[139, '0'], [140, '1high'], [200, '2high']]);
eq('a1c', [[5.6, '0'], [5.7, '1high'], [6.4, '1high'], [6.5, '2high'], [10, '3high']]);
eq('k', [[2.7, '3low'], [2.8, '2low'], [3.0, '1low'], [3.4, '1low'], [3.5, '0'], [5.0, '0'], [5.1, '1high'], [5.5, '2high'], [5.8, '2high'], [6.0, '3high']]);
eq('na', [[124, '3low'], [125, '2low'], [130, '1low'], [135, '0'], [145, '0'], [146, '1high'], [150, '2high'], [155, '3high']]);
eq('spo2', [[89, '3low'], [90, '2low'], [92, '2low'], [93, '1low'], [95, '0'], [100, '0']]);
eq('hgb', [[13, '1low'], [6.9, '3low'], [15, '0']]); eq('hgb', [[13, '0'], [16, '1high']], P({ sex: 'F' }));
eq('cr', [[1.2, '0'], [2.0, '2high']]); eq('cr', [[1.2, '1high']], P({ sex: 'F' }));
const bp = (s, d) => ({ sys: s, dia: d });
eq('bp', [[bp(119, 79), '0'], [bp(120, 79), '1high'], [bp(118, 80), '1high'], [bp(139, 89), '1high'], [bp(150, 95), '2high'], [bp(180, 120), '2high'], [bp(181, 80), '3high'], [bp(130, 121), '3high'], [bp(88, 65), '1low'], [bp(78, 60), '2low'], [bp(185, 45), '3high']]);
eq('bp', [[bp(160, 95), '3high']], P({ flags: ['preg'] }));

eq('ldl', [[99, '0'], [100, '1high'], [159, '1high'], [160, '2high']]); eq('hdl', [[39, '1low'], [40, '0'], [90, '0']]); eq('hdl', [[49, '1low'], [50, '0']], P({ sex: 'F' })); eq('hdl', [[45, '0']], P({ sex: '' }));
eq('tg', [[149, '0'], [150, '1high'], [200, '2high'], [1000, '3high']]); eq('alt', [[40, '0'], [41, '1high'], [120, '2high'], [400, '3high']]); eq('tsh', [[0.05, '2low'], [0.4, '1low'], [2, '0'], [4.1, '1high'], [10, '2high']]);
eq('vitd', [[11, '2low'], [12, '1low'], [20, '0'], [61, '1high']]); eq('b12', [[179, '2low'], [300, '1low'], [350, '0']]); eq('ferr', [[14, '2low'], [29, '1low'], [330, '0']]); eq('ferr', [[330, '1high']], P({ sex: 'F' })); eq('uacr', [[29, '0'], [30, '1high'], [300, '2high']]);
eq('hdl', [[90, '0']], P({ ranges: { hdl: { lo: 45, hi: 60 } } }));   // no "high" side exists, so a typed high number is ignored
// own lab range: moves Normal, never silences Critical
const own = P({ ranges: { k: { lo: 3.6, hi: 7 }, gluF: { lo: 80, hi: 130 } } });
eq('k', [[3.5, '1low'], [5.7, '0'], [6.5, '3high']], own); eq('gluF', [[128, '0'], [131, '2high'], [45, '3low']], own);

// every possible value lands in exactly the band the table shows, for both sexes and own ranges
for (const p of [P(), P({ sex: 'F' }), P({ sex: '' }), own]) for (const [k, t] of Object.entries(E.TESTS)) {
  if (t.bp) continue; const b = E.bands(k, p), L = E.limits(k, p), step = 10 ** -(t.dec + 1);
  for (let i = 1; i < b.length; i++) assert.equal(b[i][2], b[i - 1][3], `${k} gap between bands`);
  for (let v = t.min; v <= Math.min(t.max, 700); v = +(v + step * (t.max > 100 ? 10 : 1)).toFixed(4)) {
    const hit = b.find(x => (x[2] == null || (x[2] === L.hi && x[1] === 'high' && !L.hiEx ? v > x[2] : v >= x[2])) && (x[3] == null || (x[0] === 0 && !L.hiEx ? v <= x[3] : v < x[3])));
    assert(hit, `${k} ${v} has no band`); assert.equal(hit[0] + hit[1], lv(k, v, p), `${k} ${v} table disagrees with rating`);
  }
}
// every abnormal side has advice, known organs, and an action when Critical is possible
for (const [k, t] of Object.entries(E.TESTS)) for (const s of ['low', 'high']) {
  const can = t.bp || (s === 'low' ? E.limits(k, P()).lo != null : E.limits(k, P()).hi != null && k !== 'spo2'); if (!can) continue;
  const g = E.guide(k, s); assert(g, `${k} ${s} has no guide`); g.org.forEach(o => assert(E.ORGANS[o], `${k}: ${o}`)); assert(g.fx && g.todo.length && g.avoid.length && g.sos);
  if ((s === 'low' ? t.cL : t.cH) != null || (t.bp && s === 'high')) assert(g.now, `${k} ${s} needs a Critical action`);
}
// unsafe tips are hidden

// latest result by date taken, organs, merge
const en = (id, t, m, vals, del = false) => ({ id, t, m, del, kind: 'lab', note: '', vals });
const a = P({ id: 'aaa', m: 1, name: 'A', entries: [en('e01', '2026-01-02T08:00', 5, { k: 5.8 }), en('e02', '2026-01-01T08:00', 9, { k: 4 })] });
assert.equal(E.latest('k', a).v, 5.8); assert.equal(E.organLevels(a).heart.level, 2); assert.equal(E.organLevels(a).eyes.level, 0);
const b = { ...a, m: 2, name: 'B', entries: [en('e01', '2026-01-02T08:00', 6, {}, true), en('e03', '2026-01-03T08:00', 1, { k: 3 })] };
for (const m of [E.merge([a], [b]), E.merge([b], [a])]) { assert.equal(m[0].name, 'B'); assert.equal(m[0].entries.length, 3); assert(m[0].entries.find(e => e.id === 'e01').del); }
// hostile backup content is dropped
const c = E.cleanProfiles([{ id: 'x"><b', entries: [] }, { id: 'good', name: 'N', flags: ['zzz', 'constructor'], entries: [{ id: 'e11', t: '<img>', vals: {} }, { id: 'e12', t: '2026-01-01T01:00', vals: { k: 4, a: 1, na: '<b>' } }] }]);
assert.equal(c.length, 1); assert.deepEqual(c[0].flags, []); assert.deepEqual(c[0].entries.map(e => e.vals), [{ k: 4 }]);
assert.equal(E.ageOf({ birth: '2000-06-15' }, new Date(2026, 5, 14)), 25);
// ---- foods: math, hidden foods, clashes between results, low sugar ----
const fe1 = (vals, x = {}) => P({ entries: [en('e01', '2026-12-20T08:00', 5, vals)], birth: '1970-01-01', ...x }), ids = q => q.eat.join(), kOf = id => E.foodMath(id, 'k')?.a;
for (const [id, f] of Object.entries(E.FOODS)) { assert(f.n && f.s && (f.v ? f.v.length === E.NKEYS.length && f.g > 0 : Array.isArray(f.hi)), id); if (f.v) for (const n of ['k', 'phos', 'na', 'carb']) assert(f.v[E.NKEYS.indexOf(n)] != null, `${id} ${n} amount missing`); }
assert.equal(E.foodMath('banana', 'k').why, '358 mg per 100 g x 118 g / 100 = 422 mg; 422 / 4,700 mg = 9%');
for (const q of Object.values(E.PLAN)) for (const id of q.eat) assert(E.FOODS[id], id);
for (const g of E.DLIST) for (const [n, id] of g[2]) assert(!id || E.FOODS[id], n);
assert(ids(E.foodPlan('k', 'low', fe1({ k: 3.2 }))).includes('potato')); assert(ids(E.foodPlan('phos', 'low', fe1({ phos: 2.2 }))).includes('lentils'));
// nobody who must limit potassium is ever shown a high-potassium food, on any screen
const lim = [P({ flags: ['ckd'] }), P({ flags: ['kmed'] }), fe1({ k: 5.6 }), fe1({ cr: 2.5 }), fe1({ cr: 1.3 }, { sex: 'M', birth: '1940-01-01' }), fe1({ k: 5.6, phos: 2.2, mg: 1.6, ca: 8.2, alb: 3.2, hgb: 11 })];
const every = p => [...Object.keys(E.PLANOF).map(x => x.split(' ')), ...Object.keys(E.NEED).map(k => [k, 'low'])].map(([k, s]) => [k + ' ' + s, E.foodPlan(k, s, p)]).concat(Object.keys(E.NUT).filter(n => n !== 'na' && n !== 'carb').map(n => ['n ' + n, E.foodRank(n, p, 14)]));
for (const p of lim) { for (const [w, q] of every(p)) for (const id of q.eat) assert(!(kOf(id) >= 200) && !(E.FOODS[id].hi || []).includes('k'), `${w}: ${id} shown`);
  const okd = E.foodLists(p).flatMap(g => g.ok).join(); for (const n of ['Avocado', 'Banana', 'Papaya', 'Mango', 'Jamun', 'Lentils', 'Spinach']) assert(!okd.includes(n), n); assert(okd.includes('Apple')); }
const clash = E.foodPlan('phos', 'low', fe1({ phos: 2.2, k: 5.6 })); assert(ids(clash).includes('egg')); assert(clash.out.some(([id, w]) => id === 'lentils' && w.includes('your last Potassium was high (5.6)')));
for (const k of ['k', 'phos', 'mg', 'ca', 'vitd', 'alb']) { const q = E.foodPlan(k, 'low', P({ flags: ['ckd'] })); assert(q.stop && !q.eat.length, k); }
assert(E.foodPlan('hgb', 'low', fe1({ hgb: 11, ferr: 900 })).stop); assert(!E.foodPlan('hgb', 'low', fe1({ hgb: 11 })).stop);
// star fruit, grapefruit, liver, purines
const okl = p => E.foodLists(p).flatMap(g => g.ok).join(); assert(okl(P()).includes('Star fruit')); for (const p of [P({ flags: ['ckd'] }), fe1({ cr: 2.5 })]) assert(!okl(p).includes('Star fruit')); assert(!okl(P({ flags: ['stat'] })).includes('Grapefruit')); assert(okl(P({ flags: ['war'] })).includes('Kale (vitamin K)'));
assert(!ids(E.foodRank('b12', fe1({ uric: 9 }), 14)).match(/clam|sardine/)); assert(!ids(E.foodRank('fe', fe1({ uric: 9 }), 14)).match(/clam|sardine/)); assert(E.foodCheck('liver', E.foodRules(P({ flags: ['preg'] }))));
// low sugar: fast sugar is offered and never told to avoid juice; orange juice is not for high potassium
const lowp = E.foodPlan('gluF', 'low', fe1({ gluF: 60 })), av = [...lowp.avoid, ...lowp.limit].join().toLowerCase(); assert(lowp.fast.join().includes('or orange juice')); assert(!/juice|soda|candy/.test(av)); assert(E.foodPlan('gluR', 'low', P({ flags: ['ckd'] })).fast.join().includes('Not orange juice'));
for (const q of Object.values(E.PLAN)) for (const t of q.avoid) if (/soda, juice/i.test(t)) assert(t.includes('treat a low'), t); assert(!E.guide('gluF', 'high').avoid.join().match(/juice/i));
// supplements: no doses anywhere, right people are stopped
for (const s of E.SUPPS) { assert(!/\d+ ?(mg|mcg|g|iu)\b/i.test(s.join(' ')), s[0]); s[4].forEach(f => assert(E.FLAGS[f], f)); s[5].forEach(x => assert(E.TESTS[x.split(' ')[0]], x)); }
const st = (n, p) => E.supplements(p).find(s => s.name.startsWith(n)).stop; assert(st('Potassium', P({ flags: ['kmed'] }))); assert(st('Potassium', fe1({ k: 5.6 }))); assert(st('Potassium', fe1({ cr: 2.5 }))); assert(st('Red yeast', P({ flags: ['stat'] }))); assert(st('Fenugreek', P({ flags: ['preg'] }))); assert(st('Bitter', P({ flags: ['glumed'] }))); assert(!st('Psyllium', P())); assert(st('Iron', fe1({ ferr: 900 })));
assert.equal(E.foodPlan('spo2', 'low', P()), null);
// ---- drinks ----
const dn = (p, g) => E.drinks(p, g).good.map(d => d.name).join('|'), kp = P({ flags: ['ckd'] });
for (const [n, goals, , , fl, res, food] of E.DRINKS) { assert(goals.length, n); fl.forEach(f => assert(E.FLAGS[f], f)); res.forEach(x => assert(E.TESTS[x.split(' ')[0]], x)); assert(Array.isArray(food) || E.FOODS[food], n); }
for (const [n, , fl, res] of E.DRINKNO) { fl.forEach(f => assert(E.FLAGS[f], `${n} ${f}`)); res.forEach(x => assert(E.TESTS[x.split(' ')[0]], x)); }
assert(/Green tea/.test(dn(kp, 'kidney')) && /Water/.test(dn(kp, 'kidney')) && /Black coffee/.test(dn(kp, 'kidney'))); for (const p of lim) assert(!/milk$|soy|Hibiscus/i.test(dn(p).replace(/Almond milk, unsweetened/, ''))); assert(!/Hibiscus/.test(dn(P({ flags: ['preg'] })))); assert(!/cranberry/.test(dn(P({ flags: ['war'] })))); assert(!/cranberry/.test(dn(fe1({ a1c: 7 }))));
assert(E.fluidNote(kp)); assert(E.fluidNote(P({ flags: ['hf'] }))); assert(E.fluidNote(fe1({ na: 128 })).includes('Extra water')); assert.equal(E.fluidNote(P()), '');
assert(E.drinks(kp).bad.find(b => b.name.startsWith('Orange')).you && E.drinks(kp).bad.find(b => b.name.startsWith('Dark cola')).you); assert(E.DRINKNO.find(d => d[0].startsWith('Regular soda'))[1].includes('treat a low'));
// ---- exercise ----
for (const [id, e] of Object.entries(E.EX)) { assert(e.n && e.how.length && e.dose && e.easy && 'aso'.includes(e.t), id); Object.keys(e.no || {}).forEach(f => assert(E.FLAGS[f], f)); const g = typeof e.fig === 'string' ? E.EX[e.fig].fig : e.fig; for (const [a, b] of g[3]) { assert.equal(a.split(' ').length, b.split(' ').length, `${id} figure`); assert.equal(a.split(' ').length % 2, 0); } }
assert.deepEqual(Object.keys(E.EXORG).sort(), Object.keys(E.ORGANS).sort()); for (const o of Object.keys(E.ORGANS)) { E.EXORG[o][1].forEach(i => assert(E.EX[i], i)); assert(E.TOPICS[E.ORGTOPIC[o]]); } for (const [x, o] of Object.entries(E.EXFOR)) { assert(E.EXORG[o], x); assert(E.guide(...x.split(' ')), x); }
const noEx = v => E.exGate(fe1(v)).stop.length > 0;
for (const v of [{ k: 2.7 }, { k: 5.6 }, { k: 2.9 }, { gluF: 60 }, { gluR: 310 }, { sys: 180, dia: 90 }, { sys: 150, dia: 110 }, { sys: 75, dia: 55 }, { spo2: 91 }, { hgb: 6.5 }, { na: 128 }, { mg: 1.2 }, { pulse: 130 }]) assert(noEx(v), JSON.stringify(v));
for (const v of [{ k: 4 }, { gluF: 120 }, { gluR: 240 }, { sys: 150, dia: 95 }, { spo2: 97 }, { a1c: 11 }, { ldl: 170 }, { cr: 5 }]) assert(!noEx(v), JSON.stringify(v));
for (const v of [{ k: 5.6 }, { gluF: 60 }]) for (const o of Object.keys(E.ORGANS)) assert(!E.exPlan(o, fe1(v)).ok.length, o);
assert(!noEx({ gluF: 60, gluR: 60 }) === false); const newer = P({ birth: '1970-01-01', entries: [en('e01', '2026-12-20T08:00', 5, { gluF: 60 }), en('e02', '2026-12-20T09:00', 5, { gluR: 125 })] }); assert.equal(E.exGate(newer).stop.length, 0);   // a newer safe sugar reopens it
assert(E.exGate(P({ birth: '2015-01-01' })).stop.length);
for (const fl of ['hf', 'cvd', 'preg', 'copd', 'clot']) for (const o of Object.keys(E.ORGANS)) { const q = E.exPlan(o, P({ flags: [fl] })); assert(q.care.length && q.ok.length); q.ok.forEach(i => assert(E.EX[i].gentle, `${fl} ${o} ${i}`)); }
for (const fl of Object.keys(E.FLAGS)) for (const o of Object.keys(E.ORGANS)) E.exPlan(o, P({ flags: [fl] })).ok.forEach(i => assert(!(E.EX[i].no || {})[fl], `${fl} ${i}`));
assert(E.exGate(P({ flags: ['glumed'] })).care.join().includes('Under 90'));
const wk = E.exWeek(P({ entries: [en('w01', '2026-12-22T08:00', 1, { ex: 40 }), en('w02', '2026-12-20T08:00', 1, { ex: 20 }), en('w03', '2026-12-16T00:00', 1, { ex: 30 }), en('w04', '2026-12-15T23:59', 1, { ex: 99 }), en('w05', '2026-12-20T09:00', 1, { exs: 15 }), en('w06', '2026-12-20T10:00', 1, { exs: 5 })] }), new Date(2026, 11, 22, 18).getTime());
assert.equal(wk.why, '30 + 20 + 40 = 90 minutes in the last 7 days; 90 / 150 = 60%'); assert.equal(wk.sd, 1);
assert.deepEqual(E.cleanProfiles([{ id: 'good', entries: [{ id: 'e12', t: '2026-01-01T01:00', kind: 'daily', vals: { ex: 30, exs: 9999 } }], alarms: [{ id: 'al1', type: 'move', times: ['08:00'], days: [1] }] }])[0].entries[0].vals, { ex: 30 });
// ---- rebuild leg muscle ----
{
  const ids = Object.values(E.LEGS).flatMap(x => [...x[2], ...x[3]]); ids.forEach(i => assert(E.EX[i], i)); assert(E.LEGEX.length >= 12); E.LEGEX.forEach(i => assert(i === 'legext' || E.EX[i].hard, i));
  for (const x of Object.values(E.LEGS)) for (const l of [2, 3]) assert(x[l].some(i => E.EX[i].t === 's'));
  const flags = Object.keys(E.FLAGS), sets = [[], ...flags.map(f => [f]), ...flags.flatMap(a => flags.map(b => [a, b]))];
  for (const f of sets) for (const leg of [1, 2, 3]) for (const a of Object.keys(E.LEGS)) { const q = E.legPlan(a, P({ flags: f, leg })); assert(q.ok.length, `${f} ${a}`); assert.equal(new Set(q.ok).size, q.ok.length);
    q.ok.forEach(i => f.forEach(x => assert(!(E.EX[i].no || {})[x], `${f} ${i}`))); if (q.gentle) q.ok.forEach(i => assert(E.EX[i].gentle, `${f} ${i}`)); if (f.includes('fall') || f.includes('dneu') || q.gentle) { assert.equal(q.lv, 1); assert(q.cap); q.ok.forEach(i => assert(!['heel', 'curl', 'squat', 'sidelift', 'toe', 'calf', 'sitstand'].includes(i), i)); } else assert.equal(q.lv, leg); }
  for (const v of [{ k: 5.6 }, { gluF: 60 }, { sys: 180, dia: 90 }]) for (const a of Object.keys(E.LEGS)) { assert(!E.legPlan(a, fe1(v)).ok.length); assert(E.chairNo(fe1(v))); }
  assert(!E.legPlan('thighs', P({ birth: '2015-01-01' })).ok.length); assert.equal(E.chairNo(P()), ''); for (const f of ['fall', 'dneu', 'joint', 'preg', 'hf', 'cvd', 'copd']) assert(E.chairNo(P({ flags: [f] })), f);
  const at = (d, n, id) => en(id, `2026-12-${d}T08:00`, 1, { legs: n }), now = new Date(2026, 11, 22, 18).getTime(), wk = (...x) => E.legWeek(P({ entries: x }), now);
  let w = wk(at('20', 2, 'l01'), at('20', 3, 'l02'), at('18', 4, 'l03'), at('15', 9, 'l04')); assert.deepEqual([w.days, w.sets, w.pct, w.state], [2, 9, 67, 'go']); assert.equal(w.why, '4 + 5 = 9 sets on 2 days in the last 7 days; 2 / 3 days = 67%');
  assert.equal(wk(at('21', 1, 'l01')).state, 'rest'); assert.equal(wk(at('22', 1, 'l01')).state, 'done'); assert.equal(wk().state, 'go'); assert.equal(wk(at('21', 1, 'l01')).why, '1 set on 1 day in the last 7 days; 1 / 3 days = 33%');
  assert.equal(E.exWeek(P({ entries: [at('20', 2, 'l01')] }), now).sd, 1);
  const c = (n, birth, sex) => E.chairRate(n, P({ birth, sex }), '2026-12-22T08:00').low; assert.equal(c(13, '1964-01-01', 'M'), true); assert.equal(c(14, '1964-01-01', 'M'), false); assert.equal(c(11, '1964-01-01', 'F'), true); assert.equal(c(3, '1935-01-01', 'F'), true); assert.equal(c(4, '1935-01-01', 'F'), false); assert.equal(c(7, '1940-01-01', 'M'), true);
  assert.equal(c(5, '1980-01-01', 'M'), null); assert.equal(c(5, '1925-01-01', 'M'), null); assert.equal(c(5, '1950-01-01', ''), null); assert.equal(E.chairRate(12, P({ birth: '1964-01-01', sex: 'M' }), '2026-12-22T08:00').why, '12 is under 14, the CDC line for men 60 to 64: below average.');
  const f = (cm, sex, wu) => E.calfRate(cm, P({ birth: '1960-01-01', sex, wu })); assert.equal(f(33.9, 'M', 'kg').low, true); assert.equal(f(34, 'M', 'kg').low, false); assert.equal(f(33, 'F', 'kg').low, false); assert(f(33.02, 'M', 'lb').why.startsWith('13 in x 2.54 = 33.0 cm, under the 34 cm line'));
  assert.deepEqual(E.series('calf', P({ wu: 'lb', entries: [en('l09', '2026-12-20T08:00', 1, { calf: 35.56 })] }), 0, now).map(x => x.v), [14]); assert.equal(E.series('chair', P({ entries: [en('l09', '2026-12-20T08:00', 1, { chair: 0 })] }), 0, now)[0].v, 0);
  assert.deepEqual(['a', 9, 2].map(leg => E.cleanProfiles([{ id: 'good', leg }])[0].leg), [1, 1, 2]);
}
// ---- relief and pressure points ----
{
  const flags = Object.keys(E.FLAGS), sets = [[], ...flags.map(f => [f]), ...flags.flatMap(a => flags.map(b => [a, b]))], age = { birth: '1970-01-01' };
  for (const [k, x] of Object.entries(E.POINTS)) { assert(x.n && x.how.length > 2, k); Object.keys(x.no).forEach(f => assert(E.FLAGS[f], f)); }
  assert(E.NEVER.some(x => /eyeballs/.test(x)) && E.NEVER.some(x => /front or sides of the neck/.test(x)));
  for (const f of sets) { const h = E.reliefPlan('headache', P({ ...age, flags: f })), t = E.reliefPlan('feet', P({ ...age, flags: f }));
    if (f.includes('preg')) { assert(!h.ok.includes('hand')); assert(h.care.some(c => /pregnancy care team before/.test(c)) && t.care.length); } if (f.includes('cvd')) assert(!h.ok.includes('skull')); assert.equal(h.ok.length + h.out.length, 2);
    assert.equal(t.stop.length > 0, f.includes('dneu') || f.includes('clot'), String(f)); if (f.includes('hf') || f.includes('diab')) assert(t.care.length); }
  const hi = { sys: 184, dia: 100 }, of = (v, x) => P({ ...age, ...x, entries: [en('r01', '2026-12-20T08:00', 5, v)] });
  assert(/911/.test(E.bpCrisis(hi, P())) && /1 minute/.test(E.bpCrisis(hi, P()))); assert.equal(E.bpCrisis({ sys: 180, dia: 120 }, P()), ''); assert(E.bpCrisis({ sys: 120, dia: 121 }, P())); assert(/pregnan/.test(E.bpCrisis({ sys: 160, dia: 90 }, P({ flags: ['preg'] })))); assert.equal(E.bpCrisis({ sys: 70, dia: 40 }, P()), '');
  for (const k of ['headache', 'bp', 'feet']) assert(E.reliefPlan(k, of(hi)).stop.length, k); assert(!E.reliefPlan('eyes', of(hi)).stop.length);
  assert(E.reliefPlan('bp', of({ sys: 84, dia: 56 })).stop.length); assert(!E.reliefPlan('bp', of({ sys: 146, dia: 91 })).stop.length); for (const k of ['headache', 'feet']) assert(E.reliefPlan(k, P({ birth: '2015-01-01' })).stop.length);
  assert.deepEqual(E.bpDiff({ sys: 142, dia: 88 }, { sys: 135, dia: 88 }), ['Top number: 142 - 135 = 7, 7 lower', 'Bottom number: 88 - 88 = 0, no change']); assert.equal(E.bpDiff({ sys: 130, dia: 80 }, { sys: 134, dia: 80 })[0], 'Top number: 130 - 134 = -4, 4 higher');
  let b = E.breathAt(0, 1); assert.deepEqual([b.inn, b.n, b.breath, b.left], [true, 5, 1, '1:00']); b = E.breathAt(5000, 1); assert.deepEqual([b.inn, b.n, b.left], [false, 5, '0:55']); b = E.breathAt(59999, 1); assert.deepEqual([b.inn, b.n, b.breath, b.left], [false, 1, 6, '0:01']); assert.deepEqual(E.breathAt(300000, 5), { done: true, breaths: 30 });
  const claims = JSON.stringify([E.RELIEF, E.POINTS, E.ZONES]); assert(!/cure|heal|improves? (your )?(sight|vision)/i.test(claims));
}
// ---- charts to print ----
{
  const age = { birth: '1970-01-01' }, names = q => q.sections.flatMap(g => g.cells.map(c => c.n)), text = E.DLIST.map(g => g[1]).join(' ').toLowerCase();
  const pict = html.match(/const PICT = \{[\s\S]*?\n(?=const FONT_)/)[0];
  for (const k of Object.keys(E.CHARTS)) { const q = E.chartData(k, null); assert(q.count > 25 && !q.out.length, k); if (k !== 'groups') for (const n of names(q)) assert(pict.includes(`'${n}':`) || new RegExp(`[ {]${n}:`).test(pict), 'no picture: ' + n); }
  const food = E.chartData('food', null); assert.deepEqual(food.sections.map(g => g.cells.length), [16, 16, 16]); assert(food.sections.every(g => g.cells.every(c => c.n)));
  // the paper says the same as the page: each limit / avoid food is in the page's own limit or avoid text
  for (const [i, g] of [[5, 1], [6, 2]]) for (const c of food.sections[g].cells) if (!['Mango', 'Banana', 'Pineapple'].includes(c.n)) assert(E.DLIST[i][1].toLowerCase().includes(c.n.split(',')[0].toLowerCase().replace(/(oes|ies|s)$/, '').replace(/^brown$/, 'brown')), c.n);
  assert.deepEqual(names(E.chartData('fruit', null)).length, E.DLIST[2][2].length + E.DLIST[3][2].length); assert.deepEqual(names(E.chartData('veg', null)).length, E.DLIST[0][2].length + E.DLIST[1][2].length);
  const apple = E.chartData('fruit', null).sections[0].cells.find(c => c.n === 'Apple'); assert.equal(apple.carb, 25); assert(E.chartData('fruit', null).notes.some(n => /= \d+ g\. No number/.test(n)));
  // warnings printed for everyone; star fruit and grapefruit always carry theirs
  const fr = E.chartData('fruit', null); assert(fr.notes.includes(E.CNOTE.star) && fr.notes.includes(E.CNOTE.gf) && fr.notes.includes(E.CNOTE.k) && fr.notes.includes(E.CNOTE.low)); assert(fr.sections[0].cells.find(c => c.id === 'starfruit').warn); assert(E.chartData('veg', null).notes.includes(E.CNOTE.v));
  // one person: kidney disease and a statin
  for (const k of Object.keys(E.CHARTS)) { const q = E.chartData(k, P({ ...age, flags: ['ckd', 'stat'] })), n = names(q); for (const bad of ['Star fruit', 'Grapefruit', 'Banana', 'Potato', 'Mango', 'Spinach', 'Avocado']) assert(!n.includes(bad), k + ' ' + bad); assert(q.out.length); assert(!q.sections.some(g => !/^Avoid/.test(g.title) && g.cells.some(c => c.marks.includes('K'))), k); }
  for (const f of Object.keys(E.FLAGS)) for (const k of Object.keys(E.CHARTS)) { const q = E.chartData(k, P({ ...age, flags: [f] })), rules = E.foodRules(P({ ...age, flags: [f] })); q.sections.forEach(g => g.cells.forEach(c => { if (c.id) assert.equal(E.foodCheck(c.id, rules), '', f + c.n); })); }
  // the PDF wrapper: every object starts where the table says
  const pdf = E.picturePDF(Uint8Array.from([255, 216, 1, 2, 255, 217]), 10, 20, 'F.O.C.U.S.\u00a9 (x)'), t = Buffer.from(pdf).toString('latin1'), xr = +t.match(/startxref\n(\d+)/)[1]; assert.equal(t.slice(xr, xr + 4), 'xref'); [...t.slice(xr).matchAll(/(\d{10}) 00000 n/g)].forEach((m, i) => assert.equal(t.slice(+m[1], +m[1] + 7), `${i + 1} 0 obj`)); assert(t.includes('/Width 10 /Height 20') && t.includes('(F.O.C.U.S.\xa9 x)'));
}
// ---- My links ----
{
  const u = E.linkURL; assert.equal(u(' youtube.com/watch?v=abc '), 'https://youtube.com/watch?v=abc'); assert.equal(u('http://example.org/a'), 'http://example.org/a'); assert.equal(u('example.org:8080/a'), 'https://example.org:8080/a');
  for (const bad of ['', 'hello', 'two words.com', 'javascript:alert(1)', 'JaVaScRiPt:alert(1)//a.b', 'data:text/html,<b>x', 'file:///c:/a.txt', 'ftp://a.com/x', 'https://user:pw@a.com', 'https://', 'mailto:a@b.com', 'blob:https://a.com/1', 'https://a.com/' + 'x'.repeat(2100)]) assert.equal(u(bad), '', bad);
  assert.equal(E.linkHost('https://www.youtube.com/x'), 'youtube.com'); assert.equal(E.linkSame('https://youtu.be/abc?t=5'), E.linkSame('https://www.youtube.com/watch?v=abc&list=1')); assert.notEqual(E.linkSame('https://a.com/x?id=1'), E.linkSame('https://a.com/x?id=2')); assert.equal(E.linkSame('https://www.a.com/x/'), E.linkSame('https://a.com/x'));
  const L = { groups: [{ id: 'g-1', m: 5, name: 'Sugar', pos: 2 }, { id: 'g-2', m: 5, name: 'Moves', pos: 1 }], items: [{ id: 'i-1', m: 5, url: 'https://a.com/', title: 'B', g: 'g-1' }, { id: 'i-2', m: 5, url: 'https://b.com/', title: 'A', g: 'g-1' }, { id: 'i-3', m: 5, url: 'javascript:alert(1)', title: 'bad' }, { id: 'i-4', m: 5, url: 'https://c.com/', title: 'C', g: 'gone' }] };
  const c = E.cleanLinks(L); assert.deepEqual(c.items.map(i => i.id), ['i-1', 'i-2', 'i-4']); assert.deepEqual(E.cleanLinks(JSON.parse(JSON.stringify(c))), c); for (const x of [undefined, null, 5, 'x', { groups: 5, items: [null, 3] }]) assert.deepEqual(E.cleanLinks(x), { groups: [], items: [] });
  assert.deepEqual(E.linkView(c).map(g => [g.name, g.items.map(i => i.title).join('')]), [['Moves', ''], ['Sugar', 'AB'], ['Ungrouped', 'C']]);
  // two devices: newest wins, a delete stays deleted, a link in a deleted group is not lost
  const d = E.cleanLinks({ groups: [{ id: 'g-1', m: 9, del: true }, { id: 'g-3', m: 1, name: 'New', pos: 3 }], items: [{ id: 'i-1', m: 9, del: true }, { id: 'i-2', m: 1, url: 'https://old.com/', title: 'Old', g: 'g-1' }] });
  for (const m of [E.mergeLinks(c, d), E.mergeLinks(d, c)]) assert.deepEqual(E.linkView(m).map(g => [g.name, g.items.map(i => i.title).join('')]), [['Moves', ''], ['New', ''], ['Ungrouped', 'AC']]);
}
// ---- sharing links ----
{
  const L = E.cleanLinks({ groups: [{ id: 'g-1', m: 5, name: 'Sugar', pos: 1 }], items: [{ id: 'i-1', m: 5, url: 'https://youtu.be/abc', title: 'Basics', note: 'for my A1C', g: 'g-1' }, { id: 'i-2', m: 5, url: 'https://b.com/', title: 'Loose', g: '' }] }), v = E.linkView(L);
  assert.equal(E.shareText(v, false), 'Sugar\n- Basics\n  https://youtu.be/abc\n\n- Loose\n  https://b.com/'); assert(E.shareText(v, true).includes('(for my A1C)'));
  // nothing but links goes out, and a note only when asked
  const f = JSON.parse(E.shareFile(v, false)); assert.deepEqual(Object.keys(f), ['app', 'v', 'links']); f.links.forEach(x => assert.deepEqual(Object.keys(x), ['group', 'title', 'url'])); assert(!E.shareFile(v, false).includes('A1C')); assert(E.shareFile(v, true).includes('A1C'));
  // round trip into an empty page, twice, and into one that already has some
  let k = 0; const id = () => 'new-' + ++k, got = E.readShare('\uFEFF' + E.shareFile(v, true)); assert.equal(got.bad, 0); assert.deepEqual(got.links.map(x => [x.group, x.title, x.note]), [['Sugar', 'Basics', 'for my A1C'], ['', 'Loose', '']]);
  const empty = { groups: [], items: [] }, r = E.addShared(empty, got.links, 9, id); assert.equal(r.n, 2); assert.equal(E.shareText(E.linkView(r.L), true), E.shareText(v, true)); assert.deepEqual(empty, { groups: [], items: [] }); assert.deepEqual(E.cleanLinks(r.L), r.L); assert.equal(E.addShared(r.L, got.links, 10, id).n, 0);
  const mine = E.cleanLinks({ groups: [{ id: 'g-9', m: 1, name: 'SUGAR', pos: 4 }, { id: 'g-8', m: 1, del: true }], items: [{ id: 'i-9', m: 1, url: 'https://www.youtube.com/watch?v=abc', title: 'My own title', note: 'keep', g: 'g-9' }] }), q = E.addShared(mine, [...got.links, { url: 'https://c.com/', title: 'C', note: '', group: 'sugar' }], 9, id);
  assert.equal(q.n, 2); assert.equal(q.L.groups.length, 2); assert.deepEqual(q.L.items[0], mine.items[0]); assert.equal(q.L.items.find(i => i.title === 'C').g, 'g-9');
  // hostile or wrong files
  const bad = E.readShare(JSON.stringify({ app: E.SHAREAPP, links: [{ url: 'javascript:alert(1)', title: 'x' }, null, 5, { url: { a: 1 } }, { url: 'https://ok.com/', title: { x: 1 }, note: 7, group: ['a'] }, { url: 'https://ok.com', title: 'again' }, { url: 'https://two.com/', title: 'T'.repeat(900), group: 'Ungrouped' }] }));
  assert.equal(bad.bad, 4); assert.deepEqual(bad.links.map(x => [x.url, x.title.length, x.note, x.group]), [['https://ok.com/', 6, '', ''], ['https://two.com/', 120, '', '']]);
  assert.equal(E.readShare(JSON.stringify({ app: E.SHAREAPP, links: Array.from({ length: 1200 }, (_, i) => ({ url: `https://a.com/${i}` })) })).links.length, 1000);
  for (const t of ['', 'x', '[]', 'null', '{}', '{"app":"FOCUS_BodyLab_Links"}']) assert.throws(() => E.readShare(t), /not a links file/); assert.throws(() => E.readShare('{"app":"FOCUS_BodyLab","data":"x"}'), /full backup/);
}
// ---- links: https only, known topics, no repeats ----
for (const [tp, k, n, who, u] of E.LINKS) { tp.split(' ').forEach(x => assert(E.TOPICS[x], x)); assert('vrp'.includes(k) && n && who && /^https:\/\/[\w.-]+\//.test(u), n); assert.equal(k === 'v', u.startsWith('https://www.youtube.com/watch?v=')); }
assert.equal(new Set(E.LINKS.map(l => l[4])).size, E.LINKS.length); for (const t of Object.keys(E.TOPICS)) if (t !== 'all') assert(E.LINKS.some(l => l[0].split(' ').includes(t)), t); for (const k of Object.keys(E.TESTS)) assert(E.TOPICS[E.topicOf(k)]);
// ---- body lessons ----
for (const [id, l] of Object.entries(E.LESSON)) { const T = E.TESTS[l.t]; assert(T && E.TOPICS[l.topic], id); assert(l.stops.every((x, i) => !i || x > l.stops[i - 1]), id); if (l.food && l.food.startsWith('n:')) assert(E.NUT[l.food.slice(2)], id);
  const seen = new Set(); let last = -1; for (let x = 0; x <= (l.stops.length - 1) * 100; x++) { const v = E.lesVal(id, x), r = E.rate(l.t, v, P()); assert(v >= T.min && v <= T.max && v >= last, `${id} ${v}`); last = v; seen.add(r.level + r.side); if (r.level) assert(E.guide(l.t, r.side), `${id} ${r.side}`); }
  for (const b of E.bands(l.t, P())) assert(seen.has(b[0] + (b[1] || '')), `${id}: the slider never shows ${b[0]} ${b[1]}`); for (const s of l.stops) assert(Math.abs(E.lesVal(id, E.lesPos(id, s)) - s) < .06, `${id} ${s}`); if (id !== 'sugar') assert(l.job.length && l.see.length === 3 && l.quiz[1][l.quiz[2]], id); }
assert.equal(E.lesPos('sugar', 5), 0); assert.equal(E.lesVal('sugar', E.lesPos('sugar', 900)), 600); assert.equal(E.lesVal('sugar', E.lesPos('sugar', 62)), 62);
for (const [k, l] of Object.entries(E.LESSONOF)) assert(E.TESTS[k] && E.LESSON[l]); for (const d of E.DAMAGE) assert(E.ORGANS[d[0]] && d[2].length === 3 && d[3]); for (const q of E.SUGARQUIZ) assert(q[1][q[2]] && q[3]);
const pk = c => E.sugarAt(c, c.peak); assert.equal(Math.round(pk(E.habitCurve([]))), 290); for (const h of Object.keys(E.HABITS)) assert(pk(E.habitCurve([h])) < 290, h); assert(pk(E.habitCurve(Object.keys(E.HABITS))) > 100); assert(pk(E.MEALS.soda[1]) > pk(E.MEALS.rice[1]) && pk(E.MEALS.rice[1]) > pk(E.MEALS.beans[1]) && pk(E.MEALS.beans[1]) > pk(E.MEALS.veg[1]));
assert(/seizure/.test(E.feelOf(40)) && /Shaky/.test(E.feelOf(60)) && /Steady/.test(E.feelOf(100)) && /coma/.test(E.feelOf(500)));
// ---- schedules ----
const T = (...a) => new Date(...a).getTime(), all = [0, 1, 2, 3, 4, 5, 6];
const med = x => ({ id: 'med1', m: 1, on: true, del: false, times: ['08:00', '20:00'], days: all, since: '2026-12-20T00:00', name: 'Pill, A; b', dose: '10 mg', note: '', per: 1, left: 10, countAt: T(2026, 11, 20), ...x });
const dose = (d, t, s = 'taken') => ({ id: E.slotKey('med1', d, t), m: 1, del: false, med: 'med1', t: `${d}T${t}`, s, at: T(2026, 11, 21, 9) });
const now = T(2026, 11, 22, 8, 0), pm = x => P({ id: 'per1', name: 'Ann', meds: [med()], ...x });
assert.equal(E.slots(med(), T(2026, 11, 20), T(2026, 11, 22, 23, 59)).length, 6);
assert.equal(E.slots(med({ days: [1] }), T(2026, 11, 20), T(2026, 11, 26)).length, 2);        // only Monday Dec 21
assert.equal(E.slots(med({ since: '2026-12-22T08:01' }), 0, now + 3600e3).length, 0);          // nothing before it was set up
assert.equal(E.slots(med({ on: false }), 0, now).length, 0);
assert.equal(E.slots(med({ since: '2026-10-31T00:00' }), T(2026, 9, 31), T(2026, 10, 2, 23)).length, 6);   // clock change weekend
const rk = (p, n, st = {}) => E.ringing([p], n, st).map(x => x.key);
const K = E.slotKey('med1', '2026-12-22', '08:00');
assert.deepEqual(rk(pm(), now - 1), []); assert.deepEqual(rk(pm(), now), [K]); assert.deepEqual(rk(pm(), now + 59 * 6e4), [K]); assert.deepEqual(rk(pm(), now + 60 * 6e4), []);
assert.deepEqual(rk(pm({ doses: [dose('2026-12-22', '08:00')] }), now), []);                    // already logged
assert.deepEqual(rk(pm(), now + 6e4, { [K]: 0 }), []);                                         // handled
assert.deepEqual(rk(pm(), now + 6e4, { [K]: now + 6e5 }), []); assert.deepEqual(rk(pm(), now + 6e5, { [K]: now + 6e5 }), [K]);
assert.deepEqual(rk(pm(), now + 90 * 6e4, { [K]: now + 80 * 6e4 }), [K]);                      // snoozed past the first hour still rings
const two = pm({ alarms: [{ id: 'alm1', m: 1, on: true, del: false, times: ['08:00'], days: all, since: '', type: 'bp', label: '' }] });
assert.equal(rk(two, now).length, 2);                                                          // two at the same time both ring
assert.deepEqual(rk(pm({ meds: [med({ times: ['23:50'] })] }), T(2026, 11, 22, 0, 10)), [E.slotKey('med1', '2026-12-21', '23:50')]);   // across midnight
assert.equal(E.nextAlarm([pm()], now).time, '20:00'); assert.equal(E.nextAlarm([pm()], now, { [K]: now + 6e5 }).snoozed, true);
const log = pm({ doses: [dose('2026-12-20', '08:00'), dose('2026-12-20', '20:00', 'skipped'), dose('2026-12-21', '08:00')] });
assert.deepEqual(E.adherence(log, med(), now), { taken: 2, skipped: 1, missed: 1, total: 4, pct: 50 });
const u = E.supply(log, med()); assert.equal(u.left, 8); assert.equal(u.days, 4); assert(u.low);
const ics = E.calendar(two, false, now + 1), named = E.calendar(two, true, now + 1).text;
assert.equal(ics.count, 3); assert(!ics.text.includes('Pill')); assert(named.includes('SUMMARY:Ann: Take Pill\\, A\\; b 10 mg'));
assert(ics.text.includes('DTSTART:20261223T080000') && ics.text.includes('DTSTART:20261222T200000')); assert(ics.text.split('\r\n').every(l => Buffer.byteLength(l) <= 75));
const m1 = pm({ m: 1, doses: [dose('2026-12-20', '08:00')] }), m2 = pm({ m: 1, doses: [{ ...dose('2026-12-20', '08:00'), m: 5, del: true }, dose('2026-12-21', '08:00')] });
const mg = E.merge([m1], [m2])[0]; assert.equal(mg.doses.length, 2); assert(mg.doses.find(x => x.m === 5).del);
const old = E.cleanProfiles([{ id: 'old1', name: 'v1.0 data', entries: [] }])[0]; assert.deepEqual([old.meds, old.alarms, old.doses], [[], [], []]);   // v1.0.0 data still opens
const bad = E.cleanProfiles([{ id: 'per1', entries: [], meds: [{ id: 'med1', times: ['25:00', '08:00', '<b>'], days: [9, 1], per: -1 }], doses: [{ id: 'd01', med: 'med1', t: 'x', s: 'taken' }] }])[0];
assert.deepEqual([bad.meds[0].times, bad.meds[0].days, bad.meds[0].per, bad.doses.length], [['08:00'], [1], 1, 0]);
assert.deepEqual(E.cleanProfiles([two])[0].meds[0], { ...med() });
// ---- appointments ----
const apt = x => ({ id: 'apt1', m: 1, del: false, on: true, since: '2026-12-01T00:00', date: '2027-01-15', time: '09:00', before: [1440, 60], name: 'Heart, doctor', place: 'Clinic', note: 'Bring list', ...x });
const ap = x => P({ id: 'per2', name: 'Ann', meds: [], alarms: [], doses: [], appts: [apt(x)] }), J = (d, h, m = 0) => T(2027, 0, d, h, m), k1 = 'apt1-20270115-0900-1440', k2 = 'apt1-20270115-0900-60';
assert.deepEqual(E.apptSlots(apt()).map(x => [x.d, x.time, x.key]), [['2027-01-14', '09:00', k1], ['2027-01-15', '08:00', k2]]);
assert.deepEqual(rk(ap(), J(14, 8, 59)), []); assert.deepEqual(rk(ap(), J(14, 9)), [k1]); assert.deepEqual(rk(ap(), J(14, 9), { [k1]: 0 }), []);
assert.deepEqual(rk(ap(), J(14, 21)), [k1]);                                                   // page opened late: still rings, the appointment is ahead
assert.deepEqual(rk(ap(), J(15, 8)), [k2]); assert.deepEqual(rk(ap(), J(15, 8), { [k2]: 0 }), []);   // the older reminder never comes back
assert.deepEqual(rk(ap(), J(15, 9, 59), {}), [k2]); assert.deepEqual(rk(ap(), J(15, 10)), []);
assert.deepEqual(rk(ap(), J(15, 8, 5), { [k2]: J(15, 8, 10) }), []); assert.deepEqual(rk(ap(), J(15, 8, 10), { [k2]: J(15, 8, 10) }), [k2]);
assert.deepEqual(rk(ap({ on: false }), J(15, 8)), []); assert.deepEqual(rk(ap({ del: true }), J(15, 8)), []); assert.deepEqual(rk(ap({ since: '2027-01-14T12:00' }), J(14, 13)), []);
assert.equal(E.nextAlarm([ap()], now).key, k1); assert.equal(E.nextAlarm([ap()], J(15, 8, 1), { [k2]: J(15, 8, 10) }).snoozed, true); assert.equal(E.nextAlarm([ap()], J(15, 9)), null);
assert.deepEqual(E.apptSlots(apt({ date: '2027-03-14', before: [1440] })).map(x => [x.d, x.time]), [['2027-03-13', '09:00']]);   // clock change night
const ci = E.calendar(ap(), false, now), cn = E.calendar(ap(), true, now).text; assert.deepEqual([ci.count, ci.visits], [0, 1]); assert(!/Heart|Clinic|Bring/.test(ci.text)); assert(ci.text.includes('SUMMARY:Ann: Appointment'));
assert(cn.includes('SUMMARY:Ann: Heart\\, doctor') && cn.includes('LOCATION:Clinic') && cn.includes('TRIGGER:-P1D') && cn.includes('TRIGGER:-PT60M') && cn.includes('DTSTART:20270115T090000') && !cn.includes('RRULE')); assert.equal(E.calendar(ap(), false, J(15, 9)).visits, 0);
assert.deepEqual(E.cleanProfiles([ap()])[0].appts[0], apt()); assert.deepEqual(old.appts, []); assert.equal(E.cleanProfiles([ap({ date: '<b>' })])[0].appts.length, 0); assert.deepEqual(E.cleanProfiles([ap({ before: [60, 7, '<b>'] })])[0].appts[0].before, [60]);
assert.equal(E.merge([ap()], [ap({ m: 2, time: '10:00' })])[0].appts[0].time, '10:00'); assert.equal(E.merge([ap()], [P({ id: 'per2', m: 9 })])[0].appts.length, 1);   // a v1.3 copy does not lose them
// ---- calculated numbers ----
assert.equal(E.egfr(1.0, 50, 'M').v, 92); assert.equal(E.egfr(1.0, 50, 'F').v, 69); assert.equal(E.egfr(0.6, 30, 'F').v, 124);
const en2 = (t, vals) => ({ id: 'x' + t.replace(/\D/g, ''), t, m: 1, del: false, kind: 'daily', note: '', vals });
const full = P({ id: 'ful1', name: 'Jos\u00e9 \u738b', birth: '1968-04-12', ht: 175.26, wu: 'lb', flags: ['htn'], entries: [en2('2026-12-16T08:00', { cr: 1.45, a1c: 6.1, k: 5.6 }), en2('2026-09-20T08:00', { cr: 1.1, k: 4.4 }),
  en2('2026-12-18T08:00', { sys: 136, dia: 85 }), en2('2026-12-19T08:00', { sys: 138, dia: 86, wt: 184.2 }), en2('2026-12-21T08:00', { sys: 146, dia: 91, wt: 185 }), en2('2026-12-01T08:00', { sys: 200, dia: 130 })] });
const cm = (p, n = now) => Object.fromEntries(E.calcs(p, n).map(c => [c.key, c])), c1 = cm(full);
assert.equal(c1.egfr.v, 56); assert.equal(c1.egfr.level, 1); assert.equal(c1.bmi.v, 27.3); assert.equal(c1.bmi.level, 1); assert.equal(c1.avgbp.text, '140/87'); assert.equal(c1.avgbp.level, 2); assert.equal(c1.eag.v, 128); assert(!c1.ea1c);
assert(cm({ ...full, sex: '' }).egfr.need); assert(cm({ ...full, flags: ['preg'] }).bmi.need); assert(cm({ ...full, ht: null }).bmi.need); assert(cm({ ...full, wu: 'kg' }).bmi.why.includes('kg')); assert.equal(cm({ ...full, wu: 'kg' }).bmi.v, 27.4);
const x4 = v => cm(P({ entries: [en2('2026-12-20T08:00', v)] })); assert.equal(x4({ chol: 224, hdl: 44 }).nonhdl.v, 180); assert.equal(x4({ ca: 8.0, alb: 2.5 }).cca.v, 9.2); assert.equal(x4({ ca: 8.0, alb: 2.5 }).cca.level, 0); assert(!x4({ ca: 9, alb: 4 }).cca);
const sug = P({ entries: Array.from({ length: 14 }, (_, i) => en2(`2026-12-${String(i + 1).padStart(2, '0')}T07:00`, { gluF: 126 })) }); assert.equal(cm(sug).ea1c.v, 6);
assert.equal(E.change('k', E.series('k', full, 0, now)), "5.6 - 4.4 = +1.2 since Sep 20 '26"); assert.equal(E.series('k', full, 30, now).length, 1);
for (const k of Object.keys(E.TESTS)) for (const v of [E.TESTS[k].min ?? 0, E.TESTS[k].max ?? 1]) { const q = [{ ms: 1, v: k === 'bp' ? { sys: 120, dia: 70 } : v }], y = E.yScale(k, q, P()); assert(y.b > y.a && y.ticks.length >= 2 && y.ticks.length < 9, `${k} axis`); }
// ---- PDF: always one page, byte offsets right, busiest case still fits ----
const busy = { ...full, flags: Object.keys(E.FLAGS).filter(f => f !== 'preg'), meds: Array.from({ length: 20 }, (_, i) => med({ id: 'md' + i, name: 'Long medicine name number ' + i, times: ['08:00', '12:00', '16:00', '20:00'], days: [1, 2, 3, 4, 5] })),
  entries: [en2('2026-12-10T08:00', { sys: 185, dia: 121 }), en2('2026-12-20T08:00', { sys: 185, dia: 121, wt: 260 }), en2('2026-12-21T08:00', { sys: 185, dia: 121, wt: 262, gluF: 300, gluR: 300, a1c: 9, k: 5.8, mg: 3.2, na: 152, wbc: 22, pulse: 125, bnp: 900, cr: 3, phos: 6, ca: 12.5, bun: 60, hgb: 10, spo2: 91, chol: 300, ldl: 200, hdl: 30, tg: 600, alt: 200, ast: 210, bili: 4, alb: 2.5, tsh: 12, ft4: 0.4, vitd: 8, b12: 150, ferr: 1200, uric: 11, uacr: 900 }), en2('2026-12-22T07:00', { sys: 185, dia: 121 })] };
for (const [nm, p, q] of [['normal', { ...full, meds: [med({ name: 'Lisinopril' })] }, E.askIdeas(full)], ['busy', busy, Array(5).fill('A long question that needs to wrap to a second line because it has many words in it, and then even more words so it must be cut somewhere near here at the end.')], ['empty', P({ id: 'emp1', name: 'New' }), []]]) {
  const d = E.doctorPDF(p, q, now); assert(d.end <= d.bottom + 1, `${nm}: content ends at ${d.end}`); assert(/^[\x00-\x7f]*$/.test(d.text)); assert.equal((d.text.match(/\/Type\/Page\//g) || []).length, 1);
  const xr = +d.text.match(/startxref\n(\d+)/)[1]; assert.equal(d.text.slice(xr, xr + 4), 'xref'); [...d.text.matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) => assert(d.text.slice(+m[1]).startsWith(`${i + 1} 0 obj`)));
  if (process.env.PDF_OUT) fs.writeFileSync(path.join(process.env.PDF_OUT, `doctor_${nm}.pdf`), d.text);
}
// phone list: every High Risk and Critical result stays in view, at least 3, and never a button that hides only one
for (const [lv2, want] of [[[], 0], [[1], 1], [[2, 1, 1, 1], 4], [[2, 2, 1, 1, 1, 1], 3], [[3, 2, 2, 2, 2, 1, 1], 5], [[3, 3, 2, 2], 4]]) assert.equal(E.few(lv2), want, lv2.join());
for (const ua of ['Mozilla/5.0 (Linux; Android 14; SM-S901U; wv) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/460.0]', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 [FBAN/MessengerLiteForiOS;FBAV/460]']) assert(E.inApp(ua));
for (const ua of ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36 EdgA/126.0', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36']) assert(!E.inApp(ua));
// spoken results
{
  const hit = (k, v, p = P()) => [k, k === 'bp' ? `${v.sys}/${v.dia}` : String(v), E.rate(k, v, p)], d = E.soundSet();
  assert.equal(E.spoken([hit('gluF', 108)]), 'Fasting sugar, 108. Borderline, high. Please read the tips on the screen.');
  assert.equal(E.spoken([hit('bp', bp(146, 91))]), 'Blood pressure, 146 over 91. High Risk. Please call your doctor soon.');
  const crit = E.spoken([hit('k', 6.8), hit('gluF', 108), hit('a1c', 6.1), hit('ldl', 142), hit('chol', 224)]);
  assert(crit.startsWith('Potassium, 6.8. Critical, high. ' + E.guide('k', 'high').now)); assert(crit.includes('And 2 more.') && crit.endsWith('Read what to do on the screen.'));
  assert(E.spoken([hit('gluF', 45)]).includes('15 grams of fast sugar')); assert.equal(E.spoken([]), '');
  const priv = E.spoken([hit('k', 6.8)], true); assert.equal(priv, E.PRIVATE); assert(!/\d|otassium|ritical/.test(priv));
  for (const k in E.TESTS) for (const s of ['low', 'high']) for (const l of [1, 2, 3]) { const t = E.spoken([[k, k === 'bp' ? '190/125' : '5', { level: l, side: s }]]); assert(!/undefined|null|[\u2080-\u2089/<>&]|below/.test(t), `${k} ${s} ${l}: ${t}`); }
  // settings: everything speaks by default, odd stored values cannot silence it, a switch silences only its own test or level
  for (const bad of [null, 5, { vol: 'x', lv: 0, off: 'k', rate: 9, mute: 'no', res: 0 }]) { const s = E.soundSet(bad); assert(s.vol === .8 && !s.mute && s.res && s.voice && s.lv[1] && s.lv[2] && s.lv[3] && !Object.keys(s.off).length && s.rate === 'normal'); }
  assert.deepEqual(E.soundSet({ vol: .3, voice: false }).voice, false); assert.equal(E.soundSet({ vol: 7 }).vol, 1);
  const hs = [hit('k', 6.8), hit('gluF', 108), hit('mg', 2)], ks = x => E.heard(hs, E.soundSet(x)).map(h => h[0]).join();
  assert.equal(ks(), 'k,gluF'); assert.equal(ks({ off: { k: true } }), 'gluF'); assert.equal(ks({ lv: { 1: false } }), 'k'); assert.equal(ks({ lv: { 3: false }, off: { gluF: true } }), '');
}
// talking clock
{
  const at = (h, m, d = 22) => new Date(2026, 11, d, h, m, 20), s = x => E.soundSet({ every: 30, ...x });
  assert.deepEqual([at(20, 0), at(8, 30), at(0, 0), at(12, 5)].map(E.sayTime), ["It's 8 PM.", "It's 8:30 AM.", "It's 12 AM.", "It's 12:05 PM."]);
  assert.equal(E.soundSet().every, 0); assert.equal(E.soundSet({ every: 7, qf: '25:00', qt: 5 }).every, 0); assert.equal(E.soundSet({ qf: '25:00' }).qf, '22:00');
  assert.equal(E.talkDue(at(8, 30), E.soundSet()), ''); assert(E.talkDue(at(8, 30), s())); assert.equal(E.talkDue(at(8, 31), s()), ''); assert.equal(E.talkDue(at(8, 15), s()), ''); assert(E.talkDue(at(8, 15), s({ every: 15 }))); assert.equal(E.talkDue(at(8, 30), s({ every: 60 })), '');
  assert.deepEqual([21, 22, 23, 0, 6, 7].map(h => !!E.talkDue(at(h, 0), s())), [true, false, false, false, false, true]);
  assert(E.talkDue(at(23, 0), s({ quiet: false }))); assert(E.talkDue(at(23, 0), s({ qf: '09:00', qt: '09:00' }))); assert.equal(E.talkDue(at(13, 0), s({ qf: '12:00', qt: '14:00' })), '');
  const n = E.nextTalk(at(21, 40), s()); assert.deepEqual([n.getDate(), n.getHours(), n.getMinutes()], [23, 7, 0]); assert.equal(E.nextTalk(at(9, 0), E.soundSet()), null); assert.equal(E.nextTalk(at(9, 0), s({ qf: '00:00', qt: '23:59' })), null);
  const p = { name: 'Sam' }, w = (...ev) => E.ringWords(ev.map(([kind, item]) => ({ p, kind, item })), at(20, 0));
  assert.equal(w(['med', { name: 'Secretol', say: true, label: 'Secretol' }]), "It's 8 PM. Sam, time for your medicine."); assert(!w(['appt', { name: 'Dr Hidden', say: true, label: 'Dr Hidden' }]).includes('Hidden'));
  assert.equal(w(['alarm', { type: 'bp', label: 'left arm' }]), "It's 8 PM. Sam, check blood pressure."); assert.equal(w(['alarm', { type: 'bp', label: 'left arm', say: true }]), "It's 8 PM. Sam, check blood pressure: left arm.");
  assert.equal(w(['alarm', { type: 'other', label: 'water the plants', say: true }]), "It's 8 PM. Sam, water the plants."); assert.equal(w(['alarm', { type: 'other', label: 'x' }]), "It's 8 PM. Sam, you have a reminder.");
  const c = E.cleanProfiles([{ id: 'abc', alarms: [{ id: 'aaa', type: 'bp', say: true }, { id: 'bbb', type: 'bp', say: 'yes' }] }])[0].alarms; assert.deepEqual(c.map(a => a.say), [true, false]);
}
// CSV: export, import, spreadsheet changes
{
  const now = new Date(2026, 11, 23, 12, 0).getTime(), m = now - 5e6, plan = { m, del: false, on: true, since: '2026-12-01T08:00', times: ['08:00', '20:00'], days: [0, 1, 2, 3, 4, 5, 6] };
  const allVals = Object.fromEntries(Object.keys(E.TESTS).filter(k => k !== 'bp').map(k => [k, +((E.TESTS[k].min + E.TESTS[k].max) / 2).toFixed(2)]));
  const sam = E.cleanProfiles([{ id: 'sam-1', m, name: 'Sam "Q", Jr', sex: 'M', birth: '1948-04-12', wu: 'kg', leg: 3, ht: 175.26, ask: 'Line one\n=Line two; ok?', flags: ['htn', 'diab'], ranges: { gluF: { lo: null, hi: 110 }, k: { lo: 3.6, hi: 5 } },
    entries: [{ id: 'e-1', t: '2026-12-05T08:05', m, kind: 'lab', note: '=1+1, "fasting"', vals: { ...allVals, sys: 146, dia: 91 } }, { id: 'e-2', t: '2026-12-11T07:00', m, kind: 'daily', note: '', vals: { wt: 180.779, ex: 30, exs: 10, legs: 6, chair: 0, calf: 35.56 } }, { id: 'e-3', t: '2026-12-12T07:00', m, kind: 'daily', note: 'Tired', vals: {} }, { id: 'e-4', t: '2026-12-13T07:00', m, del: true, kind: 'lab', vals: {} }],
    meds: [{ ...plan, id: 'med-1', name: '-Lisinopril', dose: '1/2', note: "'=x", per: .5, left: 12.5, countAt: m }, { ...plan, id: 'med-2', name: 'As needed', dose: '', note: '', per: 1, left: null, times: [], days: [] }],
    doses: [{ id: 'med-1-20261222-0800', m, med: 'med-1', t: '2026-12-22T08:00', s: 'taken', at: m }], alarms: [{ ...plan, id: 'al-1', type: 'bp', label: '5 Mar', say: true, times: ['07:30'], days: [1, 3] }, { ...plan, id: 'al-2', on: false, type: 'other', label: '' }],
    appts: [{ id: 'ap-1', m, on: true, since: '2026-12-01T08:00', date: '2026-12-27', time: '09:00', before: [1440, 0], name: 'Blood test', place: 'Lab, 2nd floor', note: '' }] }])[0];
  const csv = E.toCSV(sam), noDel = { ...sam, entries: sam.entries.filter(e => !e.del) }, srt = p => ({ ...p, flags: [...p.flags].sort(), entries: [...p.entries].sort((a, b) => a.id < b.id ? -1 : 1).map(e => ({ ...e, vals: Object.fromEntries(Object.entries(e.vals).sort()) })) });
  const back = (text, here = null) => { const g = E.readCSV(text, now); return { g, r: E.planImport(here, g, here && here.id, now) }; }, cnt = r => Object.values(r.n).reduce((a, c) => { for (const k in c) a[k] = (a[k] || 0) + c[k]; return a; }, {});
  let x = back(csv); assert.deepEqual(x.g.skip, []); assert.deepEqual(srt(x.r.p), srt(noDel)); assert(x.r.isNew); assert(!csv.includes('e-4'));      // an empty device gets everything back
  x = back(csv, sam); assert.deepEqual(cnt(x.r), { fresh: 0, changed: 0, same: 9, older: 0, deleted: 0 }); assert(!x.r.details); assert.deepEqual(srt(x.r.p), srt(sam));   // same file twice changes nothing
  assert(!/(^|,)[=+@-]/m.test(csv.replace(/"[^"]*"/g, ''))); assert(csv.includes("'1/2"));
  // a spreadsheet's own style: US, European with ; and decimal commas, both keep every value
  const redo = (f, sep) => '\uFEFF' + parse(csv).map(r => r.map((c, i) => f(c, i)).map(c => /["\n]/.test(c) || c.includes(sep) ? `"${c.replace(/"/g, '""')}"` : c).join(sep)).join('\r\n');
  const parse = t => { const o = [[]]; let c = '', q = false; t = t.replace(/^\uFEFF/, ''); for (let i = 0; i < t.length; i++) { const a = t[i]; if (q) { if (a === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (a === '"') q = false; else c += a; } else if (a === '"') q = true; else if (a === ',') { o.at(-1).push(c); c = ''; } else if (a === '\r') { o.at(-1).push(c); c = ''; o.push([]); i++; } else c += a; } o.pop(); return o; };
  const us = c => c.replace(/^(\d{4})-(\d\d)-(\d\d)$/, (_, y, a, b) => `${+a}/${+b}/${y}`).replace(/^(\d\d):(\d\d)$/, (_, a, b) => `${+a % 12 || 12}:${b}:00 ${+a < 12 ? 'AM' : 'PM'}`), eu = c => c.replace(/^(\d{4})-(\d\d)-(\d\d)$/, '$3/$2/$1').replace(/^(\d+)\.(\d+)$/, '$1,$2');
  for (const [f, s] of [[us, ','], [eu, ';'], [c => c, '\t']]) { x = back(redo(f, s)); assert.deepEqual(x.g.skip, []); assert.deepEqual(srt(x.r.p), srt(noDel)); }
  // editing in a spreadsheet: the change is taken; a newer edit here wins; a deleted entry stays deleted
  const swap = (a, b) => { assert(csv.includes(a), a); return csv.replace(a, b); }, e1 = p => p.entries.find(e => e.id === 'e-1');
  x = back(swap('Creatinine,' + allVals.cr, 'Creatinine,1.45'), sam); assert.equal(cnt(x.r).changed, 1); assert.equal(e1(x.r.p).vals.cr, 1.45); assert.equal(e1(x.r.p).vals.sys, 146); assert.equal(e1(x.r.p).m, now);
  const newer = { ...sam, entries: sam.entries.map(e => e.id === 'e-1' ? { ...e, m: m + 9, vals: { k: 4 } } : e) }; x = back(csv, newer); assert.equal(cnt(x.r).older, 1); assert.deepEqual(e1(x.r.p).vals, { k: 4 });
  const cut = { ...sam, entries: sam.entries.map(e => e.id === 'e-2' ? { ...e, del: true, m: m + 9, vals: {} } : e) }; x = back(csv, cut); assert.equal(cnt(x.r).deleted, 1); assert(x.r.p.entries.find(e => e.id === 'e-2').del);
  x = back(csv, { ...sam, del: true, m: now, name: 'Deleted', flags: [], ranges: {}, entries: [], meds: [], doses: [], alarms: [], appts: [] }); assert(!x.r.p.del && x.r.p.name === sam.name && x.r.p.entries.length === 3 && x.r.isNew);
  // a bad row is named and skipped, and never wipes the value already here
  for (const [a, b, why] of [['Creatinine,' + allVals.cr, 'Creatinine,abc', 'not a number'], ['Creatinine,' + allVals.cr, 'Creatinine,9999', 'impossible'], [`Creatinine,${allVals.cr},mg/dL`, `Creatinine,${allVals.cr},umol/L`, 'unit'], [`Creatinine,${allVals.cr},mg/dL`, `Creatinine,${allVals.cr},`, 'no unit'], ['Creatinine,', 'Creatinin,', 'not a test']]) { x = back(swap(a, b), sam); assert.equal(x.g.skip.length, 1); assert(x.g.skip[0][1].includes(why), x.g.skip[0][1]); assert.equal(csv.split('\r\n').findIndex(l => l.includes(a)) + 1, x.g.skip[0][0]); assert.deepEqual(e1(x.r.p).vals, e1(sam).vals); }
  x = back(swap('bottom number",91', 'bottom number",191'), sam); assert(x.g.skip.some(q => /higher/.test(q[1]))); assert.equal(e1(x.r.p).vals.dia, 91);
  x = back(swap('Fasting sugar,,mg/dL,,110', 'Fasting sugar,,mg/dL,,900')); assert(x.g.skip.some(q => /hide a Critical/.test(q[1]))); assert(!x.r.p.ranges.gluF);
  assert.throws(() => E.readCSV('a,b\n1,2')); assert.throws(() => E.readCSV('')); assert.throws(() => E.readCSV('{"v":1}')); assert.throws(() => E.readCSV('Type,Date,Item,Value\n"Lab'));
  // the blank form
  const form = E.csvTemplate(); assert.deepEqual(E.readCSV(form, now).p.entries, []); assert.deepEqual(E.readCSV(form, now).skip, []);
  const fill = form.replace('Lab result,,,Fasting sugar,', 'Lab result,12/1/2026,,Fasting sugar,108').replace('Lab result,,,Potassium,', 'Lab result,2026-12-01,,Potassium,4.4').replace('Lab result,,,Sodium,', 'Lab result,1/5/2027,,Sodium,140').replace(',Weight,,lb', ',Weight,82,kg').replace('Daily log,,,', 'Daily log,2026-12-01,7:05,');
  x = back(fill, sam); assert.equal(cnt(x.r).fresh, 2); assert.equal(x.g.skip.length, 1); assert(/future/.test(x.g.skip[0][1])); const t1 = x.r.p.entries.find(e => e.t === '2026-12-01T12:00'); assert.deepEqual(t1.vals, { gluF: 108, k: 4.4 }); assert.equal(x.r.p.entries.find(e => e.t === '2026-12-01T07:05').vals.wt, 180.78); assert.equal(x.r.p.name, sam.name);
  x = back(fill, x.r.p); assert.equal(cnt(x.r).fresh + cnt(x.r).changed, 0); assert.equal(cnt(x.r).same, 2);
  assert.equal(E.csvDate('31/12/2026', false), null); assert.equal(E.csvDate('2026-02-30'), null); assert.deepEqual(['8:00', '12:05 AM', '12:05 pm', '25:00', '8'].map(E.csvTime), ['08:00', '00:05', '12:05', null, null]);
}
console.log('All engine checks passed.');
