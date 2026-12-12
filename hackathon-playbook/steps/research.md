# research sprints (apart and other eval or research events)

> read with steps 2, 5 and 6. a research entry is judged on the finding, not the app.

what lost (apart ai x epistemics, nov 2026): started 5.5 hours before the deadline, the idea was on apart's own example list, every model scored 1.0 on the main set (a ceiling, so no finding), a model graded the answers, and the repo readme was still the t3 template. what won elsewhere (tim's scrutineer, 1st at hack apertus track 1b): a title that is a finding, one anecdote scaled into 6,716 graded questions, a control condition, claims written before the run, the failed claim reported, gold answers from an official source.

## the rules

1. **the title is the finding.** "small models are overconfident" is a topic. "<model> calls 9 of 10 agent attacks human in hausa, 2 of 10 in english" is a finding.
2. **start from one anecdote you saw yourself**, then scale it into a test.
3. **pilot for the ceiling in the first 2 hours.** run 10 items on every model. if they all score near 100% or near 0%, make the task harder before the full run.
4. **a control condition** that rules out the boring explanation (scrutineer hid the vote's title and gave the numbers, to split "can't reason" from "doesn't remember").
5. **claims before data.** write expected results in `CLAIMS.md` and commit before the first request. never edit a claim; only its status changes. report the ones that fail.
6. **gold labels from an official or outside source**, never from a model. do the expert judgement yourself, or say plainly what a model graded and check a sample by hand.
7. **write for the automated screen.** apart's automated review picks which projects a human ever reads. the finding and its number in the abstract's first two sentences, one clear figure on page 1 or 2, the template's section headings exactly.
8. **ship the data properly** (`preflight` still runs: skip `try` or `video` with a reason when the track has no app or film): jsonl or csv in the format the track asks for, a data card, a canary string if asked, and a repo readme that describes the study (never a template).
9. **an example idea needs a twist nobody else has**: data only you can reach, a control others skip, a harder test set. or pick another. a language or regional twist only when the track asks for it (no forced local angle).
10. **the clock still runs from the event's opening.** a 48-hour sprint gets day one for the pilot and the claims, not the last morning.
