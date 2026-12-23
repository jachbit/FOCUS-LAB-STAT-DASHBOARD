// node tests/test_engine.js  - checks the rating rules inside index.html
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const E = new Function(src + '; return { TESTS, CARDS, GUIDE, ORGANS, FLAGS, rate, bands, limits, tips, notes, guide, merge, cleanProfiles, latest, organLevels, ageOf, slots, apptSlots, ringing, nextAlarm, adherence, supply, calendar, slotKey, egfr, calcs, series, yScale, change, doctorPDF, wrapText, textW, askIdeas };')();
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
const kt = f => E.tips(E.guide('k', 'low').todo, P({ flags: f })).join();
assert(kt([]).includes('banana')); assert(!kt(['ckd']).includes('banana')); assert(!kt(['kmed']).includes('banana'));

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
console.log('All engine checks passed.');
