# Open generator repositories and variant engineering

Copied from [issue 371](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/371) in December 2026. The text is as written there; only links between these files changed.

Parent: [#361](361-ib-mathematics-problem-source-library-and-archive-review.md) · Practice design ledger: #319

## First review slice

Inspect WeBWorK and STACK for structural randomization and feedback patterns, not ready-made imports. Check author/license per template before considering any direct reuse, and keep dependencies out of the student engine unless separately agreed.

## Review and handoff

Record each exact source item once: source ID, year/paper/item, solution read status, assessed topic(s), additional prerequisites, Practice comparison, disposition and next unread range. Send only distinct, solved, syllabus-checked original designs to #319. Archive rows below are imported research leads, not verified permissions or claims of IB equivalence.

## 12. Machine-readable and open question banks

These are especially valuable for a scalable question generation engine. A source may be excellent for procedural variation or validation without being a high-quality challenge source itself.

| ID | Source and access | Priority / fit | Machine-readable potential | Cautions |
|---|---|---|---|---|
| OER-01 | [WeBWorK Open Problem Library](https://github.com/openwebwork/webwork-open-problem-library) | P1; all | PG source, mathematical taxonomy, randomized variables, answer checks; tens of thousands of problems by project reports | Default OPL content licence generally CC BY-NC-SA 3.0; inspect individual files; university content often exceeds IB |
| OER-02 | [STACK question library](https://docs.stack-assessment.org/en/STACK_question_admin/Library/) | P1; all | Moodle/STACK question data, symbolic algebra, validation and feedback trees; project reports thousands of questions/templates | Check individual collection licences, dependencies and CAS assumptions |
| OER-03 | [Numbas public question bank](https://numbas.mathcentre.ac.uk/projects/public) | P1/P2; all | Randomized variables, question definitions, diagrams, adaptive marking and feedback | Different public projects have different licences; public viewing is not blanket reuse |
| OER-04 | [OATutor Content](https://github.com/CAHLR/OATutor-Content) | P2; all | Structured content in repository, hints/scaffolding, algebra, statistics, precalculus and calculus | Repository declares CC BY 4.0; confirm provenance, embedded assets and individual content; many tasks are routine |
| OER-05 | [OpenStax books](https://openstax.org/new-subjects/math-books) | P1; all | Web chapters, exercises and answer material; section classifications | Licence varies by title/edition; source structured extraction must respect terms |
| OER-06 | [Mathcentre randomized practice](https://www.mathcentre.ac.uk/students) | P2; all | Links to DEWIS, Maths E.G. and Numbas-style generation | Mainly support and routine questions; code and question rights may differ |
| OER-07 | [OpenIntro datasets](https://www.openintro.org/data/) | P1; AI SL/HL | Downloadable datasets enabling original generation | Verify dataset-specific licence and metadata |

**Important distinction:** open source software is not synonymous with openly licensed question content. A GitHub code licence may govern the repository structure or scripts but not third-party exam questions included in it. Likewise, a Creative Commons licence for a question does not automatically cover all images or external datasets.

### What to inspect inside a template

- Variable constraints, sampling range and excluded values.
- Whether solutions and marks remain valid after randomization.
- Equivalent answer handling, rounding rules, units, domain restrictions and alternative solutions.
- Whether graphical labels and diagrams are generated from the same parameters as the solution.
- Whether different variants require different reasoning or merely different arithmetic.
- Original source metadata and exact licence notices.

---
