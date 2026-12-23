# Practice: what is thin and what to build next

Practice left beta in December 2026. Every subtopic of all four courses has generated exercises with worked solutions, and every generated answer is checked by an independent verifier. This page lists what is still thin and which kinds of practice do not exist yet.

The current numbers per subtopic are in [practice-coverage.md](practice-coverage.md), which the build regenerates. Check there before starting work.

## 1. What the December 2026 review did

The review compared the skill list of each course with the generators offered at levels 1 to 4, and read every Challenge family against the syllabus.

- **Skills with no exercise below Challenge** were closed in four batches: `skill-gaps-sl.js`, `skill-gaps-aa-hl.js`, `skill-gaps-ai-sl.js` and `skill-gaps-ai-hl.js`.
- **Challenge questions that needed a method outside the course** were changed so that the stem gives the rule, or were withdrawn from that course.

## 2. Skills still without a generated exercise

| Course | Skill | Why |
|---|---|---|
| AA SL, AA HL | Complete a numerical "show that" with a given answer (1.6) | The answer is given, so there is nothing for Practice to mark. |
| AI HL | Plot Euler output as a phase-plane trajectory (5.16) | Practice cannot ask a student to draw. |
| AI HL | Linearise a non-linear system near an equilibrium point (5.17) | The method is not prescribed by the guide, although one past-paper question leads students through it. |

Some skills have exercises at levels 1 and 2 only. Most are single steps (read an asymptote, classify data, state a domain), which exam questions use inside longer ones. The ones worth adding at exam level first are trigonometric identities (AA SL 3.6), the modulus transformations (AA HL 2.16), and equilibrium points (AI HL 5.17).

## 3. Kinds of practice that do not exist yet

- **Prior-learning refreshers (level 0)** exist for a few subtopics only.
- **Sketching tasks.** The engine can draw graphs and ask a student to pick one, but cannot ask them to sketch. These would be self-marked against a drawn answer.
- **Long proofs.** Proof exercises are self-marked, so they are kept few.
- **HL Paper 3 investigations.** Practice has no generated ones.

## 4. Smaller known limits

- **Worked solutions are checked for notation, not for teaching quality.** Every answer is verified at 300 seeds, but the lines of working were read by eye at a few seeds only. Report any that students find unhelpful.
- **The lint rejects the word "null"**, so hypothesis-test questions say $H_0$ rather than "null hypothesis".
- **Practice worksheets print through the browser** rather than through Set up and export, so they have no cover sheet or Word version.

## How to add content

The recipe (generator, independent verifier, catalogue fragment, checks) is in [practice-engine.md](practice-engine.md), sections "Adding a generator and its verifier" and "Writing generators for AA HL, AI SL and AI HL content". Each batch is three new files and touches nothing else.
