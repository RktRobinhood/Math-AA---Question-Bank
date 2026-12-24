# Practice: what is thin and what to build next

Practice left beta in December 2026. Every subtopic of all four courses has generated exercises with worked solutions, and every generated answer is checked by an independent verifier. This page lists what is still thin and which kinds of practice do not exist yet.

The current numbers per subtopic are in [practice-coverage.md](practice-coverage.md), which the build regenerates. Check there before starting work.

## 1. What the December 2026 review did

The review compared the skill list of each course with the generators offered at levels 1 to 4, and read every Challenge family against the syllabus.

- **Skills with no exercise below Challenge** were closed in four batches: `skill-gaps-sl.js`, `skill-gaps-aa-hl.js`, `skill-gaps-ai-sl.js` and `skill-gaps-ai-hl.js`.
- **Challenge questions that needed a method outside the course** were changed so that the stem gives the rule, or were withdrawn from that course.

A second pass then added variety, so that a long session on one subtopic does not repeat itself:

- **Ways of asking** (`vary-*.js`): new question types at levels 1 to 4 in every subtopic. The aim was five each at levels 1 and 2, four at level 3 and three at level 4.
- **Challenges** (`chal-*.js`): multi-step and word problems at level 5, so that every subtopic of every course appears in at least two.
- **Investigations** (`chal-a-3.js`): long questions in the style of HL Paper 3.
- **Warm-ups** (`warm-*.js`): prior-learning questions at level 0 for a student who is stuck at level 1.
- **Typed algebra** (`ans.expr`) replaced self-marking wherever the answer can be checked. What is still self-marked is proofs, "show that" questions, sketches and written explanations.

## 2. Skills still without a generated exercise

| Course | Skill | Why |
|---|---|---|
| AA SL, AA HL | Complete a numerical "show that" with a given answer (1.6) | The answer is given, so there is nothing for Practice to mark. |
| AI HL | Plot Euler output as a phase-plane trajectory (5.16) | Practice cannot ask a student to draw. |
| AI HL | Linearise a non-linear system near an equilibrium point (5.17) | The method is not prescribed by the guide, although one past-paper question leads students through it. |

Some skills have exercises at levels 1 and 2 only. Most are single steps (read an asymptote, classify data, state a domain), which exam questions use inside longer ones. `exam-gaps.js` added exam-level questions for the three judged most useful: trigonometric identities (AA SL 3.6), the graph of f(|x|) (AA HL 2.16) and equilibrium points (AI HL 5.17).

## 3. Kinds of practice that do not exist yet

- **Sketching tasks.** The engine can draw graphs and ask a student to pick one, but cannot ask them to sketch. These would be self-marked against a drawn answer.
- **Long proofs.** Proof exercises are self-marked, so they are kept few.

## 4. Smaller known limits

- **Worked solutions are checked for notation, not for teaching quality.** Every answer is verified at 300 seeds, but the lines of working were read at a few seeds only, by reviewers who were AI, not teachers. Report any that students find unhelpful.
- **The lint rejects the word "null"**, so hypothesis-test questions say $H_0$ rather than "null hypothesis".
- **Practice worksheets print through the browser** rather than through Set up and export, so they have no cover sheet or Word version.

## How to add content

Ideas for new question types are in the [practice source library](research/practice-sources/README.md).

The recipe (generator, independent verifier, catalogue fragment, checks) is in [practice-engine.md](practice-engine.md), sections "Adding a generator and its verifier" and "Writing generators for AA HL, AI SL and AI HL content". Each batch is three new files and touches nothing else.
