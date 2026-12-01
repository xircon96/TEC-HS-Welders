# TEC - H&S - Welders

Plain, single-page practice tests for Level 3 Fabrication and Welding learners (City & Guilds 2850 Level 3 Diploma in Engineering). A **subject dropdown** switches between:

| Subject | Mock test | Outcome weighting |
|---|---|---|
| Unit 301 Engineering health and safety | 40 questions, 60 minutes | 13 / 7 / 9 / 11 |
| Unit 302 Engineering principles | 45 questions, 70 minutes | 11 / 10 / 10 / 14 |

Question counts, times and weightings match the published unit test specifications.

**Open `public/index.html` in any browser.** It runs offline, needs no installation and sends nothing to any server.

## What it does

- **Same topics, different questions:** every mock covers the same topics (one per question slot, mapped to the assessment criteria). Each topic has several versions with reworded stems and shuffled options. Unit 302 calculation questions (Outcome 3, plus some in Outcomes 1 and 4) are generated with new numbers every time. In 300 simulated mocks per unit, no two tests were identical.
- **Outcome practice with difficulty levels:** practise one outcome at **Foundation** (recall and definitions), **Standard** (applying knowledge), **Challenge** (scenarios, exact figures, multi-step problems) or **Mixed**. Every topic comes up twice, in two different versions, with the answer, working and a tip straight after each question.
- **Recommendations:** after a mock, outcomes below 60% (Fail) are recommended for practice, weakest first, at a level set by the outcome score (below 40% Foundation, 40 to 69% Standard, 70% and above Challenge). After practice, 80% or more moves the learner up a level (or on to a full mock from Challenge), 50 to 79% repeats the level, and below 50% steps down.
- **Results:** colour bands (Distinction 80%+ green, Merit 70 to 79% blue, Pass 60 to 69% amber, Fail below 60% red), outcome breakdown, revision tips, exam technique and a full answer review. The bands are practice bands set for this course, not awarding body grades.
- **PDF export:** mock results, practice results and class leaderboards, generated in the browser with no library.
- **Class codes and leaderboards:** tutors create one code (for example `TEC-K7QX4M`) that works for both subjects. Each subject has its own leaderboard. Results from other computers are added by pasting the learner's result code. Older `U301-` codes still work.
- **Privacy:** everything is held in the browser's local storage on that computer. "Clear all data" removes it.

## Hosting on Cloudflare

The repo is a Cloudflare Worker that serves the static page in `public/` (see `wrangler.jsonc`). It is deployed by Cloudflare Workers Builds straight from GitHub, so nobody needs to run Wrangler:

1. Cloudflare dashboard: *Workers & Pages > Create > Import a repository*, choose this repo, branch `main`.
2. Project name `tec-hs-welders`. Leave the build command empty. Deploy command: `npx wrangler deploy`.
3. *Save and deploy*. Every later push to `main` redeploys automatically.

The page is also a single self-contained file, so any static host (or a shared drive) works. Each learner's results stay in their own browser.

## Editing questions

Questions live in `src/bank301.js` and `src/bank302.js`. Each topic has `lo`, `ac`, `topic`, `tip` and a list of versions. Each version has a difficulty `L` (1 Foundation, 2 Standard, 3 Challenge); Unit 301 levels are set in the `LV301` map and the `EXTRA301` Challenge set. A version is either fixed text:

```js
{s:["Stem wording 1", "Stem wording 2"],   // paraphrased stems, one is picked
 a:["Correct answer"],                       // one or more correct wordings, one is picked
 d:["Wrong 1", "Wrong 2", "Wrong 3", "Wrong 4"], // distractor pool, three are picked
 e:"Short explanation shown in the review"}
```

or a generator `{L:2, g:() => ({s, a, d, e})}` that returns fresh numbers each time (see the Outcome 3 topics in `src/bank302.js`).

Keep one topic per question slot per outcome (Unit 301: 13, 7, 9, 11; Unit 302: 11, 10, 10, 14) so the weighting stays correct. After editing, rebuild and commit `public/index.html` (Cloudflare serves the committed file):

```bash
python3 build.py              # rebuilds public/index.html from src/
node tests/engine.test.js     # weighting, uniqueness, levels, every generated answer re-derived, codes, PDFs
python3 tests/e2e.py          # both subjects in a browser (needs: pip install playwright && playwright install chromium)
```

## Content sources

Unit content follows the City & Guilds 2850-30/31/32 qualification handbook (unit 301 and 302 outcomes, ranges and test specifications). Regulatory figures were checked against HSE guidance and legislation.gov.uk (noise action values, RIDDOR timescales, improvement notice period, LOLER examination intervals, HSE safety alert STSU1-2019 on welding fume), BCGA guidance on cylinder colours and UK fire extinguisher colour coding. Check them against current guidance before each new cohort.

## Disclaimer

Independent practice resource. It is not produced, endorsed or checked by any awarding body.
