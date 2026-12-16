# Dissector teaching and evidence contract

Teach a student to decide **what is being asked**, **what to try first**, **what to write down**, and **what an earlier result lets them do next**. The Dissector does not solve the question or teach syllabus-tag recognition as a substitute for reading the mathematics.

## Classify what this part asks the student to do

| Demand | Ask the student to recognise | Evidence worth teaching |
| --- | --- | --- |
| Read | Which feature already contains the requested value? | Point to the right feature or label and write the value in the required form. |
| Evaluate | Which input goes where, and in what order? | Show the substitution or intermediate value that makes the transformation visible. |
| Model | What event, representation, equation or relationship fits the givens? | Show the setup that turns the wording or figure into mathematics. |
| Establish | What given or justified result can start the derivation? | Reach the printed target without treating it as a premise. If reasoning backwards is used, check the steps are reversible or present the proof forwards. |
| Construct | What pieces are needed to build the requested object? | Show how the pieces connect: for instance, a point and a gradient give a line. |
| Justify | What fact, comparison or calculation makes the conclusion follow? | State the conclusion and the relevant evidence together. |

Use the dominant demand for the part or subpart; a substantial part can span several. The classification is an authoring guide, not another vocabulary quiz. A tangent in a story does not make every part calculus. Tag the mathematical operation assessed and preserve separately assessed secondary operations.

## Read the marks without inventing a rule

1. Read the actual command, requested output and part-level marks. The count is a cue to check the demand, not a rule for how many lines to write. Two one-mark parts can demand different actions.
2. Use OCR to locate candidate mark annotations and method alternatives, then inspect the corresponding printed question and markscheme crop. Confirm that the annotation belongs to the correct part and route. OCR alone is never a source-checked decision.
3. Paraphrase the observable evidence. In IB notation, **M** is an attempt at a correct method, **A** is the answer or accuracy and may depend on the method, and **R** is reasoning. A parenthesised mark can be implied as the scheme allows. Keep grouped awards such as A2 intact. AG means the result is given, not an extra mark. Follow-through, alternatives and route-specific scoring are not interchangeable. If the total or role is uncertain, leave the part-level breakdown unpublished and record it for review.
4. Ask a decision that would improve the student’s actual response. Hide the source and reject a right option that stands out through an echoed word, length, or impossible distractors. Restore the source: check that each wrong option reflects a plausible reading error. Use a short unscored note for a universal convention. Show little or no working when the instruction allows it; don't invent a boxing or working requirement.
5. After the decision, give one sentence that points back to the clue, plus an optional **What earns the marks?** panel only for verified content. Where the decision answers an error the subject reports keep naming, the page adds that finding from `REPORT`; do not restate it in the feedback. Do not copy the numeric answer, a solution line, or the markscheme text. Let the student use a printed result in later parts even after a failed proof. If “hence” is required, name what it refers to; if another route is allowed, say so and never penalize a mathematically valid alternative.
6. Verify through the student entry point. Record whether the part passed unchanged, was revised and tested, or still needs source verification. A lint flag is not an error and does not count as review.

For generated families, apply the same demand and viable alternatives across seeds. Label response guidance as advice for the generated exercise, not official marks. For Challenge, separate the initial setup from the decisions that bridge two or more ideas. Do not claim a case-specific mark breakdown without source-checked evidence.

## Source and build

Add source-checked evidence in `data/dissector-response-evidence.json` keyed by canonical archived question ID and printed part label. Include the inspected markscheme crop, paper part total, demand class, grouped evidence and the plain-English advice. Confirm totals and each accepted route before bundling; keep uncertain/alternate evidence out of the bundled subset until reviewed. `node scripts/build-dissector-data.mjs --check` guards source status and mark totals; the student receives only independent teaching paraphrases for the exact part, never the OCR, markscheme image or worked answer. Use [the review ledger](dissector-archive-review.md) for audited IDs and [the ADR](adr/0007-dissect-exam-questions-without-working.md) for the separation from worked solutions.

Official references: IB [AA command terms](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=96), [AI command terms](https://ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=97), [AA specimen instructions for examiners](https://ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-specimen-papers-en.pdf#page=69).

When the scheme offers materially different full routes, store named alternatives rather than one combined list. Both routes must independently account for the part total, and each must identify its checked crop. Mark visibility only when the exact scheme supports it; `implied` indicates evidence can be apparent from the working rather than needing a separate line. The student sees “You only need one valid method,” with each route separately expandable. If the route is partial, the format can't represent the condition, or the source is unclear, keep the first-move teaching and leave the marking panel out.
