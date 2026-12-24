# IB Mathematics problem source library and archive review

Copied from [issue 361](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/361) in December 2026. The text is as written there; only links between these files changed.

## Purpose

Working source library for [Practice depth ledger #319](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/319), seeded from Matt’s “IB Mathematics Challenge Question Source Library”, v1.0, 6 December 2026. **158 distinct source IDs** in the supplied directory, not 158 independently verified archives or approved questions. Source tables are split among the sub-issues; this issue keeps the shared method and the queue.

## How to use this

- Use the actual Practice catalogue and question content to identify a missing reasoning move, representation, or band before searching. Read bank papers and markschemes where available. Prioritise thin Functions, true SL coverage in both tracks, and AI applied topics that contests rarely test. Keep lower-tier gaps in view.
- Record each reviewed source once by source ID and exact paper/year/problem or exercise, with prompt and solution status and disposition: **candidate / duplicate / out of scope / needs verification**. Link, don't reproduce, source questions, wording, figures or mark schemes. Secondary indexes are discovery tools; prefer publisher evidence for a candidate. Record the next exact unread item or range.
- For each candidate, identify the intended move, real gap, assessed tags, course and paper/technology rules. For a mixed Challenge, each tag must earn its place. Interesting extra difficulty can come from reversing the givens, checking a counterexample or endpoint, a linked Section-B-style decision, or unexpectedly comparing two defensible answers. Keep all required mathematics within the target IB course.
- Log the family separately from structural modes and numerical seeds. Deliberately cover different outcomes; test degenerate and boundary cases, valid alternate methods, and what the engine actually serves. Carry only distinct, solved, syllabus-verified designs into #319. Twenty unresolved designs starts a build wave, not a research cap.
- Current assessment through November 2028 remains the production scope. Keep May 2029 mapping separate. No Practice scoring, selection or publication changes in this research issue.

## Research lanes

See the linked sub-issues for the source directory, next review slice, decisions and follow-up. Treat the document's proposed calibration and licensing notes as research context, not a replacement for existing project rules. No archive is presumed to permit republication.

## 1. Mission and curriculum baseline

### The central principle

A strong IB challenge problem can be solved using the knowledge and permitted technology of its assigned course, but does not announce a routine solution strategy. It may ask students to work backwards, recover missing information, reconcile representations, determine all possible parameters, evaluate competing models, or construct an object satisfying several conditions.

A difficult problem is **not** automatically a good challenge problem. Requiring unfamiliar mathematics, extreme computational endurance or a specialist olympiad trick can create difficulty without assessing the intended syllabus.

### Curriculum versioning

- **Current assessment framework:** the AA and AI courses currently in use have their final assessment in November 2028.
- **New framework:** first teaching in 2027, first assessment in May 2029.
- **Official reference:** [IB DP mathematics curriculum and subject briefs](https://www.ibo.org/programmes/diploma-programme/curriculum/mathematics/).
- **Official update:** [AA curriculum changes](https://www.ibo.org/university-admission/latest-curriculum-updates/dp-mathematics-analysis-and-approaches-updates/). Use the IB curriculum page above to reach both revised subject briefs.
- For precise question tagging, use the authorized detailed guide for the applicable course/version, not just the two-page subject brief. Maintain separate versions of the syllabus crosswalk. Do not silently transplant tags from one version to the other.

### Course abbreviations and intended challenge

| Course | Primary challenge direction | Typical risk when importing external questions |
|---|---|---|
| AA SL | Algebraic structure, functions, trigonometric reasoning, elementary calculus, probability | Accidentally requiring HL techniques or specialized proof |
| AA HL | Complex algebraic constraints, rigorous reasoning, vectors, deeper calculus, proof | Accidentally requiring university analysis or olympiad machinery |
| AI SL | Mathematical modelling, representations, technology, interpretation, geometry, finance and statistics | Treating lengthy symbolic manipulation as the only form of challenge |
| AI HL | Statistical inference, matrices, networks, modelling, numerical and differential methods, interpretation | Importing university algorithms, advanced inference, or pure mathematics beyond the course |

### Catalogue notation

- **P1**: begin here; strong potential for multiple useful problem families.
- **P2**: specialist or supplementary source; valuable but needs topic selection.
- **P3**: exploratory source; substantial adaptation, access restrictions, or frequent syllabus mismatch.
- **Official**: publisher, examination authority, university, contest organizer or project owner. **Index**: third-party discovery service. **Open**: explicitly licensed content or an open project, subject to item-level exceptions.
- **Access** describes the practical route to browse, not permission to republish.
- **Fit** indicates likely useful *selected* questions, never an assertion of full-course equivalence.
- IDs are stable research keys for future Markdown links, question records and issue tracking.
- Entries from the initial research are retained alongside newly checked sources. Key new findings have been checked against the linked landing pages in this research pass; the full contents, availability of individual PDFs, and individual licences have not been independently audited.

---

## 2. Start here: highest-value sources

This priority queue balances expected challenge quality, syllabus overlap, ease of finding topics, and breadth. It is an editorial assessment, not an empirical ranking of item quality.

| Priority | Source ID | Start at | Main reason |
|---:|---|---|---|
| 1 | CEMC-01 | [Waterloo topic-organized senior competition material](https://cemc.uwaterloo.ca/resources/csmc-and-euclid-preparation-material) | Ready-made topic clusters and solutions; substantial overlap with AA |
| 2 | NRICH-01 | [NRICH post-16](https://nrich.maths.org/post-16-curriculum) | Nonroutine reasoning and investigations across the curriculum |
| 3 | CMI-01 | [Chennai Mathematical Institute entrance papers](https://www.cmi.ac.in/admissions/syllabus.php) | Creative written mathematical reasoning using predominantly school-level content |
| 4 | VCE-01 | [VCE General Mathematics](https://vcaa.vic.edu.au/assessment/vce/examination-specifications-past-examinations-and-examination-reports/general-mathematics) | AI finance, recurrence, matrices, networks and data |
| 5 | UGM-01 | [Underground Mathematics](https://undergroundmath.org/) | Conceptual functions, calculus and connections |
| 6 | SG-01 | [Singapore H2 Mathematics syllabus](https://www.seab.gov.sg/gce-a-level/a-level-syllabuses-examined-for-school-candidates-2026/) | Close topic overlap across pure maths and statistics |
| 7 | SAT-01 | [Official SAT Educator Question Bank](https://satsuite.collegeboard.org/k12-educators/tools-resources/question-bank/overview) | Fine-grained skill filters; concise algebra, modelling and data questions |
| 8 | JEE-01 | [JEE Advanced archive](https://jeeadv.ac.in/archive.html) | High-demand algebra, calculus and parameter questions; strict screening needed |
| 9 | ISI-01 | [Indian Statistical Institute undergraduate samples](https://admission.isical.ac.in/Programs/BStat.html) | Rich, nonroutine mathematical reasoning |
| 10 | DB-01 | [MathsDB](https://www.mathsdb.com/) | Search across STEP, MAT, TMUA, UKMT and A-level mathematics |
| 11 | OXF-01 | [Oxford incoming-student exercises](https://www.maths.ox.ac.uk/study-here/undergraduate-study/practice-problems) | Direct transition from school to university, ideal selective HL extension |
| 12 | NCERT-01 | [NCERT Exemplar Problems](https://www.ncert.nic.in/exemplar-problems.php?ln=en) | Topic-indexed Indian secondary maths, including advanced school topics |
| 13 | CHN-01 | [Gaokao mathematics archive](https://github.com/deekur/gaokaomath) | Large Chinese entrance-exam research corpus |
| 14 | NET-01 | [MathNet Explorer](https://mathnet.mit.edu/explorer.html) | Discover international competition traditions by country/topic |
| 15 | OER-01 | [WeBWorK Open Problem Library](https://github.com/openwebwork/webwork-open-problem-library) | Machine-readable problem templates and parameters |
| 16 | NZ-02 | [NZ Scholarship Statistics](https://www2.nzqa.govt.nz/ncea/subjects/scholarship-subjects/statistics/) | High-level statistical interpretation, particularly for AI HL |
| 17 | AP-01 | [AP Statistics free-response archive](https://apcentral.collegeboard.org/courses/ap-statistics/exam/past-exam-questions) | Extended applied and statistical reasoning with scoring guides |
| 18 | MIT-01 | [MIT OCW Single Variable Calculus](https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/) | Detailed exercises, solutions and exams; selected overlaps only |
| 19 | OER-02 | [STACK Question Library](https://docs.stack-assessment.org/en/STACK_question_admin/Library/) | Randomization, answer validation, and automated assessment design |
| 20 | JPN-01 | [Japan EJU past questions](https://www.jasso.go.jp/en/ryugaku/eju/examinee/pastpaper_sample/) | English-language Japanese university-entry math at two levels |

**First-pass acquisition strategy:** do not exhaust one archive. Sample several high-priority sources per syllabus tag, then investigate sources that fill the remaining structural gaps. In particular, do not allow AA pure maths to dominate AI applications.

---

## 18. Acquisition workflow and research ledger

### Step 1 — Inventory the actual curriculum

Export all syllabus tags for each of the four courses and each supported curriculum version. Create a tag ledger with counts and a structural-diversity breakdown. Include prerequisite tags separately. The goal is adequate challenge coverage per tag, not a large total count dominated by a few topics.

### Step 2 — Search tag by tag

Use the source IDs and concept crosswalk in Section 13. Search the highest-value archives first; use native-language search terms for international repositories. For every tag, sample several different source traditions when practical. Maintain a queue of gaps that genuinely require original problem design.

### Step 3 — Record a source reference before authoring

Capture the original URL, publisher, country, exam/year/paper/question number, language, official solution link if available, access conditions and licence status. A discovery URL is not always the authoritative source URL.

### Step 4 — Extract the mathematical structure, not the protected wording

Record the essential prerequisites, reasoning strategy, representations, constraints and why it is challenging. Develop genuinely independent tasks where redistribution is not authorized. Do not rely on an LLM to simply paraphrase a copyrighted problem or alter its coefficients.

### Step 5 — Independently solve and verify

Generate a worked solution without relying blindly on the external answer. Check edge cases and alternative solutions. Where possible, use a separate numerical/symbolic verification method. For parametrized families, constrain values so every generated question has a valid intended answer and appropriate level of difficulty.

### Step 6 — Calibrate against the course and student experience

Confirm the precise tag, allowed methods and technology. Assign the difficulty tier, expected marks and estimated working time. Run the curator gate. Adjust after real student use.

### Step 7 — Publish only approved material

Keep unpublished candidates and rejected items in the research ledger. Publish original or properly licensed content with correct attribution, not the entire source corpus.

### Suggested candidate record (JSON)

```json
{
  "id": "candidate-001",
  "status": "discovered",
  "source": {
    "source_id": "CMI-01",
    "publisher": "Chennai Mathematical Institute",
    "country": "India",
    "url": "https://www.cmi.ac.in/admissions/syllabus.php",
    "original_item_url": null,
    "year": null,
    "paper": null,
    "question_number": null,
    "language": "en",
    "official_solution_url": null,
    "accessed_on": "2026-12-06",
    "rights_status": "reference_only",
    "license": null,
    "license_url": null,
    "attribution": null
  },
  "curriculum": {
    "version": "first_assessment_2021",
    "candidate_courses": ["AA SL", "AA HL"],
    "primary_tag": null,
    "secondary_tags": [],
    "required_techniques": [],
    "out_of_scope_techniques": [],
    "calculator_policy": "to_be_verified"
  },
  "design": {
    "archetypes": ["AR-02"],
    "representations": [],
    "context_type": "abstract",
    "reasoning_demand": null,
    "difficulty_tier": "challenge_candidate",
    "content_class": "external_reference"
  },
  "verification": {
    "independent_solution_checked": false,
    "syllabus_checked": false,
    "parameter_constraints_checked": false,
    "rights_checked": false,
    "marks_checked": false,
    "curator_score": null,
    "notes": []
  }
}
```

This record is an illustrative schema, not a real imported CMI question. Extend it to match the question bank's existing schema rather than maintaining incompatible duplicate schemas.

### Suggested tag coverage ledger

| Course | Curriculum version | Syllabus tag | Existing routine | Existing exam | Existing challenge | Existing mastery | Distinct archetypes | Sources sampled | Gap / next action |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| AA SL | Current | Actual tag ID required | — | — | — | — | — | CEMC-01, SAT-01 | Audit current inventory; identify missing structures |
| AA HL | Current | Actual tag ID required | — | — | — | — | — | CMI-01, JEE-01 | Filter methods and verify extended questions |
| AI SL | Current | Actual tag ID required | — | — | — | — | — | VCE-01, FIN-01 | Create original contextual inverse problems |
| AI HL | Current | Actual tag ID required | — | — | — | — | — | VCE-01, NZ-02 | Audit networks/statistics diversity |

### Suggested acquisition rounds

**Round A — Broad discovery.** Sample CEMC, NRICH, SAT, NCERT, Singapore H2, VCE General and OpenStax extensions. Establish tag coverage and a starter archetype ledger.

**Round B — International challenge.** Sample CMI, ISI, JEE, Gaokao, Korean CSAT, Japanese EJU and Taiwan CEEC. Focus on distinct problem structures rather than question volume.

**Round C — Higher-level specialist coverage.** Sample STEP, Oxford bridging, AP Calculus/Statistics, MIT early course units, VCE Methods and NZ Scholarship.

**Round D — AI gaps.** Mine open finance, networks, Voronoi resources, statistical interpretation and real datasets; author original mathematical models.

**Round E — Machine-readable generation.** Inspect WeBWorK, STACK and Numbas templates for safe parameterization and validation. Prioritize STACK's `Introductory-Mathematics`, `Algebra-Refresher`, `Calculus-Refresher`, `Topics` and `Templates` folders. Use project documentation to understand format and licence.

**Round F — Independent quality review.** Revisit rejected or borderline items; verify rights, syllabus, solutions and variant behaviour. Remove duplicates, calibrate against students, and publish reviewed items only.

### Source diversity and deduplication

- Track stable source identity, not just URL; one paper may appear in several mirrors or platforms.
- Identify duplicates by normalized expression structure, solution pathway and question family as well as wording.
- Track actual coverage separately from source size. A 5,000-question repository can contain very few usable problems for a niche tag.
- Track geography and assessment tradition so one source does not dominate style.
- Record rejected candidates with a reason (for example `out_of_syllabus`, `rights_unclear`, `duplicate_structure`, `invalid_question`, `too_routine`, `unfair_language`, `calculator_mismatch`). Rejection data informs future search.

### Pilot target (proposed, not a completed inventory)

Start with 2–3 distinct challenge archetypes per syllabus tag before increasing counts. For an important or frequently assessed tag, aim for a broader mix of representations, constraints and contexts rather than a fixed number of near-duplicates. Set final targets after inspecting the real tag list and student data.

---

## 20. Research limitations and maintenance

### What has been established

- A broad international catalogue of school-level competitions, national examinations, university entrance tests, readiness workbooks, open courseware, applied mathematics resources, and question-generation repositories.
- A strong set of additional sources in India and East/Southeast Asia, with a distinction between official authorities and third-party indexes.
- An operational concept-level source crosswalk for the five IB mathematics topics, plus prerequisites.
- A problem-archetype catalogue and recommended workflow for challenge-question creation, rights review and independent mathematical verification.
- Useful approaches for underrepresented AI syllabus areas, including finance, networks, matrix models, Voronoi diagrams and data interpretation.

### What remains unverified or incomplete

- No complete audit of every individual external question, solution or source licence has been performed. No archive's total problem count represents an IB-aligned question count.
- This document does not contain the question bank's actual internal syllabus IDs, current coverage counts, or its full technical schema. A precise per-tag crosswalk and gap ledger require those inputs.
- Some older catalogue entries from the initial research, third-party indexes and gateway links require a fresh accessibility check before automated ingestion. No promise of unrestricted downloading or scraping is made.
- Full official Gaokao historical access, Singapore/Hong Kong purchased papers, other Southeast Asian and European national archives, and course-material access restrictions merit further investigation. Research leads are explicitly distinguished from confirmed collections.
- International examinations use different curricula, assessment objectives, technology and notation. A country's perceived rigor is not evidence that a problem is a good IB challenge.
- Some university bridging resources are private or paid; those entries are intentionally treated as curriculum or design references rather than verified public question banks.
- No copyrighted exam papers have been reproduced here. The original demonstration tasks are not field-tested, and the proposed quality rubric and source priorities are editorial starting points.

### Maintenance protocol

Treat this Markdown file as a living research index. Give new resources stable IDs, keep an access date, distinguish rights from public availability, and preserve rejected candidates. At each curriculum update, recheck affected syllabus tags and move incompatible questions out of the active collection. Update the source priority queue using actual yield: the number of independently verified, structurally distinct, usable questions per tag and per hour of research.

### Further direct resource pointers

- [Khan Academy SAT Math](https://www.khanacademy.org/test-prep/v2-sat-math?lang=en): a particularly convenient challenge-level SAT practice structure, including a highest-difficulty practice unit. Use for question design and skill progression subject to applicable content terms.
- [STACK distributed question library](https://docs.stack-assessment.org/en/STACK_question_admin/Library/): includes explicit upper-secondary/university-transition, algebra refresher, calculus refresher, topic and template collections; a more targeted starting point than searching the entire repository.
- [CEMC senior topic preparation](https://cemc.uwaterloo.ca/resources/csmc-and-euclid-preparation-material): eight categories with problems and separate solutions, a strong first implementation target for a tag-based discovery process.
- [Oxford bridging exercises](https://www.maths.ox.ac.uk/study-here/undergraduate-study/welcome-mathematical-institute/bridging-gap): an example of graded transition materials that should be screened against HL scope rather than treated as automatically appropriate.
- [Singapore SEAB syllabuses](https://www.seab.gov.sg/gce-a-level/a-level-syllabuses-examined-for-school-candidates-2026/): useful for cross-referencing H1/H2/H3 content and available specimen material before evaluating third-party archives.
- [JASSO EJU publication policy](https://www.jasso.go.jp/en/ryugaku/eju/faq_eju/examinee.html): explains why official online samples are only a subset of examination papers.

---

**End of version 1.0.** Next research deliverable: a detailed course/version-specific syllabus-tag audit, with source candidates, independently verified solutions, structural diversity, acquisition rights, and gaps prioritized for original question generation.

---

*Note added 2026-12-06*

## Research map and first pass

**Source archives:** [#362](362-north-american-exam-and-enrichment-sources.md) North America, [#363](363-oceania-assessments.md) Oceania, [#364](364-india.md) India, [#365](365-china-hong-kong-and-taiwan.md) China/Hong Kong/Taiwan, [#366](366-singapore-japan-south-korea-and-southeast-asia.md) Singapore/Japan/Korea/Southeast Asia, [#367](367-united-kingdom-europe-africa-and-latin-america.md) UK/Europe/Africa/Latin America, [#368](368-international-competition-archives-and-discovery-indexes.md) international competitions, [#369](369-university-bridging-and-open-courseware.md) university bridging, [#370](370-applied-mathematics-authentic-data-and-statistics.md) applied mathematics/statistics, [#371](371-open-generator-repositories-and-variant-engineering.md) open generator repositories.

**Cross-cutting:** [#372](372-syllabus-crosswalk-and-coverage-gaps.md) syllabus gaps and calibration, [#373](373-reusable-problem-archetypes-and-original-examples.md) reusable family designs, [#374](374-provenance-rights-and-multilingual-review.md) provenance and multilingual review.

Rotate the first review between AA SL Functions, AI SL applications and AI HL specialist gaps, rather than exhausting the pure-maths sources first. Preserve separate metrics for linked sources, items read, solutions checked, original designs ready and student releases. The first reviews are in [#362](362-north-american-exam-and-enrichment-sources.md), [#363](363-oceania-assessments.md) and [#364](364-india.md). These are leads, not counted as production-ready. Research output returns to #319 after an actual content comparison, independent solution and course check.

---

*Note added 2026-12-07*

## Source intake: RevisionDojo and Revision Village (7 Dec 2026)

- **IBREV-RD-01 — RevisionDojo.** Checked the public [AI SL loan repayments and amortization notes](https://www.revisiondojo.com/ib/ib-math-ai/ai-sl-1-7-loan-repayments-and-amortization/notes) and [AI calculus questionbank index](https://www.revisiondojo.com/ib/ib-math-ai/math-ai-calculus/questionbank). The finance notes are useful for sequencing balance, interest and repayment; the questionbank check was index-level, not a worked-item audit. Next: sample publicly accessible AI SL finance and AI HL modelling items and their solutions against current bank content.
- **IBREV-RV-01 — Revision Village.** Checked the public [AI SL financial mathematics questionbank](https://www.revisionvillage.com/ib-math/applications-and-interpretation-sl/questionbank/number-and-algebra/financial-mathematics/) and [Key Concepts index](https://www.revisionvillage.com/ib-math/applications-and-interpretation-sl/key-concepts/); located the publisher's [Finance Solver video](https://www.youtube.com/watch?v=15Ge9Gxd2Wk), not audited end-to-end. Use the finance question list to calibrate ordinary exam difficulty; use the short concept/technology split as a benchmark, not as content to reproduce.

**Practice first:** main already has regular loan payments, comparison of loan terms, remaining balance, and statement reading. The seed to test for novelty is an original AI SL 1.7 problem: determine the largest one-time settlement fee for which paying off a loan now costs less than making the remaining scheduled payments; compare two allowed settlement dates or include an exact tie. Make the comparison convention explicit (nominal cash paid, no discounting) and treat the date relative to the scheduled payment unambiguously. Check existing Challenge modes, IB scope, marking references and test the maths before promotion to #319. Not counted toward Wave 5.

**Later calculator/explainer checks:** compare our TI-Nspire lessons against the linked finance video and the plotting/nSolve entries in the Key Concepts index. Check whether students are taught to switch from finding the payment to finding the balance, identify the payment timing, and sanity-check the sign. Audit short concept → worked example → independent try separately from button teaching. No new builds in those lanes during the Practice-first week.

Public, link-only benchmarking; do not copy questions, diagrams, scripts or videos, or assume access to subscriber-only material.
