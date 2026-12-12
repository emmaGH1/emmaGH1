## FREEZE: the app is frozen. finish what judges read and watch.
- you may change only README, docs/, evidence/, CLAIMS.md, JUDGES.md and the film (after its storyboard gate). app fixes need the human's "unfreeze <why>" (2 hours, then the freeze returns).
- readme: the product page (law 5), one measured result against a baseline (law 7), try-it link with no sign-up and no key of the judge's own.
- `node scripts/preflight.mjs`: fix every blocking line. check the video length and format against docs/BRIEF.md with ffprobe.
- the film follows the storyboard the human approved. one render for review, then fixes only.
- re-read the submission form fields in docs/BRIEF.md; draft every answer in docs/SUBMISSION.md.
- then `hack.mjs gate submit "submit: <link to repo> · <video> · all preflight green"` and stop. only the human submits or says submit.
depth: steps/5-demo.md, steps/6-submit.md.
