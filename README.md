# TEC - H&S - Welders

A plain, single-page practice test for Level 3 Fabrication and Welding learners studying **Unit 301 Engineering health and safety**.

**Open `public/index.html` in any browser.** It runs offline, needs no installation and sends nothing to any server.

## What it does

- **Mock test:** 40 multiple-choice questions in 60 minutes, weighted across the four learning outcomes (13, 7, 9 and 11 questions), matching the published unit test specification.
- **Same topics, different questions:** every test covers the same 40 topics, one per question slot, between them covering all 33 assessment criteria. Each topic has 3 to 9 question versions, each with two wordings (166 versions, 332 wordings). Answer options and question order are shuffled. A learner resitting on the same computer gets a different version of every topic.
- **Outcome practice:** a focused, untimed mode for one learning outcome. Every topic in the outcome comes up twice in two different versions (26, 14, 18 and 22 questions for Outcomes 1 to 4), avoiding the versions the learner has just seen. The answer, explanation and a revision tip appear straight after each question. The results show each topic as Secure, Half or Revise, and track progress across attempts on that computer. Practice results are kept separate from the mock leaderboard.
- **Recommendations:** after a mock, any outcome below 60% (the Fail band) is recommended for outcome practice, weakest first. If none are below 60%, the weakest outcome below 80% is suggested. After practice, the learner is told to repeat it until they reach 80%, then to take another full mock. The home page highlights the recommended outcomes from the learner's last mock.
- **Results:** score, a colour band (Distinction 80%+ green, Merit 70 to 79% blue, Pass 60 to 69% amber, Fail below 60% red), a breakdown by outcome, revision tips for every topic where marks were dropped, exam technique tips and a full answer review with explanations.
- **PDF export:** learner results and class leaderboards, generated in the browser with no library.
- **Class codes and leaderboard:** tutors create a code (for example `U301-K7QX4M`, with a check letter that rejects typos). Learners enter it with their name. Results on a shared computer go onto its leaderboard automatically. From other computers, learners copy a short result code and the tutor pastes it into the leaderboard.
- **Privacy:** everything is held in the browser's local storage on that computer. A "Clear all data" button removes it.

The bands are practice bands set for this course, not awarding body grades.

## Hosting on Cloudflare

The repo is a Cloudflare Worker that serves the static page in `public/` (see `wrangler.jsonc`). It is deployed by Cloudflare Workers Builds straight from GitHub, so nobody needs to run Wrangler:

1. Cloudflare dashboard: *Workers & Pages > Create > Import a repository*, choose this repo, branch `main`.
2. Project name `tec-hs-welders`. Leave the build command empty. Deploy command: `npx wrangler deploy`.
3. *Save and deploy*. Every later push to `main` redeploys automatically.

The page is also a single self-contained file, so any static host (or a shared drive) works. Each learner's results stay in their own browser.

## Editing questions

Questions live in `src/bank.js`. Each topic has `lo`, `ac`, `topic`, `tip` and a list of versions:

```js
{s:["Stem wording 1", "Stem wording 2"],   // paraphrased stems, one is picked
 a:["Correct answer"],                       // one or more correct wordings, one is picked
 d:["Wrong 1", "Wrong 2", "Wrong 3", "Wrong 4"], // distractor pool, three are picked
 e:"Short explanation shown in the review"}
```

Keep one topic per question slot per outcome (13, 7, 9, 11) so the weighting stays correct. After editing, rebuild and commit `public/index.html` (Cloudflare serves the committed file):

```bash
python3 build.py              # rebuilds public/index.html from src/
node tests/engine.test.js     # weighting, uniqueness, codes, PDF output
python3 tests/e2e.py          # full mock run in a browser (needs: pip install playwright && playwright install chromium)
python3 tests/e2e_practice.py # recommendation and outcome practice run
```

## Content sources

Regulatory figures were checked against HSE guidance and legislation.gov.uk (noise action values, RIDDOR timescales, improvement notice period, LOLER examination intervals, HSE safety alert STSU1-2019 on welding fume), BCGA guidance on cylinder colours and UK fire extinguisher colour coding. Check them against current guidance before each new cohort.

## Disclaimer

Independent practice resource. It is not produced, endorsed or checked by any awarding body.
