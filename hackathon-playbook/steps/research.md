# research sprints (apart and other eval or research events)

> read with steps 2 and 6. step 5 only when the event asks for a video or scores one (apart: optional). a research entry is judged on the finding, not the app.

what lost (apart ai x epistemics, nov 2026): started 5.5 hours before the deadline, the idea was on apart's own example list, every model scored 1.0 on the main set (a ceiling, so no finding), a model graded the answers, and the repo readme was still the t3 template. what won elsewhere (tim's scrutineer, 1st at hack apertus track 1b): a title that is a finding, one anecdote scaled into 6,716 graded questions, a control condition, claims written before the run, the failed claim reported, gold answers from an official source.

## the rules

1. **the title is the claim.** "small models are overconfident" is a topic. "monoculture looks like collusion" (apart collusion, 1st, oct 2026) is a claim. put its number in the abstract's first two sentences.
2. **start from one anecdote you saw yourself**, then scale it into a test.
3. **pilot for the ceiling in the first 2 hours.** run 10 items on every model. if they all score near 100% or near 0%, make the task harder before the full run.
4. **a control condition** that rules out the boring explanation (scrutineer hid the vote's title and gave the numbers, to split "can't reason" from "doesn't remember").
5. **claims before data.** write expected results in `CLAIMS.md` and commit before the first request. never edit a claim; only its status changes. report the ones that fail.
6. **gold labels from an official or outside source**, never from a model. do the expert judgement yourself, or say plainly what a model graded and check a sample by hand.
7. **write for the automated screen.** apart's automated review picks which projects a human ever reads (apart says hard-to-follow reports are less likely to be picked; what the screen reads exactly is our guess). the finding and its number in the abstract's first two sentences, one clear figure on page 1 or 2, the template's section headings exactly.
8. **ship the data properly** (`preflight` still runs: skip `try` or `video` with a reason when the track has no app or film): jsonl or csv in the format the track asks for, a data card, a canary string if asked, and a repo readme that describes the study (never a template).
9. **an example idea needs a twist nobody else has**: data only you can reach, a control others skip, a harder test set. or pick another. a language or regional twist only when the track asks for it (no forced local angle).
9b. **a thesis takes a position:** what to own or avoid, over what horizon, and the number that would flip it (near's thesis winners: "hold to 2029", "three engines, one token", 19 claims with pass marks). a measurement with no position lost (subsidized-state).
10. **the clock still runs from the event's opening.** a 48-hour sprint gets day one for the pilot and the claims, not the last morning.
11. **read the publishing rules before anything goes online.** some research sprints forbid a public repo, video or post until a safety review (apart rogue ai, dec 2026: private repo, code as a drive link, nothing published until the infohazard review). then: private repo, code where the form asks, no public video, no posts until cleared. this overrides steps 3, 5 and 6.

## the marks in a research sprint (instead of the table in SKILL.md)

| mark | must be true |
|---|---|
| hour 1 | data loads, one model call works, the submission form and report template read, `CLAIMS.md` drafted |
| 10% | the question picked, claims committed |
| 25% | **the pilot:** 10–200 items on every condition, spread checked (no ceiling, no floor) |
| 50% | the full run and the control run done, claim statuses filled |
| 75% | freeze: report in the host's template, data + readme + canary, one figure on page 1 or 2 |
| 90% | submitted |

the journey is the pipeline: J1 data loads, J2 pilot runs, J3 full run, J4 figure builds, J5 report builds. checks look at files in the repo, not a url (`status.mjs` runs them the same way; leave `url` empty).

## scoring research finalists (instead of step 2's table; 0–2 each, out of 14)

0 on **control**, **gold** or **real** is out.

| test | 2 means |
|---|---|
| claim | the title states something a judge can check |
| control | a condition rules out the boring explanation |
| spread | the pilot can show a difference (no ceiling) |
| gold | labels come from records, not a model |
| real | real data, or a sealed simulation with known ground truth |
| buildable | the full run finishes by 50% |
| usable | a lab, security or government team could run it next month |

the one-liner: "when <a defender> runs <the method> on <data>, they learn <result>, and <host> gets <what it asked for>."

## reading triage for a research sprint

- "the sponsor's core product" = the data, models and credits the study needs (one file downloaded, one model call).
- "a working product over a pitch" = execution is scored at least as much as framing.
- "the judges' product runs live" = a partner's tool, model or data does a real step in the study.
- prizes: check cash vs credits (apart's "$5,000 onbuzz prize" was credits) and tax withheld on payouts.
- enter every track the build fits, plus a dataset bounty when you release data: the form usually allows it.
