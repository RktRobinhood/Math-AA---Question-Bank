# Exam part difficulty

Issue [#536](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/536). The owner decided the scale and the review route on [wasteland-academy#726](https://github.com/RktRobinhood/wasteland-academy/issues/726). An agent assigns the levels and checks them against Practice. The owner does not review them.

## Where it lives

Each AA SL part in `data/tags.json` carries `difficulty` (1 to 4) and `difficultyReason` (one line naming what the markscheme awards). The file's top-level `difficulty` object records the scale, the topics finished so far (`topics`) and one entry per batch, giving who assigned it, when, and the calibration result. `node scripts/build.mjs --check` refuses:

- a value other than 1 to 4,
- a level without a reason, and
- a part with no level whose first code is in a finished topic.

Wasteland's bank exchange reads `difficulty` from the part.

## The scale

These are the same levels as Practice (`QBEngine.LEVELS`) and Wasteland's `game/data/catalogue.json`, so a level means the same thing in both repos. One level is given per part, judged from the work the markscheme rewards. Marks are a guide, not the rule.

| Level | Name | A part is at this level when |
|---|---|---|
| 1 | Recall | One step: write down a value, read a graph or table, quote a fact, make one substitution or press one calculator key. Usually 1 to 2 marks. |
| 2 | Procedure | One skill in a few routine steps, where the question or an earlier part makes the method clear. Usually 2 to 4 marks. |
| 3 | Paper 1 exam level | Several steps, or two chained skills, done by hand in a familiar exam form. Usually 4 to 7 marks. A shorter part counts when its key idea is not signposted. |
| 4 | Paper 2 exam level, or a harder Paper 1 item | Multi-step exam work where the calculator does part of the solution beyond one keystroke: solving an equation the student set up, finding the least n from a table, or building a model from context. Also a Paper 1 part that combines conditions, needs an unsignposted strategy, or is a proof or "show that" whose steps are not laid out. |

Tie-breaks:

- A Paper 2 part that is one substitution or one keystroke is level 1 or 2.
- A routine Paper 2 part that uses one skill is level 2.
- A "show that" whose steps are given in the stem is at most level 3.
- A part that only copies an earlier result is level 1.

## Checking against Practice

Each batch is checked against Practice in two ways.

1. **Blind sample.** Practice questions from the batch's topic, at known levels, are rated on this scale with their level, marks and generator hidden. The check counts how often the rating matches the level Practice gives them.
2. **Linked parts.** The catalogue links some exam parts to a question type (`types[].parts`). Each linked part is compared with the levels that type's AA SL generators cover. A part that is not at one of those levels explains why in its reason. Usually the exam asks one step of a chain that Practice asks as a whole, or adds a step the generators do not ask.

## Batches

### Topic 1, Number and algebra (160 parts, 2027-01-01)

The parts were split into four batches. Each batch was rated from its markschemes by a separate agent, under Paperclip FAL-2265.

- **Blind sample.** 48 Practice items (12 at each of levels 1 to 4, generators with a Topic 1 primary code, seed 7). 31 ratings matched exactly (65%) and 47 were within one level (98%). The first version of the rubric treated level 4 as unsignposted problem-solving, and its ratings matched 30 (62.5%) exactly and 42 (88%) within one level. The rubric was changed to Practice's meaning of level 4, and the parts were re-rated against the new version.
- **What still differs.** Practice sets a whole generated question's level by its total marks band, while the blind rater judged the hardest single decision. Of the 17 mismatches, 11 are routine multi-part contextual questions that Practice puts at level 3 or 4 and the rater put one level lower. In 5 the rater was one level higher. Only one, a mean of three standard-form values that Practice calls level 4, was two levels apart.
- **Linked parts.** 95 of the 124 linked parts sit at one of their type's levels. Of the other 29:
  - 15 are single steps of a chain that Practice asks whole. These are mostly the compound-interest parts on one TVM solve, at level 1 or 2 against Practice's 3 to 4.
  - 10 are exam parts that add an unsignposted condition or a proof. Examples are the binomial-with-unknown-n questions and the log-terms-arithmetic proof.
  - 4 sit between a type's two levels.
- **Level spread.** Level 1: 28 parts. Level 2: 68. Level 3: 37. Level 4: 27.

### Topic 2, Functions (226 parts, 2027-01-02)

The parts were split into four batches of about 56, each rated from its markschemes by a separate agent, under Paperclip FAL-2280. The rubric is unchanged from Topic 1. After the four batches were compared, one 2-mark Paper 1 part that adds a single condition to the previous part's result was moved from level 4 to 3, because the earlier part signposts it.

- **Blind sample.** 48 Practice items (12 at each of levels 1 to 4, generators with a Topic 2 primary code, seed 7). 34 ratings matched exactly (71%) and 47 were within one level (98%).
- **What still differs.** Of the 14 mismatches, 5 are 2-mark level 1 items (two table or graph look-ups, one rearrangement) that the rater put at level 2. 5 are level 4 items that the rater put lower: contextual questions done by hand, and one GDC solve of a single given equation on two intervals. That one, which the rater called level 2, was the only rating two levels apart. The other 4 sit between levels 2 and 3, two each way.
- **Linked parts.** 131 of the 171 linked parts sit at one of their type's levels. Of the other 40:
  - 18 are single steps of a chain that Practice asks whole. Most are one GDC keystroke, a t = 0 substitution into an exponential model, or a sketch that copies earlier results, against types at levels 2 to 4.
  - 9 are exam parts that add an unsignposted condition or a show-that. Six of them are discriminant parts with a parameter, against `fn-discriminant` at levels 2 to 3.
  - 13 sit between a type's two levels. Most are short composite or inverse steps at level 2, against types at levels 1 and 3.
- **Level spread.** Level 1: 77 parts. Level 2: 94. Level 3: 36. Level 4: 19. Topic 2 has more level 1 parts than Topic 1 because many papers ask for asymptotes, intercepts, a single substitution or a GDC feature on its own.

### Topic 3, Geometry and trigonometry (217 parts, 2027-01-02)

The parts were split into four batches of 46 to 58, each rated from its markschemes by a separate agent, under Paperclip FAL-2281. The rubric is unchanged. After the four batches were compared, two parts were moved. A 3-mark Paper 2 part that builds "rectangle minus two segments = 13.4" from the diagram and solves it on the GDC went from level 3 to 4, because the rubric puts solving an equation the student set up at level 4. A 7-mark Paper 2 part that chains a composite-solid volume with a slant height and curved area went from level 2 to 3, to match similar solids parts.

- **Blind sample.** 48 Practice items (12 at each of levels 1 to 4, generators with a Topic 3 primary code, seed 7). 30 ratings matched exactly (62.5%) and 47 were within one level (98%).
- **What still differs.** Of the 18 mismatches, 4 are short level 1 items (a degree conversion before an arc, a second solution from the period, a rearrangement, a Pythagorean identity) that the rater put at level 2. 5 are level 4 Paper 2 items that the rater put lower because the calculator only evaluates: triangle chains with the sine or cosine rule, a 3D angle and an arc-and-area elimination. One of those, a routine area and cosine-rule question that Practice calls level 4, was rated 2 and is the only rating two levels apart. The other 9 are one level apart: 5 rated one higher (three level 2 items, two level 3 items) and 4 rated one lower (one level 2 item, three level 3 items).
- **Linked parts.** 168 parts are linked to a question type, and 165 of those types have AA SL generators with levels. 123 of the 165 sit at one of their type's levels. Of the other 42:
  - 23 are single steps of a chain that Practice asks whole. Most are one reading or one GDC solve from a trig model (`t3-trig-model-use`, `t3-trig-model-equation`), or one area step against `t3-composite-circular-region` at levels 3 to 4.
  - 8 are exam parts that add an unsignposted condition, a show-that or a GDC solve of an equation built from the diagram. Examples are the roof lengths against `t3-right-angle-trig` at levels 1 to 2 and a phase shift found from clock times against `t3-trig-model-parameters`.
  - 11 sit between a type's levels, mostly level 3 parts against `t3-solid-volume-area` (levels 1, 2 and 4) and `t3-sine-cosine-rule` (levels 2 and 4).
- **Level spread.** Level 1: 48 parts. Level 2: 100. Level 3: 60. Level 4: 9. Topic 3 has few level 4 parts because most Paper 2 triangle and sector work uses the calculator only to evaluate, which the rubric puts at level 3 at most.

### Topic 4, Statistics and probability (286 parts, 2027-01-02)

The parts were split into four batches of 71 to 73, each rated from its markschemes by a separate agent, under Paperclip FAL-2282. The rubric is unchanged. The four ratings were compared for recurring part shapes, and they already agreed: the 14 parts that find an unknown mean or standard deviation by setting up a standardisation equation are all level 4, the 7 parts that read Pearson's r from the GDC are all level 1, and a conditional probability chained onto a normal or binomial probability is level 3 in all four batches. No part was moved.

- **Blind sample.** 48 Practice items (12 at each of levels 1 to 4, generators with a Topic 4 primary code, seed 7). 30 ratings matched exactly (62.5%) and 46 were within one level (96%).
- **What still differs.** The rater was lower than Practice in 17 of the 18 mismatches, the same marks-band effect as Topic 1. 5 are level 2 items read as one substitution or one comparison, 6 are level 3 items read as routine chains, and 4 are level 4 items where the calculator only evaluates, such as a combined mean and standard deviation or a tree followed by a reverse conditional. Two are further apart: a routine median-and-IQR comparison that Practice calls level 4 was rated 2, and a relative-frequency table question that Practice calls level 4 was rated 1. One level 2 item, a binomial range found from "fails" and "passes" wording, was rated 3.
- **Linked parts.** 224 parts are linked to a question type with AA SL generator levels. 174 of them sit at one of their type's levels. Of the other 50:
  - 21 are single steps of a chain that Practice asks whole. Most are one reading from the GDC or a table: a grouped-data mean or class (`t4-grouped-data` at levels 2 and 4), one prediction from a regression line (`t4-regression-interpret` at levels 2 and 4) and one normal-symmetry or Venn step.
  - 8 are exam parts that add a step the generators do not ask. Examples are an expected value followed by a least-n inequality, a probability distribution's unknowns solved as a system on the GDC (`t4-expected-value` at levels 2 to 3), and unsignposted dice targets (`t4-sample-space` at levels 1 to 2).
  - 21 sit between a type's levels. Most are level 3 conditional probabilities against `t4-conditional-probability` (levels 1, 2 and 4), level 2 summary-statistics parts against `t4-summary-statistics` (levels 1 and 3) and level 2 independence checks against `t4-independence` (levels 1, 3 and 4).
- **Level spread.** Level 1: 92 parts. Level 2: 120. Level 3: 42. Level 4: 32. Topic 4 has the most level 1 parts so far because Paper 2 often asks for one GDC statistic on its own: r, the regression coefficients, a mean or a single normal or binomial probability. Most level 4 parts are unknown-parameter normal problems and least-n or expected-value models.

### Topic 5, Calculus (239 parts, 2027-01-02)

The parts were split into four batches of 51 to 64, each rated from its markschemes by a separate agent, under Paperclip FAL-2283. The rubric is unchanged. After the four batches were compared, one part was moved: a 5-mark Paper 1 question that integrates two trig terms and finds the constant from a point went from level 3 to 2, to match the three other antiderivative-with-a-point questions of the same shape.

- **Blind sample.** 48 Practice items (12 at each of levels 1 to 4, generators with a Topic 5 primary code, seed 7). 26 ratings matched exactly (54%) and all 48 were within one level (100%).
- **What still differs.** Of the 22 mismatches, 8 are 2-mark level 1 items (differentiate once, one substitution, one sign or shape reading) that the rater put at level 2, the same effect as in Topic 2. 5 are level 4 Paper 2 items the rater put at 3 because every step was signposted or the calculator only evaluated: a normal's intercepts, a logistic growth model, an area from GDC zeros, a cubic's derivative chain and a greatest-speed check. 5 are level 2 items the rater put at 3 because one idea was not signposted, such as f'' = 0 without a sign change or a vertex of f' on the axis. 2 are level 3 items the rater put at 4 (an unknown upper limit found exactly, an endpoint comparison) and 2 are level 3 items with multiple-choice help the rater put at 2. None was two levels apart.
- **Linked parts.** 172 parts are linked to a question type with AA SL generator levels. 148 of them sit at one of their type's levels. Of the other 24:
  - 21 are single steps of a chain that Practice asks whole. Most are one GDC derivative value (`t5-derivative-model-gdc` at levels 3 and 4), one substitution or GDC integral for displacement (`t5-kinematics-distance` at levels 2 to 4), one set-up or evaluation step of an area (`t5-area-between-curves` at levels 3 and 4), one step of an optimisation (`t5-optimisation-modelling` at levels 3 and 4) and the second intersection of a normal (`t5-normal-meets-curve` at level 4).
  - 3 are exam parts that add a step the generators do not ask: two turn an angle into a tangent gradient and one equates the gradients of a curve and its inverse, each then solved on the GDC, at level 4 against `t5-tangent-condition` (levels 2 and 3).
  - None sits between a type's levels.
- **Level spread.** Level 1: 27 parts. Level 2: 119. Level 3: 71. Level 4: 22. Most Topic 5 parts are level 2 because kinematics and GDC calculus are asked one step at a time: a time at rest, a total distance as the integral of |v|, a tangent or normal at a point. Level 4 parts are mostly optimisation and kinematics models built from context and solved on the GDC, and Paper 1 stationary-point problems that need an unsignposted identity or a disguised quadratic.
