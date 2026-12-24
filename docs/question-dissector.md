# Question Dissector: need, scope and how it is built

Status: Alpha, at `dissect.html` and in the top banner. Tracked in [issue 486](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/486). Terms are in the [glossary](../GLOSSARY.md#question-dissector-alpha); the boundary with the exam archive is [ADR-0007](adr/0007-dissect-exam-questions-without-working.md).

Use the [teaching and evidence contract](dissector-teaching-contract.md) when writing or reviewing a reviewed decision.

## The need

Students use the wrong part of the syllabus on a question: SOH CAH TOA on a triangle with no right angle is the standing example. The mathematics is known; the failure is reading what the question wants, and so where to start. Practice and Explainers both tell the student the topic before they begin, so neither exercises that decision. The IB subject reports say the same thing every session ([research](research/ib-subject-report-common-errors.md)).

The Dissector is not Practice. Practice needs depth, levels and fresh numbers because repeating an exercise teaches nothing. Here repetition is the point: the same few readings ("hence" means use the earlier result; no right angle means no SOH CAH TOA) should be met until they are automatic. So the Dissector stays small, and everything it asks has to do one of three jobs:

1. **Tell things apart** that students confuse: rules, models, and wording that looks alike and is not.
2. **Tackle a big part**: a part worth 4 marks or more, where a student who cannot see the end writes nothing.
3. **Answer the subject reports**: say, at the point where it happens, what examiners report students getting wrong.

## What is asked

There is one way through a question. Parts are taken in printed order, and a part is asked about only where there is something to teach:

| Step | Asked when | Example |
| --- | --- | --- |
| Signal | Wording printed in the opening or the part carries a meaning (see [Signal words](#signal-words)) | "Part (b) says “hence”. What does that tell you?" |
| First move: a rule | The part starts with a rule from a group students confuse (see [Start-points](#start-points)) | "Which rule gets you started?" |
| First move: a skill | The part has no such rule, but its skill has a written clue that tells it apart from its neighbours (`CLUES`: tree, Venn, grid, union, mutually exclusive, independent, conditional, complement) | "What does part (b) call for?" |
| Plan | The part is worth 4 marks or more (see [The plan of a big part](#the-plan-of-a-big-part)) | "What is the plan?" |
| Reviewed decision | A decision was written for that printed part; it replaces the three above (see [Reviewed decisions](#reviewed-decisions-review-the-reading-not-the-tag)) | "Where can you use the result from part (a)?" |

- **Order within a part.** Clue, then first move, then plan, so the plan cannot give the first move away.
- **Nothing to teach, nothing asked.** A part with none of these is shown on the page and skipped, and a question with no such part is not served. Naming a part's topic, syllabus statement or skill label is not asked: it is shown with the answer and in the summary.
- **Subject reports.** After the answer, a step that answers an error the subject reports keep naming shows that finding under "Subject reports" (see [What examiners report](#what-examiners-report)). A reviewed decision does not repeat the general finding for its command term, except for "hence".
- **"Show that".** Where a part has no reviewed decision, the general question is asked once per question: where does the working start? The two wrong options are the two errors examiners report, working back from the printed result and putting it in to check.
- **Big parts.** The student chooses "Every part", the default, or "Big parts only (4+ marks)". With big parts only, an exam question is used only if it has such a part, and the smaller parts are shown but not asked about.
- **Part by part.** A real exam question is revealed as it is worked through: the setup and part (a) first, then each later part when the student reaches it. The part being asked about is marked on the question, and a row of part markers shows which parts are done, current, skipped and still to come. The whole question is shown again at the end with the **Dissection review**: every decision made, in order within each printed part, with what fits and why. A missed decision also shows what the student chose, why that does not fit, and the subject-report finding again. Parts not asked about are marked so; exam marks and decisions are not the same score. Each part's syllabus statements are listed, and a link opens the question in the archive, where the student can attempt it.
- **After an answer** the card says what in the question points to the right choice, and after a wrong one what the choice made would have needed.
- **Wrong options** never include a tag the part carries, and come only from what the student has ticked. Three options at most.
- **Learned selection.** The left panel lists the course's syllabus under "Topics to use"; a question is used only if everything it is tagged with is ticked. It starts with everything ticked.
- **Two sources, always labelled.** Real exam questions, shown as printed with the working space cut off, and generated exercises from Practice, shown as Practice words them with nothing to type. A generated exercise is served only if it has a [reading route](#reading-routes-generated-exercises) or a rule to choose. **Challenge exercises only** is an opt-in source for authored level-five reading routes.
- **Nothing is recorded.** A tally is kept for the visit. The Dissector does not open the Practice save and adds nothing to a Practice rank; [decision record 0008](adr/0008-recognition-credit-capped-at-rank-three.md) is withdrawn.

With everything ticked (December 2026):

| Course | Exam questions served (of all) | With a big part | Steps: signal / rule / skill / plan / reviewed | Kinds of generated exercise |
| --- | --- | --- | --- | --- |
| AA SL | 370 of 396 | 253 | 508 / 150 / 62 / 343 / 32 | 101 |
| AA HL | 518 of 541 | 416 | 769 / 156 / 58 / 635 / 21 | 95 |
| AI SL | 338 of 386 | 186 | 526 / 150 / 72 / 247 / 5 | 68 |
| AI HL | 442 of 484 | 317 | 668 / 136 / 56 / 424 / 13 | 71 |

About three steps in four show a subject-report finding with the answer.

## What examiners report

`REPORT` in `assets/js/dissector-core.js` holds one or two sentences per finding. Each is a paraphrase of a row of the [research table](research/ib-subject-report-common-errors.md); no report is quoted and no session is named to the student.

| Shown on | Finding (research row) |
| --- | --- |
| Triangle rule step | SOH CAH TOA with no right angle (E9–E11) |
| Differentiation rule step | Chain rule missed (E34) |
| "given that", conditional skills | Condition ignored (E2) |
| "independent", "mutually exclusive" and their skills | The two mixed up; independence assumed to prove it (E17) |
| "independently", "normally distributed" | Binomial not recognised (E16); inverse normal not used (E18) |
| "at least", "at most" | Wrong end value on the calculator (E19) |
| "greatest", "least" | Long hand working where the graph gives it (E5) |
| "speed", "total distance" | Largest velocity for greatest speed (E14); displacement for distance (E15) |
| "bearing", "angle of elevation" | Measured from the wrong line (E12) |
| "inverse" | f⁻¹ read as a reciprocal or derivative (E33) |
| "compounded" | Finance Solver entry (E7) |
| "significance level" | Conclusion without reason or context (E8) |
| "hence" | Ignored, part restarted (E21) |
| "show that" | Worked back or checked by substitution (E6) |
| "exact", "correct to" | Decimal for exact (E23); stated accuracy ignored (E24) |
| "sketch", "justify" | Key features missing (E29); vague reasons (E46) |
| Plan of a big part | Parts left blank; bare calculator answers (E27 and the reports' recommendations) |

**Limits.** The reports were read through an unofficial mirror and the wording here has not been checked by a teacher against the IB's own copies; see the research note's "How far to trust this". Not covered because today's data cannot key them reliably: degrees or radians (E1, E13), the form of the answer (E22), the constant of integration (E30: the wording that gives the point is too varied for the question text), regression direction (E20). The algebra slips (E34–E38) and most notation errors need the student to do the mathematics and belong in Practice.

## What it must never do

Checked by `scripts/check-dissector.mjs` and to be checked through the page on review:

- No markscheme, worked solution or answer, for either source. The page does not load the markscheme images and never reads a generated exercise's solution.
- No Scratchpad, calculator, Watch player or Practice formula panel, and no link to a lesson from a real exam question ([ADR-0003](adr/0003-reuse-watch-for-contextual-practice-help.md)); one reviewed decision on a calculator paper links to a Calculator Skills lesson after the answer.
- No value from a question inside a start-point: each condition is a general statement about the rule.
- No plan step on a part worth fewer than 4 marks or on a generated exercise, and no wrong plan that shares a skill with the part.
- No signal whose quoted words are not in the text read from that part or opening. The OCR text is not displayed.
- No step that only asks for a topic, a syllabus statement or an unexplained skill label.
- A generated exercise is never called a question or an exam question, and an exam question never loses its origin.

## Student wording

The choices are worded the way a student or teacher talks in class, not the way the syllabus is written: "Compound interest and depreciation" for "Financial applications of geometric sequences and series", "Arithmetic series: find the sum of n terms" for "Find the sum of a finite arithmetic series". The wording follows a teacher's AI SL skills checklist (December 2026) and is kept in one file, `data/student-wording.json`:

- **Every syllabus statement** has a short title of at most 46 characters, used in the "Topics to use" list in the left panel and with the answer.
- **A skill** is reworded only where its catalogue name is long or leans on notation, as a short chunk a student takes in at a glance ("Cosine rule: find a side", "Binomial: find n or p"), not a sentence. Every skill offered, reworded or not, is at most 44 characters.
- **The syllabus title is not hidden.** After an answer and in the summary, each statement shows its student title with "In the syllabus: …" underneath, so the student learns to match the two. The exam archive, Practice and the syllabus pages keep the syllabus titles and catalogue skill names.
- A wrong skill option never reads the same as a skill the part carries.

`scripts/build.mjs` checks the limits, that every statement has a title, that no two statements in a course share one, and that no two skills under a statement read the same. **The wording was written for this Alpha from the teacher's list and has not been reviewed line by line by a teacher.** The start-point labels and the Calculator Skills lesson titles are unchanged.


## Start-points

A start-point is authored once per rule, not per question: `START` in `assets/js/dissector-core.js` holds the rule's label, its formula (from the Practice reference registry where it has one) and the condition for it to fit. Rules that students confuse share a group and are each other's wrong options.

| Group | Rules |
| --- | --- |
| Triangle | Right-triangle ratios, Pythagoras, sine rule, cosine rule for a side, cosine rule for an angle, triangle area |
| Sequence | Arithmetic term, arithmetic sum, geometric term, geometric sum |
| Derivative | Chain, product and quotient rules |
| Circle | Arc length, sector area, segment (sector minus triangle) |
| Logarithm | Swapping log and exponential form, product or quotient law, power law, change of base |

`SKILL_START` links a skill to its rule, and a part or exercise with a linked skill gets the start-point step. The circle and logarithm rules are not linked: one tag covers every law of logarithms, and most sector exercises carry both the arc and the area tag. They come only from a [markscheme reading](#markscheme-readings), so generated exercises do not have them. **The conditions were written for this Alpha and have not yet been reviewed by a teacher.**


## Signal words

A signal is wording in a question that tells the student something before any mathematics is done. The step quotes the words from the question and asks what they mean: "Part (b) says “hence”. What does that tell you?" or "The opening says “normally distributed”. What does that tell you?"

- **Where the words come from.** `scripts/ocr-questions.mjs` reads every exam question image with Tesseract into `data/question-text.json`: the opening (the text before the first part) and each part's own text, split with the part anchors the archive already holds. The build then looks for each signal in that text and stores only the signal and the words matched in the bundle. The Dissector does not ship the text and never shows it in place of the image. (The archive question pages use the same OCR run, with each line's position from `data/question-lines.json`, to lay readable lines invisibly over the image so they can be selected and read aloud; lines that are mostly garbled mathematics are left out.)
- **Two kinds of signal**, 48 in all, in `SIGNALS` in `assets/js/dissector-core.js`. A signal tied to skills ("given that" for conditional probability, "two equal roots" for the discriminant, "increases by 3 % each year" for a geometric sequence) counts only where one of those skills is tagged, so "given that f(1) = 3" is not read as conditional probability. A command term ("hence", "show that", "write down", "exact", "values of", "in terms of", "sketch", "justify") counts wherever it is printed.
- **Asked** on exam questions. Up to two skill signals from the opening come first; then one signal per part, before its first move, a skill's signal before a command term; no signal twice in a question. “Write down” is asked only as a reviewed decision. Wrong options are the meanings of other signals not printed there: command terms against command terms, skill signals against signals from the learned selection, the part's topic first. "Hence" and "hence or otherwise" are always set against each other, because whether another method is allowed is the thing to read.
- **After a wrong choice** the student is told which wording the meaning they chose goes with ("That is what “write down” would tell you"). After a "hence" on a later part, the part before is named and can be brought into view, with a reminder to check which earlier result is needed.
- **"Exact"** means do not round. A decimal that is the whole value is exact, so the explanation no longer says a decimal loses the mark.
- **Reach.** "Show that" and "hence" are by far the most common (93 and 83 steps in AA SL), then "greatest", "values of", "in terms of" and "sketch".
- **Limits.** OCR reads words well and mathematics badly, so signals are words only, and a word the OCR misread is a signal missed. The text has not been proofread, and a line can land in the neighbouring part when a part's anchor is off. After the answer the page says the text was read by machine and to check it against the page. The list of signals and their explanations have not been reviewed by a teacher. Generated exercises have no signal step.
- **Decision record 0007** is unchanged by this: a signal quotes words already printed on the page beside it and says what they mean in general.


## The plan of a big part

The plan is the part's method line from the reviewed per-part tags (`skill` in `data/tags*.json`), for example "Find the third angle by angle sum, then apply the sine rule for the diagonal". It is the line the archive prints for the part under "Question breakdown". It is not taken from the markscheme images, which the page still never loads.

- **Options.** The part's own line against two lines from other big parts inside the learned selection. A wrong plan shares no skill with the part, so it is never a second right answer; the nearest are preferred (same statement, then same topic). A line longer than 150 characters is not offered, so 51 of 1,732 big parts have no plan step.
- **After the answer.** The line is split into chunks where it says "then" or has a semicolon, and shown as a numbered list. The split is by wording only; most lines stay as one chunk. Under it: what examiners report about big parts (left blank, or a bare calculator answer), and that method marks are given for starting.
- **Limits.** The lines were written to describe a part, not to be answer options. Some repeat an expression from the question ("Solve cos(x/2 + pi/3) = 1/sqrt2 …"), which makes the right option easy to spot. None has been reviewed for this use. A line does not say what in the question's wording points to the method: that would need a reviewed clue per part, which the data does not have (the start-point's "why" step covers it only for triangle trigonometry, sequences and differentiation rules).


## Examiner wording at the start-point

The rule step asks which rule gets the part started. Before answering, the student can ask to see what each rule on offer needs; the step then counts as answered with help. After the answer the student sees why the rule fits, what the rule they chose would have needed, and the general markscheme wording for that mark ("attempt to use the cosine rule", M1).

This wording is general: it is the same for every question and comes from how markschemes phrase method marks. No question's own markscheme is opened, quoted or summarised, so [decision record 0007](adr/0007-dissect-exam-questions-without-working.md) is unchanged. The step does not claim the rule is the *first* mark in the part: the tags say a rule is used, not where in the markscheme it comes. Saying what each part's markscheme credits first would need a reviewed line per part taken from its markscheme. The plan step does not do that: it uses the tags' method line.


## Markscheme readings

`data/dissector-first-marks.json` holds, for 593 parts, what the markscheme credits first (436 parts tagged with a triangle, sequence or derivative rule, and 157 tagged with arcs, sectors or logarithms, of which 96 start with a rule in those groups): `first` and `or` in words only, `rules` (the start-point rules the markscheme accepts as a way to start), `used` (rules used anywhere in the part) and an optional `note` for the reviewer. `scripts/build-dissector-data.mjs` bundles `first`, `or` and `rules` for the page.

A reading marked `"reviewed": true` is shown as "This markscheme credits first". The mark means it was read twice, the second time without sight of the first, and any difference was settled against the page. All 593 have been. A new reading starts without the mark and is shown as "One way to start", with a line saying it has not been checked.

Where a part has a reading, `rules` replaces the skill tags as the part's start-point, and a part whose markscheme starts with none of the rules loses its start-point steps. In the first 436 parts, tags and markscheme agreed exactly on 281; in 91 a tagged rule is not how the part starts, in 28 a tagged rule is never used, and in 85 the markscheme accepts a start the tags do not give. After the rule step the student sees the first credited step and its alternatives.

Both readings were made by machine; no teacher has gone through them one by one. They agreed exactly on 482 of 593 parts. Most differences were about convention, so this is the rule for `rules`:

- Small preparation does not count as the start: finding an angle or a common ratio, stating a plan, or a one-mark first sub-part.
- A different idea before the rule does count, and the list is then empty: setting a velocity to zero, swapping variables for an inverse, comparing areas.
- An alternative method in the markscheme adds its own first rule.
- For a segment the start is `segment`, not `triangle-area`.

See [decision record 0007](adr/0007-dissect-exam-questions-without-working.md) and issue 491.


## Reviewed decisions: review the reading, not the tag

For archived questions, use the actual printed parts. Open with a decision the student must make from the wording or figure. A useful wrong option is a nearby mathematical mistake, not a random method from the same syllabus area. Do not copy the target expression into only the right answer. Feedback points back to the clue and explains one next move without working through the whole part.

For **Show that**, start from an allowed given, definition, or earlier result. Explain that the printed target is a check, not a premise that proves itself. Where a later part actually uses it, name the exact earlier part; let the student revisit it even when the shorter mode skipped that part. A student who did not establish the result can still use the printed result in the later part. Do not guess that “hence” always points to the immediately preceding part. Preserve the distinction between “hence” and “hence or otherwise.”

The source-checked decisions are in `EXAM_READINGS`. An authored decision replaces the generic signal, first move and plan *for that part*. Where there is no authored decision, keep the clearly separate generic reading rather than claiming the part was reviewed.

Run `node scripts/inventory-dissector-reading.mjs --full` to enumerate the archive parts currently served. It deduplicates shared papers across courses and flags proofs, possible earlier dependencies, large parts and possible answer echoes without copying exam text. A flag is not an error and an unflagged part is not signed off. Check the paper image and any relevant existing method notes, then record each part as either good unchanged, improved and tested, or still uncertain. Start with proof/dependency pairs, then candidate answer echoes, then the remaining parts. See [the archive review ledger](dissector-archive-review.md).

## Reading routes (generated exercises)

A **reading route** is an authored, ordered list of two or three decisions for one kind of generated exercise. The student should come away with a relation ("a fixed percentage means the same multiplier"), not a tag:

| Stage | What it asks | Example |
| --- | --- | --- |
| Notice | What the wording or figure tells you | "The opening says “without replacement”. What does that change?" |
| Choose | A valid first move, and why it fits | "Part (b) says “the same colour”. How many paths through the tree give that?" |
| Check | A limit, an earlier result or a condition that changes the answer; only where one matters | "Solving gives more than one value of x. How do you decide which to keep?" |

- **Think first.** The first decision of a route shows its prompt and marks the printed part it is about; the choices appear when the student says they have an answer. Number keys do nothing until then.
- **Near misses.** Each decision has three choices. The two wrong ones are mistakes students make (simple interest for compound, the drop height as the first term), and each is answered with why it does not fit here.
- **Tied to a printed part.** A decision names the opening or a part, and that part is marked on the exercise.
- **Seed-safe.** A route is written in general words, with no value from any exercise, so it is true for every set of numbers the generator makes. Where a decision leans on wording ("without replacement", "complete years"), `scripts/check-dissector.mjs` makes the exercise at every level for 25 seeds and checks the words are printed in that part.
- **Tied to the generator's skills.** Each decision lists the generator's own skills it is about; a route naming a skill the generator does not carry is not used.
- **A matched exercise.** The summary states the idea to keep and offers one routed exercise from the same area that looks similar and reads differently: a reciprocal graph, then an exponential one with a single asymptote; a fixed weekly increase, then compound interest. A chain of matched exercises does not return to one already done.
- **Where they come up.** With generated exercises in use, a routed exercise is drawn more often than chance. A generator without a route is served only where it has a first move to choose (see [What is asked](#what-is-asked)).

The first fourteen routes cover four areas, in `assets/js/dissector-routes.js`; the Challenge source adds authored level-five routes (overlapping dice outcomes, a tray with a cutting tolerance, linked graphs, a domino counterexample):

| Area | Idea | Generated exercises |
| --- | --- | --- |
| Reciprocal graphs | An asymptote is a value the curve gets close to but never takes | Asymptotes from a reciprocal graph; from an equation; one asymptote on an exponential graph |
| Additive or multiplicative change | The same amount added, or the same multiplier | A fixed step with a term and a total; a bouncing ball; compound interest; depreciation to a level |
| Conditional probability | What has already happened changes the group you choose from | Two draws without replacement; a two-way table; the formula in symbols; a test for a condition |
| Roots under constraints | A value that solves the final equation still has to fit the start | A log equation with a domain; squaring both sides; a box cut from card (AI) |

**The routes were written for this pilot and have not been reviewed by a teacher.** Not done: routes for the other generators, and any measure of whether students who use routes start Practice exercises better.


## Marking the part

A part is marked from the first blank row under the previous part's marks line to its own last line, so its heading and lead-in text are marked with it. The archive anchors a part at the line carrying its label; where text above the label introduces the part, `scripts/part_tops.py` finds the previous part's "[n]" in the right margin and stores the true start as `top`, which the question page uses too. The reveal uses the same position.


## On a phone and with a keyboard

The card sits under the question on a narrow screen. A new part is scrolled to the top so it is read before the choices, the card has a "Back to the question" link, and after "Next step" focus moves to the new prompt. The exam image's alternative text is still only "Exam question, page n": the Dissector does not ship the OCR text.


## How it is built

- `dissect.html`, `assets/js/dissector.js` (the page) and `assets/js/dissector-core.js` (the rules, no DOM, used by the checks).
- `assets/js/dissector-routes.js` holds the reading routes: authored decisions keyed by Practice generator id.
- Exam questions come from the data bundle (`assets/js/data.js`), which also carries the student wording as `plain` on a statement and on a reworded skill. Statements are matched by permanent id, so a question shared by SL and HL is read in the codes of the course being studied.
- The Practice engine is loaded only when generated exercises are wanted. Its script list is read from `practice.html`, which the build already writes, so there is no second list to maintain.
- The banner entry is in `assets/js/shell.js`.

## Simplified in December 2026

The Dissector had grown eleven modes and was asking more than it taught: in AA SL, 991 of 1,901 walk-through steps were "Which skill?" against two other labels, with nothing to say why. Removed, to keep to the three jobs above:

- **Recognition depths 1–4 and quick-fire** (name the topic, the syllabus statement, the skill), "Start at", and the six focus options. One way through remains.
- **The skill-label step** wherever the skill has no clue to explain it. Parts and generated exercises that had nothing else are no longer asked about.
- **The Calculator Skills step** (which lesson is taught with this statement): it was about the statement, not the part.
- **Recognition credit** toward Practice ranks ([decision record 0008](adr/0008-recognition-credit-capped-at-rank-three.md), withdrawn). It existed so a student who could name every topic stopped being asked; nothing asks that now. The page no longer loads the Practice engine unless generated exercises are wanted.
- **The optional "show that" tip**, replaced by the scored general question, because the subject reports name it more than any other command term.

Added: the subject-report findings, and a "speed" signal (E14).

## Open questions

1. **Subject reports.** The start-point conditions, signal meanings and clues were read through for mathematical accuracy in December 2026. They will be revised when the subject reports are gone through in full.
2. **More groups to tell apart**: probability models as a start-point group (research proposal P9).
3. **Subject-report errors that need a reviewed field per part**: degrees or radians, exact or 3 s.f. by default, the form of the answer, which earlier part a "hence" uses.
4. **Near-neighbour lists.** Wrong rules and skills are chosen by closeness in the syllabus, not by a reviewed list of what students actually confuse.
5. **Accepting a second valid representation** (a table where the tag says tree) as right. The feedback explains the difference but the choice is still marked against the tag.
