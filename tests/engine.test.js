/* Engine tests: run with  node tests/engine.test.js
   - test structure and weighting for both units
   - uniqueness across many simulated students
   - difficulty-level practice builds
   - every generated calculation re-derived independently from the numbers in its question
   - class codes, result codes and PDF output */
const fs = require("fs"), path = require("path");
const store = new Map();
global.localStorage = {getItem:k => (store.has(k) ? store.get(k) : null), setItem:(k, v) => store.set(k, String(v)), removeItem:k => store.delete(k)};
global.document = {getElementById:() => ({}), addEventListener() {}};
global.window = {};
const src = f => fs.readFileSync(path.join(__dirname, "..", "src", f), "utf8").split("\n").filter(l => !l.startsWith("if (typeof module")).join("\n");
let app = src("app.js"); app = app.slice(0, app.indexOf("/* ---------- start"));
const out = p => path.join(__dirname, p);
let fails = 0; const failKeys = new Map(); const fail = m => { fails++; const k = String(m).split(/[ :]/)[0]; failKeys.set(k, (failKeys.get(k) || 0) + 1); if (failKeys.get(k) <= 3) console.log("FAIL:", m); };

eval(src("bank301.js") + "\n" + src("bank302.js") + "\n" + app + `
/* ---------- 1. structure ---------- */
for (const un of Object.values(UNITS)) {
  const per = [0, 0, 0, 0]; un.BANK.forEach(c => per[c.lo - 1]++);
  if (per.join() !== un.LOS.map(l => l.q).join()) fail(un.id + " weighting " + per);
  if (un.BANK.length !== un.n) fail(un.id + " slots");
  un.BANK.forEach(c => c.v.forEach((v, i) => { if (![1, 2, 3].includes(v.L)) fail(c.id + i + " level"); if (!v.g && (v.d.length < 3 || v.a.some(a => v.d.includes(a)))) fail(c.id + i + " options"); }));
  const lv = [0, 0, 0, 0]; un.BANK.forEach(c => c.v.forEach(v => lv[v.L]++));
  console.log("Unit " + un.id + ": " + un.BANK.length + " topics, " + un.BANK.reduce((t, c) => t + c.v.length, 0) + " versions (Foundation " + lv[1] + ", Standard " + lv[2] + ", Challenge " + lv[3] + "), weighting " + per.join("/"));
}

/* ---------- 2. mocks: uniqueness and validity ---------- */
for (const un of Object.values(UNITS)) {
  const sigs = new Set(); let dupTests = 0;
  const runs = [];
  for (let i = 0; i < 300; i++) { store.delete("u301.seen"); const r = buildRun("S" + i, "", un); runs.push(r);
    const sig = r.qs.map(q => q.stem + "|" + q.opts.join("|")).join("#"); if (sigs.has(sig)) dupTests++; sigs.add(sig);
    if (r.qs.length !== un.n) fail("length");
    const lo = [0, 0, 0, 0]; r.qs.forEach(q => { lo[q.lo - 1]++; if (new Set(q.opts).size !== 4) fail(un.id + " duplicate option " + q.cid + ": " + q.opts.join(" / ")); if (!q.opts[q.k]) fail("k"); });
    if (lo.join() !== un.LOS.map(l => l.q).join()) fail("mock weighting " + lo);
  }
  let same = 0, n = 0; for (let a = 0; a < 60; a++) for (let b = a + 1; b < 60; b++) { const A = new Set(runs[a].qs.map(q => q.stem + "|" + q.opts.join("|"))); same += runs[b].qs.filter(q => A.has(q.stem + "|" + q.opts.join("|"))).length; n++; }
  console.log("Unit " + un.id + " mocks: 300 built, identical tests " + dupTests + ", average identical questions between two students " + (same / n).toFixed(2) + " of " + un.n);
}

/* ---------- 3. practice at each level ---------- */
for (const un of Object.values(UNITS)) for (const l of un.LOS) for (const lvl of [0, 1, 2, 3]) {
  store.delete("u301.seen"); const r = buildPractice("P", "", un, l.n, lvl);
  if (r.qs.length !== 2 * l.q) fail("practice length");
  const per = {}; r.qs.forEach(q => (per[q.cid] = per[q.cid] || []).push(q));
  if (Object.values(per).some(v => v.length !== 2 || (v[0].stem === v[1].stem && v[0].opts[v[0].k] === v[1].opts[v[1].k]))) fail("practice repeat " + un.id + " LO" + l.n + " L" + lvl);
  if (lvl) { const match = r.qs.filter(q => q.L === lvl).length / r.qs.length; if (match < 0.55) fail(un.id + " LO" + l.n + " " + LV[lvl] + " only " + Math.round(match * 100) + "% at level"); }
}
{ const rows = []; for (const un of Object.values(UNITS)) for (const lvl of [1, 2, 3]) { let m = 0, t = 0; for (const l of un.LOS) { for (let k = 0; k < 20; k++) { store.delete("u301.seen"); const r = buildPractice("P", "", un, l.n, lvl); m += r.qs.filter(q => q.L === lvl).length; t += r.qs.length; } } rows.push(un.id + " " + LV[lvl] + " " + Math.round(100 * m / t) + "%"); }
  console.log("Share of practice questions at the chosen level: " + rows.join(", ")); }

/* ---------- 4. generated calculations, re-derived independently ---------- */
const nm = s => { const m = String(s).replace(/,/g, "").replace(/\\u2212/g, "-").match(/-?\\d+(\\.\\d+)?/); return m ? Number(m[0]) : NaN; };
const nums = s => (String(s).replace(/,/g, "").replace(/\\u2212/g, "-").match(/-?\\d+(\\.\\d+)?/g) || []).map(Number);
const decs = s => { const m = String(s).replace(/,/g, "").match(/\\.(\\d+)/); return m ? m[1].length : 0; };
function tolOf(str) { const m = String(str).replace(/,/g, "").match(/\\d+(\\.\\d+)?/); if (!m) return 0; const t = m[0]; if (t.includes(".")) return 0.5 * Math.pow(10, -(t.length - t.indexOf(".") - 1)); return t.length > 3 ? 0.5 * Math.pow(10, t.length - 3) : 0.5; }
function close(str, exp, tolStr) { return Math.abs(nm(str) - exp) <= tolOf(tolStr || str) + 1e-9 * Math.abs(exp); }
const CHECK = [
  [/^Round ([\\d.]+) to two decimal places|^Write ([\\d.]+) correct to 2 decimal places/, (s, m) => Number(m[1] || m[2]).toFixed(2), "str"],
  [/dimension is given as (\\d+) ± ([\\d.]+) mm\\. The limits/, (s, m) => (+m[1] - +m[2]).toFixed(2) + " mm and " + (+m[1] + +m[2]).toFixed(2) + " mm", "str"],
  [/^(?:Write|Express) (0\\.0[\\d]+) (?:correct to 3 significant figures|to 3 s\\.f\\.)/, (s, m) => Number(m[1]).toPrecision(3), "str"],
  [/^(?:Write|Express) ([\\d,.]+) in standard form/, (s, m, a) => { const t = a.replace(/\\u207B/g, "-").replace(/[\\u2070\\u00B9\\u00B2\\u00B3\\u2074-\\u2079]/g, c => "0123456789"["\\u2070\\u00B9\\u00B2\\u00B3\\u2074\\u2075\\u2076\\u2077\\u2078\\u2079".indexOf(c)]); const mm = /([\\d.]+) × 10(-?\\d+)/.exec(t); const v = +mm[1] * Math.pow(10, +mm[2]); return Math.abs(v - nm(m[1])) / nm(m[1]) < 1e-9 && +mm[1] >= 1 && +mm[1] < 10 ? "OK" : "BAD"; }, "fn"],
  [/evaluate ([\\d.]+)³ × √(\\d+)/, (s, m) => Math.pow(+m[1], 3) * Math.sqrt(+m[2])],
  [/Evaluate √\\((\\d+)² \\+ (\\d+)²\\) ÷ 2/, (s, m) => Math.sqrt(m[1] * m[1] + m[2] * m[2]) / 2],
  [/V = ([\\d.]+) V and R = ([\\d.]+) Ω/, (s, m) => m[1] / m[2]],
  [/evaluate (\\d+) \\+ (\\d+) × (\\d+)²/, (s, m) => +m[1] + m[2] * m[3] * m[3]],
  [/v = ([\\d.]+) m\\/s, u = ([\\d.]+) m\\/s and t = (\\d+) s/, (s, m) => (m[1] - m[2]) / m[3]],
  [/resistance (\\d+) Ω and dissipates ([\\d,.]+) W/, (s, m) => Math.sqrt(nm(m[2]) / m[1])],
  [/s = ([\\d.]+) m, u = (\\d+) m\\/s and t = (\\d+) s/, (s, m) => 2 * (m[1] - m[2] * m[3]) / (m[3] * m[3])],
  [/For the straight line y = (−?\\d*)x ([+−]) (\\d+)/, (s, m) => { const g = m[1] === "" ? 1 : m[1] === "−" ? -1 : nm(m[1]); const c = (m[2] === "−" ? -1 : 1) * +m[3]; const f = x => (x < 0 ? "−" + Math.abs(x) : String(x)); return "Gradient " + f(g) + ", intercept " + f(c); }, "str"],
  [/passes through \\((\\d+), (−?[\\d.]+)\\) and \\((\\d+), (−?[\\d.]+)\\)\\. Its gradient/, (s, m) => (nm(m[4]) - nm(m[2])) / (m[3] - m[1])],
  [/equation of the straight line through \\((\\d+), (-?\\d+)\\) and \\((\\d+), (-?\\d+)\\)/, (s, m, a) => { const g = (m[4] - m[2]) / (m[3] - m[1]), c = m[2] - g * m[1]; const t = a.replace(/−/g, "-").replace(/\\s/g, ""); const mm = /^y=(-?\\d*)x([+-]\\d+)?$/.exec(t); if (!mm) return "BAD"; const gg = mm[1] === "" ? 1 : mm[1] === "-" ? -1 : +mm[1]; const cc = mm[2] ? +mm[2] : 0; return gg === g && cc === c ? "OK" : "BAD"; }, "fn"],
  [/origin and the point \\((\\d+) mm, ([\\d,.]+) N\\)/, (s, m) => nm(m[2]) / m[1]],
  [/(?:sides of|legs of) (\\d+) mm and (\\d+) mm/, (s, m) => Math.hypot(m[1], m[2])],
  [/hypotenuse of (\\d+) mm and an angle θ = (\\d+)°\\. Find the side (opposite|adjacent)/, (s, m) => +m[1] * (m[3] === "opposite" ? Math.sin(m[2] * Math.PI / 180) : Math.cos(m[2] * Math.PI / 180))],
  [/hypotenuse of (\\d+) mm and one other side of (\\d+) mm/, (s, m) => Math.sqrt(m[1] * m[1] - m[2] * m[2])],
  [/rises (\\d+) mm over a horizontal distance of (\\d+) mm/, (s, m) => Math.atan(m[1] / m[2]) * 180 / Math.PI],
  [/from (\\d+) mm to (\\d+) mm diameter over a length of (\\d+) mm/, (s, m) => Math.atan((m[1] - m[2]) / (2 * m[3])) * 180 / Math.PI],
  [/mass of ([\\d,.]+) kg and a volume of ([\\d.]+) m³/, (s, m) => nm(m[1]) / +m[2]],
  [/measures (\\d+) mm × (\\d+) mm × (\\d+) mm\\. Taking the density as (\\d+)/, (s, m) => m[4] * m[1] * m[2] * m[3] * 1e-9],
  [/(\\d+) mm in diameter and ([\\d.]+) m long\\. Taking the density as (\\d+)/, (s, m) => m[3] * Math.PI * Math.pow(m[1] / 1000, 2) / 4 * m[2]],
  [/mass of ([\\d,.]+) g and a volume of (\\d+) cm³/, (s, m) => nm(m[1]) / m[2]],
  [/force of (\\d+) N acts at a perpendicular distance of (\\d+) mm/, (s, m) => m[1] * m[2] / 1000],
  [/spanner (\\d+) mm long has (\\d+) N/, (s, m) => m[1] * m[2] / 1000],
  [/load of (\\d+) N at (\\d+) mm from the pivot\\. What effort is needed at (\\d+) mm/, (s, m) => m[1] * m[2] / m[3]],
  [/spans ([\\d.]+) m between supports A and B\\. A (\\d+) kN point load acts ([\\d.]+) m from A\\. Find the reaction at (A|B)/, (s, m) => { const rb = m[2] * m[3] / m[1]; return m[4] === "B" ? rb : m[2] - rb; }],
  [/force of (\\d+) N moves a load ([\\d.]+) m/, (s, m) => m[1] * m[2]],
  [/draws ([\\d.]+) A from a (\\d+) V supply/, (s, m) => m[1] * m[2]],
  [/force of (\\d+) N through (\\d+) m in (\\d+) s/, (s, m) => m[1] * m[2] / m[3]],
  [/lifts a (\\d+) kg load through (\\d+) m in (\\d+) s/, (s, m) => m[1] * 9.81 * m[2] / m[3]],
  [/coefficient of friction between two surfaces is ([\\d.]+)\\. If the normal force is (\\d+) N/, (s, m) => m[1] * m[2]],
  [/force of ([\\d,.]+) N is needed to slide a (\\d+) kg block/, (s, m) => nm(m[1]) / (m[2] * 9.81)],
  [/A (\\d+) kg crate is pushed (\\d+) m .* coefficient of friction is (\\d+\\.\\d+)/, (s, m) => m[3] * m[1] * 9.81 * m[2]],
  [/bar is ([\\d.]+) m long\\. Taking α = (\\d+) × 10⁻⁶ per °C, find its increase in length when heated through (\\d+)°C/, (s, m) => m[2] * 1e-6 * m[1] * 1000 * m[3]],
  [/rod is (\\d+) mm long at (\\d+)°C\\. Taking α = (\\d+) × 10⁻⁶ per °C, find its length at (\\d+)°C/, (s, m) => +m[1] + m[3] * 1e-6 * m[1] * (m[4] - m[2])],
  [/bore of (\\d+) mm at (\\d+)°C\\. It must expand by ([\\d.]+) mm/, (s, m) => +m[2] + m[3] / (12e-6 * m[1])],
  [/raise ([\\d.]+) kg of water by (\\d+)°C/, (s, m) => m[1] * 4200 * m[2] / 1000],
  [/melt ([\\d.]+) kg of ice at 0°C\\? Take the specific latent heat of fusion as 334/, (s, m) => m[1] * 334],
  [/turn ([\\d.]+) kg of water at 100°C into steam/, (s, m) => m[1] * 2260],
  [/A (\\d+) kg steel block at (\\d+)°C absorbs ([\\d,.]+) kJ/, (s, m) => +m[2] + nm(m[3]) * 1000 / (m[1] * 490)],
  [/turn ([\\d.]+) kg of ice at 0°C into water at (\\d+)°C/, (s, m) => m[1] * (334 + 4.2 * m[2])],
  [/cutting speed of (\\d+) m\\/min .* for a (\\d+) mm drill/, (s, m) => 1000 * m[1] / (Math.PI * m[2])],
  [/If B2 is (\\d+) and C2 is ([\\d.]+)/, (s, m) => m[1] * m[2]],
  [/needs (\\d+) lengths of (\\d+) mm angle and (\\d+) lengths of (\\d+) mm angle/, (s, m) => (m[1] * m[2] + m[3] * m[4]) / 1000],
  [/(\\d+) pieces, each (\\d+) mm long, are cut from bar\\. Allowing (\\d+) mm per saw cut/, (s, m) => m[1] * (+m[2] + +m[3])],
  [/specified as (\\d+) ± ([\\d.]+) mm\\. Which measurement is acceptable/, (s, m, a, d) => { const lo = m[1] - m[2], hi = +m[1] + +m[2], v = nm(a); return v >= lo - 1e-9 && v <= hi + 1e-9 && d.every(x => nm(x) < lo - 1e-9 || nm(x) > hi + 1e-9) ? "OK" : "BAD"; }, "fn"],
  [/Limits of size are ([\\d.]+) mm to ([\\d.]+) mm\\. Eight parts measure: ([\\d., ]+) mm\\. How many/, (s, m) => String(m[3].split(",").map(Number).filter(v => v < +m[1] - 1e-9 || v > +m[2] + 1e-9).length), "str"],
  [/Five readings of a diameter are ([\\d., ]+) mm\\. The mean/, (s, m) => { const v = m[1].split(",").map(Number); return v.reduce((a, b) => a + b, 0) / v.length; }]
];
const used = new Array(CHECK.length).fill(0); let genRuns = 0, unmatched = new Set();
for (const un of Object.values(UNITS)) for (const c of un.BANK) c.v.forEach((v, vi) => { if (!v.g) return;
  for (let k = 0; k < 1500; k++) { const r = v.g(); genRuns++;
    const all = r.s.concat(r.a, r.d).join(" ");
    if (/NaN|Infinity|undefined|\\?/.test(r.a.concat(r.d).join(" ")) || /NaN|Infinity|undefined/.test(all)) { fail(c.id + vi + " bad value: " + all); break; }
    if (r.d.length < 3 || new Set(r.d).size !== r.d.length || r.d.includes(r.a[0])) { fail(c.id + vi + " options: " + r.a[0] + " | " + r.d.join(" | ")); break; }
    for (const stem of r.s) { let hit = false;
      CHECK.forEach(([re, f, kind], ci) => { const m = re.exec(stem); if (!m || hit) return; hit = true; used[ci]++;
        const exp = f(stem, m, r.a[0], r.d);
        if (kind === "str") { if (r.a[0] !== exp) fail(c.id + vi + ": expected " + exp + " got " + r.a[0] + " | " + stem); if (r.d.includes(exp)) fail(c.id + vi + " distractor equals answer"); if (!isNaN(nm(r.a[0])) && /^[\\d.,]+$/.test(r.a[0]) && r.d.some(x => nm(x) === nm(r.a[0]))) fail(c.id + vi + " distractor has the same value as the answer: " + r.a[0] + " | " + r.d.join(" | ")); }
        else if (kind === "fn") { if (exp !== "OK") fail(c.id + vi + ": check failed | " + stem + " | " + r.a[0]); }
        else { if (!close(r.a[0], exp)) fail(c.id + vi + ": expected " + exp + " got " + r.a[0] + " | " + stem);
          r.d.forEach(x => { if (close(x, exp, r.a[0])) fail(c.id + vi + ": distractor " + x + " also matches " + exp + " | " + stem); }); }
      });
      if (!hit && !/^Transpose|^Rearrange/.test(stem)) unmatched.add(c.id + vi + ": " + stem.slice(0, 60));
    }
  }
});
console.log("Generated questions checked: " + genRuns + " (" + used.filter(Boolean).length + " of " + CHECK.length + " independent checks exercised)");
if (unmatched.size) { console.log("Stems with no independent check:"); unmatched.forEach(x => console.log("  " + x)); }

/* ---------- 5. codes ---------- */
let okc = 0; for (let i = 0; i < 1000; i++) if (validCode(newClassCode())) okc++;
const c = newClassCode(), typo = c.slice(0, 5) + (c[5] === "A" ? "B" : "A") + c.slice(6);
if (okc !== 1000 || validCode(typo)) fail("class codes"); if (normCode(" u301 k7qx4m ") !== "TEC-K7QX4M") fail("legacy code mapping");
const rec = {id:"abc", n:"Siân O'Brien-Smith", c, u:"302", s:31, t:45, d:2875, ts:Date.now(), lo:[8, 7, 6, 10]};
const back = decodeResult(encodeResult(rec)); if (JSON.stringify(back) !== JSON.stringify(rec)) fail("result code round trip");
{ const enc = encodeResult(rec); if (decodeResult(enc.slice(0, -1) + (enc.endsWith("z") ? "y" : "z")) !== null) fail("tamper check"); }
console.log("Class codes and result codes: OK");

/* ---------- 6. PDFs ---------- */
for (const un of Object.values(UNITS)) {
  store.delete("u301.seen");
  const run = buildRun("Siân O'Brien", c, un); run.ans = run.qs.map((q, i) => (i % 3 === 0 ? (q.k + 1) % 4 : i % 7 === 0 ? -1 : q.k));
  const sc = score(run); const done = {run, rec:{id:run.id, n:run.name, c, u:un.id, s:sc.s, t:un.n, d:2400, ts:Date.now(), lo:sc.lo}, timedOut:false};
  fs.writeFileSync(out("out_" + un.id + "_mock.pdf"), resultPdf(done));
  const pr = buildPractice("Siân O'Brien", c, un, 3, 3); pr.ans = pr.qs.map((q, i) => (i % 4 === 0 ? (q.k + 1) % 4 : q.k));
  const ps = pr.qs.filter((q, i) => pr.ans[i] === q.k).length;
  fs.writeFileSync(out("out_" + un.id + "_practice.pdf"), practicePdf({run:pr, rec:{id:pr.id, n:pr.name, c, u:un.id, lo:3, lvl:3, s:ps, t:pr.qs.length, d:900, ts:Date.now()}, practice:true}));
  const rk = [...Array(12)].map((_, i) => ({rank:i + 1, n:"Student " + (i + 1), s:un.n - 2 * i, t:un.n, d:1800 + i * 30, ts:Date.now(), lo:un.LOS.map(l => l.q - (i % 3))}));
  fs.writeFileSync(out("out_" + un.id + "_board.pdf"), boardPdf(c, {name:"Group B"}, rk, "best", 70, [80, 70, 60, 90], un));
}
console.log("PDFs written to tests/");
console.log(fails ? "\\n" + fails + " FAILURE(S): " + [...failKeys].map(x => x.join(" x")).join(", ") : "\\nALL CHECKS PASSED");
process.exitCode = fails ? 1 : 0;
`);
