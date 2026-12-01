/* ===== TEC practice tests: Unit 301 and Unit 302 ===== */
const PFX = "u301.";
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const app = document.getElementById("app");
const LETTERS = ["A", "B", "C", "D"];
const LV = ["Mixed", "Foundation", "Standard", "Challenge"];
const LV_NOTE = ["All levels", "Recall and definitions", "Applying knowledge", "Scenarios, exact figures and multi-step problems"];

const TIPS301 = [
  "You have 60 minutes for 40 questions, which is 90 seconds each. If a question takes longer, flag it and come back.",
  "Read every word of the question. Watch for NOT, FIRST, MOST and BEST, which change what is being asked.",
  "Cover the options, decide your answer, then look for it. Rule out options you know are wrong before choosing.",
  "Learn the numbers that are easy to examine: 80, 85 and 87 dB(A); 15 days for over-seven-day RIDDOR reports; 21 days for improvement notices; 6 and 12 months for LOLER examinations.",
  "Link every regulation to its hazard, and every sign shape and colour to its meaning. Many questions test exactly that link.",
  "Never leave a question blank. A blank scores the same as a wrong answer."
];
const TIPS302 = [
  "You have 70 minutes for 45 questions, about 93 seconds each. Do the quick recall questions first and flag long calculations to return to.",
  "For every calculation: write the formula, convert units first (mm to m, kJ to J, g to kg), substitute, then check the answer is a sensible size.",
  "Learn the core formulae: ρ = m ÷ V, M = F × d, W = F × d, P = W ÷ t = VI, F = μN, ΔL = αLΔT, Q = mcΔT and Q = mL.",
  "Wrong options are often the answer with a common slip: a missed unit conversion (×1000), the wrong trig ratio or the formula turned upside down. Check yours against them.",
  "Know your drawing conventions: first and third angle, line types, abbreviations (PCD, CSK, A/F) and weld symbols.",
  "Quality questions test the order of actions: stop, segregate and report; stay within your limits of authority; record everything."
];
const UNITS = {
  "301": {id:"301", title:"Unit 301 Engineering health and safety", short:"Unit 301", n:40, mins:60, LOS:LOS301, BANK:BANK301, calc:false, tips:TIPS301},
  "302": {id:"302", title:"Unit 302 Engineering principles", short:"Unit 302", n:45, mins:70, LOS:LOS302, BANK:BANK302, calc:true, tips:TIPS302}
};
const byId = Object.fromEntries(BANK301.concat(BANK302).map(c => [c.id, c]));

/* ---------- storage (this browser only) ---------- */
const mem = {};
function load(k, d) { try { const v = localStorage.getItem(PFX + k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } }
function save(k, v) { mem[k] = v; try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} }
function drop(k) { delete mem[k]; try { localStorage.removeItem(PFX + k); } catch (e) {} }
let U = UNITS[load("unit", "301")] || UNITS["301"];
const unitOf = x => UNITS[(x && x.u) || "301"];

/* ---------- helpers ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function rnd() { try { return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; } catch (e) { return Math.random(); } }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function fmtTime(s) { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return m + ":" + String(r).padStart(2, "0"); }
function fmtDate(ts) { return new Date(ts).toLocaleString("en-GB", {day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit"}); }
function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
function cleanName(s) { return s.replace(/\s+/g, " ").trim(); }
const BANDS = [
  {min:80, n:"Distinction", c:"#15803d", fg:"#fff", rgb:[0.082, 0.502, 0.239]},
  {min:70, n:"Merit",       c:"#1d4ed8", fg:"#fff", rgb:[0.114, 0.306, 0.847]},
  {min:60, n:"Pass",        c:"#f59e0b", fg:"#111", rgb:[0.851, 0.533, 0.024]},
  {min:0,  n:"Fail",        c:"#c62828", fg:"#fff", rgb:[0.776, 0.157, 0.157]}];
function bandOf(p) { return BANDS.find(b => p >= b.min); }
function band(p) { return bandOf(p).n; }
function pill(p, text) { const b = bandOf(p); return `<span class="pill" style="background:${b.c};color:${b.fg}">${text == null ? b.n : text}</span>`; }
const inkOf = p => (bandOf(p).c === "#f59e0b" ? "#b45309" : bandOf(p).c);
const BAND_NOTE = "Bands: Distinction 80% and above, Merit 70 to 79%, Pass 60 to 69%, Fail below 60%. These are practice bands set for this course, not City & Guilds grades.";

/* ---------- class codes: TEC-XXXXXX (5 random + 1 check). Old U301- codes map to the same class. ---------- */
function checkChar(body) { let s = 0; for (let i = 0; i < body.length; i++) s += (ALPHA.indexOf(body[i]) + 1) * (i + 3); return ALPHA[s % ALPHA.length]; }
function newClassCode() { let b = ""; for (let i = 0; i < 5; i++) b += pick(ALPHA.split("")); return "TEC-" + b + checkChar(b); }
function normCode(s) { s = (s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (s.startsWith("TEC")) s = s.slice(3); else if (s.startsWith("U301")) s = s.slice(4); return s ? "TEC-" + s : ""; }
function validCode(c) { const m = /^TEC-([A-Z0-9]{5})([A-Z0-9])$/.exec(c); return !!m && [...m[1]].every(ch => ALPHA.includes(ch)) && checkChar(m[1]) === m[2]; }
const canon = c => (c ? normCode(c) : "");

/* ---------- result codes (move results to the tutor without any server) ---------- */
function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
function b64u(str) { const bytes = new TextEncoder().encode(str); let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function unb64u(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); }
function encodeResult(r) { const p = b64u(JSON.stringify([2, r.id, r.n, r.c, r.u, r.s, r.t, r.d, r.ts, r.lo])); return "RTEC." + p + "." + fnv("tec|" + p); }
function decodeResult(code) {
  code = code.trim(); let m = /^RTEC\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/.exec(code), v1 = false;
  if (m) { if (fnv("tec|" + m[1]) !== m[2]) return null; }
  else { m = /^R301\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/.exec(code); if (!m || fnv("u301|" + m[1]) !== m[2]) return null; v1 = true; }
  try { const a = JSON.parse(unb64u(m[1])); let r;
    if (v1 && a[0] === 1) r = {id:a[1], n:a[2], c:canon(a[3]), u:"301", s:a[4], t:a[5], d:a[6], ts:a[7], lo:a[8]};
    else if (!v1 && a[0] === 2) r = {id:a[1], n:a[2], c:canon(a[3]), u:a[4], s:a[5], t:a[6], d:a[7], ts:a[8], lo:a[9]};
    else return null;
    if (!UNITS[r.u] || typeof r.n !== "string" || !Array.isArray(r.lo) || r.lo.length !== 4 || !(r.s >= 0 && r.s <= r.t)) return null; return r;
  } catch (e) { return null; }
}

/* ---------- building questions ---------- */
function newId() { return Date.now().toString(36) + Math.floor(rnd() * 1e6).toString(36); }
function makeQ(c, vi) {
  const v0 = c.v[vi]; let v = v0;
  for (let i = 0; i < 6 && v0.g; i++) { v = v0.g(); if (v.d.length >= 3) break; }
  const ans = pick(v.a), opts = shuffle([ans].concat(shuffle(v.d).slice(0, 3)));
  return {cid:c.id, lo:c.lo, ac:c.ac, topic:c.topic, vi, L:v0.L || 2, stem:pick(v.s), opts, k:opts.indexOf(ans), e:v.e};
}
function explain(q) { return q.e || byId[q.cid].v[q.vi].e; }
function buildRun(name, code, unit) {
  const seen = load("seen", {});
  const qs = unit.BANK.map(c => {
    const all = c.v.map((_, i) => i);
    let pool = all.filter(i => !(seen[c.id] || []).includes(i)); if (!pool.length) pool = all;
    const vi = pick(pool);
    seen[c.id] = (seen[c.id] || []).concat(vi).slice(-(c.v.length - 1));
    return makeQ(c, vi);
  });
  save("seen", seen);
  const run = {mode:"mock", u:unit.id, id:newId(), name, code, start:Date.now(), qs:shuffle(qs), ans:Array(unit.n).fill(-1), flag:Array(unit.n).fill(false), cur:0};
  save("run", run); return run;
}
/* Outcome practice at a difficulty level: every topic in the outcome twice, two different versions where possible,
   closest to the chosen level and freshest first. Generated calculation versions give new numbers each time. */
function buildPractice(name, code, unit, lo, lvl) {
  const seen = load("seen", {}), r1 = [], r2 = [];
  unit.BANK.filter(c => c.lo === lo).forEach(c => {
    const used = seen[c.id] || [], dist = i => (lvl ? Math.abs((c.v[i].L || 2) - lvl) : 0);
    const order = c.v.map((_, i) => ({i, k:dist(i) * 10 + (used.includes(i) ? 5 : 0) + rnd()})).sort((a, b) => a.k - b.k).map(x => x.i);
    const first = order[0]; let second = order[1];
    if (c.v[first].g && dist(second) > dist(first)) second = first;
    const q1 = makeQ(c, first); let q2 = makeQ(c, second);
    for (let t = 0; t < 5 && q2.stem === q1.stem && q2.opts[q2.k] === q1.opts[q1.k]; t++) q2 = makeQ(c, second);
    r1.push(q1); r2.push(q2);
    seen[c.id] = used.filter(i => i !== first && i !== second).concat(first, second).slice(-(c.v.length - 1));
  });
  save("seen", seen);
  const a = shuffle(r1), b = shuffle(r2);
  if (b.length > 1 && b[0].cid === a[a.length - 1].cid) b.push(b.shift());
  const qs = a.concat(b);
  const run = {mode:"lo", u:unit.id, lo, lvl, id:newId(), name, code, start:Date.now(), qs, ans:Array(qs.length).fill(-1), flag:Array(qs.length).fill(false), cur:0};
  save("run", run); return run;
}
const PRACTICE_N = (unit, l) => 2 * unit.LOS[l - 1].q;
/* Recommendations: outcomes below 60% (Fail) are recommended, weakest first; otherwise the weakest below 80% is suggested.
   Level from the outcome score: below 40% Foundation, 40 to 69% Standard, 70% and above Challenge. */
function recommendFrom(pcts) {
  const all = pcts.map((p, i) => ({n:i + 1, p})).sort((a, b) => a.p - b.p);
  const weak = all.filter(x => x.p < 60);
  if (weak.length) return {level:"rec", list:weak};
  return all[0].p < 80 ? {level:"sug", list:[all[0]]} : {level:"none", list:[]};
}
const lvlFor = p => (p < 40 ? 1 : p < 70 ? 2 : 3);
function lvlSelect(id, pcts) {
  return `<label for="${id}">Difficulty</label><select id="${id}">
    ${pcts ? `<option value="auto" selected>Recommended for each outcome (from your last mock)</option>` : ""}
    ${[1, 2, 3, 0].map(l => `<option value="${l}"${!pcts && l === 2 ? " selected" : ""}>${LV[l]}: ${LV_NOTE[l]}</option>`).join("")}</select>`;
}
function practiceButtons(unit, pcts, primaryOnly) {
  const R = pcts ? recommendFrom(pcts) : {level:"none", list:[]}, recd = R.list.map(x => x.n);
  return unit.LOS.map(l => { const on = recd.includes(l.n); if (primaryOnly && !on) return "";
    const lv = primaryOnly ? lvlFor(pcts[l.n - 1]) : "";
    return `<button type="button" class="${on ? "" : "ghost"}" data-practise="${l.n}"${primaryOnly ? ` data-lvl="${lv}"` : ""}>Practise Outcome ${l.n} (${PRACTICE_N(unit, l.n)} questions)${primaryOnly ? " &middot; " + LV[lv] : ""}${on ? (R.level === "rec" ? " &middot; Recommended" : " &middot; Suggested") : ""}</button>`; }).join("");
}
function bindPractise(unit, getWho, pcts, selId) {
  document.querySelectorAll("[data-practise]").forEach(b => b.onclick = () => {
    const who = getWho(); if (!who) return;
    if (load("run", null)) { viewHome("Resume or abandon the test in progress first."); return; }
    const lo = +b.dataset.practise; let lvl;
    if (b.dataset.lvl != null) lvl = +b.dataset.lvl;
    else { const sel = selId && document.getElementById(selId); const v = sel ? sel.value : "2"; lvl = v === "auto" ? lvlFor(pcts ? pcts[lo - 1] : 50) : +v; }
    drop("last"); viewTest(buildPractice(who.name, who.code, unit, lo, lvl));
  });
}

/* ---------- downloads: Claude page capability when hosted there, normal download elsewhere ---------- */
let dl = null;
try { if (window.claude && claude.use) claude.use("downloads").then(x => { dl = x; }).catch(() => {}); } catch (e) {}
async function saveFile(filename, bytes, msgEl) {
  const say = (t, cls) => { if (msgEl) { msgEl.textContent = t; msgEl.className = "msg " + (cls || ""); } };
  if (dl) {
    try { await dl.save({filename, data:bytes}); say("PDF saved: " + filename, "ok"); }
    catch (e) { const c = e && e.code; say(c === "declined" ? "Save cancelled." : c === "host_unavailable" ? "This app cannot save files. Open the page in a browser on a computer to save the PDF." : "The PDF could not be saved here (" + (c || "error") + ").", c === "declined" ? "" : "err"); }
    return;
  }
  try {
    const url = URL.createObjectURL(new Blob([bytes], {type:"application/pdf"}));
    const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); say("PDF downloaded: " + filename, "ok");
  } catch (e) { say("The PDF could not be downloaded in this browser.", "err"); }
}

/* ---------- modal ---------- */
function ask(title, html, buttons) {
  return new Promise(res => {
    const m = document.getElementById("modal");
    document.getElementById("mTitle").textContent = title;
    document.getElementById("mBody").innerHTML = html;
    const bx = document.getElementById("mBtns"); bx.innerHTML = "";
    buttons.forEach((b, i) => { const el = document.createElement("button"); el.textContent = b.t; if (b.ghost) el.className = "ghost";
      el.onclick = () => { m.classList.remove("on"); res(b.v); }; bx.appendChild(el); if (i === 0) setTimeout(() => el.focus(), 30); });
    m.classList.add("on");
  });
}
function setHeader(unit) { document.getElementById("hTitle").textContent = unit.title; document.title = unit.short + " Practice Test"; }
const fileName = (s) => s.replace(/[^\p{L}0-9]+/gu, "_");

/* ================= HOME ================= */
let timerId = null;
function viewHome(msg) {
  clearInterval(timerId); window.scrollTo(0, 0);
  const run = load("run", null);
  const resume = run && (run.mode === "lo" || Date.now() - run.start < unitOf(run).mins * 60000) ? run : null;
  if (run && !resume) { finish(run, true); return; }
  setHeader(U);
  const last = load("lastName", ""), lastCode = load("lastCode", "");
  const mine = last ? load("results", []).filter(r => (r.u || "301") === U.id && r.n.toLowerCase() === last.toLowerCase()).sort((a, b) => b.ts - a.ts)[0] : null;
  const myRec = mine ? U.LOS.map((l, i) => pct(mine.lo[i], l.q)) : null;
  app.innerHTML = `
  <section class="card">
    <label for="unit" style="margin-top:0">Subject</label>
    <select id="unit">${Object.values(UNITS).map(u => `<option value="${u.id}"${u.id === U.id ? " selected" : ""}>${esc(u.title)}</option>`).join("")}</select>
    <h1 style="margin-top:18px">${esc(U.title)}</h1>
    <p class="lead">${U.n} multiple-choice questions in ${U.mins} minutes, spread across the four learning outcomes in the same proportions as the City &amp; Guilds unit ${U.id} test specification. Every attempt covers the same ${U.n} topics, but the questions are drawn from several versions of each, reworded and shuffled${U.calc ? ", and calculation questions use new numbers every time" : ""}, so no two tests are the same.${U.calc ? " You will need a calculator. Any data you need, such as densities, is given in the question." : ""}</p>
    <div class="facts">${U.LOS.map(l => `<div><b>${l.q}</b><span>Outcome ${l.n}: ${esc(l.t)}</span></div>`).join("")}</div>
    ${resume ? `<div class="card" style="margin-top:18px;background:var(--soft)"><b>${unitOf(resume).short} ${resume.mode === "lo" ? "Outcome " + resume.lo + " practice (" + LV[resume.lvl] + ")" : "test"} in progress for ${esc(resume.name)}.</b> ${resume.mode === "lo" ? resume.ans.filter(x => x >= 0).length + " of " + resume.qs.length + " answered." : fmtTime(unitOf(resume).mins * 60 - (Date.now() - resume.start) / 1000) + " left."}<div class="row"><button id="resume">Resume</button><button class="ghost" id="abandon">Abandon it</button></div></div>` : ""}
    <form id="startForm" autocomplete="off" novalidate>
      <label for="nm">Your full name</label>
      <input type="text" id="nm" maxlength="40" value="${esc(last)}">
      <label for="cc">Class code (from your tutor)</label>
      <input type="text" id="cc" maxlength="14" placeholder="TEC-XXXXXX" value="${esc(lastCode)}">
      <div class="hint">Leave blank to practise on your own. With a code, your mock result can go on the class leaderboard.</div>
      <div class="row"><button type="submit">Start full mock test</button></div>
      <p class="msg ${msg ? "err" : ""}" id="startMsg">${msg ? esc(msg) : ""}</p>
      <h2 style="margin-top:18px">Or practise one learning outcome</h2>
      <p class="hint" style="margin-bottom:0">Every topic in the outcome comes up twice, in two different versions, and you see the answer, the working and a tip straight after each question. Untimed, and not added to the leaderboard.${myRec ? " Highlighted outcomes and the recommended level are based on your last " + U.short + " mock on this computer." : ""}</p>
      ${lvlSelect("lvlHome", myRec)}
      <div class="row">${practiceButtons(U, myRec)}</div>
    </form>
  </section>
  <div class="grid2">
    <section class="card"><h2>Class leaderboard</h2>
      <p>Rankings for ${esc(U.short)} mock tests. Add result codes from students who used other computers.</p>
      <form id="boardForm" novalidate><label for="bc">Class code</label><input type="text" id="bc" maxlength="14" placeholder="TEC-XXXXXX" value="${esc(lastCode)}">
      <div class="row"><button type="submit">Open leaderboard</button></div><p class="msg" id="boardMsg"></p></form></section>
    <section class="card"><h2>Tutors: create a class code</h2>
      <p>One code works for both subjects. Students enter it with their name.</p>
      <form id="classForm" novalidate><label for="cn">Class name (optional, kept on this computer)</label><input type="text" id="cn" maxlength="50" placeholder="Fabrication and Welding, Group B">
      <div class="row"><button type="submit">Create class code</button></div></form><div id="newCode"></div></section>
  </div>
  <section class="card"><h2>Privacy</h2>
    <p>Everything stays in this browser on this computer: names, answers, results and leaderboards. Nothing is uploaded. Results move between computers only when someone copies a result code or saves a PDF.</p>
    <button class="ghost" id="wipe">Clear all data on this computer</button><p class="msg" id="wipeMsg"></p></section>`;

  document.getElementById("unit").onchange = e => { U = UNITS[e.target.value]; save("unit", U.id); viewHome(); };
  if (resume) {
    document.getElementById("resume").onclick = () => viewTest(resume);
    document.getElementById("abandon").onclick = async () => { if (await ask("Abandon this attempt?", "<p>The answers so far will be deleted and no result will be saved.</p>", [{t:"Abandon", v:1}, {t:"Keep it", v:0, ghost:1}])) { drop("run"); viewHome(); } };
  }
  const readWho = () => {
    const name = cleanName(document.getElementById("nm").value);
    const raw = document.getElementById("cc").value.trim(), code = normCode(raw);
    const m = document.getElementById("startMsg"); m.className = "msg err";
    if (name.length < 2) { m.textContent = "Enter your full name (at least 2 characters)."; return null; }
    if (!/^[\p{L}][\p{L} .'\-]*$/u.test(name)) { m.textContent = "Use letters, spaces, hyphens and apostrophes only in your name."; return null; }
    if (raw && !validCode(code)) { m.textContent = "That class code is not valid. Check it with your tutor, or leave it blank."; return null; }
    if (resume) { m.textContent = "Resume or abandon the attempt in progress first."; return null; }
    save("lastName", name); save("lastCode", code); return {name, code};
  };
  document.getElementById("startForm").onsubmit = e => { e.preventDefault(); const who = readWho(); if (who) viewTest(buildRun(who.name, who.code, U)); };
  bindPractise(U, readWho, myRec, "lvlHome");
  document.getElementById("boardForm").onsubmit = e => {
    e.preventDefault(); const code = normCode(document.getElementById("bc").value);
    if (!validCode(code)) { const m = document.getElementById("boardMsg"); m.className = "msg err"; m.textContent = "Enter a valid class code, for example TEC-K7QX4M."; return; }
    viewBoard(code);
  };
  document.getElementById("classForm").onsubmit = e => {
    e.preventDefault(); const code = newClassCode(), nm = cleanName(document.getElementById("cn").value);
    const cls = load("classes", {}); cls[code] = {name:nm, ts:Date.now()}; save("classes", cls);
    document.getElementById("newCode").innerHTML = `<p class="code">${code}</p><p class="hint">${nm ? esc(nm) + ". " : ""}Write this on the board. Codes include a check letter, so mistyped codes are rejected.</p><div class="row"><button class="ghost" id="goBoard">Open its leaderboard</button></div>`;
    document.getElementById("goBoard").onclick = () => viewBoard(code);
  };
  document.getElementById("wipe").onclick = async () => {
    if (!(await ask("Clear all data?", "<p>This deletes every result, leaderboard, class code and attempt in progress stored in this browser. It cannot be undone.</p>", [{t:"Delete everything", v:1}, {t:"Cancel", v:0, ghost:1}]))) return;
    ["run", "seen", "results", "practice", "classes", "lastName", "lastCode", "last", "boardMode"].forEach(drop);
    viewHome(); const w = document.getElementById("wipeMsg"); if (w) { w.className = "msg ok"; w.textContent = "All data on this computer has been cleared."; }
  };
}

/* ================= TEST (mock and practice) ================= */
let RUN = null;
const isP = () => RUN && RUN.mode === "lo";
function viewTest(run) {
  RUN = run; window.scrollTo(0, 0);
  const P = run.mode === "lo", un = unitOf(run); setHeader(un);
  app.innerHTML = `
  <div class="bar"><span><b>${esc(run.name)}</b>${run.code ? " &middot; " + esc(run.code) : ""} &middot; ${un.short}${P ? " Outcome " + run.lo + " practice &middot; " + LV[run.lvl] : " mock test"}</span><span>${P ? "Time" : "Time left"} <span class="timer" id="tm" aria-live="off"></span></span></div>
  ${P ? `<p class="hint" style="margin-top:-10px">Outcome ${run.lo}: ${esc(un.LOS[run.lo - 1].t)}. You will see the answer after each question.${un.calc && run.lo === 3 ? " Have a calculator ready." : ""}</p>` : (un.calc ? `<p class="hint" style="margin-top:-10px">You may use a calculator. Any data you need is given in the question.</p>` : "")}
  <div id="qbox"></div>
  <div class="ctrl"><button class="ghost" id="prev">Previous</button>${P ? "" : `<button class="ghost" id="flag"></button>`}<span class="sp"></span><button id="next">Next</button></div>
  <section class="card"><h2>Questions</h2>
    <div class="legend">${P ? `<span><i class="ok"></i>Correct</span><span><i class="no"></i>Incorrect</span><span><i></i>Not answered</span>` : `<span><i class="a"></i>Answered</span><span><i></i>Not answered</span><span><i class="f"></i>Flagged for review</span>`}</div>
    <div class="nav" id="nav"></div>
    <p class="keys">Keyboard: 1 to 4 or A to D choose an answer, arrow keys move${P ? "" : ", F flags"}.</p>
    <div class="row"><button id="finish">${P ? "Finish practice" : "Finish and submit"}</button><span class="hint" id="cnt"></span></div>
  </section>`;
  document.getElementById("prev").onclick = () => go(RUN.cur - 1);
  if (!P) document.getElementById("flag").onclick = () => { RUN.flag[RUN.cur] = !RUN.flag[RUN.cur]; save("run", RUN); drawQ(); };
  document.getElementById("finish").onclick = confirmFinish;
  tick(); clearInterval(timerId); timerId = setInterval(tick, 1000);
  drawQ();
}
function left() { return unitOf(RUN).mins * 60 - (Date.now() - RUN.start) / 1000; }
function tick() {
  const t = document.getElementById("tm"); if (!t || !RUN) { clearInterval(timerId); return; }
  if (isP()) { t.textContent = fmtTime((Date.now() - RUN.start) / 1000); return; }
  const l = left(); t.textContent = fmtTime(l); t.classList.toggle("low", l <= 300);
  if (l <= 0) { clearInterval(timerId); finish(RUN, true); }
}
function go(i) { if (i < 0 || i >= RUN.qs.length) return; RUN.cur = i; save("run", RUN); drawQ(); document.getElementById("qbox").scrollIntoView({block:"nearest"}); }
function drawQ() {
  const N = RUN.qs.length, q = RUN.qs[RUN.cur], a = RUN.ans[RUN.cur], P = isP(), lock = P && a >= 0, ok = a === q.k;
  document.getElementById("qbox").innerHTML = `
    <div class="qnum">Question ${RUN.cur + 1} of ${N}${P ? " &middot; " + esc(q.topic) + " &middot; " + LV[q.L] : ""}</div>
    <p class="stem" id="stem">${esc(q.stem)}</p>
    <div class="opts" role="radiogroup" aria-labelledby="stem">${q.opts.map((o, i) =>
      `<button class="opt${lock && i === q.k ? " right" : ""}${lock && i === a && !ok ? " wrong" : ""}" role="radio" aria-checked="${a === i}" data-i="${i}"${lock ? " disabled" : ""}><span class="l">${LETTERS[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
    ${lock ? `<div class="fb ${ok ? "good" : "badf"}" role="status"><p><b>${ok ? "Correct." : "Not quite."}</b> ${ok ? "" : "The answer is " + LETTERS[q.k] + ". " + esc(q.opts[q.k]) + "."}</p><p>${esc(explain(q))}</p><p class="hint">Tip: ${esc(byId[q.cid].tip)}</p></div>` : ""}`;
  document.querySelectorAll(".opt").forEach(b => b.onclick = () => choose(+b.dataset.i));
  document.getElementById("prev").disabled = RUN.cur === 0;
  const nx = document.getElementById("next"), lastQ = RUN.cur === N - 1;
  nx.textContent = lastQ ? (P ? "Finish practice" : "Review and finish") : "Next";
  nx.onclick = lastQ ? confirmFinish : () => go(RUN.cur + 1);
  if (!P) document.getElementById("flag").textContent = RUN.flag[RUN.cur] ? "Remove flag" : "Flag for review";
  document.getElementById("nav").innerHTML = RUN.qs.map((qq, i) => {
    const an = RUN.ans[i] >= 0, cls = P ? (an ? (RUN.ans[i] === qq.k ? "okq" : "noq") : "") : (an ? "ans" : "");
    const lab = P ? (an ? (RUN.ans[i] === qq.k ? ", correct" : ", incorrect") : ", not answered") : (an ? ", answered" : ", not answered") + (RUN.flag[i] ? ", flagged" : "");
    return `<button data-i="${i}" class="${cls} ${!P && RUN.flag[i] ? "flg" : ""} ${i === RUN.cur ? "cur" : ""}" aria-label="Question ${i + 1}${lab}">${i + 1}</button>`; }).join("");
  document.querySelectorAll("#nav button").forEach(b => b.onclick = () => go(+b.dataset.i));
  const n = RUN.ans.filter(x => x >= 0).length;
  document.getElementById("cnt").textContent = n + " of " + N + " answered" + (P && n ? ", " + RUN.qs.filter((qq, i) => RUN.ans[i] === qq.k).length + " correct so far" : "");
}
function choose(i) { if (isP() && RUN.ans[RUN.cur] >= 0) return; RUN.ans[RUN.cur] = i; save("run", RUN); drawQ(); }
async function confirmFinish() {
  const N = RUN.qs.length, un = RUN.ans.filter(x => x < 0).length, fl = RUN.flag.filter(Boolean).length;
  if (isP()) {
    if (un && !(await ask("Finish practice?", `<p>${N - un} of ${N} answered. The ${un} unanswered question${un > 1 ? "s" : ""} will count as incorrect.</p>`, [{t:"Finish practice", v:1}, {t:"Keep going", v:0, ghost:1}]))) return;
    finish(RUN, false); return;
  }
  const ok = await ask("Submit your test?", `<p>${N - un} of ${N} answered.${un ? ` <b>${un} not answered.</b> An unanswered question scores zero, so it is worth choosing your best option.` : ""}${fl ? ` ${fl} flagged for review.` : ""}</p><p>Time left: ${fmtTime(left())}. You cannot change answers after submitting.</p>`,
    [{t:"Submit test", v:1}, {t:"Go back", v:0, ghost:1}]);
  if (ok) finish(RUN, false);
}
document.addEventListener("keydown", e => {
  if (!RUN || !document.getElementById("qbox") || document.getElementById("modal").classList.contains("on")) return;
  if (e.target.matches("input,textarea,select") || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), m = {"1":0,"2":1,"3":2,"4":3,a:0,b:1,c:2,d:3};
  if (k in m) { choose(m[k]); e.preventDefault(); }
  else if (k === "arrowright") { go(RUN.cur + 1); e.preventDefault(); }
  else if (k === "arrowleft") { go(RUN.cur - 1); e.preventDefault(); }
  else if (k === "f" && !isP()) { RUN.flag[RUN.cur] = !RUN.flag[RUN.cur]; save("run", RUN); drawQ(); }
});

/* ================= RESULTS ================= */
function score(run) {
  const lo = [0, 0, 0, 0]; let s = 0;
  run.qs.forEach((q, i) => { if (run.ans[i] === q.k) { s++; lo[q.lo - 1]++; } });
  return {s, lo};
}
function finish(run, timedOut) {
  clearInterval(timerId);
  const un = unitOf(run);
  if (run.mode === "lo") {
    const s = run.qs.filter((q, i) => run.ans[i] === q.k).length;
    const rec = {id:run.id, n:run.name, c:run.code, u:un.id, lo:run.lo, lvl:run.lvl, s, t:run.qs.length, d:Math.round((Date.now() - run.start) / 1000), ts:Date.now()};
    const pr = load("practice", []); if (!pr.some(r => r.id === rec.id)) { pr.push(rec); save("practice", pr.slice(-300)); }
    drop("run"); RUN = null;
    const done = {run, rec, practice:true}; save("last", done); viewPractice(done); return;
  }
  const {s, lo} = score(run);
  const d = Math.min(un.mins * 60, Math.round((Date.now() - run.start) / 1000));
  const rec = {id:run.id, n:run.name, c:run.code, u:un.id, s, t:un.n, d, ts:Date.now(), lo};
  const all = load("results", []); if (!all.some(r => r.id === rec.id)) { all.push(rec); save("results", all); }
  drop("run"); RUN = null;
  const done = {run, rec, timedOut}; save("last", done); viewResults(done);
}
function analysis(done) {
  const {run, rec} = done, un = unitOf(rec);
  const los = un.LOS.map((l, i) => ({...l, got:rec.lo[i], p:pct(rec.lo[i], l.q)}));
  const wrong = run.qs.map((q, i) => ({q, i, a:run.ans[i]})).filter(x => x.a !== x.q.k);
  const weakTopics = [], seenT = new Set();
  wrong.slice().sort((x, y) => x.q.lo - y.q.lo || String(x.q.ac).localeCompare(String(y.q.ac), undefined, {numeric:true})).forEach(x => {
    if (!seenT.has(x.q.cid)) { seenT.add(x.q.cid); weakTopics.push(byId[x.q.cid]); } });
  const order = los.slice().sort((a, b) => a.p - b.p);
  return {un, los, wrong, weakTopics, order, p:pct(rec.s, rec.t), R:recommendFrom(los.map(l => l.p))};
}
function recText(R) {
  if (R.level === "rec") return "Recommended next step: practise " + R.list.map(x => "Outcome " + x.n + " (" + x.p + "%) at " + LV[lvlFor(x.p)] + " level").join(", then ") + ". " + (R.list.length > 1 ? "These outcomes are" : "This outcome is") + " in the Fail band.";
  if (R.level === "sug") return "Suggested next step: practise Outcome " + R.list[0].n + " (" + R.list[0].p + "%), your weakest outcome, at " + LV[lvlFor(R.list[0].p)] + " level to move it up a band.";
  return "Every outcome is at Distinction. Take another full mock test, or practise at Challenge level to keep it sharp.";
}
function viewResults(done) {
  window.scrollTo(0, 0);
  const {run, rec, timedOut} = done, A = analysis(done), un = A.un; setHeader(un);
  const cls = load("classes", {})[canon(rec.c)], code = encodeResult(rec), pcts = A.los.map(l => l.p);
  const strong = A.los.filter(l => l.p >= 80).map(l => "Outcome " + l.n);
  app.innerHTML = `
  <section class="card">
    ${timedOut ? `<p class="badge">Time ran out: your answers were submitted automatically</p>` : ""}
    <p class="hint" style="margin-bottom:4px">${esc(un.title)}: mock test</p>
    <h1>${esc(rec.n)}: ${rec.s} out of ${rec.t}</h1>
    <div class="facts">
      <div style="border-color:${bandOf(A.p).c}"><b style="color:${inkOf(A.p)}">${A.p}%</b><span>Score</span></div>
      <div style="border-color:${bandOf(A.p).c}"><b>${pill(A.p)}</b><span>Result band</span></div>
      <div><b>${fmtTime(rec.d)}</b><span>Time taken (of ${un.mins}:00)</span></div>
      <div><b>${rec.c ? esc(rec.c) : "None"}</b><span>${cls && cls.name ? esc(cls.name) : "Class code"}</span></div>
    </div>
    <p class="hint">${esc(BAND_NOTE)}</p>
    <div class="recbox ${A.R.level}"><p><b>${esc(recText(A.R))}</b></p>${A.R.list.length ? `<div class="row" style="margin-top:8px">${practiceButtons(un, pcts, true)}</div>` : ""}</div>
    <div class="row"><button id="pdf">Download results PDF</button><button class="ghost" id="again">Take another mock</button>${rec.c ? `<button class="ghost" id="lb">Class leaderboard</button>` : ""}<button class="ghost" id="home">Home</button></div>
    <p class="msg" id="pdfMsg"></p>
  </section>
  <section class="card"><h2>Performance by learning outcome</h2>
    ${A.los.map(l => `<div class="lorow"><span>Outcome ${l.n}: ${esc(l.t)}</span><span class="num">${l.got} / ${l.q}</span><span class="num">${pill(l.p, l.p + "%")}</span><div class="meter" aria-hidden="true"><i style="width:${l.p}%;background:${bandOf(l.p).c}"></i></div></div>`).join("")}
    <h3>Practise one outcome</h3>
    <p class="hint">Each topic in the outcome twice, with the answer, working and a tip after every question.</p>
    ${lvlSelect("lvlRes", pcts)}
    <div class="row" style="margin-top:8px" id="pbtns">${practiceButtons(un, pcts)}</div>
  </section>
  <section class="card"><h2>Where to improve</h2>
    ${A.wrong.length === 0 ? "<p>Full marks. Try again to meet different versions of the same topics.</p>" : `
    <p>Focus first on <b>Outcome ${A.order[0].n}</b> (${A.order[0].p}%)${A.order[1].p < 80 ? ` and then <b>Outcome ${A.order[1].n}</b> (${A.order[1].p}%)` : ""}.${strong.length ? " Strongest: " + strong.join(", ") + "." : ""}</p>
    <h3>Revision tips for the ${A.weakTopics.length} topic${A.weakTopics.length > 1 ? "s" : ""} you dropped marks on</h3>
    <ul class="tips">${A.weakTopics.map(t => `<li><b>${esc(t.topic)}</b> (AC ${esc(t.ac)}). ${esc(t.tip)}</li>`).join("")}</ul>`}
    <h3>Exam technique</h3>
    <ul class="tips">${un.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
  </section>
  <section class="card"><h2>Result code for your tutor</h2>
    <p>${rec.c ? "This result is already on this computer's " + un.short + " leaderboard for " + esc(rec.c) + ". If your tutor uses a different computer, copy this code and send it to them." : "You practised without a class code, so this result is not on a class leaderboard."}</p>
    ${rec.c ? `<textarea id="rcode" readonly aria-label="Result code">${esc(code)}</textarea><div class="row"><button class="ghost" id="copy">Copy result code</button></div><p class="msg" id="copyMsg"></p>` : ""}
  </section>
  <section class="card"><h2>Answer review</h2>
    <div class="row" style="margin-top:0"><button class="ghost" id="fWrong">Show incorrect only (${A.wrong.length})</button><button class="ghost" id="fAll">Show all ${run.qs.length}</button></div>
    <div id="rev"></div>
  </section>`;
  const drawRev = onlyWrong => { document.getElementById("rev").innerHTML = reviewHtml(run, onlyWrong); };
  drawRev(A.wrong.length > 0);
  bindPractise(un, () => ({name:rec.n, code:rec.c}), pcts, "lvlRes");
  document.getElementById("fWrong").onclick = () => drawRev(true);
  document.getElementById("fAll").onclick = () => drawRev(false);
  document.getElementById("pdf").onclick = () => saveFile("Unit" + un.id + "_" + fileName(rec.n) + "_" + new Date(rec.ts).toISOString().slice(0, 10) + ".pdf", resultPdf(done), document.getElementById("pdfMsg"));
  document.getElementById("again").onclick = () => { drop("last"); viewTest(buildRun(rec.n, rec.c, un)); };
  document.getElementById("home").onclick = () => { drop("last"); viewHome(); };
  if (rec.c) {
    document.getElementById("lb").onclick = () => viewBoard(canon(rec.c), null, un.id);
    document.getElementById("copy").onclick = async () => {
      const m = document.getElementById("copyMsg"), ta = document.getElementById("rcode");
      try { await navigator.clipboard.writeText(code); m.className = "msg ok"; m.textContent = "Copied. Paste it into a message to your tutor."; }
      catch (e) { ta.focus(); ta.select(); m.className = "msg"; m.textContent = "Copying is blocked here. The code is selected: press Ctrl+C (Cmd+C on a Mac)."; }
    };
  }
}

/* ================= OUTCOME PRACTICE RESULTS ================= */
function practiceAnalysis(done) {
  const {run, rec} = done, un = unitOf(rec), p = pct(rec.s, rec.t), lvl = rec.lvl || 0;
  const topics = un.BANK.filter(c => c.lo === rec.lo).map(c => {
    const qi = run.qs.map((q, i) => ({q, i})).filter(x => x.q.cid === c.id);
    return {c, got:qi.filter(x => run.ans[x.i] === x.q.k).length, of:qi.length};
  });
  const hist = load("practice", []).filter(r => (r.u || "301") === un.id && r.lo === rec.lo && r.n.toLowerCase() === rec.n.toLowerCase() && r.id !== rec.id).sort((a, b) => b.ts - a.ts).slice(0, 5);
  let next, nextLvl = null, mock = false;
  if (p >= 80) { if (lvl === 3 || lvl === 0) { mock = true; next = "Strong result at " + LV[lvl] + " level. Recommended next step: take a full mock test."; } else { nextLvl = lvl + 1; next = "Strong result. Recommended next step: move up to " + LV[nextLvl] + " level for Outcome " + rec.lo + "."; } }
  else if (p >= 50) { nextLvl = lvl; next = "Recommended next step: repeat Outcome " + rec.lo + " at " + LV[lvl] + " level. You will get different versions of the same topics. Aim for 80% before moving up."; }
  else { nextLvl = lvl > 1 ? lvl - 1 : (lvl === 0 ? 1 : 1); next = "Recommended next step: read the tips below, then practise Outcome " + rec.lo + " at " + LV[nextLvl] + " level" + (lvl === 1 ? " again" : "") + " to build the basics first."; }
  return {un, p, lvl, topics, hist, next, nextLvl, mock};
}
function viewPractice(done) {
  window.scrollTo(0, 0);
  const {run, rec} = done, A = practiceAnalysis(done), un = A.un, L = un.LOS[rec.lo - 1], B = bandOf(A.p); setHeader(un);
  const full = A.topics.filter(t => t.got === t.of).length;
  const nextBtn = A.mock ? `<button id="mock">Take a full mock test</button>` : `<button id="nextLvl">Practise Outcome ${rec.lo} at ${LV[A.nextLvl]} level</button>`;
  app.innerHTML = `
  <section class="card">
    <p class="hint" style="margin-bottom:4px">${esc(un.short)} Outcome ${rec.lo} practice at ${LV[A.lvl]} level: ${esc(L.t)}</p>
    <h1>${esc(rec.n)}: ${rec.s} out of ${rec.t}</h1>
    <div class="facts">
      <div style="border-color:${B.c}"><b style="color:${inkOf(A.p)}">${A.p}%</b><span>Score</span></div>
      <div style="border-color:${B.c}"><b>${pill(A.p)}</b><span>Result band</span></div>
      <div><b>${full} of ${A.topics.length}</b><span>Topics fully correct</span></div>
      <div><b>${fmtTime(rec.d)}</b><span>Time taken</span></div>
    </div>
    <p class="hint">${esc(BAND_NOTE)}</p>
    <div class="recbox ${A.p >= 80 ? "none" : A.p >= 50 ? "sug" : "rec"}"><p><b>${esc(A.next)}</b></p></div>
    <div class="row">${nextBtn}${A.mock ? "" : `<button class="ghost" id="mock">Take a full mock test</button>`}<button class="ghost" id="pdf">Download practice PDF</button><button class="ghost" id="home">Home</button></div>
    <p class="msg" id="pdfMsg"></p>
  </section>
  ${A.hist.length ? `<section class="card"><h2>Your progress on Outcome ${rec.lo}</h2>
    <div class="lorow"><span>This attempt (${LV[A.lvl]}), ${esc(fmtDate(rec.ts))}</span><span class="num">${rec.s} / ${rec.t}</span><span class="num">${pill(A.p, A.p + "%")}</span></div>
    ${A.hist.map(h => `<div class="lorow"><span>${LV[h.lvl || 0]}, ${esc(fmtDate(h.ts))}</span><span class="num">${h.s} / ${h.t}</span><span class="num">${pill(pct(h.s, h.t), pct(h.s, h.t) + "%")}</span></div>`).join("")}
    <p class="hint" style="margin-top:8px">${(() => { const prev = pct(A.hist[0].s, A.hist[0].t); return A.p > prev ? "Up " + (A.p - prev) + " points on your previous attempt." : A.p === prev ? "Same as your previous attempt." : "Down " + (prev - A.p) + " points on your previous attempt. Read the tips below and try again."; })()}</p></section>` : ""}
  <section class="card"><h2>Topic by topic</h2>
    ${A.topics.map(t => `<div class="lorow"><span><b>${esc(t.c.topic)}</b> <span class="hint">AC ${esc(t.c.ac)}</span></span><span class="num">${t.got} / ${t.of}</span><span class="num">${pill(pct(t.got, t.of), t.got === t.of ? "Secure" : t.got ? "Half" : "Revise")}</span>${t.got < t.of ? `<p class="hint" style="grid-column:1/-1;margin:2px 0 0">${esc(t.c.tip)}</p>` : ""}</div>`).join("")}
  </section>
  <section class="card"><h2>Answer review</h2>
    <div class="row" style="margin-top:0"><button class="ghost" id="fWrong">Show incorrect only (${rec.t - rec.s})</button><button class="ghost" id="fAll">Show all ${rec.t}</button></div>
    <div id="rev"></div>
  </section>`;
  const drawRev = onlyWrong => { document.getElementById("rev").innerHTML = reviewHtml(run, onlyWrong); };
  drawRev(rec.s < rec.t);
  document.getElementById("fWrong").onclick = () => drawRev(true);
  document.getElementById("fAll").onclick = () => drawRev(false);
  const nb = document.getElementById("nextLvl"); if (nb) nb.onclick = () => { drop("last"); viewTest(buildPractice(rec.n, rec.c, un, rec.lo, A.nextLvl)); };
  document.getElementById("mock").onclick = () => { drop("last"); viewTest(buildRun(rec.n, rec.c, un)); };
  document.getElementById("home").onclick = () => { drop("last"); viewHome(); };
  document.getElementById("pdf").onclick = () => saveFile("Unit" + un.id + "_Outcome" + rec.lo + "_" + LV[A.lvl] + "_" + fileName(rec.n) + "_" + new Date(rec.ts).toISOString().slice(0, 10) + ".pdf", practicePdf(done), document.getElementById("pdfMsg"));
}
function reviewHtml(run, onlyWrong) {
  return run.qs.map((q, i) => {
    const a = run.ans[i], ok = a === q.k; if (onlyWrong && ok) return "";
    return `<div class="rev"><div class="tag">Question ${i + 1} &middot; Outcome ${q.lo}, AC ${esc(q.ac)} &middot; ${esc(q.topic)} &middot; ${LV[q.L || 2]}</div>
      <p class="st">${esc(q.stem)}</p>
      <p><span class="${ok ? "ok" : "no"}">${ok ? "Correct" : a < 0 ? "Not answered" : "Incorrect"}</span>${a >= 0 && !ok ? `. Your answer: ${LETTERS[a]}. ${esc(q.opts[a])}` : ""}</p>
      <p>Correct answer: <b>${LETTERS[q.k]}. ${esc(q.opts[q.k])}</b></p>
      <p class="hint">Why: ${esc(explain(q))}</p></div>`;
  }).join("") || "<p>No incorrect answers.</p>";
}

/* ================= LEADERBOARD ================= */
function viewBoard(code, note, uid) {
  clearInterval(timerId); window.scrollTo(0, 0); RUN = null;
  const un = UNITS[uid || U.id]; setHeader(un);
  const cls = load("classes", {})[code];
  const all = load("results", []).filter(r => canon(r.c) === code && (r.u || "301") === un.id);
  const mode = load("boardMode", "best");
  let rows = all;
  if (mode === "best") { const best = {}; all.forEach(r => { const k = r.n.toLowerCase(); const b = best[k];
    if (!b || r.s > b.s || (r.s === b.s && r.d < b.d)) best[k] = r; }); rows = Object.values(best); }
  rows = rows.slice().sort((a, b) => pct(b.s, b.t) - pct(a.s, a.t) || a.d - b.d || a.ts - b.ts);
  let rank = 0, prev = null;
  const ranked = rows.map((r, i) => { if (!prev || r.s !== prev.s || r.d !== prev.d) rank = i + 1; prev = r; return {...r, rank}; });
  const avg = rows.length ? Math.round(rows.reduce((t, r) => t + pct(r.s, r.t), 0) / rows.length) : 0;
  const loAvg = un.LOS.map((l, i) => rows.length ? Math.round(rows.reduce((t, r) => t + pct(r.lo[i], l.q), 0) / rows.length) : 0);
  app.innerHTML = `
  <section class="card">
    <label for="bunit" style="margin-top:0">Subject</label>
    <select id="bunit">${Object.values(UNITS).map(u => `<option value="${u.id}"${u.id === un.id ? " selected" : ""}>${esc(u.title)}</option>`).join("")}</select>
    <h1 style="margin-top:18px">Leaderboard ${esc(code)}</h1>
    <p class="lead">${cls && cls.name ? esc(cls.name) + ". " : ""}${esc(un.title)} mock tests.</p>
    <div class="facts"><div><b>${rows.length}</b><span>${mode === "best" ? "Students" : "Attempts"}</span></div><div><b>${rows.length ? avg + "%" : "None"}</b><span>Class average</span></div>
      ${un.LOS.map((l, i) => `<div><b>${rows.length ? loAvg[i] + "%" : "None"}</b><span>Outcome ${l.n} average</span></div>`).join("")}</div>
    ${rows.length ? `<p>${BANDS.map(b => pill(b.min, b.n + ": " + rows.filter(r => bandOf(pct(r.s, r.t)) === b).length)).join(" ")}</p>` : ""}
    ${rows.length > 1 ? `<p class="hint">Weakest outcome for the class: Outcome ${loAvg.indexOf(Math.min(...loAvg)) + 1}. Ranked by score, then by shortest time.</p>` : ""}
    ${rows.length ? `<p class="hint">${esc(BAND_NOTE)}</p>` : ""}
    <div class="row"><button class="ghost" id="mode">${mode === "best" ? "Show every attempt" : "Show best attempt per student"}</button>${rows.length ? `<button class="ghost" id="lbPdf">Download leaderboard PDF</button>` : ""}<button class="ghost" id="home">Home</button></div>
    <p class="msg" id="lbMsg"></p>
    ${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th class="n">Rank</th><th>Name</th><th class="n">Score</th><th class="n">%</th><th>Band</th>${un.LOS.map(l => `<th class="n">LO${l.n}</th>`).join("")}<th class="n">Time</th><th class="n">Date</th></tr></thead><tbody>
      ${ranked.map(r => `<tr><td class="n">${r.rank}</td><td>${esc(r.n)}</td><td class="n">${r.s}/${r.t}</td><td class="n">${pct(r.s, r.t)}%</td><td>${pill(pct(r.s, r.t))}</td>${un.LOS.map((l, i) => `<td class="n">${pill(pct(r.lo[i], l.q), pct(r.lo[i], l.q) + "%")}</td>`).join("")}<td class="n">${fmtTime(r.d)}</td><td class="n">${esc(new Date(r.ts).toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"2-digit"}))}</td></tr>`).join("")}
    </tbody></table></div>` : `<p>No ${esc(un.short)} results for this class on this computer yet. Results appear here automatically when students finish on this computer, or you can add their result codes below.</p>`}
  </section>
  <section class="card"><h2>Add results from other computers</h2>
    <p>Ask each student to copy the result code from their results page and send it to you. Paste one or more codes here, one per line. Codes for either subject can be added; each appears on its own subject's leaderboard.</p>
    <textarea id="imp" aria-label="Result codes" placeholder="RTEC...."></textarea>
    <div class="row"><button id="doImp">Add to leaderboard</button></div><p class="msg ${note ? "ok" : ""}" id="impMsg">${note ? esc(note) : ""}</p>
  </section>
  <section class="card"><h2>Manage this class</h2>
    <p>Remove this class's ${esc(un.short)} results from this computer, for example at the end of the course.</p>
    <button class="ghost" id="clr">Delete ${esc(un.short)} results for ${esc(code)}</button></section>`;
  document.getElementById("bunit").onchange = e => viewBoard(code, null, e.target.value);
  document.getElementById("mode").onclick = () => { save("boardMode", mode === "best" ? "all" : "best"); viewBoard(code, null, un.id); };
  document.getElementById("home").onclick = () => viewHome();
  if (rows.length) document.getElementById("lbPdf").onclick = () => saveFile("Unit" + un.id + "_leaderboard_" + code + ".pdf", boardPdf(code, cls, ranked, mode, avg, loAvg, un), document.getElementById("lbMsg"));
  document.getElementById("doImp").onclick = () => {
    const parts = document.getElementById("imp").value.split(/\s+/).filter(Boolean);
    const store = load("results", []); let add = 0, dup = 0, bad = 0, other = 0;
    parts.forEach(p => { const r = decodeResult(p); if (!r) { bad++; return; } if (r.c !== code) { other++; return; }
      if (store.some(x => x.id === r.id)) { dup++; return; } store.push(r); add++; });
    save("results", store);
    const msg = [add + " added", dup ? dup + " already here" : "", other ? other + " for a different class" : "", bad ? bad + " not recognised (check the whole code was copied)" : ""].filter(Boolean).join(", ") + ".";
    viewBoard(code, msg, un.id);
  };
  document.getElementById("clr").onclick = async () => {
    if (!(await ask("Delete class results?", `<p>All ${esc(un.short)} results for ${esc(code)} on this computer will be deleted. Students' own copies and PDFs are not affected.</p>`, [{t:"Delete", v:1}, {t:"Cancel", v:0, ghost:1}]))) return;
    save("results", load("results", []).filter(r => !(canon(r.c) === code && (r.u || "301") === un.id))); viewBoard(code, "Results for this class have been deleted.", un.id);
  };
}

/* ================= PDF (built in the browser, no external library) ================= */
const HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const WIN = {"‘":145,"’":146,"“":147,"”":148,"•":149,"\u2013":45,"\u2014":45,"−":45,"…":133,"€":128,"·":183};
const GREEK = {"μ":"mu ","ρ":"rho","α":"alpha","Δ":"delta ","θ":"theta","π":"pi","√":"sqrt","Ω":" ohm","≈":"approx.","≤":"<=","≥":">=","→":"->","₂":"2","₁":"1"};
function winText(s) {
  s = String(s).replace(/[⁻⁰¹²³⁴-⁹]+/g, m => "^" + m.replace(/⁻/g, "-").replace(/[⁰¹²³⁴-⁹]/g, c => ({"⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9"}[c])));
  let o = ""; for (const ch of s) { const c = ch.codePointAt(0); if (WIN[ch]) o += String.fromCharCode(WIN[ch]); else if (GREEK[ch]) o += GREEK[ch]; else if (c < 256) o += ch; else o += "?"; } return o;
}
function cw(c, bold) { const k = c.charCodeAt(0); const w = k >= 32 && k <= 126 ? HW[k - 32] : 556; return bold ? w * 1.07 : w; }
class Pdf {
  constructor() { this.W = 595.28; this.H = 841.89; this.M = 50; this.pages = []; this.add(); }
  add() { this.cur = []; this.pages.push(this.cur); this.y = this.H - 56; }
  tw(s, size, bold) { let w = 0; for (const c of s) w += cw(c, bold); return w * size / 1000; }
  need(h) { if (this.y - h < 60) this.add(); }
  txt(s, x, y, size, bold, rgb) { const e = s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)"); this.cur.push((rgb ? rgb.join(" ") + " rg " : "") + `BT /${bold ? "F2" : "F1"} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${e}) Tj ET` + (rgb ? " 0 g" : "")); }
  wrap(s, size, bold, max) {
    const out = []; let line = "";
    winText(s).split(/\s+/).filter(Boolean).forEach(w => {
      while (this.tw(w, size, bold) > max) { let i = w.length; while (i > 1 && this.tw(w.slice(0, i), size, bold) > max) i--; if (line) { out.push(line); line = ""; } out.push(w.slice(0, i)); w = w.slice(i); }
      const t = line ? line + " " + w : w; if (this.tw(t, size, bold) > max && line) { out.push(line); line = w; } else line = t; });
    if (line) out.push(line); return out;
  }
  p(s, o = {}) { const size = o.size || 10, bold = !!o.bold, ind = o.ind || 0, lh = size * 1.38;
    const lines = this.wrap(s, size, bold, this.W - 2 * this.M - ind);
    lines.forEach((l, i) => { this.need(lh); if (i === 0 && o.bullet) this.txt(String.fromCharCode(149), this.M + ind - 9, this.y - size, size, false); this.txt(l, this.M + ind, this.y - size, size, bold, o.rgb); this.y -= lh; });
    this.y -= (o.after == null ? 4 : o.after); }
  h(s, size) { this.need(size * 3); this.y -= size * 0.6; this.p(s, {size, bold:true, after:6}); }
  rule() { this.need(8); this.cur.push(`0.75 G 0.6 w ${this.M} ${this.y.toFixed(2)} m ${(this.W - this.M).toFixed(2)} ${this.y.toFixed(2)} l S 0 G`); this.y -= 8; }
  bar(frac, rgb) { this.need(10); const w = this.W - 2 * this.M; this.cur.push(`0.88 g ${this.M} ${(this.y - 6).toFixed(2)} ${w.toFixed(2)} 6 re f ${rgb ? rgb.join(" ") + " rg" : "0.1 g"} ${this.M} ${(this.y - 6).toFixed(2)} ${(w * frac).toFixed(2)} 6 re f 0 g`); this.y -= 14; }
  cells(cols, vals, size, bold, colors) { this.need(size * 1.6); vals.forEach((v, i) => { const s = winText(v); const c = cols[i];
      let fit = s; while (fit.length > 1 && this.tw(fit, size, bold) > c.w - 4) fit = fit.slice(0, -1);
      const x = c.r ? c.x + c.w - this.tw(fit, size, bold) - 4 : c.x; this.txt(fit, x, this.y - size, size, bold || !!(colors && colors[i]), colors && colors[i]); }); this.y -= size * 1.6; }
  kv(rows) { rows.forEach(([k, v, col]) => { this.need(15); this.txt(winText(k), this.M, this.y - 10, 10, true); const ls = this.wrap(v, 10, !!col, this.W - 2 * this.M - 120); ls.forEach(l => { this.need(14); this.txt(l, this.M + 120, this.y - 10, 10, !!col, col); this.y -= 14; }); }); }
  out(footer) {
    const n = this.pages.length, objs = [];
    objs.push("<< /Type /Catalog /Pages 2 0 R >>");
    objs.push(`<< /Type /Pages /Kids [${this.pages.map((_, i) => (5 + 2 * i) + " 0 R").join(" ")}] /Count ${n} >>`);
    objs.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    objs.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    this.pages.forEach((pg, i) => {
      const f = winText(footer + "   Page " + (i + 1) + " of " + n).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
      const content = pg.join("\n") + `\n0.4 g BT /F1 8 Tf ${this.M} 30 Td (${f}) Tj ET 0 g`;
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`);
      objs.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });
    let s = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; const off = [];
    objs.forEach((o, i) => { off.push(s.length); s += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    const x = s.length;
    s += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n" + off.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
    s += "trailer\n<< /Size " + (objs.length + 1) + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF\n";
    const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b;
  }
}
const FOOT = "TEC practice tests. Independent resource, not produced or endorsed by City & Guilds.";
function reviewPdf(d, run) {
  d.h("Answer review", 13);
  run.qs.forEach((q, i) => {
    const a = run.ans[i], ok = a === q.k; d.need(70);
    d.p("Question " + (i + 1) + "  |  Outcome " + q.lo + ", AC " + q.ac + "  |  " + LV[q.L || 2] + "  |  " + (ok ? "Correct" : a < 0 ? "Not answered" : "Incorrect"), {size:9, bold:true, after:1, rgb:ok ? BANDS[0].rgb : BANDS[3].rgb});
    d.p(q.stem, {size:10, after:2});
    if (!ok && a >= 0) d.p("Your answer: " + LETTERS[a] + ". " + q.opts[a], {size:9.5, ind:12, after:1});
    d.p("Correct answer: " + LETTERS[q.k] + ". " + q.opts[q.k], {size:9.5, ind:12, bold:!ok, after:1});
    d.p("Why: " + explain(q), {size:9, ind:12, after:8});
  });
}
function resultPdf(done) {
  const {run, rec} = done, A = analysis(done), un = A.un, d = new Pdf(), cls = load("classes", {})[canon(rec.c)], col = bandOf(A.p).rgb;
  d.p(un.title, {size:18, bold:true, after:2});
  d.p("Mock test report: City & Guilds 2850 Level 3, unit " + un.id, {size:11, after:10});
  d.rule();
  d.kv([["Name", rec.n], ["Class code", rec.c ? rec.c + (cls && cls.name ? " (" + cls.name + ")" : "") : "None (individual practice)"], ["Date", fmtDate(rec.ts)],
   ["Score", rec.s + " out of " + rec.t + " (" + A.p + "%)", col], ["Result band", band(A.p), col], ["Time taken", fmtTime(rec.d) + " of " + un.mins + ":00" + (done.timedOut ? " (time ran out)" : "")]]);
  d.p(BAND_NOTE, {size:8.5, after:4});
  d.p(recText(A.R) + (A.R.list.length ? " Outcome practice gives every topic in the outcome twice, with feedback after each question." : ""), {size:10, bold:true, after:4, rgb:A.R.level === "rec" ? BANDS[3].rgb : null});
  d.h("Performance by learning outcome", 13);
  A.los.forEach(l => { d.p("Outcome " + l.n + ": " + l.t + "   " + l.got + "/" + l.q + " (" + l.p + "%, " + band(l.p) + ")", {size:10, after:2}); d.bar(l.p / 100, bandOf(l.p).rgb); });
  d.h("Where to improve", 13);
  if (!A.wrong.length) d.p("Full marks. Try again to meet different versions of the same topics.");
  else {
    d.p("Focus first on Outcome " + A.order[0].n + " (" + A.order[0].p + "%)" + (A.order[1].p < 80 ? " and then Outcome " + A.order[1].n + " (" + A.order[1].p + "%)." : "."));
    A.weakTopics.forEach(t => d.p(t.topic + " (AC " + t.ac + "). " + t.tip, {ind:12, bullet:true, after:3}));
  }
  d.h("Exam technique", 13);
  un.tips.forEach(t => d.p(t, {ind:12, bullet:true, after:3}));
  reviewPdf(d, run);
  if (rec.c) { d.h("Result code for your tutor", 13); d.p("Your tutor can paste this into the class leaderboard.", {size:9.5}); d.p(encodeResult(rec), {size:8.5}); }
  return d.out(FOOT);
}
function practicePdf(done) {
  const {run, rec} = done, A = practiceAnalysis(done), un = A.un, d = new Pdf(), L = un.LOS[rec.lo - 1], col = bandOf(A.p).rgb;
  d.p(un.title, {size:18, bold:true, after:2});
  d.p("Outcome " + rec.lo + " practice report (" + LV[A.lvl] + " level): " + L.t, {size:11, after:10});
  d.rule();
  d.kv([["Name", rec.n], ["Date", fmtDate(rec.ts)], ["Level", LV[A.lvl] + ": " + LV_NOTE[A.lvl]], ["Score", rec.s + " out of " + rec.t + " (" + A.p + "%)", col], ["Result band", band(A.p), col],
   ["Topics fully correct", A.topics.filter(t => t.got === t.of).length + " of " + A.topics.length], ["Time taken", fmtTime(rec.d)]]);
  d.p(BAND_NOTE, {size:8.5, after:4});
  d.p(A.next, {size:10, bold:true, after:4});
  if (A.hist.length) { d.h("Progress on this outcome", 13); [rec].concat(A.hist).forEach((h, i) => d.p((i ? "" : "This attempt: ") + LV[h.lvl || 0] + ", " + fmtDate(h.ts) + "   " + h.s + "/" + h.t + " (" + pct(h.s, h.t) + "%, " + band(pct(h.s, h.t)) + ")", {size:10, after:2, rgb:bandOf(pct(h.s, h.t)).rgb})); }
  d.h("Topic by topic", 13);
  A.topics.forEach(t => { d.p(t.c.topic + " (AC " + t.c.ac + "): " + t.got + "/" + t.of, {size:10, bold:true, after:1, rgb:bandOf(pct(t.got, t.of)).rgb}); if (t.got < t.of) d.p(t.c.tip, {size:9.5, ind:12, after:4}); else d.y -= 3; });
  reviewPdf(d, run);
  return d.out(FOOT);
}
function boardPdf(code, cls, ranked, mode, avg, loAvg, un) {
  const d = new Pdf();
  d.p(un.short + " practice test: class leaderboard", {size:18, bold:true, after:2});
  d.p(un.title + ". Class " + code + (cls && cls.name ? " (" + cls.name + ")" : "") + ".  " + (mode === "best" ? "Best attempt per student" : "All attempts") + ".  Printed " + fmtDate(Date.now()) + ".", {size:10, after:4});
  d.p("Class average " + avg + "% (" + band(avg) + ").  " + un.LOS.map((l, i) => "Outcome " + l.n + ": " + loAvg[i] + "%").join(".  ") + ".", {size:10, after:8});
  d.rule();
  const M = d.M, cols = [{x:M, w:26, r:1}, {x:M + 30, w:118}, {x:M + 150, w:40, r:1}, {x:M + 192, w:32, r:1}, {x:M + 228, w:58}, {x:M + 286, w:30, r:1}, {x:M + 318, w:30, r:1}, {x:M + 350, w:30, r:1}, {x:M + 382, w:30, r:1}, {x:M + 414, w:36, r:1}, {x:M + 452, w:43}];
  const head = () => { d.cells(cols, ["#", "Name", "Score", "%", "Band", "LO1", "LO2", "LO3", "LO4", "Time", "Date"], 9, true); d.rule(); };
  head();
  ranked.forEach(r => { if (d.y < 80) { d.add(); head(); }
    const P = pct(r.s, r.t), lp = un.LOS.map((l, i) => pct(r.lo[i], l.q));
    d.cells(cols, [String(r.rank), r.n, r.s + "/" + r.t, P + "%", band(P)].concat(lp.map(x => x + "%"), [fmtTime(r.d), new Date(r.ts).toLocaleDateString("en-GB", {day:"2-digit", month:"2-digit", year:"2-digit"})]), 9, false,
      [null, null, null, bandOf(P).rgb, bandOf(P).rgb].concat(lp.map(x => bandOf(x).rgb), [null, null])); });
  d.y -= 6; d.p("Ranked by score, then by shortest time. " + BAND_NOTE, {size:8.5});
  return d.out(FOOT);
}

/* ---------- start ---------- */
(function init() {
  const last = load("last", null), run = load("run", null);
  if (run) viewHome(); else if (last && last.rec) (last.practice ? viewPractice(last) : viewResults(last)); else viewHome();
})();
