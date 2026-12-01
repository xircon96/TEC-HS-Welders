/* ===== Unit 301 practice test app ===== */
const TEST_SECONDS = 60 * 60;          // C&G test spec: 1 hour
const TOTAL_Q = 40;                    // C&G test spec: 40 questions
const PFX = "u301.";
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const app = document.getElementById("app");

/* ---------- storage (this browser only) ---------- */
const mem = {};
function load(k, d) { try { const v = localStorage.getItem(PFX + k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } }
function save(k, v) { mem[k] = v; try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} }
function drop(k) { delete mem[k]; try { localStorage.removeItem(PFX + k); } catch (e) {} }

/* ---------- helpers ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function rnd() { try { return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; } catch (e) { return Math.random(); } }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function fmtTime(s) { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return m + ":" + String(r).padStart(2, "0"); }
function fmtDate(ts) { return new Date(ts).toLocaleString("en-GB", {day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit"}); }
function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
const BANDS = [
  {min:80, n:"Distinction", c:"#15803d", fg:"#fff", rgb:[0.082, 0.502, 0.239]},
  {min:70, n:"Merit",       c:"#1d4ed8", fg:"#fff", rgb:[0.114, 0.306, 0.847]},
  {min:60, n:"Pass",        c:"#f59e0b", fg:"#111", rgb:[0.851, 0.533, 0.024]},
  {min:0,  n:"Fail",        c:"#c62828", fg:"#fff", rgb:[0.776, 0.157, 0.157]}];
function bandOf(p) { return BANDS.find(b => p >= b.min); }
function band(p) { return bandOf(p).n; }
function pill(p, text) { const b = bandOf(p); return `<span class="pill" style="background:${b.c};color:${b.fg}">${text == null ? b.n : text}</span>`; }
const BAND_NOTE = "Bands: Distinction 80% and above, Merit 70 to 79%, Pass 60 to 69%, Fail below 60%. These are practice bands set for this course, not City & Guilds grades.";
function cleanName(s) { return s.replace(/\s+/g, " ").trim(); }
const LETTERS = ["A", "B", "C", "D"];

/* ---------- class codes: U301-XXXXXX (5 random + 1 check) ---------- */
function checkChar(body) { let s = 0; for (let i = 0; i < body.length; i++) s += (ALPHA.indexOf(body[i]) + 1) * (i + 3); return ALPHA[s % ALPHA.length]; }
function newClassCode() { let b = ""; for (let i = 0; i < 5; i++) b += pick(ALPHA.split("")); return "U301-" + b + checkChar(b); }
function normCode(s) { s = (s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (s.startsWith("U301")) s = s.slice(4); return s ? "U301-" + s : ""; }
function validCode(c) { const m = /^U301-([A-Z0-9]{5})([A-Z0-9])$/.exec(c); return !!m && [...m[1]].every(ch => ALPHA.includes(ch)) && checkChar(m[1]) === m[2]; }

/* ---------- result codes (to pass results to the tutor without any server) ---------- */
function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
function b64u(str) { const bytes = new TextEncoder().encode(str); let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function unb64u(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); }
function encodeResult(r) { const p = b64u(JSON.stringify([1, r.id, r.n, r.c, r.s, r.t, r.d, r.ts, r.lo])); return "R301." + p + "." + fnv("u301|" + p); }
function decodeResult(code) {
  const m = /^R301\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/.exec(code.trim()); if (!m || fnv("u301|" + m[1]) !== m[2]) return null;
  try { const a = JSON.parse(unb64u(m[1])); if (a[0] !== 1) return null;
    const r = {id:a[1], n:a[2], c:a[3], s:a[4], t:a[5], d:a[6], ts:a[7], lo:a[8]};
    if (typeof r.n !== "string" || !Array.isArray(r.lo) || r.lo.length !== 4 || !(r.s >= 0 && r.s <= r.t)) return null; return r;
  } catch (e) { return null; }
}

/* ---------- building a test ---------- */
function buildRun(name, code) {
  const seen = load("seen", {});
  const qs = BANK.map(c => {
    const all = c.v.map((_, i) => i);
    let pool = all.filter(i => !(seen[c.id] || []).includes(i)); if (!pool.length) pool = all;
    const vi = pick(pool), v = c.v[vi];
    const ans = pick(v.a);
    const opts = shuffle([ans].concat(shuffle(v.d).slice(0, 3)));
    seen[c.id] = (seen[c.id] || []).concat(vi).slice(-(c.v.length - 1));
    return {cid:c.id, lo:c.lo, ac:c.ac, topic:c.topic, vi, stem:pick(v.s), opts, k:opts.indexOf(ans)};
  });
  save("seen", seen);
  const run = {id:Date.now().toString(36) + Math.floor(rnd() * 1e6).toString(36), name, code, start:Date.now(), qs:shuffle(qs), ans:Array(TOTAL_Q).fill(-1), flag:Array(TOTAL_Q).fill(false), cur:0};
  save("run", run); return run;
}
const byId = Object.fromEntries(BANK.map(c => [c.id, c]));
function explain(q) { return byId[q.cid].v[q.vi].e; }

/* ---------- downloads: Claude page capability when hosted, normal download otherwise ---------- */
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

/* ---------- modal (built in, because browser dialogs are blocked in some views) ---------- */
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

/* ================= HOME ================= */
let timerId = null;
function viewHome(msg) {
  clearInterval(timerId); window.scrollTo(0, 0);
  const run = load("run", null);
  const resume = run && Date.now() - run.start < TEST_SECONDS * 1000 ? run : null;
  if (run && !resume) { finish(run, true); return; }
  const last = load("lastName", ""), lastCode = load("lastCode", "");
  app.innerHTML = `
  <section class="card">
    <h1>Practice test</h1>
    <p class="lead">40 multiple-choice questions in 60 minutes, spread across the four learning outcomes in the same proportions as the City &amp; Guilds unit 301 test specification. Every attempt covers the same 40 topics, but the questions are drawn from several versions of each, reworded and shuffled, so no two tests are the same.</p>
    <div class="facts">${LOS.map(l => `<div><b>${l.q}</b><span>Outcome ${l.n}: ${esc(l.t)}</span></div>`).join("")}</div>
    ${resume ? `<div class="card" style="margin-top:18px;background:var(--soft)"><b>Test in progress for ${esc(resume.name)}.</b> ${fmtTime(TEST_SECONDS - (Date.now() - resume.start) / 1000)} left.<div class="row"><button id="resume">Resume test</button><button class="ghost" id="abandon">Abandon it</button></div></div>` : ""}
    <form id="startForm" autocomplete="off" novalidate>
      <label for="nm">Your full name</label>
      <input type="text" id="nm" maxlength="40" value="${esc(last)}">
      <label for="cc">Class code (from your tutor)</label>
      <input type="text" id="cc" maxlength="14" placeholder="U301-XXXXXX" value="${esc(lastCode)}">
      <div class="hint">Leave blank to practise on your own. With a code, your result can go on the class leaderboard.</div>
      <div class="row"><button type="submit">Start test</button></div>
      <p class="msg ${msg ? "err" : ""}" id="startMsg">${msg ? esc(msg) : ""}</p>
    </form>
  </section>
  <div class="grid2">
    <section class="card"><h2>Class leaderboard</h2>
      <p>See class rankings and add result codes from students who used other computers.</p>
      <form id="boardForm" novalidate><label for="bc">Class code</label><input type="text" id="bc" maxlength="14" placeholder="U301-XXXXXX" value="${esc(lastCode)}">
      <div class="row"><button type="submit">Open leaderboard</button></div><p class="msg" id="boardMsg"></p></form></section>
    <section class="card"><h2>Tutors: create a class code</h2>
      <p>Give the code to your group. Students enter it with their name.</p>
      <form id="classForm" novalidate><label for="cn">Class name (optional, kept on this computer)</label><input type="text" id="cn" maxlength="50" placeholder="Fabrication and Welding, Group B">
      <div class="row"><button type="submit">Create class code</button></div></form><div id="newCode"></div></section>
  </div>
  <section class="card"><h2>Privacy</h2>
    <p>Everything stays in this browser on this computer: names, answers, results and leaderboards. Nothing is uploaded. Results move between computers only when someone copies a result code or saves a PDF.</p>
    <button class="ghost" id="wipe">Clear all data on this computer</button><p class="msg" id="wipeMsg"></p></section>`;

  if (resume) {
    document.getElementById("resume").onclick = () => viewTest(resume);
    document.getElementById("abandon").onclick = async () => { if (await ask("Abandon this test?", "<p>The answers so far will be deleted and no result will be saved.</p>", [{t:"Abandon", v:1}, {t:"Keep it", v:0, ghost:1}])) { drop("run"); viewHome(); } };
  }
  document.getElementById("startForm").onsubmit = e => {
    e.preventDefault();
    const name = cleanName(document.getElementById("nm").value);
    const raw = document.getElementById("cc").value.trim(), code = normCode(raw);
    const m = document.getElementById("startMsg"); m.className = "msg err";
    if (name.length < 2) { m.textContent = "Enter your full name (at least 2 characters)."; return; }
    if (!/^[\p{L}][\p{L} .'\-]*$/u.test(name)) { m.textContent = "Use letters, spaces, hyphens and apostrophes only in your name."; return; }
    if (raw && !validCode(code)) { m.textContent = "That class code is not valid. Check it with your tutor, or leave it blank."; return; }
    if (resume) { m.textContent = "Resume or abandon the test in progress first."; return; }
    save("lastName", name); save("lastCode", code);
    viewTest(buildRun(name, code));
  };
  document.getElementById("boardForm").onsubmit = e => {
    e.preventDefault(); const code = normCode(document.getElementById("bc").value);
    if (!validCode(code)) { const m = document.getElementById("boardMsg"); m.className = "msg err"; m.textContent = "Enter a valid class code, for example U301-K7QX4M."; return; }
    viewBoard(code);
  };
  document.getElementById("classForm").onsubmit = e => {
    e.preventDefault(); const code = newClassCode(), nm = cleanName(document.getElementById("cn").value);
    const cls = load("classes", {}); cls[code] = {name:nm, ts:Date.now()}; save("classes", cls);
    document.getElementById("newCode").innerHTML = `<p class="code">${code}</p><p class="hint">${nm ? esc(nm) + ". " : ""}Write this on the board. Codes include a check letter, so mistyped codes are rejected.</p><div class="row"><button class="ghost" id="goBoard">Open its leaderboard</button></div>`;
    document.getElementById("goBoard").onclick = () => viewBoard(code);
  };
  document.getElementById("wipe").onclick = async () => {
    if (!(await ask("Clear all data?", "<p>This deletes every result, leaderboard, class code and test in progress stored in this browser. It cannot be undone.</p>", [{t:"Delete everything", v:1}, {t:"Cancel", v:0, ghost:1}]))) return;
    ["run", "seen", "results", "classes", "lastName", "lastCode", "last"].forEach(drop);
    viewHome(); const w = document.getElementById("wipeMsg"); if (w) { w.className = "msg ok"; w.textContent = "All data on this computer has been cleared."; }
  };
}

/* ================= TEST ================= */
let RUN = null;
function viewTest(run) {
  RUN = run; window.scrollTo(0, 0);
  app.innerHTML = `
  <div class="bar"><span><b>${esc(run.name)}</b>${run.code ? " &middot; " + esc(run.code) : ""}</span><span>Time left <span class="timer" id="tm" aria-live="off"></span></span></div>
  <div id="qbox"></div>
  <div class="ctrl"><button class="ghost" id="prev">Previous</button><button class="ghost" id="flag"></button><span class="sp"></span><button id="next">Next</button></div>
  <section class="card"><h2>Questions</h2>
    <div class="legend"><span><i class="a"></i>Answered</span><span><i></i>Not answered</span><span><i class="f"></i>Flagged for review</span></div>
    <div class="nav" id="nav"></div>
    <p class="keys">Keyboard: 1 to 4 or A to D choose an answer, arrow keys move, F flags.</p>
    <div class="row"><button id="finish">Finish and submit</button><span class="hint" id="cnt"></span></div>
  </section>`;
  document.getElementById("prev").onclick = () => go(RUN.cur - 1);
  document.getElementById("next").onclick = () => go(RUN.cur + 1);
  document.getElementById("flag").onclick = () => { RUN.flag[RUN.cur] = !RUN.flag[RUN.cur]; save("run", RUN); drawQ(); };
  document.getElementById("finish").onclick = confirmFinish;
  tick(); clearInterval(timerId); timerId = setInterval(tick, 1000);
  drawQ();
}
function left() { return TEST_SECONDS - (Date.now() - RUN.start) / 1000; }
function tick() {
  const t = document.getElementById("tm"); if (!t || !RUN) { clearInterval(timerId); return; }
  const l = left(); t.textContent = fmtTime(l); t.classList.toggle("low", l <= 300);
  if (l <= 0) { clearInterval(timerId); finish(RUN, true); }
}
function go(i) { if (i < 0 || i >= TOTAL_Q) return; RUN.cur = i; save("run", RUN); drawQ(); document.getElementById("qbox").scrollIntoView({block:"nearest"}); }
function drawQ() {
  const q = RUN.qs[RUN.cur], a = RUN.ans[RUN.cur];
  document.getElementById("qbox").innerHTML = `
    <div class="qnum">Question ${RUN.cur + 1} of ${TOTAL_Q}</div>
    <p class="stem" id="stem">${esc(q.stem)}</p>
    <div class="opts" role="radiogroup" aria-labelledby="stem">${q.opts.map((o, i) =>
      `<button class="opt" role="radio" aria-checked="${a === i}" data-i="${i}"><span class="l">${LETTERS[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
  document.querySelectorAll(".opt").forEach(b => b.onclick = () => choose(+b.dataset.i));
  document.getElementById("prev").disabled = RUN.cur === 0;
  const nx = document.getElementById("next"); nx.textContent = RUN.cur === TOTAL_Q - 1 ? "Review and finish" : "Next";
  nx.onclick = RUN.cur === TOTAL_Q - 1 ? confirmFinish : () => go(RUN.cur + 1);
  document.getElementById("flag").textContent = RUN.flag[RUN.cur] ? "Remove flag" : "Flag for review";
  document.getElementById("nav").innerHTML = RUN.qs.map((_, i) =>
    `<button data-i="${i}" class="${RUN.ans[i] >= 0 ? "ans" : ""} ${RUN.flag[i] ? "flg" : ""} ${i === RUN.cur ? "cur" : ""}" aria-label="Question ${i + 1}${RUN.ans[i] >= 0 ? ", answered" : ", not answered"}${RUN.flag[i] ? ", flagged" : ""}">${i + 1}</button>`).join("");
  document.querySelectorAll("#nav button").forEach(b => b.onclick = () => go(+b.dataset.i));
  const n = RUN.ans.filter(x => x >= 0).length;
  document.getElementById("cnt").textContent = n + " of " + TOTAL_Q + " answered";
}
function choose(i) { RUN.ans[RUN.cur] = i; save("run", RUN); drawQ(); }
async function confirmFinish() {
  const un = RUN.ans.filter(x => x < 0).length, fl = RUN.flag.filter(Boolean).length;
  const ok = await ask("Submit your test?", `<p>${TOTAL_Q - un} of ${TOTAL_Q} answered.${un ? ` <b>${un} not answered.</b> An unanswered question scores zero, so it is worth choosing your best option.` : ""}${fl ? ` ${fl} flagged for review.` : ""}</p><p>Time left: ${fmtTime(left())}. You cannot change answers after submitting.</p>`,
    [{t:"Submit test", v:1}, {t:"Go back", v:0, ghost:1}]);
  if (ok) finish(RUN, false);
}
document.addEventListener("keydown", e => {
  if (!RUN || !document.getElementById("qbox") || document.getElementById("modal").classList.contains("on")) return;
  if (e.target.matches("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), m = {"1":0,"2":1,"3":2,"4":3,a:0,b:1,c:2,d:3};
  if (k in m) { choose(m[k]); e.preventDefault(); }
  else if (k === "arrowright") { go(RUN.cur + 1); e.preventDefault(); }
  else if (k === "arrowleft") { go(RUN.cur - 1); e.preventDefault(); }
  else if (k === "f") { RUN.flag[RUN.cur] = !RUN.flag[RUN.cur]; save("run", RUN); drawQ(); }
});

/* ================= RESULTS ================= */
function score(run) {
  const lo = [0, 0, 0, 0]; let s = 0;
  run.qs.forEach((q, i) => { if (run.ans[i] === q.k) { s++; lo[q.lo - 1]++; } });
  return {s, lo};
}
function finish(run, timedOut) {
  clearInterval(timerId);
  const {s, lo} = score(run);
  const d = Math.min(TEST_SECONDS, Math.round((Date.now() - run.start) / 1000));
  const rec = {id:run.id, n:run.name, c:run.code, s, t:TOTAL_Q, d, ts:Date.now(), lo};
  const all = load("results", []); if (!all.some(r => r.id === rec.id)) { all.push(rec); save("results", all); }
  drop("run"); RUN = null;
  const done = {run, rec, timedOut};
  save("last", done);
  viewResults(done);
}
function analysis(done) {
  const {run, rec} = done;
  const los = LOS.map((l, i) => ({...l, got:rec.lo[i], p:pct(rec.lo[i], l.q)}));
  const wrong = run.qs.map((q, i) => ({q, i, a:run.ans[i]})).filter(x => x.a !== x.q.k);
  const weakTopics = []; const seenT = new Set();
  wrong.slice().sort((x, y) => x.q.lo - y.q.lo || x.q.ac.localeCompare(y.q.ac, undefined, {numeric:true})).forEach(x => {
    if (!seenT.has(x.q.cid)) { seenT.add(x.q.cid); weakTopics.push(byId[x.q.cid]); } });
  const order = los.slice().sort((a, b) => a.p - b.p);
  return {los, wrong, weakTopics, order, p:pct(rec.s, rec.t)};
}
const EXAM_TIPS = [
  "You have 60 minutes for 40 questions, which is 90 seconds each. If a question takes longer, flag it and come back.",
  "Read every word of the question. Watch for NOT, FIRST, MOST and BEST, which change what is being asked.",
  "Cover the options, decide your answer, then look for it. Rule out options you know are wrong before choosing.",
  "Learn the numbers that are easy to examine: 80, 85 and 87 dB(A); 15 days for over-seven-day RIDDOR reports; 21 days for improvement notices; 6 and 12 months for LOLER examinations.",
  "Link every regulation to its hazard, and every sign shape and colour to its meaning. Many questions test exactly that link.",
  "Never leave a question blank. A blank scores the same as a wrong answer."
];
function viewResults(done) {
  window.scrollTo(0, 0);
  const {run, rec, timedOut} = done, A = analysis(done);
  const cls = load("classes", {})[rec.c];
  const code = encodeResult(rec);
  const strong = A.los.filter(l => l.p >= 80).map(l => "Outcome " + l.n);
  app.innerHTML = `
  <section class="card">
    ${timedOut ? `<p class="badge">Time ran out: your answers were submitted automatically</p>` : ""}
    <h1>${esc(rec.n)}: ${rec.s} out of ${rec.t}</h1>
    <div class="facts">
      <div style="border-color:${bandOf(A.p).c}"><b style="color:${bandOf(A.p).c === "#f59e0b" ? "#b45309" : bandOf(A.p).c}">${A.p}%</b><span>Score</span></div>
      <div style="border-color:${bandOf(A.p).c}"><b>${pill(A.p)}</b><span>Result band</span></div>
      <div><b>${fmtTime(rec.d)}</b><span>Time taken (of 60:00)</span></div>
      <div><b>${rec.c ? esc(rec.c) : "None"}</b><span>${cls && cls.name ? esc(cls.name) : "Class code"}</span></div>
    </div>
    <p class="hint">${esc(BAND_NOTE)}</p>
    <div class="row"><button id="pdf">Download results PDF</button><button class="ghost" id="again">Take another test</button>${rec.c ? `<button class="ghost" id="lb">Class leaderboard</button>` : ""}<button class="ghost" id="home">Home</button></div>
    <p class="msg" id="pdfMsg"></p>
  </section>
  <section class="card"><h2>Performance by learning outcome</h2>
    ${A.los.map(l => `<div class="lorow"><span>Outcome ${l.n}: ${esc(l.t)}</span><span class="num">${l.got} / ${l.q}</span><span class="num">${pill(l.p, l.p + "%")}</span><div class="meter" aria-hidden="true"><i style="width:${l.p}%;background:${bandOf(l.p).c}"></i></div></div>`).join("")}
  </section>
  <section class="card"><h2>Where to improve</h2>
    ${A.wrong.length === 0 ? "<p>Full marks. Try again to meet different versions of the same topics.</p>" : `
    <p>Focus first on <b>Outcome ${A.order[0].n}</b> (${A.order[0].p}%)${A.order[1].p < 80 ? ` and then <b>Outcome ${A.order[1].n}</b> (${A.order[1].p}%)` : ""}.${strong.length ? " Strongest: " + strong.join(", ") + "." : ""}</p>
    <h3>Revision tips for the ${A.weakTopics.length} topic${A.weakTopics.length > 1 ? "s" : ""} you dropped marks on</h3>
    <ul class="tips">${A.weakTopics.map(t => `<li><b>${esc(t.topic)}</b> (AC ${t.ac}). ${esc(t.tip)}</li>`).join("")}</ul>`}
    <h3>Exam technique</h3>
    <ul class="tips">${EXAM_TIPS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
  </section>
  <section class="card"><h2>Result code for your tutor</h2>
    <p>${rec.c ? "This result is already on this computer's leaderboard for " + esc(rec.c) + ". If your tutor uses a different computer, copy this code and send it to them." : "You practised without a class code, so this result is not on a class leaderboard."}</p>
    ${rec.c ? `<textarea id="rcode" readonly aria-label="Result code">${esc(code)}</textarea><div class="row"><button class="ghost" id="copy">Copy result code</button></div><p class="msg" id="copyMsg"></p>` : ""}
  </section>
  <section class="card"><h2>Answer review</h2>
    <div class="row" style="margin-top:0"><button class="ghost" id="fWrong">Show incorrect only (${A.wrong.length})</button><button class="ghost" id="fAll">Show all 40</button></div>
    <div id="rev"></div>
  </section>`;
  const drawRev = onlyWrong => {
    document.getElementById("rev").innerHTML = run.qs.map((q, i) => {
      const a = run.ans[i], ok = a === q.k; if (onlyWrong && ok) return "";
      return `<div class="rev"><div class="tag">Question ${i + 1} &middot; Outcome ${q.lo}, AC ${q.ac} &middot; ${esc(q.topic)}</div>
        <p class="st">${esc(q.stem)}</p>
        <p><span class="${ok ? "ok" : "no"}">${ok ? "Correct" : a < 0 ? "Not answered" : "Incorrect"}</span>${a >= 0 && !ok ? `. Your answer: ${LETTERS[a]}. ${esc(q.opts[a])}` : ""}</p>
        <p>Correct answer: <b>${LETTERS[q.k]}. ${esc(q.opts[q.k])}</b></p>
        <p class="hint">Why: ${esc(explain(q))}</p></div>`;
    }).join("") || "<p>No incorrect answers.</p>";
  };
  drawRev(A.wrong.length > 0);
  document.getElementById("fWrong").onclick = () => drawRev(true);
  document.getElementById("fAll").onclick = () => drawRev(false);
  document.getElementById("pdf").onclick = () => saveFile("Unit301_" + rec.n.replace(/[^\p{L}0-9]+/gu, "_") + "_" + new Date(rec.ts).toISOString().slice(0, 10) + ".pdf", resultPdf(done), document.getElementById("pdfMsg"));
  document.getElementById("again").onclick = () => { drop("last"); viewHome(); };
  document.getElementById("home").onclick = () => { drop("last"); viewHome(); };
  if (rec.c) {
    document.getElementById("lb").onclick = () => viewBoard(rec.c);
    document.getElementById("copy").onclick = async () => {
      const m = document.getElementById("copyMsg"), ta = document.getElementById("rcode");
      try { await navigator.clipboard.writeText(code); m.className = "msg ok"; m.textContent = "Copied. Paste it into a message to your tutor."; }
      catch (e) { ta.focus(); ta.select(); m.className = "msg"; m.textContent = "Copying is blocked here. The code is selected: press Ctrl+C (Cmd+C on a Mac)."; }
    };
  }
}

/* ================= LEADERBOARD ================= */
function viewBoard(code, note) {
  clearInterval(timerId); window.scrollTo(0, 0); RUN = null;
  const cls = load("classes", {})[code];
  const all = load("results", []).filter(r => r.c === code);
  const mode = load("boardMode", "best");
  let rows = all;
  if (mode === "best") { const best = {}; all.forEach(r => { const k = r.n.toLowerCase(); const b = best[k];
    if (!b || r.s > b.s || (r.s === b.s && r.d < b.d)) best[k] = r; }); rows = Object.values(best); }
  rows = rows.slice().sort((a, b) => b.s - a.s || a.d - b.d || a.ts - b.ts);
  let rank = 0, prev = null;
  const ranked = rows.map((r, i) => { if (!prev || r.s !== prev.s || r.d !== prev.d) rank = i + 1; prev = r; return {...r, rank}; });
  const avg = rows.length ? Math.round(rows.reduce((t, r) => t + pct(r.s, r.t), 0) / rows.length) : 0;
  const loAvg = LOS.map((l, i) => rows.length ? Math.round(rows.reduce((t, r) => t + pct(r.lo[i], l.q), 0) / rows.length) : 0);
  app.innerHTML = `
  <section class="card">
    <h1>Leaderboard ${esc(code)}</h1>
    ${cls && cls.name ? `<p class="lead">${esc(cls.name)}</p>` : ""}
    <div class="facts"><div><b>${rows.length}</b><span>${mode === "best" ? "Students" : "Attempts"}</span></div><div><b>${rows.length ? avg + "%" : "None"}</b><span>Class average</span></div>
      ${LOS.map((l, i) => `<div><b>${rows.length ? loAvg[i] + "%" : "None"}</b><span>Outcome ${l.n} average</span></div>`).join("")}</div>
    ${rows.length ? `<p>${BANDS.map(b => pill(b.min, b.n + ": " + rows.filter(r => bandOf(pct(r.s, r.t)) === b).length)).join(" ")}</p>` : ""}
    ${rows.length > 1 ? `<p class="hint">Weakest outcome for the class: Outcome ${loAvg.indexOf(Math.min(...loAvg)) + 1}. Ranked by score, then by shortest time.</p>` : ""}
    ${rows.length ? `<p class="hint">${esc(BAND_NOTE)}</p>` : ""}
    <div class="row"><button class="ghost" id="mode">${mode === "best" ? "Show every attempt" : "Show best attempt per student"}</button>${rows.length ? `<button class="ghost" id="lbPdf">Download leaderboard PDF</button>` : ""}<button class="ghost" id="home">Home</button></div>
    <p class="msg" id="lbMsg"></p>
    ${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th class="n">Rank</th><th>Name</th><th class="n">Score</th><th class="n">%</th><th>Band</th>${LOS.map(l => `<th class="n">LO${l.n}</th>`).join("")}<th class="n">Time</th><th class="n">Date</th></tr></thead><tbody>
      ${ranked.map(r => `<tr><td class="n">${r.rank}</td><td>${esc(r.n)}</td><td class="n">${r.s}/${r.t}</td><td class="n">${pct(r.s, r.t)}%</td><td>${pill(pct(r.s, r.t))}</td>${LOS.map((l, i) => `<td class="n">${pill(pct(r.lo[i], l.q), pct(r.lo[i], l.q) + "%")}</td>`).join("")}<td class="n">${fmtTime(r.d)}</td><td class="n">${esc(new Date(r.ts).toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"2-digit"}))}</td></tr>`).join("")}
    </tbody></table></div>` : `<p>No results for this class on this computer yet. Results appear here automatically when students finish on this computer, or you can add their result codes below.</p>`}
  </section>
  <section class="card"><h2>Add results from other computers</h2>
    <p>Ask each student to copy the result code from their results page and send it to you. Paste one or more codes here, one per line.</p>
    <textarea id="imp" aria-label="Result codes" placeholder="R301...."></textarea>
    <div class="row"><button id="doImp">Add to leaderboard</button></div><p class="msg ${note ? "ok" : ""}" id="impMsg">${note ? esc(note) : ""}</p>
  </section>
  <section class="card"><h2>Manage this class</h2>
    <p>Remove this class's results from this computer, for example at the end of the course.</p>
    <button class="ghost" id="clr">Delete results for ${esc(code)}</button></section>`;
  document.getElementById("mode").onclick = () => { save("boardMode", mode === "best" ? "all" : "best"); viewBoard(code); };
  document.getElementById("home").onclick = () => viewHome();
  if (rows.length) document.getElementById("lbPdf").onclick = () => saveFile("Unit301_leaderboard_" + code + ".pdf", boardPdf(code, cls, ranked, mode, avg, loAvg), document.getElementById("lbMsg"));
  document.getElementById("doImp").onclick = () => {
    const parts = document.getElementById("imp").value.split(/\s+/).filter(Boolean);
    const store = load("results", []); let add = 0, dup = 0, bad = 0, other = 0;
    parts.forEach(p => { const r = decodeResult(p); if (!r) { bad++; return; } if (r.c !== code) { other++; return; }
      if (store.some(x => x.id === r.id)) { dup++; return; } store.push(r); add++; });
    save("results", store);
    const msg = [add + " added", dup ? dup + " already here" : "", other ? other + " for a different class" : "", bad ? bad + " not recognised (check the whole code was copied)" : ""].filter(Boolean).join(", ") + ".";
    viewBoard(code, msg);
  };
  document.getElementById("clr").onclick = async () => {
    if (!(await ask("Delete class results?", `<p>All results for ${esc(code)} on this computer will be deleted. Students' own copies and PDFs are not affected.</p>`, [{t:"Delete", v:1}, {t:"Cancel", v:0, ghost:1}]))) return;
    save("results", load("results", []).filter(r => r.c !== code)); viewBoard(code, "Results for this class have been deleted.");
  };
}

/* ================= PDF (built in the browser, no external library) ================= */
const HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const WIN = {"\u2018":145,"\u2019":146,"\u201C":147,"\u201D":148,"\u2022":149,"\u2013":45,"\u2014":45,"\u2026":133,"\u20AC":128,"\u00B7":183};
function winText(s) { let o = ""; for (const ch of String(s)) { const c = ch.codePointAt(0); if (WIN[ch]) o += String.fromCharCode(WIN[ch]); else if (c < 256) o += ch; else o += "?"; } return o; }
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
const FOOT = "Unit 301 Engineering health and safety practice test. Independent resource, not produced or endorsed by City & Guilds.";
function resultPdf(done) {
  const {run, rec} = done, A = analysis(done), d = new Pdf(), cls = load("classes", {})[rec.c];
  d.p("Unit 301 Engineering health and safety", {size:18, bold:true, after:2});
  d.p("Practice test report: City & Guilds 2850-32 Fabrication and Welding", {size:11, after:10});
  d.rule();
  [["Name", rec.n], ["Class code", rec.c ? rec.c + (cls && cls.name ? " (" + cls.name + ")" : "") : "None (individual practice)"], ["Date", fmtDate(rec.ts)],
   ["Score", rec.s + " out of " + rec.t + " (" + A.p + "%)"], ["Result band", band(A.p)], ["Time taken", fmtTime(rec.d) + " of 60:00" + (done.timedOut ? " (time ran out)" : "")]]
   .forEach(([k, v]) => { const col = k === "Result band" || k === "Score" ? bandOf(A.p).rgb : null; d.need(15); d.txt(winText(k), d.M, d.y - 10, 10, true); const ls = d.wrap(v, 10, !!col, d.W - 2 * d.M - 110); ls.forEach(l => { d.need(14); d.txt(l, d.M + 110, d.y - 10, 10, !!col, col); d.y -= 14; }); });
  d.p(BAND_NOTE, {size:8.5, after:4});
  d.h("Performance by learning outcome", 13);
  A.los.forEach(l => { d.p("Outcome " + l.n + ": " + l.t + "   " + l.got + "/" + l.q + " (" + l.p + "%, " + band(l.p) + ")", {size:10, after:2}); d.bar(l.p / 100, bandOf(l.p).rgb); });
  d.h("Where to improve", 13);
  if (!A.wrong.length) d.p("Full marks. Try again to meet different versions of the same topics.");
  else {
    d.p("Focus first on Outcome " + A.order[0].n + " (" + A.order[0].p + "%)" + (A.order[1].p < 80 ? " and then Outcome " + A.order[1].n + " (" + A.order[1].p + "%)." : "."));
    A.weakTopics.forEach(t => d.p(t.topic + " (AC " + t.ac + "). " + t.tip, {ind:12, bullet:true, after:3}));
  }
  d.h("Exam technique", 13);
  EXAM_TIPS.forEach(t => d.p(t, {ind:12, bullet:true, after:3}));
  d.h("Answer review", 13);
  run.qs.forEach((q, i) => {
    const a = run.ans[i], ok = a === q.k; d.need(70);
    d.p("Question " + (i + 1) + "  |  Outcome " + q.lo + ", AC " + q.ac + "  |  " + (ok ? "Correct" : a < 0 ? "Not answered" : "Incorrect"), {size:9, bold:true, after:1});
    d.p(q.stem, {size:10, after:2});
    if (!ok && a >= 0) d.p("Your answer: " + LETTERS[a] + ". " + q.opts[a], {size:9.5, ind:12, after:1});
    d.p("Correct answer: " + LETTERS[q.k] + ". " + q.opts[q.k], {size:9.5, ind:12, bold:!ok, after:1});
    d.p("Why: " + explain(q), {size:9, ind:12, after:8});
  });
  if (rec.c) { d.h("Result code for your tutor", 13); d.p("Your tutor can paste this into the class leaderboard.", {size:9.5}); d.p(encodeResult(rec), {size:8.5}); }
  return d.out(FOOT);
}
function boardPdf(code, cls, ranked, mode, avg, loAvg) {
  const d = new Pdf();
  d.p("Unit 301 practice test: class leaderboard", {size:18, bold:true, after:2});
  d.p("Class " + code + (cls && cls.name ? " (" + cls.name + ")" : "") + ".  " + (mode === "best" ? "Best attempt per student" : "All attempts") + ".  Printed " + fmtDate(Date.now()) + ".", {size:10, after:4});
  d.p("Class average " + avg + "% (" + band(avg) + ").  " + LOS.map((l, i) => "Outcome " + l.n + ": " + loAvg[i] + "%").join(".  ") + ".", {size:10, after:8});
  d.rule();
  const M = d.M, cols = [{x:M, w:26, r:1}, {x:M + 30, w:118}, {x:M + 150, w:40, r:1}, {x:M + 192, w:32, r:1}, {x:M + 228, w:58}, {x:M + 286, w:30, r:1}, {x:M + 318, w:30, r:1}, {x:M + 350, w:30, r:1}, {x:M + 382, w:30, r:1}, {x:M + 414, w:36, r:1}, {x:M + 452, w:43}];
  const head = () => { d.cells(cols, ["#", "Name", "Score", "%", "Band", "LO1", "LO2", "LO3", "LO4", "Time", "Date"], 9, true); d.rule(); };
  head();
  ranked.forEach(r => { if (d.y < 80) { d.add(); head(); }
    { const P = pct(r.s, r.t), lp = LOS.map((l, i) => pct(r.lo[i], l.q));
      d.cells(cols, [String(r.rank), r.n, r.s + "/" + r.t, P + "%", band(P)].concat(lp.map(x => x + "%"), [fmtTime(r.d), new Date(r.ts).toLocaleDateString("en-GB", {day:"2-digit", month:"2-digit", year:"2-digit"})]), 9, false,
        [null, null, null, bandOf(P).rgb, bandOf(P).rgb].concat(lp.map(x => bandOf(x).rgb), [null, null])); } });
  d.y -= 6; d.p("Ranked by score, then by shortest time. " + BAND_NOTE, {size:8.5});
  return d.out(FOOT);
}

/* ---------- start ---------- */
(function init() {
  const last = load("last", null), run = load("run", null);
  if (run) viewHome(); else if (last && last.rec) viewResults(last); else viewHome();
})();
