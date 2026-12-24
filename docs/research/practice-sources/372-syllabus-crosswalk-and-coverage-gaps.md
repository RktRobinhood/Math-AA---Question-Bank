# syllabus crosswalk and coverage gaps

Copied from [issue 372](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/372) in December 2026. The text is as written there; only links between these files changed.

Parent: [#361](361-ib-mathematics-problem-source-library-and-archive-review.md). Practice ledger: #319.

First pass: map each of the five topics to actual Practice content, especially Functions and genuine SL challenge paths. Verify against each current course guide and compare actual question methods; do not treat tags as coverage. Prioritize a directly playable first family plus a second distinct approach. No mastery or filter changes here.

## 13. Syllabus-topic discovery crosswalk

This is a **concept-level search map**, not an official tag-number crosswalk. The course columns indicate a likely search target; consult each course/version's detailed syllabus for exact prescribed content. Some categories have SL components and HL extensions with different boundaries. Split them in the production ledger.

### Topic 1 — Number and algebra

| Concept family | Likely source IDs | Challenge structures to search for | Particular filters |
|---|---|---|---|
| Scientific notation, orders of magnitude, rounding and bounds | SAT-01, UK-CORE, FIN-01, NCERT-01, MATHC-01 | Inverse estimation, compare scales, bounds on derived quantities, significant-figure consistency | Exact/approximate requirements and acceptable error notation |
| Exponents, radicals, logarithms | CEMC-01, SAT-01, NCERT-01, JEE-01, ISI-01, OS-02 | Hidden substitutions, same-base transformations, domain traps, unknown exponent constraints | No unsupported log identities or advanced transcendental methods |
| Algebraic expressions and equations | SAT-01, CMI-01, ISI-01, JEE-01, UKMT-01, GRE-01 | Factor structure, equivalent expressions, reconstruct coefficients, determine number of solutions | Exclude competition shortcuts requiring specialist results |
| Arithmetic/geometric sequences and series | CEMC-01, NCERT-01, SG-02, CHN-01, KR-02, JPN-01 | Recover terms from partial sums, intersect sequences, satisfy constraints, compare growth | Different course requirements for infinite series and proof |
| Compound interest, annuities, loans, finance | VCE-01, FIN-01, FIN-02, UK-CORE, ZA-01 | Compare loans, unknown interest/payment, break-even time, initial deposit from a target | Calculator policy; no unfamiliar bond/NPV concepts unless supplied |
| Counting, binomial expansion | CEMC-01, ISI-01, NCERT-01, JEE-01, SG-02, AMC-01 | Coefficient extraction, constraints on counts, probability combinations | Check course-specific binomial and counting techniques |
| Proof and reasoning | TMUA-01, CMI-01, STEP-01, ISI-01, NRICH-01, OXF-02 | Counterexamples, induction where prescribed, sufficiency and necessity, generalisation | AA SL versus AA HL proof boundaries; don't require olympiad lemmas |
| Complex numbers | NCERT-01, JEE-01, SG-02, OXF-02, ISI-01, JPN-01 | Geometric loci, parameter restrictions, compare roots, powers | Only courses with complex numbers; exclude unsupported complex analysis |
| Matrices and systems | VCE-01, NCERT-01, JEE-01, MIT-04, MY-01 | Reverse a transition, infer a missing matrix, compare repeated states, construct a model | Course-specific matrix/inverse/eigenvalue requirements; avoid abstract linear algebra |

### Topic 2 — Functions

| Concept family | Likely source IDs | Challenge structures | Filters |
|---|---|---|---|
| Function notation, domain/range, inverse and composition | UGM-01, SAT-01, MAT-01, CMI-01, SG-02, NCERT-01, OS-02 | Reverse composition, restricted domain, reconstruct a function, existence of inverse | Piecewise/inverse complexity within course |
| Linear, quadratic and polynomial models | SAT-01, CEMC-01, JEE-01, ISI-01, CHN-01, KR-02 | Root/intersection count, parameter boundaries, reconstruct coefficients, compare forms | No higher-degree solving method assumed beyond course |
| Rational functions and asymptotes | UGM-01, MAT-01, SG-02, OS-02, JEE-01 | Recover numerator/denominator, identify impossible graph, constrain intercepts | Exact types and transformations differ by course |
| Exponential/logarithmic models | CEMC-01, VCE-03, SAT-01, NCERT-01, JPN-01 | Compare growth/decay, estimate constants, infer model from sparse data | Calculator and permitted equation solving methods |
| Transformations and graphs | UGM-01, MAT-01, TMUA-01, SG-02, KR-02, JPN-03 | Work backwards from graph, count preimages, identify equivalent transformations | Include correct conventions, domains and intervals |
| Trigonometric and periodic models | NRICH-01, OS-02, SG-02, JPN-01, CHN-01 | Find parameters from partial graph, phase constraints, identify a valid model | Radians/phase and periodic function scope by course |
| Model selection and interpretation | MOD-01, NZ-03, VCE-01, UK-CORE, STAT-02, INT-01 | Compare fits and predictions, limitations, sensitivity, extrapolation | No unsupported statistical/model-selection metric required |

### Topic 3 — Geometry and trigonometry

| Concept family | Likely source IDs | Challenge structures | Filters |
|---|---|---|---|
| Coordinate geometry, distance, midpoints, bisectors | SAT-01, CEMC-01, NCERT-01, VOR-01, UKMT-01 | Recover points/lines, equidistance constraints, minimum distances | No unfamiliar conics or synthetic proof results |
| Area, volume, similarity and scale | AMC-01, UKMT-01, SAT-01, BR-01, INT-01, ZA-01 | Inverse scaling, compare feasible dimensions, volume constraints | Geometry must use approved formulae or provided results |
| Trigonometry of triangles, bearings, angles | CEMC-01, SG-02, NCERT-01, AMT-01, UKMT-01 | Ambiguous cases, multiple possible layouts, indirect measurement, errors | Specify degree/radian convention and relevant assumptions |
| Radians, trig identities and equations | CEMC-01, JEE-01, ISI-01, NCERT-01, SG-02, OS-02 | Multiple roots, parameter-dependent identities, hidden structure, exact values | Advanced identities and inverse-trig scope differ |
| Voronoi diagrams and nearest-site geometry | VOR-01, VOR-02, NRICH-01, custom generator | Reconstruct missing sites, locate a farthest point under boundary constraints, new service location, classify change in regions | AI target; independently verify degeneracies, ties, finite region and diagram |
| Vectors | CEMC-06, OXF-02, SG-02, NCERT-01, JPN-01 | Reconstruct point/line, intersections, angle constraints, geometry proof | Course-specific 2D/3D, lines/planes and dot/cross-product boundaries |
| Graphs and networks | VCE-01, UK-DM, GRAPH-01/02/03 | Missing edge weights, optimal paths, Euler/Hamilton constraints, spanning trees, compare routes | AI HL; only syllabus-prescribed algorithms, no graph-theory theorem assumed unnecessarily |

### Topic 4 — Statistics and probability

| Concept family | Likely source IDs | Challenge structures | Filters |
|---|---|---|---|
| Data representation and descriptive statistics | SAT-01, UK-CORE, NZ-03, VCE-01, STAT-01, INT-01 | Construct dataset from mean/median/spread, infer missing frequencies, compare misleading charts | Population/sample definitions and calculator conventions |
| Correlation and linear regression | UK-CORE, AP-01, STAT-01, VCE-01, SG-02, DATA-01 | Compare models, infer points from summary constraints, outlier influence, interpretation | Avoid requiring unprescribed residual/inference methods |
| Probability, conditional probability, independence | CEMC-01, SAT-01, CMI-01, ISI-01, JEE-01, AMC-01, JPN-01 | Reverse tree diagrams, construct two-way tables, infer priors, conditional partition | Ensure all counting and conditional steps within course |
| Discrete random variables and expectation | AP-01, SG-02, MIT-03, VCE-03, NCERT-01 | Recover missing probabilities, construct distributions, compare games, expected outcomes | Exclude university distribution families not prescribed |
| Binomial and normal distributions | AP-01, SG-02, STAT-01, VCE-03, MIT-03 | Inverse probability, unknown parameters, distinguish distributions, interpret constraints | Check inverse calculator methods, approximations and parameter assumptions |
| Sampling, uncertainty and bias | NZ-02, AP-01, LOCUS/STAT-03, SAT-01, UK-CORE | Identify flawed claims, compare samples, justify representativeness, redesign a study | Separate statistical reasoning from unprescribed formal methods |
| Hypothesis testing and inference | NZ-02, AP-01, SG-02, STAT-01, VCE-01, MIT-03 | Select appropriate test within syllabus, detect an invalid test, interpret p-value, infer missing outcomes | Confirm exact test types, null/alternative, tails and assumptions for target course |
| Real data and model limitations | MOD-01, STAT-02, DATA-01/02/03, NZ-02, INT-01 | Evaluate claims, sensitivity, prediction, compare samples, quantify ambiguity | Freeze datasets; avoid overly broad essay prompts |

### Topic 5 — Calculus

| Concept family | Likely source IDs | Challenge structures | Filters |
|---|---|---|---|
| Informal limits and derivative meaning | UGM-01, AP-02, MIT-01, OXF-01, NRICH-01 | Match graph/derivative, reconstruct slope information, analyse a local change | Formal limit techniques and definitions vary by course |
| Differentiation techniques | NCERT-01, SG-02, VCE-03, JEE-01, OXF-01, MIT-01 | Work backwards, choose representation before differentiating, recover coefficients | Product/quotient/chain, trig/log/exp scope differs by level |
| Tangents, normals and graph behaviour | UGM-01, AP-02, MAT-01, JEE-01, KR-02 | A common tangent, tangent through a given point, intersections, parameter boundaries | Distinguish finite vertical tangents and domain conditions |
| Stationary points, extrema, concavity | UGM-01, VCE-03, AP-02, STEP-01, SG-02, JEE-01 | Number/type of stationary points, reconstruct a curve, global versus local extrema | A zero second derivative alone does not establish an inflection point |
| Optimization and rates | VCE-03, AP-02, MIT-01, STEP-01, NZ-01, MOD-01 | Constraint construction, competing extrema, compare models, meaningful domain | Related rates and implicit differentiation only where prescribed; verify endpoints |
| Integration and accumulation | UGM-01, AP-02/03, MIT-01, NCERT-01, SG-02, STEP-01 | Recover constants, infer integral from graph, sign changes, area constraints, inverse construction | Distinguish signed integral and geometric area; technique boundary by course |
| Differential equations and numerical methods | OXF-02, MIT-01, SG-02, JEE-01, OER-01/02, AP-03 | Given model recover parameters, compare numerical steps, interpretation, initial condition | Exact method and equation family must be in syllabus; many external methods are not |
| Series/Maclaurin and advanced calculus where prescribed | AP-03, OXF-02, SG-02, MIT-01, STEP-02 | Determine approximation order, recover coefficients, compare approximation accuracy | Exclude general convergence tests/advanced methods unless specifically prescribed |

### Prior knowledge / prerequisite search tags

A dedicated collection is useful because prerequisite challenge can be genuinely demanding without introducing DP content. Start with SAT-01, GRE-01, CEMC-04, NCERT-01 (earlier grades), UKMT-01, BR-01, JPN-01 Course 1, SG-04 and MATHC-01.

Tag algebraic manipulation, linear equations, fractions, powers/roots, ratios, unit conversions, percentages, basic graph reading, area/volume, elementary geometry, function notation and simple data interpretation separately. Label these **prior knowledge**, not falsely as DP mastery when no DP syllabus content is assessed.

### Sparse-tag strategy

For underrepresented tags (especially Voronoi, financial scenarios, networks, numerical methods, matrix transitions, statistical test interpretation and detailed AI modelling), prioritize **original problem-family generation** over endless archive searches. A single correct mathematical structure with multiple reasoning archetypes can support meaningful diversity. See Sections 14–18.

---

---

*Note added 2026-12-06*

## Calibration reference

These are drafting checks, not changes to Practice progression or eligibility rules.

## 15. Course-specific challenge design

### AA SL

**Start with:** SAT Advanced Math, CEMC senior contest topic sets, NRICH, UKMT Intermediate/Senior, selected AMC 10/12, NCERT exemplars, CMI objective problems, Underground Mathematics and selected AP Calculus AB.

**Preferred challenge:** choosing an algebraic strategy; parameter restrictions; constructing functions; connecting graphs and algebra; using familiar differentiation to answer an unfamiliar question; reverse probability. Aim for a solution that an excellent SL student can plausibly discover without a hidden theorem.

**Reject:** unfamiliar advanced calculus techniques, specialist number theory, higher-level proof requirements, or questions that need an HL-only method to reach the answer efficiently.

### AA HL

**Start with:** CMI written problems, ISI UGA/UGB, JEE Advanced, Gaokao, Korean CSAT, Singapore H2, STEP foundation and historical STEP 1, MAT/TMUA, Oxford bridging, VCE Mathematical Methods, NZ Scholarship Calculus and selected AP/MIT introductory calculus.

**Preferred challenge:** complete parameter classification, combining algebra with calculus, reverse engineering, valid generalization, complex-number structure, vector geometry, strategically selected integration and proof where prescribed.

**Reject:** university analysis, abstract algebra, advanced linear algebra, multivariable calculus, non-prescribed integration/convergence techniques, or unprovided olympiad results.

### AI SL

**Start with:** VCE General, UK Core Mathematics, SAT Problem-Solving/Data Analysis, NRICH, PISA, BCcampus finance, OpenIntro data, South African Mathematical Literacy, selected NZ NCEA, and modelling repositories.

**Preferred challenge:** choose models, reason about contextual constraints, compare competing financial scenarios, recover missing data, interpret graphs and technology outputs, assess plausible claims and uncertainty.

**Reject:** excessive symbolic manipulation disconnected from applications, technical inference not taught, or specialist contextual knowledge. Use the same permitted calculator tools as the target course; a challenge should not be solvable by a single unexplained calculator button press.

### AI HL

**Start with:** VCE General, Singapore H2 statistics, NZ Scholarship Statistics, AP Statistics, OpenIntro, graph theory OER, finance workbooks, selected MIT matrix/probability material, M3/HiMCM and selected VCE Mathematical Methods.

**Preferred challenge:** integrated data modelling, matrix transition constraints, network comparison, inference interpretation, numerical and differential models where prescribed, sensitivity analysis, and decisions justified by quantitative evidence.

**Reject:** advanced statistical tests, specialist algorithms, programming requirements, abstract linear algebra or university differential-equation methods not present in the applicable course.

### Technology policy

A no-calculator competition problem is not automatically suitable for a no-calculator IB question. Conversely, an exam designed for a scientific calculator may differ substantially from AI's graphing-technology environment. For each item explicitly record the expected technology, possible shortcuts, exact/approximate answer convention, and whether technology removes the intended reasoning demand.

For calculator-required tasks, write marks for choosing the correct model, setting up the mathematics, interpreting output and validating it, not just reporting the numerical result. Avoid requiring a particular proprietary calculator workflow unless the activity specifically teaches that workflow.

---

## 16. Difficulty and quality calibration

### Separate knowledge from reasoning

A candidate is first screened for syllabus fit. Only then is difficulty rated. Do not compensate for an out-of-syllabus technique by labelling an item "mastery".

| Dimension | Low | High |
|---|---|---|
| Strategy selection | Operation is stated | Student must select and justify a route |
| Representation | One familiar representation | Student translates between representations |
| Integration of concepts | Single isolated technique | Connects several already-learned concepts |
| Constraint reasoning | One direct unknown | Multiple cases, constraints or boundary conditions |
| Abstraction | Standard wording | Unfamiliar but clearly defined structure |
| Validation | One mechanically calculated answer | Student checks feasibility, completeness, assumptions or interpretation |
| Computational load | Short or routine | Can be lengthy, but should not dominate the challenge rating |

### Proposed internal difficulty tiers

| Tier | Description | Example characteristics |
|---|---|---|
| Foundation | Straightforward application or prerequisite check | Explicit method, minimal interpretation |
| Practice | Standard variation with some choices | Familiar context, one or two steps |
| Exam | Comparable to a realistic IB assessment question | Clear command terms, standard or integrated methods |
| Challenge | Above routine exam difficulty, entirely within syllabus | Nonroutine strategy, reverse problem, parameter analysis, novel representation |
| Mastery | Deep flexible command of the same knowledge | Several constraints, all solutions, construction, proof/justification where appropriate |

These are proposed labels for content curation, not official IB grades, boundaries or achievement descriptors. Recalibrate against actual student performance and the application's existing difficulty scheme.

### Six mandatory acceptance checks

1. **Syllabus legality:** list every indispensable mathematical technique and match it against the exact course/version and detailed syllabus entry. If the intended solution invokes an unfamiliar theorem, either reject or supply it explicitly and reassess fairness.
2. **Nonroutine reasoning:** identify the specific decision or insight that creates challenge. Mere unpleasant arithmetic is insufficient.
3. **Meaningful variation:** assign a structural archetype and compare against existing items to avoid duplicate mathematical tasks.
4. **Fairness and clarity:** state domains, assumptions, diagrams, units, calculator rules, rounding and necessary definitions. Avoid culturally obscure contexts and unnecessary reading complexity.
5. **Mathematical verification:** solve independently; verify parameter constraints, endpoints, degeneracies and alternative answers. For generated variants, test the full supported parameter space where feasible, otherwise use targeted boundary and randomized tests.
6. **Markscheme quality:** award valid method and reasoning marks, support alternative approaches, and make the marks and expected answer consistent with the task.

**Reject immediately** if a question fails syllabus legality or mathematical validity. A high score elsewhere does not compensate.

### Proposed 10-point curator rubric

Use this after mandatory checks pass, as a triage measure rather than a substitute for mathematical review.

| Category | Points |
|---|---:|
| Syllabus alignment and reasonable in-course solution path | 0–2 |
| Genuine strategic/cognitive demand | 0–2 |
| Distinctiveness and structural variation | 0–2 |
| Clarity, fairness and assessment fit | 0–2 |
| Verified answer, markscheme and variant constraints | 0–2 |

Suggested publishing gate: **8/10 or above**, no zero in any category, and all mandatory checks passed. This is a recommended starting threshold, not a validated psychometric scale.

### Difficulty calibration using classroom evidence

- Record anonymized aggregate success rates, completion time, hint use and common errors for each item.
- Distinguish content gaps from strategic difficulty: if almost no students solve a task because an assumed technique was never taught, do not call it successful mastery design.
- Compare challenge items within the same tag and course rather than directly comparing across courses.
- Review items with unexpectedly high or low success rates, unusual answer distributions, or disproportionate reading/working time.
- Keep question ratings editable. A source exam's historical difficulty label is only weak evidence of IB difficulty.

---
