# Question Dissector: need and scope

Status: proposed, not built. Terms are in the [glossary](../GLOSSARY.md#question-dissector-proposed-section); the boundary with the exam archive is [ADR-0007](adr/0007-dissect-exam-questions-without-working.md).

## The need

Students use the wrong part of the syllabus on a question: SOH CAH TOA on a triangle with no right angle is the standing example. The mathematics is known; the failure is recognising which mathematics the question wants, and so where to start. Practice and Explainers both tell the student the topic before they begin, so neither exercises that decision. The exam archive is already tagged per question part down to the skill, which is the answer key for recognition.

## What is settled

- **Job.** Recognise, then find the start-point. The student never does the mathematics here.
- **Material.** Real exam questions, because the disguise is in the real wording.
- **Recognition depth.** 1 topic → 2 syllabus statement → 3 skill → 4 start-point.
- **Two modes on one ladder.** Depths 1–2 are quick-fire: one multiple-choice answer per exam question, read from its start. Depths 3–4 are a dissection: every part in printed order. A dissection never starts mid-question.
- **Multi-skill parts** belong to dissection, not quick-fire.
- **Start-point** is "name and match": pick the method or formula, then match what the part gives to what the method needs. No substituted values, no working.
- **No progression.** The student picks the depth in a left panel, as in Practice. The Dissector does not unlock, level up or record mastery; Practice remains the place where understanding is assessed.
- **What has been learned.** The left panel also sets the syllabus the student has covered, since only the final year sees the whole course. A question is served only if every one of its parts is inside that selection.
- **Name.** Question Dissector, a new item in the top banner.

## What the data supports today (AA SL)

| | |
| --- | --- |
| Tagged exam questions / parts | 396 / 1,128, all tagged to skill |
| Parts with more than one skill | 609 |
| Parts spanning two topics | 143 |
| Questions wholly inside topic 1 / topics 1–2 / 1–3 / 1–4 | 46 / 115 / 188 / 283 |
| Parts whose skill has a reviewed formula in the Practice registry | 197 (21 of 266 skills) |

Depths 1–3 are covered by existing tags. Depth 4 is covered where the Practice reference registry has the skill, which already includes triangle trigonometry (right-triangle ratios, sine rule, cosine rule both ways, area) with a one-line condition for each formula. The other courses have their own tag files and were not measured.

## Open questions

1. **Depth 4 coverage.** Recommended: launch depth 4 for triangle trigonometry only, where the registry is complete and the standing example lives, and extend the registry skill by skill. Not yet confirmed.
2. **Wrong options.** Recommended: no tag carried by the part is ever offered as a wrong option, and wrong options are drawn from the learned selection. Which skills count as near neighbours of which (sine rule / cosine rule / right-triangle ratios) needs a reviewed list.
3. **Learned selection.** Recommended: reuse the Practice scope so it is set once. Not yet confirmed; a separate selection would need its own glossary term.
4. **Practice as the assessor.** Settled that the Dissector records no mastery. Unsettled whether it should read Practice progress (for example to suggest what counts as learned) or only link out to Practice.
5. **After an answer.** Whether the student sees only the correct tags, or also a line on what in the wording signals them, which would have to be written and reviewed per part.
6. **Quick-fire on a question whose opening part has several tags**: exclude it, or accept any of its tags.
7. **Must-not-work case for review.** Proposed: no markscheme, Scratchpad, Watch or formula panel reachable from a question while it is being dissected.
