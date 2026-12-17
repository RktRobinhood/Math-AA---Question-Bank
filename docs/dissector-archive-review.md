# Dissector archive review ledger

Track checks against the printed question, at part level. A checked choice should exercise a specific clue or decision; a checked handoff names the earlier result's role, not just its number. Do not copy full exam stems, markschemes, answers, or formula targets into the ledger.

| Archive question | Parts improved | Student decision | Later use |
| --- | --- | --- | --- |
| AA SL May 2026 TZ1 P1 Q5 | a, b | Re-express a logarithm with a common base | Substitute the equivalent expression |
| AA SL May 2026 TZ2 P1 Q4 | a, b | Choose the order of composition | Recognise a quadratic structure in an exponential |
| AA SL May 2026 TZ3 P1 Q4 | a, b | Combine logs, then interpret the exponent | Connect two expressions for the same variable |
| AA SL May 2026 TZ3 P2 Q7 | c, d | Use fixed volume to remove a variable | Minimise the resulting area, not the fixed volume |
| AA HL May 2026 TZ2 P1 Q11 | c, d | Prepare each reciprocal for binomial expansion | Integrate the approximation rather than solving the exact problem again |
| AI SL May 2026 TZ3 P2 Q5 | c, d | Distinguish height, radius and slant height | Graph a volume against its actual input |
| AI HL November 2021 P1 Q17 | a, b | Choose disk radius and axis of integration | Interpret a full bowl as an endpoint |

The reading inventory includes 1,466 distinct archive questions and 5,167 parts at the baseline used for this batch. The triage pass is not equivalent to a source check. Only parts listed above are signed off in this batch. Work through the OCR flags with an image check, add findings here, and keep the shared-paper cross-listings deduplicated.

## Batch 2: transferring a result across representations

| Archive question | Parts improved | Student decision | Later use |
| --- | --- | --- | --- |
| AA SL May 2026 TZ2 P1 Q5 | a, b | Convert a log sum to a product to see cancellation | Reuse the cancellation pattern with a different endpoint |
| AA HL May 2026 TZ3 P2 Q12 | b, c | Differentiate the given substitution relation | Solve the transformed equation, then return to the requested variable |
| AI HL May 2023 TZ2 P1 Q17 | b, c | Separate variables when the first numerical step is undefined | Evaluate the supplied explicit solution instead of restarting Euler |
| AI HL November 2025 P2 Q7 | c, d, f, g | Use singularity, then exploit a symbolic relation or a diagonal power | Combine exact eigenvalues and the supplied sequence formula, without redoing the matrix work |

This batch checks 10 more parts against the printed questions. Other parts in those questions retain their existing reading unless listed.


## Batch 3: read the diagram, then use the right result

| Archive question | Parts improved | Student decision | Later use |
| --- | --- | --- | --- |
| AI SL May 2025 TZ1 P2 Q5 | a, c, d | Use the midpoint and bisector gradient; check distances from coordinates | Use the grid area in (d)(i), not the distance in (c), and scale both dimensions |
| AA SL May 2024 TZ1 P2 Q9 | b, c | Combine the fixed area with the cosine rule | Use the side product and the sum of squared sides together |
| AA SL May 2025 TZ1 P1 Q9 | a, b, c | Read diameter versus radius and include both cylinder ends | Reuse the earlier lengths or another valid derivation; relate the two surface areas |
| AA SL May 2025 TZ2 P1 Q6 | a, b | Use both perpendicular coordinate components | Minimize the squared distance, not height or slope |

The within-part handoffs in the Voronoi problem intentionally do not show a jump to the preceding lettered part.

## Before marking an item reviewed

1. Hide the printed question. Read the decision and choices as a cold student. If the correct choice stands out from repeated words, option length, or having the only credible method, rewrite it. A general command-term reminder can still be useful as an orientation tip; it is not evidence that the student understood this particular question.
2. Restore the printed question and verify the actual clue. Each wrong option should follow from a plausible misreading or mathematical error. Keep shared terminology where it helps; the choices must differ in what students do with it.
3. For a proof, check what the student may assume. Planning backwards is fine: an argument presented backwards needs reversible steps under the stated conditions, or it should be written forward. Simply assuming the target does not prove it. In a linked part, the result printed by the exam can be used without proving it again.
4. Verify the decision, feedback and linked part in the actual student view. Keep the optional hint, a wrong choice and an independently correct method distinct.

The script samples three fixed seeds when choices can vary and flags source wording, wording in the decision itself, and some symbolic matches separately. It also labels generic proof orientation separately. Use `--self-test` to check a few known false-positive and false-negative patterns. These are review queues for the current walk-through, not measures of teaching quality or evidence of complete coverage.

**Original proof-to-use control for future routes.** For positive x, the target x + 1/x ≥ 2 follows from (x − 1)² ≥ 0. A student can start with the square, or start with the target and use only equivalent steps: multiply by the positive x, then factor the difference as a square. Do not mark the second approach as circular. A useful follow-up asks whether a value strictly below 2 can occur, whether or not the proof step was completed. Contrast with trying to prove √(x²) = x for arbitrary real x by squaring: the squared equality does not imply the original for negative x. This is a review fixture, not a live exercise.

## Batch 4: distinguish the actual representation or first move

| Archive question | Parts improved | Student decision | Later use |
| --- | --- | --- | --- |
| AA SL November 2021 P1 Q4 | a, b | Consider the two weighted branches, not one pooled draw | Compare a conditional probability with the overall probability |
| AA SL May 2026 TZ1 P1 Q6 | a, b | Count the overlap once, in the event that includes it | Use whole-event probabilities in the independence relationship |
| AA SL May 2023 TZ2 P2 Q9 | b, c, d, e | Update one bag within a game and reset between games | Extend the earlier probability, take its complement, then model the scoring paths |
| AA SL May 2021 TZ2 P1 Q6 | whole item | Start from the given cosine and the adjacent sides | A constructed right triangle is valid; the original triangle is not right-angled |

The Dissector can show a reviewed decision about a representation even when no command term was extracted from the paper. These replace generic choices at that part only and do not award syllabus-tag credit.

Where a “Show that” part has no reviewed decision, the general question (where does the working start?) is asked once per question, with the two errors the subject reports name as its wrong options: working back from the printed result, and putting it in to check. This replaced an optional tip in December 2026, because the reports name this error more than any other command term. Reviewed proof decisions still ask the student to choose a mathematical action.

## Marks and command terms

Do not ask students to define “Write down” as a multiple-choice exercise. A command-term card should change what they actually write, or distinguish a plausible incorrect approach. In the reported AA SL November 2021 P1 Q5, both (a) and (b) carry one mark: (a) reads the tangent gradient directly; (b) needs a substitution to find the height. The third part uses the inner function before the outer one; the final part needs the earlier point and a slope from the chain rule. Review the mark allocation alongside the command and mathematical demand, not as a rule that one mark always means “no working.” Boxing is not part of the command; write the requested answer clearly in the answer space.

Primary reference: IB Mathematics [Analysis and approaches glossary](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=96) and [Applications and interpretation glossary](https://ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=97).

The AA SL/HL shared archive tags now distinguish the gradient in (a), substitution and function notation in (b), composition in (c), and chain rule plus tangent construction in (d). Tag the operation that earns the method marks, not every idea mentioned in the setup. The tangent still explains why the height can be read from its line; it is not the operation assessed in (b).

## Mark evidence baseline

Use the [teaching and evidence contract](dissector-teaching-contract.md) before signing off a part. Eight independent teaching summaries have been checked against the exact printed marking for the reported four-part tangent/composition item, the two-box probability and justification item, a “show that” composition step, and an optimization/second-derivative justification. This count is separate from the broader content review. Only this verified subset has an exact mark breakdown; remaining parts show the printed total without inferring the allocation.

The next evidence batch includes AI SL May 2026 TZ3 P2 Q5 (c–d) and AI HL November 2021 P1 Q17 (a–b). In the cone problem, the exact scheme accepts backwards reasoning, but still needs to see the right-triangle relationship; the calculator part instead separates the maximizing angle, volume and dependent radius. In the bowl problem, the correct variable and limits matter to the derivation, and the next part can reuse the printed result. The source-checked evidence set now totals 12 parts.

The next five verified parts add AA HL May 2026 TZ3 P2 Q12 (b), and AI HL November 2025 P2 Q7 (c, d, f, g). They distinguish implicit differentiation and substitution marks, a symbolic verification with two accuracy marks, accepted groupings of a matrix product without reordering factors, and exact reuse of earlier results. The seven-mark differential-equation solution in Q12(c) has multiple distinct scheme routes and is not included in the exact breakdown yet. The evidence set is now 17 parts.

The AA HL differential-equation solution (May 2026 TZ3 P2 Q12(c)) now uses two separately verified seven-mark routes, not one fourteen-mark checklist. The integrating-factor and substitution/separation methods converge on the same initial-condition and return-to-variable evidence, where the scheme allows implication. The verified set totals 18 parts. The official AI SL binomial-tail example discussed in review is not bound to an archive ID: the available November 2025 Q7 crops were different variants. It remains a useful control for future alternate-route work.

AA SL May 2026 TZ1 P1 Q5 and Q6 add four verified marking summaries for three distinct logarithm derivations, a three-mark handoff using the printed identity, and separating whole-event probabilities from the overlap. The independence solution shows why the set relationship comes before the quadratic; the logarithm proof offers three independently complete routes and does not ask students to show all of them. The evidence set is now 22 parts.

AI SL May 2025 TZ1 P2 Q5(a,c) and AA SL May 2024 TZ1 P2 Q9(b,c) add four verified examples. The first pair separates finding a bisector from justifying a tie (distances or intersection); the second separates independently credited area and cosine-rule work, then permits either eliminating an unknown or graphing both constraints with a common subject. The Voronoi area routes in Q5(d) are still held for review rather than flattening work across separate methods. The evidence set is now 26 parts.

AA SL May 2023 TZ2 P2 Q9(b–e) adds four source-checked parts. Two equally weighted two-mark parts require different evidence: the proof uses the changed draw probabilities and their product, while the follow-up extends it by one draw. The next part accepts either the complement or the sum of all successful cases. The six-mark question scores the two paths independently before the expected-value and strict whole-number threshold work. The (a) subparts are not included in this set. There are now 30 verified marking summaries.

**Calculator-allowed exemplar, AI HL May 2025 TZ1 P1 Q9(a–b).** Keep the daily continuous cutoff and pass the unrounded probability to the discrete count. The exact scheme credits a labelled normal-tail sketch or evidence of CDF. An optional TI-Nspire normal-tail lesson is offered only for this reviewed decision on a calculator-allowed paper with the option enabled. The distinct second decision is what gets counted after the recording condition changes.

**Reading two asymptotes, AA SL May 2025 TZ1 P2 Q9(c–d).** Distinguish an input restriction from a limiting output; require equations for both. Then reuse those lines under inverse reflection. The exact scheme also credits rearranging to find the inverse, so the two short marking routes are shown separately. No calculator step or reciprocal-sketch mark breakdown added.

## Two examiner-informed lessons

- **AA SL November 2025 TZ3 P1 Q4 (a–b):** distinguish an overlap from a union and a given conditional chance from a whole-event chance. Then reuse the overlap with the new conditioning set. The November report identifies independence assumptions and the wrong numerator; the exact markscheme supports showing a correct complement or numerator and the conditional setup even when a student cannot finish.
- **AA SL May 2025 TZ1 P1 Q9 (a–d):** see what the triangle measures, set up both surface pieces, justify why cancellation is allowed, and use the printed tangent result in the volume step. The May report identifies the missing nonzero condition and unused tangent relationship. The exact scheme shows what to leave on the page even if the proof or final simplification stalls.

Both are Paper 1, so the lesson focuses on diagram and algebra rather than calculator use. These are exemplars for transferable decisions, not a coverage target. The optional marking summaries are independently checked against the applicable scheme.
