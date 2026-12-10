# Calculator Skills launch: IB paper scope and actual coverage

**Standalone library:** 59 inventory skills with separately scoped companions and beginner guides. Narration varies by lesson; see the [Paperclip handoff](../../calculator-skills/paperclip-audio/README.md) for the runtime contract and recording queue. These are TI-Nspire CX II-T non-CAS guided rehearsals on original examples, not full emulator firmware, full syllabus coverage, a collection of bank answers, or proof of support on any given physical handset.

**Where it belongs:** Calculator Skills is a top-level resource. In Practice, help belongs only with demonstrably eligible **original generated exercise** operations. It does not belong on actual or archived exam questions, even on calculator papers. Availability on a calculator paper does not make a symbolic proof, construction, explanation, or exact algebra step a calculator task.

## Official exam access vs narrower launch policy

| Course | IB external papers that require technology (first assessment 2021) | Original Practice launch |
|---|---|---|
| AA SL | Paper 2. Paper 1 prohibits technology. | Calculator-appropriate Paper 2–type work only. |
| AA HL | Papers 2 and 3. Paper 1 prohibits technology. | Calculator-appropriate Paper 2–type work only; the Paper 3 exclusion is a local launch decision, not an IB prohibition. |
| AI SL | Papers 1 and 2. | Appropriate original tasks across both calculator-paper styles. |
| AI HL | Papers 1, 2 and 3. | Appropriate original tasks across all calculator-paper styles. |

Sources: official IB [Mathematics: analysis and approaches guide, assessment outlines SL/HL, printed pp. 72–73](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=78) and [Mathematics: applications and interpretation guide, assessment outlines SL/HL, printed pp. 74–75](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=80). This is the **first-assessment 2021** syllabus, not [first-assessment 2029](https://www.ibo.org/programmes/diploma-programme/curriculum/mathematics/). Keep calculator use in original Practice separate from physical handset/Press-to-Test rules imposed on examinees.

## Course × IB topic

Counts are **direct existing workflow + limited/transfer existing workflow**, not percentages of syllabus completion. Direct includes a course-appropriate, explicitly scoped subtype and may include prior-learning UI skills. Limited includes one valid branch in a wider lesson (e.g. CT46 for AI SL), contextual transfer or enrichment; only a carefully matched, compatible operation can ever be linked. Courses overlap; do not add columns to count unique skills. Each route is counted at its primary IB topic only, even where useful across topics.

| Topic | AA SL | AA HL | AI SL | AI HL |
|---|---:|---:|---:|---:|
| Number and algebra | 4 + 0 | 5 + 0 | 3 + 1 | 7 + 1 |
| Functions | 8 + 1 | 9 + 0 | 7 + 4 | 12 + 0 |
| Geometry and trigonometry | 3 + 0 | 4 + 0 | 3 + 1 | 8 + 0 |
| Statistics and probability | 10 + 0 | 10 + 0 | 13 + 2 | 20 + 1 |
| Calculus | 6 + 0 | 7 + 0 | 4 + 1 | 9 + 1 |
| **All skills** | 31 + 1 | 35 + 0 | 30 + 9 | 56 + 3 |

The [full 59-row syllabus/route matrix](full-matrix.md) and [machine-readable census](course-topic-audit.json) specify the scope and representative actions. They make newer recommendations separately from the legacy four-course metadata; the historical inventory has 48 direct and 11 related reference pointers, not verified live exam placements or a source of Practice inputs.

The student catalogue uses the native course selector and shows direct rows plus limited cases with a clearly scoped example or practice path. Enrichment alone is not listed for that course. Companions have independent scope: Graph Maximum is shared; Frequency Histograms is AI SL/HL. Three-variable LinSolve is AA HL and AI SL/HL. The Getting started guides for keys and setup are available in all four courses. They are not mapped to a Practice question or counted as additional syllabus skills. When updating the matrix or a companion, run `node scripts/check-calculator-catalogue.mjs --write` to refresh the shipped standalone filter, then run the check without `--write`. This filter does not control Practice placement or block direct lesson URLs. CT32 QuadReg and CT33 ExpReg are direct AI HL workflows and are omitted from the AI SL catalogue. AI SL still uses and interprets quadratic and exponential models, and can find parameters by methods such as substitution or solving simultaneous equations; it is not expected to perform nonlinear regression. [IB AI guide, SL2.6](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=44), [AHL2.10](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=47) and [AHL4.13](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=65).

The sidebar uses the five IB topics and a separate Getting started filter. Primary topics come from the audited matrix. Cross-topic availability is explicit in the catalogue build (it does not broaden course scope or add duplicate cards). Course-limited variants may override tags: for example, the AI nCr lesson only appears under statistics and probability and opens a dedicated binomial-coefficient lesson, not the full AA counting workflow. [Student-facing descriptions](catalogue-copy.json) are separate from developer audit notes.

## Need to know, nice to know, advanced

Every lesson has a level for each course that lists it, set in `scripts/check-calculator-catalogue.mjs` (`levelOf`) and shown in the library as three tick boxes and a label on each card. The rule is a razor: a student should have fewer, more general workflows to remember.

- **Need to know.** The simplest, most general workflow. Where a lesson is the only one for a syllabus statement, it is need to know.
- **Nice to know.** A neater or quicker route to something a need-to-know workflow already does. Binomial Pdf is nice to know because Binomial Cdf with the same lower and upper bound gives "exactly"; the stationary-points lesson is nice to know because minimum and maximum on a graph find the same points.
- **Advanced.** Saves time or deepens understanding; a student can get by without it.

Levels differ by course: LinSolve for two equations and the polynomial root finder are need to know in AI, where the syllabus asks for them with technology, and nice to know in AA, where intersection and zeros on a graph do the job.

The catalogue check fails if a listed lesson has no level, or if a syllabus statement has lessons but none is need to know. Eight statements are excepted, each with the need-to-know workflow that covers it written beside it (`noNeedLesson`): basic probability in AI (arithmetic only), and the numerical first- and second-derivative lessons (the tangent lesson's command and the graph tools do the job).

Counts: AA SL 30 need, 7 nice, 2 advanced; AA HL 35, 6, 2; AI SL 35, 5, 2; AI HL 54, 9, 5. The need-to-know list is long because most statements have exactly one lesson, so the razor only bites where two lessons overlap. **The levels were set from the rule above and have not been reviewed by a teacher**; coverage is by syllabus statement, not by what Paper 2 has actually asked.

## Core skills

A lesson teaches one use of a handheld workflow, and several lessons share a workflow: zeros, intersections, minimum and maximum are all "Analyse a graph". The library therefore groups every lesson under one of 16 core skills (`coreSkills` and `coreOf` in `scripts/check-calculator-catalogue.mjs`), with the core skill as the heading and its lessons as the places to use it. This is the short list a student remembers; the lesson count is how many places it is used.

Core skills that have a need-to-know lesson: AA SL 11, AA HL 13, AI SL 12, AI HL 16. The check fails if a lesson has no core skill or a course has more than 16.

The grouping is by workflow, set from the lessons' own steps, and **has not been reviewed by a teacher**. The lessons themselves are unchanged: none was re-recorded to show its workflow in several topics. A bridging lesson per core skill (one recording that uses the workflow in three topics) is the next step if the grouping proves right.

## A teacher's AI SL calculator checklist

An AI SL teacher's list of the calculator skills taught in the course (December 2026) is recorded in [ai-sl-teacher-checklist.json](ai-sl-teacher-checklist.json) with the lesson or lessons that teach each one. All 21 were already covered by an AI SL lesson, so nothing was added to the course's scope. What was missing was the vocabulary: searching the library for "NormalCdf", "binomPdf", "invNorm" or "definite integral" found nothing. Lessons now carry search words (the handheld's menu names and the teacher's phrasing) in the catalogue build, and the catalogue check fails if a search in the teacher's words stops finding its lesson. The Normal and Inverse Normal descriptions name the menu command. Search words change no title, course scope or placement.

"Using the GDC to investigate mathematical models" has no single workflow; it points to the two AI SL model lessons (a model on a restricted domain, and when a model reaches a target).

## Scope corrections before making a broad public claim

- **CT46 t-tests:** has an independent, pooled two-sample branch using summary statistics. This is a legitimate AI SL 4.11 method; the additional one-sample/matched-difference branch is AI HL 4.18. Stock Watch demos one-sample, so signpost that honestly or defer an AI SL deep-link until it can open the correct branch. Use Pooled: Yes for the specified AI SL exam convention. [IB AI guide, printed pp. 57–58 and 61](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=63); [TI two-sample t-test instructions, p. 3](https://education.ti.com/-/media/files/activities/us/math/statistics/t-test/t-test_teacher_nspire.pdf).
- **CT52 stationary points:** both SL courses can use the supported first-derivative-sign polynomial workflow. AI SL 5.6 expressly asks students to use technology to generate f′ and solve f′ = 0. AA SL 5.7–5.8 likewise includes numerical differentiation and sign classification. This does not teach a general second-derivative test or nonstationary inflection. [IB AA guide, printed pp. 63–64](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=69); [IB AI guide, printed p. 66](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=72).
- **CT53 and CT55:** AI SL 5.7 excludes kinematics in examinations, so CT53 maps to AA SL/HL and AI HL 5.13, not AI SL. CT55 is the AA two-curve area workflow (AA SL5.12) with optional AI HL transfer; AI SL5.5 directly names area under a positive curve and should use CT54 for compatible problems. Keep AA analytic setup/working requirements. [IB AA calculus, printed pp. 65–66](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=71); [IB AI calculus, printed pp. 65–69](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=71).
- **CT41 unknown normal parameter:** AA SL 4.12 explicitly asks for standardization and inverse work where mean or SD is unknown. AI SL 4.9 specifies both parameters given and no standardization for the usual inverse-normal requirement. AI's usual route is CT40, not CT41; CT41 remains browsable as enrichment. [IB AA guide, printed p. 59](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=65); [IB AI guide, printed p. 56](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=62).
- **Titles are not capabilities:** CT05 excludes recurring payments; CT27 compares routes to fill one least-distance entry; CT30 is boxplots/outliers; CT32 is quadratic regression only; CT34 is semi-log exponential only; CT57 is x-axis volume only. The [small catalogue-copy overlay](launch-copy-override.json) keeps CT IDs and URLs stable while correcting those descriptions and the cross-course claims above. It does not authorize any actual question placement or automatic mapping.

## Highest-value additions after launch

The [worked-problem audit and realignment queue](TEACHING-AUDIT.md) adds an
instructional acceptance gate across the five topics. It distinguishes missing
workflows from an existing lesson that pairs unlike Watch and Try cases.

| Priority | Smallest useful addition | Who benefits / why existing routes are not that lesson |
|---|---|---|
| 1 | **TVM recurring-payment companion:** solve a payment amount with END, then verify remaining balance or how the payment period differs from compounding. | Both AI levels, explicitly AI SL1.7. CT05 refuses nonzero PMT. [IB AI guide, printed p. 29](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=35). |
| 2 | **Frequency histogram / cumulative frequency companion:** equal-width frequency histogram, then a cumulative-graph read-off for median/quartiles. The [histogram companion](../../calculator-skills/histogram/index.html) covers equal-width bins and a manual count below a cutoff. A cumulative-frequency graph is not implemented. Frequency-density histograms are not required by AI SL4.2. | Especially AI SL/HL. CT28/29 supply list prerequisites; CT30 does not implement histogram or ogive. [IB AI guide, SL4.2 printed p. 52](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=58). |
| 3 | **AA SL/HL second-derivative rehearsal:** graph f′ and f″, then distinguish a nonstationary inflection from a point with f″ = 0 but no sign change. | AA SL5.7–5.8 and AI AHL5.10. CT51 measures f′ at one polynomial point; CT52 tests signs of f′ at a stationary candidate. Neither teaches f″-sign transfer. |
| 4 | **AI HL one-tailed exact Poisson test**, reusing CT42 Cdf mechanics and CT50 inference, then choosing a critical threshold with attained Type-I error below α. Separately, add **test population Pearson ρ = 0** to CT31's paired-data workflow. | AI AHL4.18 requires both. A tail from CT42 or raw r from CT31 is not the inference. [IB AI guide, printed p. 61](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=67). |
| 5 | **AA HL three equations/three unknowns:** build a numerical line–plane/plane-system case, report no/one/many solutions and interpret geometry. | AA AHL1.16/3.18. CT07 is two unknowns, CT19 is vector arithmetic, CT23 is AI-only matrix teaching. [IB AA guide, printed pp. 35 and 51](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=41). |
| 6 | **AI HL actual network algorithm:** begin with Prim's via a small matrix; later TSP upper/lower bounds and postman as separate methods. Show real arithmetic support rather than inventing a TI menu. | AI AHL3.16 names these; a least-distance table from CT27 or adjacency powers from CT26 cannot substitute. [IB AI guide, printed pp. 49–50](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=55). |

Other gaps: AA HL density/median/expectation and normalisation for piecewise continuous probability (AA AHL4.14: CT36 is discrete expectation, CT54 alone does not combine the skill); nonpolynomial numerical integration and differentiation beyond CT54/51's bounded polynomial grammars; AI HL general independent-normal sums/differences beyond CT43 sample means (AI AHL4.15); AI HL log-log power fits, mixed-residual comparison and y-axis solid volume beyond CT34/32/57. AA reverse-regression is a small worked-example add-on, not a new native command: CT31 can swap X/Y to compute a different fit, but ordinary grading and Watch use the y-on-x target. [IB AA guide, SL4.10 and AHL4.14](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf#page=65); [IB AI guide, AHL2.10](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=46), [AHL4.13–4.15](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=65), and [AHL5.12](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-applications-and-interpretation-guide-en.pdf#page=74).

## Evidence and gate limits

Reconciled exact in-tree inventory, simulator catalogue route registry, lesson files and audio labels. Chromium reran the learner entry (skills.html) on local files and HTTP at 360 and 1280 pixels. 59 cards and all 60 URLs resolve; CT46 and CT52 are direct playable cards, not phantom aliases. Scope/false alias checks reference lesson content and handoffs, not just catalogue titles. This local review does not establish live production links, every possible calculator variant, physical TI/Press-to-Test, browser accessibility beyond covered tasks, or freshly measured audio quality. Eligibility and no-exam-action verification should be tested separately against the exact live integration stage. No edits to that repo or remote were made by this coverage lane.
