# step 5: demo

> give the viewer a question they can answer from the footage before the narrator answers it. freeze the film at 75%.

judges often decide from the first two minutes (shipaton: screen out entries without a store url, then watch two minutes). the film proves the product works **and** makes someone want it. the repeated mistake in our films: the viewer hears the answer before they've had a fair chance to see it.

## 1. at first success (during the build)

- the first time the sponsor step passes in the real app, **record it**: the run, its source (response, receipt, transaction), the date, and a reset that returns to that state (`?seed=11`, a reset endpoint). this capture is the film's spine.
- no successful sponsor run, no sponsor shot. a replay of other data proves the replay path, not the sponsor. that's a red board at 25% (step 3), not an editing problem.

## 2. before scripting: the question

write three lines in `docs/PLAN.md` under the proof frame:

- **the viewer's question:** "which drawer would you open?" · "is it the market, or the token?" · "will the agent keep my line?" · "who keeps topping this up?"
- **the answers they might give**
- **the shot that settles it**, readable with no voice and no captions

## 2.5 plan it with the human (before anything is cut)

send the viewer's question, the shot list and a one-line-per-scene storyboard, and ask for their references. nothing is cut or rendered until they approve it. step 5 only runs when the event asks for a video or scores one.

## 3. the cut

**the first 10 seconds show the product doing its hero moment**, or a short cold open of the real situation it fixes that cuts straight into it. no logo intro, no title card, no abstract flourish. the question can be asked over the product on screen. (devpost's judges' guide: if the app first appears after 10 seconds, cut.)

a 3-minute shape:

| seconds | what |
|---|---|
| 0–10 | the product on screen, the hero moment starting |
| 10–25 | who has the problem and what it costs them, one number |
| 25–120 | the journey, live: the choice, the consequence, the sponsor doing the job |
| 120–150 | **the turn:** something goes wrong and the product handles it |
| 150–170 | the baseline result |
| 170–180 | the invitation: the exact link to try |


**question → choice → consequence → sponsor evidence at the point of use → invitation to try.**

- **give the viewer a decision.** show the options, pause, then the answer. (rummage: three closed drawers, a beat, the tap. not a key found on the first pull in 3 seconds.)
- **follow one identifiable thing across every cut:** the same joke, drawer, payment or top-up. add a second case only when the comparison is the answer (pentryo: uni's drop sits near its expected move, inj lands off the line).
- **film the test that could fail:** the overwrite attempt, a plausible wrong drawer, the sender on a receipt. put the attempt right after the success; no diagram between them.
- **sponsor evidence against the precise claim**, where it does the job: the generated joint becoming the hiding place, the refusal beside the line it protected, the receipt under the red step.
- **compose for comparison on a phone:** both states on screen long enough to read. design the result state in the app for the camera; don't pan across a dashboard.
- **motion graphics need a job:** pose the question, rhyme a pattern until the viewer spots it, or carry a value to where it lands (kobo: the amount travels from the review bubble into the ledger row). cut titles that repeat the narration.
- **end on the invitation:** the exact link, example or lookup the judge can try. not a feature list, not a broken state.

## 4. finish

- **real product, honest labels.** the agent drives the real app (`templates/run-demo.ts`: playwright, `data-demo` marks, visible cursor, 4k stills). replays, staged shots and speed-ups are labelled where they first matter ("4x · edited recording").
- **the film order (with §2.5).** capturing raw footage is fine; picking beats, cutting clips or building a composition is not, until the human has shared references and approved a storyboard. the order: brief → their references (their milanote board, launch films they name) → `storyboard.html` with key frames as stills → their yes → music and voice → build → a 720p preview on a private page (full files play badly on their phone). films started without them were rejected or stopped (halte, offgrid).
- **voice:** narrated, conversational, the problem told as a short story, not stated flatly. audition voices on elevenlabs: a directed stock voice often beats the clone (halte used orta, glask amy, bellpull lance blackwood); use eleven_v3 audio tags and real pauses, one line at a time placed on the timeline, never one long read. word-by-word captions, low and small, no dark plate. draft in free local tts.
- **music:** the human picks it by ear from full tracks (their picks land; the agent's missed three times on halte). loud enough to feel, ducked under the voice, cuts on the beat.
- **motion:** real footage first. premium means calm: opacity over movement, no bounce, no flying or scaling text, the camera discovers ui that's already there. no gradient grids, glow cards or mascots added for energy: they read as ai slop. assembled in hyperframes.
- **the cold test** (a fresh agent, before the human sees it): play the decisive shot once, voice muted and editorial captions hidden. ask "what changed, and how could you tell?" if the answer has to quote the narrator, recut that shot.
- **two approvals:** the storyboard before anything is rendered (§2.5), then the rough cut on their phone.
- **record a rough one-take as soon as the journey passes** (the real app, playwright, no edit) and, with the human's yes, have them upload it unlisted to youtube that day (never where the event forbids publishing). it's a safety net, not the film: the film still waits for the storyboard. a working app always has a video in the form.
- the event's real limit; export, upload to youtube (unlisted or public) even when the form doesn't ask, put the thumbnail link and the video at the top of the readme, keep the file in a github release as a backup only, and **check the link plays in a private window, signed out**. judges don't download release files.
- **minimum** (last hour, or the film is blocked): the capture of the decisive moment, a voiceover, a title card with the question and an end card with the link. a working app always gets a video.

## camera-ready app (while building)

- `data-demo="..."` on every element the demo and checks touch
- a reset and seeded links for repeatable states
- the result state designed to read at phone size: the object, its previous state and the consequence together
