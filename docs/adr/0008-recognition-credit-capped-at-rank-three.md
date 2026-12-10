# 0008 · Recognition credit counts toward Practice mastery, capped at rank 3

Status: Proposed (Alpha trial)

The Question Dissector first recorded nothing, so a student who could already name every topic kept being asked it and correct recognition counted for nothing. A part recognised with every step right now adds a small recognition credit (10 toward the usual 60) to its syllabus statement's mastery rank in Practice, but only below rank 3: recognition is real early evidence, and above that only doing the mathematics shows more. A statement at rank 3 or above loses its topic and statement steps in the Dissector, and quick-fire stops serving questions that open on it. This won over a separate Dissector score because one rank per statement is what the student and teacher already read. Surprises: a student can reach rank 3, and so start Practice at level 3 there, without solving anything; the Dissector now loads the Practice engine on every visit to open the save; recognition is never an attempt and a wrong answer costs nothing. What may be shown on a real exam question ([0007](0007-dissect-exam-questions-without-working.md)) is unchanged.

Evidence: [`learner.recognise`](../../assets/js/engine/learner.js), [engine contract](../practice-engine.md), [Dissector rules](../../assets/js/dissector-core.js), [checks](../../scripts/check-dissector.mjs).
