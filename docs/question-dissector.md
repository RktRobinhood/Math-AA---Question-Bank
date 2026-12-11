# Question Dissector: need, scope and how it is built

Status: Alpha, at `dissect.html` and in the top banner. Tracked in [issue 486](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/486). Terms are in the [glossary](../GLOSSARY.md#question-dissector-alpha); the boundary with the exam archive is [ADR-0007](adr/0007-dissect-exam-questions-without-working.md).


Use the [teaching and evidence contract](dissector-teaching-contract.md) when writing or reviewing student decisions. The contract separates the mathematical demand, the evidence to put on the page, and the part’s checked mark allocation.

## The need

Students use the wrong part of the syllabus on a question: SOH CAH TOA on a triangle with no right angle is the standing example. The mathematics is known; the failure is recognising which mathematics the question wants, and so where to start. Practice and Explainers both tell the student the topic before they begin, so neither exercises that decision. The exam archive is tagged per question part down to the skill, and every Practice generator is tagged too: those tags are the answer key for recognition.

## What the student does

Each depth drills down on the same question from the top, so a deeper depth asks everything the shallower ones do.

| Recognition depth | Mode | Asked, in order |
| --- | --- | --- |
| 1 Topic | Quick-fire | The topic of the question's opening, from the topics ticked as learned |
| 2 Syllabus statement | Quick-fire | The topic, then the statement the question opens with, against three near neighbours |
| 3 Skill | Dissection | The topic once; then for each part asked about, in printed order, its statement and the skill it assesses; then what a signal word printed in the part tells you; then, for a part worth 4 marks or more, the plan |
| 4 Start-point | Dissection | As depth 3, but a part with a start-point is asked the rule it calls for and what the part must give for that rule to fit, in place of its skill (the rule and the skill name each other, so the second would be given away) |

- **Signal words.** The opening and a part of any size are asked what their wording tells you: "Part (b) says “given that”. What does that tell you?" A 1-mark part can need as much decoding as a long one. See [Signal words](#signal-words).
- **Big parts.** A part worth 4 marks or more is where a student who cannot see the end writes nothing. In a dissection the student chooses which parts are asked about: "Every part", the default, or "Big parts only (4+ marks)". With big parts only, an exam question is used only if it has such a part, the smaller parts are shown on the page but not asked about, and the part markers show them dashed. Quick-fire and generated exercises are unaffected.
- **The plan.** For a part worth 4 marks or more, after the skill, the student is asked "What is the plan?" and picks the part's own plan from three. After the answer the plan is shown in chunks, in order, with the part's marks and a reminder that method marks are given for starting. See [The plan of a big part](#the-plan-of-a-big-part).
- **No repeats.** The topic is asked once per question. A part's statement is asked only when it differs from the statements already asked in that question. A step is left out when the learned selection gives nothing to tell apart (one topic ticked, so no topic step).
- **Start at.** A student who no longer needs the first steps can start the drill-down at the statement or at the skill. It is their choice in the left panel, like the depth; nothing decides it for them.
- **Part by part.** A real exam question is revealed as it is worked through: the setup and part (a) first, then each later part when the student reaches it. The part being asked about is marked on the question, and a row of part markers on the card shows which parts are done, current and still to come. The whole question is shown again in the summary.
- **Several statements on one part.** One of them is offered and counts as right; none of the others is ever a wrong option, and all are shown afterwards.
- **Quick-fire** stays on the question's opening. Only questions whose opening carries a single topic (depth 1) or a single statement (depth 2) are used.
- **A dissection** never starts mid-question. It ends with a summary of every part's tags and a link to the question in the archive, where the student can attempt it.
- **Calculator Skills step.** In a dissection, where a calculator is allowed, the student is also asked which Calculator Skill goes with the part: one lesson the library links to the part's syllabus statement, against three it does not. It is asked once for each new set of lessons a question brings, and can be switched off in the left panel. A calculator counts as allowed on every AI paper, on AA Paper 2 and 3, and on a generated AA exercise set for a calculator.
- **Wrong options** never include a tag the part carries, and come only from what the student has ticked as learned. Statement and skill options prefer near neighbours: the same statement first, then the same topic.
- **Recognition credit, capped.** The student still chooses the depth and nothing is unlocked. A part with every step right, none of them answered with help, adds **recognition credit** to the mastery rank in Practice of the statements those answers showed: the statement named, or the home statement of the skill or rule chosen. A statement the part carries that was not asked about earns nothing, but only while the rank is below 3; from rank 3 up the Dissector adds nothing, because only doing the mathematics shows more. A wrong answer costs nothing and no attempt is recorded. Once a statement is at rank 3 or above, its topic and statement steps are skipped, and quick-fire no longer serves questions that open on it. See [decision record 0008](adr/0008-recognition-credit-capped-at-rank-three.md).
- **Learned selection.** The left panel lists the course's syllabus under "Topics to use"; a question is used only if everything it is tagged with is ticked. It starts with everything ticked, so it is a filter the student narrows, not a record of what they have learned.
- **Two sources, always labelled.** Real exam questions, shown as printed with the working space under the question cut off, and generated exercises from Practice, shown as Practice words them with nothing to type. The student can choose either or both; with both, each has an even chance. **Challenge exercises only** is an opt-in source for authored level-five reading routes, not part of the ordinary draw. It uses the walk-through regardless of the previous depth setting and keeps the selected syllabus scope.

## Student wording

The choices are worded the way a student or teacher talks in class, not the way the syllabus is written: "Compound interest and depreciation" for "Financial applications of geometric sequences and series", "Arithmetic series: find the sum of n terms" for "Find the sum of a finite arithmetic series". The wording follows a teacher's AI SL skills checklist (December 2026) and is kept in one file, `data/student-wording.json`:

- **Every syllabus statement** has a short title of at most 46 characters, so an option is never a syllabus title cut off mid-phrase. The same title is used in the learned list in the left panel.
- **A skill** is reworded only where its catalogue name is long or leans on notation, as a short chunk a student takes in at a glance ("Cosine rule: find a side", "Binomial: find n or p"), not a sentence. Every skill offered, reworded or not, is at most 44 characters.
- **The syllabus title is not hidden.** After an answer and in the summary, each statement shows its student title with "In the syllabus: …" underneath, so the student learns to match the two. The exam archive, Practice and the syllabus pages keep the syllabus titles and catalogue skill names.
- A wrong skill option never reads the same as a skill the part carries.

`scripts/build.mjs` checks the limits, that every statement has a title, that no two statements in a course share one, and that no two skills under a statement read the same. **The wording was written for this Alpha from the teacher's list and has not been reviewed line by line by a teacher.** The start-point labels and the Calculator Skills lesson titles are unchanged.

## What it must never do

Checked by `scripts/check-dissector.mjs` and to be checked through the page on review:

- No markscheme, worked solution or answer, for either source. The page does not load the markscheme images and never reads a generated exercise's solution.
- No Scratchpad, calculator, Watch player or Practice formula panel.
- No Calculator Skills step in quick-fire or where a calculator is not allowed, and no link to a lesson from a real exam question: the lesson is named, and the student finds it in the banner ([ADR-0003](adr/0003-reuse-watch-for-contextual-practice-help.md) keeps lesson shortcuts off real exam questions). A generated exercise links to the lesson page.
- No value from a question inside a start-point: each condition is a general statement about the rule.
- No plan step on a part worth fewer than 4 marks or on a generated exercise, and no wrong plan that shares a skill with the part.
- No signal step in quick-fire, and no signal whose quoted words are not in the text read from that part or opening. The OCR text is not displayed.
- A generated exercise is never called a question or an exam question, and an exam question never loses its origin.

## Start-points

A start-point is authored once per rule, not per question: `START` in `assets/js/dissector-core.js` holds the rule's label, its formula (from the Practice reference registry where it has one) and the condition for it to fit. Rules that students confuse share a group and are each other's wrong options.

| Group | Rules |
| --- | --- |
| Triangle | Right-triangle ratios, Pythagoras, sine rule, cosine rule for a side, cosine rule for an angle, triangle area |
| Sequence | Arithmetic term, arithmetic sum, geometric term, geometric sum |
| Derivative | Chain, product and quotient rules |

`SKILL_START` links a skill to its rule. A part or exercise gets the start-point steps only if one of its skills is linked. **The conditions were written for this Alpha and have not yet been reviewed by a teacher.**

## Calculator Skills lessons

The lessons and their syllabus statements come from the library's own catalogue (`CalculatorGuideModel.courseRows`, the same model the Calculator Skills page uses), so nothing is kept twice. That link is by statement, not by question: the step says which lesson is taught with the statement and tells the student the part may not need every one. Across the four courses 2,906 such steps exist on real exam questions.

## What the data supports today

With everything ticked as learned:

| Course | Exam questions at depth 1 / 2 / 3 / 4 | Kinds of generated exercise at depth 1 / 2 / 3 / 4 |
| --- | --- | --- |
| AA SL | 360 / 278 / 396 / 95 | 556 / 461 / 567 / 59 |
| AA HL | 468 / 343 / 541 / 110 | 732 / 632 / 744 / 54 |
| AI SL | 374 / 338 / 386 / 70 | 428 / 399 / 430 / 38 |
| AI HL | 460 / 399 / 484 / 85 | 722 / 689 / 724 / 44 |

AA SL exam questions wholly inside topic 1 / topics 1–2 / 1–3 / 1–4: 46 / 115 / 188 / 283. A kind of generated exercise is one Practice generator; each gives a fresh set of numbers every time. The ordinary pool excludes multiple-choice generators, forms above Practice level 4, and generators with more than three skills. The separate Challenge source admits only level-five families with an authored route; it reveals the printed parts as they are discussed. It never shows the Practice choices, calculations or answers. The first Challenge routes cover overlapping dice outcomes, a tray with a cutting tolerance, linked graphs, and a domino counterexample. Each teaches what to notice, a first move, and how to carry it into a later decision. In regular generated routes, a later part stays hidden until its turn too, so it cannot give away an earlier decision. For **show that**, the rectangle, open box and arithmetic sum routes distinguish how to justify a given result from how to reuse it in the next part, even if the proof was unfinished.

## How it is built

- `dissect.html`, `assets/js/dissector.js` (the page) and `assets/js/dissector-core.js` (the rules, no DOM, used by the checks).
- `assets/js/dissector-routes.js` holds the reading routes: authored decisions keyed by Practice generator id.
- Exam questions come from the data bundle (`assets/js/data.js`), which also carries the student wording as `plain` on a statement and on a reworded skill. Statements are matched by permanent id, so a question shared by SL and HL is read in the codes of the course being studied.
- The Practice engine is loaded only when generated exercises are wanted. Its script list is read from `practice.html`, which the build already writes, so there is no second list to maintain.
- The banner entry is in `assets/js/shell.js`. Adding a seventh section meant the header compacts on every page the way pages with the dice already did, and the Alpha and Beta badges now sit under their labels.

## Open questions

1. **Review of start-point conditions** by a teacher, and which further groups to add (arc and sector, probability rules, logarithm laws).
2. **Near-neighbour lists.** Wrong options are chosen by closeness in the syllabus, not by a reviewed list of what students actually confuse.
3. **Learned selection and Practice scope** are separate. Whether the Dissector should offer to copy the Practice scope, or read Practice progress to suggest what counts as learned.
4. **Review of the student wording** by teachers, course by course; the HL statements were worded without a teacher's list to follow.
5. **After an answer** the student sees the correct tags only. A line on what in the wording signals them would have to be written and reviewed per part.
6. **Quick-fire on an opening with several tags** is left out rather than accepting any of its tags.
7. **Calculator Skills by question, not by statement.** A reviewed match between a skill and a lesson would let the step say a part needs a lesson, and would let it mark "no calculator skill needed here" as a right answer.
8. **Lesson links from real exam questions** are withheld to respect ADR-0003. Decide whether naming the lesson is enough or the link should be allowed after the dissection is finished.

## Signal words

A signal is wording in a question that tells the student something before any mathematics is done. The step quotes the words from the question and asks what they mean: "Part (b) says “hence”. What does that tell you?" or "The opening says “normally distributed”. What does that tell you?"

- **Where the words come from.** `scripts/ocr-questions.mjs` reads every exam question image with Tesseract into `data/question-text.json`: the opening (the text before the first part) and each part's own text, split with the part anchors the archive already holds. The build then looks for each signal in that text and stores only the signal and the words matched in the bundle. The Dissector does not ship the text and never shows it in place of the image. (The archive question pages use the same OCR run, with each line's position from `data/question-lines.json`, to lay readable lines invisibly over the image so they can be selected and read aloud; lines that are mostly garbled mathematics are left out.)
- **Two kinds of signal**, 47 in all, in `SIGNALS` in `assets/js/dissector-core.js`. A signal tied to skills ("given that" for conditional probability, "two equal roots" for the discriminant, "increases by 3 % each year" for a geometric sequence) counts only where one of those skills is tagged, so "given that f(1) = 3" is not read as conditional probability. A command term ("hence", "show that", "write down", "exact", "values of", "in terms of", "sketch", "justify") counts wherever it is printed.
- **Asked** in a dissection only. Up to two skill signals from the opening come before the first part's skill; then one signal per part (after its skill in a numbered depth, before the first move in the walk-through), a skill's signal before a command term; no signal twice in a question. Wrong options are the meanings of other signals not printed there: command terms against command terms, skill signals against signals from the learned selection, the part's topic first. "Hence" and "hence or otherwise" are always set against each other, because whether another method is allowed is the thing to read.
- **After a wrong choice** the student is told which wording the meaning they chose goes with ("That is what “write down” would tell you"). After a "hence" on a later part, the part before is named and can be brought into view, with a reminder to check which earlier result is needed.
- **"Exact"** means do not round. A decimal that is the whole value is exact, so the explanation no longer says a decimal loses the mark.
- **Reach.** About four in five exam questions in each course have at least one signal step (322 of 396 in AA SL). "Write down", "show that" and "hence" are by far the most common.
- **Limits.** OCR reads words well and mathematics badly, so signals are words only, and a word the OCR misread is a signal missed. The text has not been proofread, and a line can land in the neighbouring part when a part's anchor is off. After the answer the page says the text was read by machine and to check it against the page. The list of signals and their explanations have not been reviewed by a teacher. Generated exercises have no signal step yet.
- **Decision record 0007** is unchanged by this: a signal quotes words already printed on the page beside it and says what they mean in general.

## The plan of a big part

The plan is the part's method line from the reviewed per-part tags (`skill` in `data/tags*.json`), for example "Find the third angle by angle sum, then apply the sine rule for the diagonal". It is the line the archive prints for the part under "Question breakdown". It is not taken from the markscheme images, which the page still never loads.

- **Options.** The part's own line against two lines from other big parts inside the learned selection. A wrong plan shares no skill with the part, so it is never a second right answer; the nearest are preferred (same statement, then same topic). A line longer than 150 characters is not offered, so 51 of 1,732 big parts have no plan step.
- **After the answer.** The line is split into chunks where it says "then" or has a semicolon, and shown as a numbered list. The split is by wording only; most lines stay as one chunk.
- **Limits.** The lines were written to describe a part, not to be answer options. Some repeat an expression from the question ("Solve cos(x/2 + pi/3) = 1/sqrt2 …"), which makes the right option easy to spot. None has been reviewed for this use. A line does not say what in the question's wording points to the method: that would need a reviewed clue per part, which the data does not have (the start-point's "why" step covers it only for triangle trigonometry, sequences and differentiation rules).

This is the change to [decision record 0007](adr/0007-dissect-exam-questions-without-working.md) that the next section said would be needed, made with the tags' method line instead of the markscheme.

## Examiner wording at the start-point

The rule step asks which rule gets the part started. Before answering, the student can ask to see what each rule on offer needs; the step then counts as answered with help, earns no recognition credit, and the "why does it fit" step is dropped because it has been shown. After the answer the student sees the general markscheme wording for that mark ("attempt to use the cosine rule", M1) and that the mark is for choosing and setting up the rule. The match step asks what in the part tells you to use that rule.

This wording is general: it is the same for every question and comes from how markschemes phrase method marks. No question's own markscheme is opened, quoted or summarised, so [decision record 0007](adr/0007-dissect-exam-questions-without-working.md) is unchanged. The step does not claim the rule is the *first* mark in the part: the tags say a rule is used, not where in the markscheme it comes. Saying what each part's markscheme credits first would need a reviewed line per part taken from its markscheme. The plan step does not do that: it uses the tags' method line.

## Marking the part

A part is marked from the first blank row under the previous part's marks line to its own last line, so its heading and lead-in text are marked with it. The archive anchors a part at the line carrying its label; the page finds the previous part's "[n]" in the right margin of the image to place the true start. The reveal uses the same position.

## Rapid fire

Every step is one quick choice. Prompts are a few words ("Which topic?", "Which part of the syllabus?", "Which rule earns the method mark?", "Why the cosine rule?"), a step offers three options at most (the topic step offers the learned topics), statements and skills are offered in student wording, and the reasons in the match step are short phrases; the full sentence is shown after the answer. A part with several skills is asked "which of these is a skill here?" with one of its skills against two it does not carry, instead of "pick all". In quick-fire a right answer moves on by itself; a wrong one waits to be read. `scripts/check-dissector.mjs` holds these limits.

## Markscheme readings

`data/dissector-first-marks.json` holds, for every part that has a start-point (436 parts in 289 questions), what its markscheme credits first: `first` and `or` in words only, `rules` (the start-point rules the markscheme accepts as a way to start), `used` (rules used anywhere in the part) and an optional `note` for the reviewer. `scripts/build-dissector-data.mjs` bundles `first`, `or` and `rules` for the page.

A reading is shown to the student as "One way to start", with a line saying it was read by machine and is not yet checked, and a wrong choice is answered "Not the start we have for this part". Only a reading marked `"reviewed": true` in the file, which a teacher sets after checking it against the markscheme, is shown as "This markscheme credits first"; none is yet.

Where a part has a reading, `rules` replaces the skill tags as the part's start-point, and a part whose markscheme starts with none of the rules loses its start-point steps. Tags and markscheme agreed exactly on 281 of the 436 parts; in 91 a tagged rule is not how the part starts, in 28 a tagged rule is never used, and in 85 the markscheme accepts a start the tags do not give. After the rule step the student sees the first credited step and its alternatives.

The readings were made by automated reading of the markscheme images, not by a teacher, and the readers did not all treat two cases the same way: a preparatory mark before the rule (finding an angle first), and a part whose rule starts a later sub-part. 196 parts carry a note. They need review before this is relied on; see [decision record 0007](adr/0007-dissect-exam-questions-without-working.md) and issue 491.

## Walk-through (the default)

The walk-through is clue, then first move. For each part, in printed order, it asks what a signal word printed in the opening or the part tells you, then one decision: the rule that gets the part started, or its skill where the part has no start-point. For a part worth 4 marks or more the plan follows, after the first move so it cannot give it away. It never asks for a topic or a syllabus statement: those are shown with the answer and in the summary, and the numbered depths and "Statements only" still drill them. It leans a little toward questions that have a start-point. The focus options below ask neither signals nor the plan.

This replaced an earlier walk-through that asked the syllabus statement until Practice rank 3 and only then the rule. An outside review (December 2026) found that a new student was asked to name a syllabus bucket before being shown anything to notice, and that one statement ("Venn and tree diagrams") was the right answer to two different decisions.

It is not a walk through the whole solution: the readings hold only the first credited step of a part, and only for parts with a start-point. A step-by-step outline of each part would need the full markscheme process read per part and a change to decision records 0001 and 0007.

The welcome screen has an optional, original exponential-equation comparison. It asks which operation gets the exponential term on its own and lets students reveal that first move, without finding the exponent. The example is not part of either question source, and opening it records no attempt, tally or recognition credit.

## Reading routes (pilot)

A second review (December 2026, "Reading the Mathematics") found that every one of the 2,520 generated exercises got exactly one scored decision in the walk-through, and that for 92% of them it was choosing a skill label. The exercise prints several parts; the adapter saw one piece. Naming a label is not reading the mathematics: the student should come away with a relation ("a fixed percentage means the same multiplier"), not a tag.

A **reading route** is an authored, ordered list of two or three decisions for one kind of generated exercise. The walk-through asks them in place of the one skill step:

| Stage | What it asks | Example |
| --- | --- | --- |
| Notice | What the wording or figure tells you | "The opening says “without replacement”. What does that change?" |
| Choose | A valid first move, and why it fits | "Part (b) says “the same colour”. How many paths through the tree give that?" |
| Check | A limit, an earlier result or a condition that changes the answer; only where one matters | "Solving gives more than one value of x. How do you decide which to keep?" |

- **Think first.** The first decision of a route shows its prompt and marks the printed part it is about; the choices appear when the student says they have an answer. Number keys do nothing until then.
- **Near misses.** Each decision has three choices. The two wrong ones are mistakes students make (simple interest for compound, the drop height as the first term), and each is answered with why it does not fit here.
- **Tied to a printed part.** A decision names the opening or a part, and that part is marked on the exercise.
- **Seed-safe.** A route is written in general words, with no value from any exercise, so it is true for every set of numbers the generator makes. Where a decision leans on wording ("without replacement", "complete years"), `scripts/check-dissector.mjs` makes the exercise at every level for 25 seeds and checks the words are printed in that part.
- **Credit for what was shown.** Each decision lists the generator's own skills that a right answer shows. Recognition credit goes to the statements of those skills, and only when every decision was right.
- **A matched exercise.** The summary states the idea to keep and offers one routed exercise from the same area that looks similar and reads differently: a reciprocal graph, then an exponential one with a single asymptote; a fixed weekly increase, then compound interest. A chain of matched exercises does not return to one already done.
- **Where they come up.** With generated exercises in use, the walk-through draws a routed exercise more often than chance. Other depths and the focus options are unchanged, and a generator without a route keeps the one skill step.

The pilot covers fourteen generators in four areas, in `assets/js/dissector-routes.js`:

| Area | Idea | Generated exercises |
| --- | --- | --- |
| Reciprocal graphs | An asymptote is a value the curve gets close to but never takes | Asymptotes from a reciprocal graph; from an equation; one asymptote on an exponential graph |
| Additive or multiplicative change | The same amount added, or the same multiplier | A fixed step with a term and a total; a bouncing ball; compound interest; depreciation to a level |
| Conditional probability | What has already happened changes the group you choose from | Two draws without replacement; a two-way table; the formula in symbols; a test for a condition |
| Roots under constraints | A value that solves the final equation still has to fit the start | A log equation with a domain; squaring both sides; a box cut from card (AI) |

**The routes were written for this pilot and have not been reviewed by a teacher.** Not done: routes for real exam questions (their parts are already asked one by one, but by label), routes for the other generators, and any measure of whether students who use routes start Practice exercises better.

## Focus options

Below the numbered depths the panel offers options that ask one kind of step only: statements only, skills only, first step only (the rule that starts a part and why it fits), and first step for one family of rules (triangles, sequences, differentiation). A first-step option serves only questions that have such a part and asks only about those parts.

## What an answer explains

After an answer the card says what in a question points to the right choice, and after a wrong one what the choice made would have needed, so the student has something to read the next question with:

- **Rule step.** Why the rule fits (its condition from `START`), and for a wrong choice what that rule needs. Left out where the next step asks why the rule fits.
- **Skill step.** A clue for each skill that has one: the condition of its start-point rule, or a line in `CLUES` in `assets/js/dissector-core.js`. `CLUES` starts with the probability diagrams (tree, Venn, grid, union, mutually exclusive, independent, conditional), which share one statement and are told apart only by what the question describes. Other skills have no clue yet and show their name only. **The clues were written for this Alpha and have not been reviewed by a teacher.**
- **Signal step.** Which wording the chosen meaning goes with.

The end-of-round Dissection review uses the same format for archived and generated questions. It shows every decision made, in order within each printed part, with the appropriate answer or alternatives. Missed responses show the student’s choice and available feedback; assisted right answers are labelled separately. Other parts are marked “Not covered in this round”. Exam marks and decisions are not the same score. Source-checked marking guidance can be opened where it was available during the round. The review does not add worked solutions or raw markschemes.

## On a phone and with a keyboard

The card sits under the question on a narrow screen. A new part is scrolled to the top so it is read before the choices, the card has a "Back to the question" link, and after "Next step" focus moves to the new prompt. The exam image's alternative text is still only "Exam question, page n": the Dissector does not ship the OCR text.

## Review of December 2026: what was not taken up

- A separate cold attempt and assisted attempt on every step. Help exists on the rule step only, where there is something general to show.
- Clues for every skill. An unseen contrast now follows a routed generated exercise (see [Reading routes](#reading-routes-pilot)); real exam questions have none.
- Signal steps on generated exercises without a route.
- A text equivalent of the exam image in the Dissector.
- Accepting a second valid representation (a table where the tag says tree) as right. The tags name one; the feedback now explains the difference but the choice is still marked against the tag.

## Review the reading, not the tag

For archived questions, use the actual printed parts. Open with a decision the student must make from the wording or figure. A useful wrong option is a nearby mathematical mistake, not a random method from the same syllabus area. Do not copy the target expression into only the right answer. Feedback points back to the clue and explains one next move without working through the whole part.

For **Show that**, start from an allowed given, definition, or earlier result. Explain that the printed target is a check, not a premise that proves itself. Where a later part actually uses it, name the exact earlier part; let the student revisit it even when the shorter mode skipped that part. A student who did not establish the result can still use the printed result in the later part. Do not guess that “hence” always points to the immediately preceding part. Preserve the distinction between “hence” and “hence or otherwise.”

The seven source-checked pairs in `EXAM_READINGS` are the first batch. In the recommended walk-through, an authored decision replaces the generic skill and plan choices *for that part*; explicit skill and quick-fire modes are unchanged. Where there is no authored decision, keep the clearly separate generic reading rather than claiming the part was reviewed.

Run `node scripts/inventory-dissector-reading.mjs --full` to enumerate the archive parts currently served in the walk-through. It deduplicates shared papers across courses and flags proofs, possible earlier dependencies, large parts and possible answer echoes without copying exam text. A flag is not an error and an unflagged part is not signed off. Check the paper image and any relevant existing method notes, then record each part as either good unchanged, improved and tested, or still uncertain. Start with proof/dependency pairs, then candidate answer echoes, then the remaining parts. See [the archive review ledger](dissector-archive-review.md).
