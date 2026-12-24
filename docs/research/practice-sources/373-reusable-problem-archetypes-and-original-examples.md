# reusable problem archetypes and original examples

Copied from [issue 373](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/373) in December 2026. The text is as written there; only links between these files changed.

Parent: [#361](361-ib-mathematics-problem-source-library-and-archive-review.md). Practice ledger: #319.

Count families, structured modes, and numeric seeds separately. Require original wording and a new student decision, not a reskin. The worked designs below are illustrative and not asserted to be live or to fill a verified gap.

## 14. Problem archetype library

The principal deliverable of source mining should be a reusable **library of mathematical structures**, not an indiscriminate collection of thousands of questions.

A question archetype records what the student must notice, decide, construct or justify. The same syllabus tag can support several distinct archetypes. A generator should vary both parameters and the mathematical decision itself.

### General archetypes

| ID | Archetype | Design operation | Suitable areas | Illustrative question direction |
|---|---|---|---|---|
| AR-01 | Reverse engineering | Give an outcome; reconstruct inputs | All topics | Given stationary points and a function value, recover the function |
| AR-02 | Parameter classification | Ask for the complete parameter set | Algebra, functions, calculus, probability | For which values does an equation have exactly two real solutions? |
| AR-03 | Construction | Give constraints; ask for an example or all objects satisfying them | All topics | Construct a dataset with specified mean, median and range |
| AR-04 | Counterexample | Present a plausible false assertion | Functions, algebra, statistics, geometry | Disprove a claim about a transformation or an average |
| AR-05 | Necessity and sufficiency | Distinguish required conditions from enough conditions | Algebra, functions, probability | Does a condition guarantee independence? Is it necessary? |
| AR-06 | Quantitative comparison | Compare two quantities rather than compute both | Algebra, finance, geometry, calculus | Which investment plan is always larger? When is information insufficient? |
| AR-07 | Hidden equivalence | Reveal two apparently different expressions or models | Algebra, functions, trigonometry | Determine when two expressions describe the same function on its domain |
| AR-08 | Representation transfer | Move between a graph, table, expression, diagram or description | Functions, calculus, statistics | Reconstruct a derivative's properties from a graph of the original function |
| AR-09 | Extremal reasoning | Find a greatest, least or limiting possibility | Geometry, probability, calculus, networks | Determine the largest possible area under stated constraints |
| AR-10 | Missing information | Recover an omitted value or object from indirect evidence | All topics | Infer a missing edge weight or probability from a known outcome |
| AR-11 | Insufficient information | Prove non-uniqueness by constructing alternatives | Algebra, statistics, geometry | Show two datasets satisfy the same summary statistics but lead to different conclusions |
| AR-12 | Error diagnosis | Identify the first invalid step and correct it | All topics | Find the flaw in a proposed solution to a logarithmic equation |
| AR-13 | Multiple solutions | Require all feasible cases and exclusions | Algebra, trig, calculus, geometry | Find every possible triangle or parameter combination |
| AR-14 | Generalisation | Extend a concrete case to a parameterized family | Sequences, algebra, geometry, calculus | Establish a relationship for an arbitrary positive integer n |
| AR-15 | Invariance | Identify a quantity unchanged by an operation | Geometry, algebra, sequences, matrices | Determine which statistic remains unchanged after a transformation |
| AR-16 | Strategic decomposition | Choose a useful partition, substitution or intermediate quantity | Probability, algebra, calculus | Use complementary probability instead of enumerating outcomes |
| AR-17 | Model choice | Compare plausible mathematical models | AI functions, statistics, finance | Decide which model is more appropriate for a specified prediction horizon |
| AR-18 | Sensitivity analysis | Change one assumption and investigate its effect | AI modelling, finance, statistics, calculus | Determine the threshold at which a decision reverses |
| AR-19 | Validity conditions | Identify the domain, assumptions and conditions necessary for a result | All topics | State when a formula or inverse operation is valid |
| AR-20 | Competing constraints | Satisfy several conditions simultaneously | Algebra, geometry, matrices, modelling | Determine a feasible region and select a valid solution |
| AR-21 | Scaffold then transfer | Prove or establish a result, then apply it unexpectedly | AA HL, AI HL, selective SL | Establish an identity in part (a), use it to solve a later problem |
| AR-22 | Minimal evidence | Ask for the least additional information needed | Statistics, functions, geometry | Identify one extra measurement needed to determine a model uniquely |
| AR-23 | Alternative methods | Solve via two representations or compare efficiency | All topics | Solve an intersection problem algebraically and graphically; explain the advantage of each |
| AR-24 | Boundary/edge-case analysis | Include exceptional parameter values and endpoints | Functions, probability, calculus, networks | Classify exactly when a maximum changes location or when a solution ceases to exist |
| AR-25 | Constrained optimization without calculus | Use an approved elementary approach to maximize/minimize | Prior knowledge, AA SL, AI SL | Optimize a quadratic using its vertex or complete the square |
| AR-26 | Decision justification | Select an answer under explicit practical criteria | AI SL/HL | Choose a route or payment schedule and justify with calculations |
| AR-27 | Structural rather than numeric variation | Change the relationship of known and unknown quantities | All topics | Same algebraic identity, but the unknown alternates among parameters, outputs and conditions |
| AR-28 | Ambiguous distractors | Convert common misconceptions into assessable claims | All topics | Explain why two tempting graphical interpretations are incorrect |

### Worked original archetype demonstrations

These are short original examples written for this guide, not reproduced external examination questions. They illustrate the reasoning structures. The indicated course fit is provisional and depends on the exact tag and curriculum version. These are demonstrations rather than empirically calibrated mastery items.

#### Example A — One parameter, different numbers of intersections

**Archetypes:** AR-02, AR-13, AR-24. **Likely fit:** AA SL algebra/functions, selected AI SL with technology.

For which real values of $k$ does $x^2-4x+1=k$ have exactly two distinct real solutions?

**Solution:** Complete the square: $(x-2)^2=k+3$. There are two distinct real solutions exactly when $k+3>0$, so $k>-3$. At $k=-3$ there is exactly one solution; below this, none.

**Structural variants:** parameter in a coefficient instead of a horizontal level; count intersections in a restricted domain; ask for a target separation between roots; derive conditions when a line is tangent to the curve. Do not automatically permit all variants for every course.

#### Example B — Reconstruct a cubic from its stationary points

**Archetypes:** AR-01, AR-20. **Likely fit:** AA SL/HL differentiation, if all required techniques are taught.

Construct a monic cubic $f(x)$ with stationary points at $x=1$ and $x=3$, such that the local maximum value is twice the local minimum value.

**Solution:** Since $f$ is monic, $f'(x)=3(x-1)(x-3)$. Therefore $f(x)=x^3-6x^2+9x+c$. The derivative changes from positive to negative at $1$ and from negative to positive at $3$. Thus $f(1)=4+c$ is the local maximum and $f(3)=c$ the local minimum. The stated relationship gives $4+c=2c$, so $c=4$. The required cubic is $x^3-6x^2+9x+4$.

**Structural variants:** give one tangent instead of a stationary point; specify a difference rather than a ratio; ask whether constraints admit a unique solution; derive the cubic from derivative sign information. A change to integration or simultaneous-equation demands may change the course fit.

#### Example C — Conditional probability in reverse

**Archetypes:** AR-01, AR-10, AR-16. **Likely fit:** courses where conditional probability is taught.

Events $A$ and $B$ satisfy $P(A)=0.4$, $P(B\mid A)=0.75$, and $P(A\mid B)=0.5$. Determine $P(B\mid A^c)$.

**Solution:** $P(A\cap B)=0.4(0.75)=0.3$. Then $0.5=0.3/P(B)$, giving $P(B)=0.6$. Consequently $P(A^c\cap B)=0.6-0.3=0.3$, and $P(B\mid A^c)=0.3/0.6=0.5$.

**Structural variants:** reconstruct a two-way table; determine whether a set of probabilities is feasible; find a missing probability that would make two events independent. Parameter generation must enforce nonnegative cell probabilities and nonzero conditioning events.

#### Example D — Build a dataset rather than summarize it

**Archetypes:** AR-03, AR-11, AR-13. **Likely fit:** all courses where descriptive statistics are taught.

Five distinct integers in increasing order are $2,a,8,b,14$. Their mean is $8$. Determine every possible pair $(a,b)$.

**Solution:** The sum is $40$, so $a+b=16$. Strict ordering gives $3\leq a\leq7$, and therefore $b=16-a$ lies from $9$ to $13$. The five pairs are $(3,13),(4,12),(5,11),(6,10),(7,9)$. All have median $8$ and range $12$.

**Structural variants:** choose which possible dataset has greatest spread; add or remove a value and recover a statistic; prove the mean and median do not uniquely determine a dataset.

#### Example E — Voronoi geometry in reverse

**Archetypes:** AR-01, AR-08, AR-10. **Likely fit:** AI, where Voronoi construction and perpendicular bisectors are prescribed.

Two sites $A$ and $B$ partition the entire coordinate plane into two nearest-site regions. Site $A=(2,1)$, and their shared boundary is the line $x=5$. Determine $B$.

**Solution:** The boundary is the perpendicular bisector of $AB$. Thus $B$ must share $A$'s y-coordinate and have the same horizontal distance from the boundary on the opposite side. Therefore $B=(8,1)$.

**Structural variants:** recover sites from two intersecting boundary lines; locate a candidate service centre satisfying nearest-site conditions; identify a region change after a site moves. Verify the actual geometry and degeneracies for multi-site cases.

#### Example F — Infer a matrix transition from equilibrium

**Archetypes:** AR-01, AR-10, AR-20. **Likely fit:** AI HL matrix/transition models if equilibrium methods are within the assigned syllabus.

A population is distributed between states $A$ and $B$. Each period, 10% of state $A$ moves to $B$, and a fraction $p$ of state $B$ moves to $A$. At equilibrium, 60% of the population is in $A$. Determine $p$.

**Solution:** At equilibrium the flow from $A$ to $B$ equals the flow from $B$ to $A$: $0.6(0.1)=0.4p$. Hence $p=0.15$. Equivalently, for column vectors the transition matrix is $\begin{pmatrix}0.9&p\\0.1&1-p\end{pmatrix}$ and must preserve $(0.6,0.4)^T$.

**Structural variants:** missing transition entry, equilibrium distribution from a supplied matrix, different state proportions, compare long-term predictions. Do not require eigenvalue techniques unless they are prescribed for the assigned task.

#### Example G — Network decision boundary

**Archetypes:** AR-02, AR-10, AR-18. **Likely fit:** AI HL network modelling, or prior-knowledge algebra if the network is purely a context.

An undirected network has exactly four edges: $AB=4$, $BD=5$, $AC=2$, $CD=w$; all weights are positive. Determine when the shortest route from $A$ to $D$ changes from the route through $B$ to the route through $C$.

**Solution:** The two simple routes cost $9$ and $2+w$. The route through $C$ is shorter for $0<w<7$, both tie at $w=7$, and the route through $B$ is shorter for $w>7$.

**Structural variants:** add further edges, determine a missing edge weight from a known minimum spanning tree, classify alternative routes under constraints. A full network challenge should genuinely test graph reasoning, not just disguise a simple inequality.

#### Example H — Quantitative comparison with insufficient information

**Archetypes:** AR-04, AR-06, AR-11. **Likely fit:** AA SL/AI SL, elementary algebra/statistics.

Two datasets have the same mean. Dataset A has a larger range than dataset B. Must dataset A have a larger standard deviation? Justify.

**Solution:** No. Consider A: $-5,0,0,0,5$; B: $-4,-4,0,4,4$. Both means are 0. A has range 10, B has range 8. The population variances are $50/5=10$ and $64/5=12.8$, so A has the smaller standard deviation. Using sample variances also preserves the comparison because the dataset sizes are equal.

**Structural variants:** mean versus median, correlation versus slope, equal range but different standard deviations, equal regression predictions at one point but different future trends.

### Structural-diversity rule

For each mathematical tag, maintain a matrix of **archetypes × representations × contexts × question lengths**. Avoid generating fifty versions that all reduce to the same equation with changed coefficients. A good collection should include a combination of:

- direct calculations with less-obvious strategy;
- reverse calculations and construction;
- classification of complete solution sets;
- graphical/table interpretations;
- comparison, counterexample and error analysis;
- relevant contextual or abstract questions;
- short standalone questions and longer linked parts.

---
