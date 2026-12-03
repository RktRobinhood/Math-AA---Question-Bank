# Prior Knowledge in Explainers

Prior Knowledge is an optional bridge for students in all four course views, based on the teacher's *Pre-Diploma Programme Mathematics: Bridge & Remediation Guide*. It has its own rail section rather than becoming a sixth DP syllabus topic. It is one collapsed section in the rail, with five named categories inside and no lesson rows beneath them. Clicking a category opens its lessons in the existing Cards or List view. Check two or more categories to build a combined results set and move through it with the existing lesson sequence. The five regular DP topics keep their two-level navigation.

A DP lesson can revisit the same mathematics at a different depth. In the bridge, the emphasis is on an earlier stumbling block, one worked method at a time, and an independent attempt before the reveal. Related DP lessons below are onward reading, not syllabus tags for the refresher.

| Bridge code | Refresher focus | Where it helps next |
|---|---|---|
| P1.1 | Number sets, directed numbers, order of operations and absolute value | F02, Functions and domain |
| P1.2 | Fraction operations and equivalent representations | N02, N03, Sequences and series |
| P1.3 | Ratio, unit rates, percentage multipliers and reverse percentages | N04, Growth and finance |
| P1.4 | Integer exponents, scientific notation and calculator E notation | N01, Scientific notation; N05, Exponents |
| P1.5 | Simplifying and rationalizing surds | G06, Exact trigonometric ratios (where available) |
| P2.1 | Expand brackets, collect terms and recognize identities | F06, Quadratics |
| P2.2 | Factor out common terms and factor quadratics | F06, Quadratics |
| P2.3 | Factor, simplify and combine algebraic fractions without losing exclusions | F08, Rational functions (where available) |
| P2.4 | Linear equations, inequalities and rearranging formulas | F02, Functions; F03, Composite and inverse functions (where available) |
| P2.5 | Solve quadratics by factoring, completing the square or using the formula | F06, Quadratics |
| P3.1 | Coordinates, gradients, distance and midpoints | F01, Straight lines; G01, 3D geometry |
| P3.2 | Graph a line and solve two linear equations by hand | F01, Straight lines; N12, Systems (where available) |
| P4.1 | Angle rules, polygon sums and circle theorems | G02, Triangle rules |
| P4.2 | Congruence, similarity and dimensional scaling | G01, 3D geometry; G02, Triangle rules |
| P4.3 | Length, area, volume, surface area and unit conversion | G01, 3D geometry |
| P4.4 | Pythagoras, right-triangle ratios and degrees mode | G02, Triangle rules; G04, Bearings and elevation |
| P5.1 | Set notation and Venn diagram regions | S06, Venn diagrams and trees |
| P5.2 | Sample spaces, expected counts and trees | S06, Probability with Venn diagrams and trees |
| P5.3 | Centre, range and introductory data displays | S03, Centre and spread; S04, Correlation |

## Catalogue and release

- A published Prior Knowledge entry uses a stable internal lesson ID (`P01` to `P19`), its public bridge code (`priorCode: 'P1.1'`, etc.) and an empty DP `codes` object. All four courses can open it. It is not labelled as official DP content.
- Add a lesson to the catalogue only when the lesson script, generated captions and any referenced diagrams are present. The site should never show empty placeholders for unshipped refreshers.
- The player, canvas rules, card/list views and keyboard navigation are the same as for DP lessons. Do not send students into an unrelated DP practice set: the player hides the Practice link unless a genuinely mapped route exists. Each lesson still has its own silent attempt and solution.
- Regenerate captions with `node scripts/build-explainer-captions.mjs`, then use `node scripts/check-explainers.mjs` and the real desktop/mobile canvas checks. Export exact pending recording lines with `node scripts/export-explainer-narration.mjs P01 …`. Recording generation and timing alignment are separate from releasing the lesson.
