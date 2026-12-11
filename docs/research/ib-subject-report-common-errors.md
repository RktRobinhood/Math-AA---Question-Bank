# Common errors in IB maths subject reports, and what the Question Dissector could do about them

Research for [issue 486](https://github.com/RktRobinhood/Math-AA---Question-Bank/issues/486) (Question Dissector), December 2026. The question: what do the IB subject reports for each maths course say students get wrong, session after session, and which of those errors are about recognising what a question wants (the [Question Dissector](../question-dissector.md)'s job) rather than about doing the mathematics?

Read [How far to trust this](#how-far-to-trust-this) before relying on any row.

## Sources

**IB subject reports, 2021 syllabus.** 46 reports were read in full text: the published IB *Mathematics: analysis and approaches* and *Mathematics: applications and interpretation* subject reports (one per course and session; each covers every paper and ends with recommendations for teaching).

| Course | Sessions read |
| --- | --- |
| AA SL | M22 TZ1, M22 TZ2, N22, M23 TZ1, M23 TZ2, N23 TZ1, N23 TZ2, M24 TZ1, M24 TZ2, N24 TZ1, N24 TZ2, M25 TZ1, M25 TZ2 (13) |
| AA HL | M23 TZ1, M23 TZ2, N23, M24 TZ1, M24 TZ2, N24, M25 TZ1, M25 TZ2 (8) |
| AI SL | N21, M22 TZ1, M22 TZ2, N22, M23 TZ1, M23 TZ2, N23 TZ1, N23 TZ2, M24 TZ1, M24 TZ2, N24 TZ1, N24 TZ2, M25 TZ1, M25 TZ2 (14) |
| AI HL | M22 TZ1, M22 TZ2, N22, M23 TZ1, M23 TZ2, N23, M24 TZ1, M24 TZ2, N24, M25 TZ1, M25 TZ2 (11) |

- **Where they were read.** The official copies are on the IB Programme Resource Centre behind a login, which was not used. The copies read are on a public third-party document mirror: `https://ibdocs.re/p/IB%20SUBJECT%20REPORTS/Group%205%20-%20Mathematics/<AASL|AAHL|AISL|AIHL>/Maths%20<course>%20Subject%20Report%20<session>[%20TZn].pdf`, for example [AI SL M23 TZ2](https://ibdocs.re/p/IB%20SUBJECT%20REPORTS/Group%205%20-%20Mathematics/AISL/Maths%20AISL%20Subject%20Report%20M23%20TZ2.pdf). That is not an IB channel and the documents are IB copyright: cite the IB report by course and session, quote briefly, and do not copy them into this repo.
- **Not found:** any May 2021 report; November 2021 for AA SL, AA HL and AI HL; AA HL M22 and N22.
- **Not read:** the old Mathematics SL/HL reports (2016–2020). Every pattern the brief names was already in the 2021-syllabus reports, so they were not needed to add a pattern.
- **Teacher sources.** Little was reachable (see the trust note). The only useful public pages were a tutoring company's summary of student reactions to the AA SL May 2025 papers ([Easy Sevens](https://www.easysevens.com/?p=5353)) and a generic blog on using subject reports ([Koncepts](https://koncepts.school/blogs/stop-ignoring-ib-subject-reports-teaching-guide)). The teacher themes below come from the reports' own "recommendations for teaching" sections.

In the tables a session is written course, session, time zone, paper: "AA SL M22 TZ2 P2" is the AA SL May 2022 time zone 2 report, Paper 2 section. "list" is the report's list of areas candidates found difficult. Syllabus codes are course-specific; AHL codes are written "AA HL 5.17" and "AI HL 4.18".

## 1. Recurring errors

Ranked within each group by how many course/session reports name the error. The session lists are examples, not every occurrence; the count column is the number of distinct reports found naming it (a lower bound).

| # | Error | Courses | Reports | Sessions seen (examples) | Syllabus codes | Group |
| --- | --- | --- | --- | --- | --- | --- |
| E1 | Calculator in the wrong angle mode (degrees or radians) | AA SL, AA HL, AI SL, AI HL | ~19 | AA SL M22 TZ1 P2, M23 TZ1 P2, M25 TZ2 P2; AA HL M23 TZ1 P2, M25 TZ2 P2; AI SL M23 TZ1 P1, N22 P2; AI HL M23 TZ2 P1, M25 TZ1 P1, N24 P1 | AA SL 3.4, 3.7, 5.9; AI SL 3.4; AI HL 3.7 | GDC / format |
| E2 | Conditional probability not recognised, or the "given" condition ignored | all four | ~14 | AA SL M22 TZ2 P2, N23 TZ1 P2, N24 P1; AA HL M25 TZ2 P1; AI SL M25 TZ2 P1, N23 TZ2 P1; AI HL M22 TZ1 P1, N23 P1 | AA SL 4.6, 4.11; AI SL 4.6 | Wrong method |
| E3 | Premature rounding of intermediate values | all four | ~15 | AA SL M24 TZ1 P2, M25 TZ2 P2; AA HL N23 P2, M25 TZ2 P2; AI SL M24 TZ2 P1, M25 TZ1 P1; AI HL M24 TZ2 P1, M25 TZ1 P1 | paper-wide | GDC / format |
| E4 | Final answer to 2 s.f. (or fewer) instead of exact or 3 s.f. | all four | ~11 | AA SL M23 TZ2 P2, N23 P2, M24 TZ2 P2; AA HL M23 TZ2 P2; AI SL N23 TZ2 P1, N24 TZ2 P1; AI HL M23 TZ1 P1, N24 P1 | paper-wide; AI SL 1.6 | GDC / format |
| E5 | Long hand working on a calculator paper where the GDC was the efficient route (differentiating to find a maximum, solving, quartiles) | all four | ~13 | AA SL M22 TZ1 P2, M24 TZ1 P2, M25 TZ1 P2; AA HL M23 TZ2 P2, M25 TZ1 P2; AI SL N23 TZ1 P1; AI HL M23 TZ1 P2, N22 P2 | AA SL 2.10, 5.8, 5.9; AI SL 1.8 | Wrong method |
| E6 | "Show that" answered by working back from the given result, substituting it, or working both sides | AA SL, AA HL, AI SL | ~15 | AA SL M22 TZ2 P1, N22 P1, M25 TZ1 P1; AA HL every session M23–N24 (P1, P2, P3); AI SL M25 TZ2 P2 | AA SL 1.6; AA HL 1.15 | Command term |
| E7 | Finance solver mis-entered: signs of PV/PMT/FV, P/Y and C/Y, N in years not months; compound-interest formula used when PMT ≠ 0 | AI SL, AI HL, AA SL | ~16 | AI SL N21 P1, N22 P1, M23 TZ2 P1, M24 TZ1 P1, M25 TZ2 P1; AI HL M23 TZ1 P1, M24 TZ1 P1, N24 P1; AA SL M22 TZ1 P2 | AA SL 1.4; AI SL 1.4, 1.7 | GDC / format |
| E8 | Hypotheses missing, reversed, not about a population parameter; conclusion without context or reason | AI SL, AI HL | ~20 | AI SL M22 TZ1 P1, N22 P1, N23 P1–P2, M24 TZ1 P2, N24 P2; AI HL M22 TZ2 P3, N22 P1, M25 TZ2 P2–P3 | AI SL 4.11; AI HL 4.18 | Notation and working |
| E9 | Right-triangle trigonometry (SOH CAH TOA, ½bh) used in a triangle with no right angle, or a right angle assumed | all four | ~10 | AA SL M22 TZ1 P2; AA HL M23 TZ1 P2, M25 TZ1 P2, M25 TZ2 P2; AI SL N21 P1, N22 P2, M23 TZ2 P2, M24 TZ2 P1, N24 P1; AI HL N24 P1 | AA SL 3.2; AI SL 3.2 | Wrong method |
| E10 | Wrong side or angle put into the cosine rule, sine rule or ½ab sin C | AA SL, AI SL | ~4 | AA SL N23 TZ1 P2; AI SL M23 TZ1 P1, M23 TZ2 P2, N24 TZ2 P1 | AA SL 3.2; AI SL 3.2 | Wrong method |
| E11 | The reverse: sine rule (or a long route) on a right-angled triangle | AA SL, AI HL | ~3 | AA SL N24 P2; AI HL N22 P1, N23 P1 | AA SL 3.2; AI SL 3.2 | Wrong method |
| E12 | Angle of elevation or depression measured from the vertical; bearing not clockwise from north; 3D situation not reduced to a right triangle | all four | ~11 | AA SL M23 TZ1 P2, M25 TZ2 P2; AA HL M25 TZ2 P2–P3; AI SL M22 TZ2 P1, M24 TZ2 P2, M25 TZ2 P1; AI HL M23 TZ1 P1, M23 TZ2 P1 | AA SL 3.1, 3.3; AI SL 3.1, 3.3 | Wrong method |
| E13 | Degree measure put into the radian arc or sector formula | AA SL | 2 | AA SL M23 TZ1 P2, M25 TZ1 P2 | AA SL 3.4 | GDC / format |
| E14 | Maximum velocity given when maximum speed is asked; v = 0 solved to find the maximum velocity | AA SL, AA HL | ~7 | AA SL M22 TZ2 P2, M23 TZ1 P1, M24 TZ2 P2, M25 TZ1 P1, M25 TZ2 P2; AA HL M24 TZ2 P2, M25 TZ2 P2 | AA SL 5.9 | Wrong method |
| E15 | Displacement given for distance travelled (no absolute value) | AA SL, AA HL, AI HL | ~8 | AA SL N22 P2, N23 P2, M24 TZ1 P2, N24 TZ2 P2, M25 TZ1 P1; AA HL N23 P2; AI HL N23 P1, M24 TZ2 P1 | AA SL 5.9 | Wrong method |
| E16 | Binomial situation not recognised, binomial used where it does not apply, or E(X) = np used outside the binomial | all four | ~11 | AA SL N22 P2; AA HL M23 TZ1 P2, M24 TZ1 P2–P3, M24 TZ2 P2; AI SL N21 P2, N22 P2, M24 TZ1 P2, M25 TZ2 P1 | AA SL 4.7, 4.8; AI SL 4.7, 4.8 | Wrong method |
| E17 | Independent confused with mutually exclusive, or independence assumed in order to prove it | AA SL, AA HL, AI SL | ~7 | AA SL M22 TZ2 P2, M23 TZ1 P2, M25 TZ1 P1–P2; AA HL M25 TZ1 P1; AI SL M22 TZ2 P1, M24 TZ1 P1 | AA SL 4.6, 4.11; AI SL 4.6 | Wrong method |
| E18 | Normal distribution: pdf used for the cdf, inverse normal not used to find a z-value, z rounded before use | AA SL, AA HL, AI SL | ~7 | AA SL M22 TZ2 P2, M24 TZ1 P2, M25 TZ1 P2, M25 TZ2 P2; AA HL N23 P2, M24 TZ2 P2; AI SL M22 TZ2 P1 | AA SL 4.9, 4.12; AI SL 4.9 | Wrong method |
| E19 | Wrong bounds for a cumulative binomial or normal probability on the GDC (≥ against >) | AA SL, AA HL, AI SL | ~7 | AA SL M23 TZ1 P2, M24 TZ2 P2, N23 TZ1 P2; AA HL M24 TZ2 P2; AI SL M22 TZ2 P1, M23 TZ2 P2, N24 TZ1 P1 | AA SL 4.8, 4.9; AI SL 4.8, 4.9 | GDC / format |
| E20 | x predicted from the y-on-x regression line; prediction outside the data not flagged as extrapolation | AA SL, AA HL, AI SL, AI HL | ~10 | AA SL M23 TZ1 P2, M24 TZ1 P2, M25 TZ1 P2, N24 P2; AA HL M24 TZ1 P2, N24 P2; AI SL M22 TZ1 P2, M23 TZ1 P2; AI HL M23 TZ1 P2 | AA SL 4.4, 4.10; AI SL 4.4 | Wrong method |
| E21 | "Hence" ignored, or the line given as help before a part not used | AA SL, AA HL, AI HL | ~7 | AA SL M22 TZ1 P1, M24 TZ1 P1, M25 TZ1 P2; AA HL M23 TZ1 P1, M25 TZ1 P1; AI HL M22 TZ1 P1, M25 TZ2 P3 | all | Command term |
| E22 | Something other than what was asked given: a value for coordinates, the point for its x-coordinate | AA SL, AA HL, AI SL, AI HL | ~6 | AA SL M22 TZ1 P1, M24 TZ1 P1, M24 TZ2 P2; AA HL M23 TZ2 P1; AI SL M23 TZ2 P1; AI HL M22 TZ2 P2 | all | Command term |
| E23 | Exact value required but a GDC decimal given, or exactness lost on the way | all four | ~9 | AA SL N23 TZ2 P2; AA HL M23 TZ1 P2, M23 TZ2 P3, M24 TZ2 P3, N23 P3; AI SL M22 TZ2 P2; AI HL M24 TZ2 P2, M25 TZ2 P1 | AA SL 1.7, 2.10, 3.5 | Command term |
| E24 | A non-default accuracy instruction (2 d.p., 4 s.f., an exact decimal, integers) ignored and 3 s.f. given | AI SL, AI HL, AA SL | ~8 | AI SL M22 TZ1 P1, M23 TZ2 P1, N24 TZ2 P1, M25 TZ2 P1; AI HL M22 TZ1 P1, M22 TZ2 P1, M24 TZ2 P1; AA SL M25 TZ2 P2 | AI SL 1.6 | GDC / format |
| E25 | A required method ignored (sign diagram used when the second-derivative test is asked for) | AA SL, AI SL | ~3 | AA SL M24 TZ1 P1, N23 P2; AI SL N23 TZ1 P1 | AA SL 5.7, 5.8; AI SL 5.4 | Command term |
| E26 | Calculator syntax or E-notation as the answer or as the only working (normalcdf, 1.14E10) | AI SL, AI HL, AA SL | ~8 | AI SL N21 P1, M24 TZ2 P1; AI HL M22 TZ1 P1, N23 P1, M24 TZ2 P1; AA SL N22 P2, M24 TZ2 P2 | AI SL 1.1; probability throughout | Notation and working |
| E27 | Only a GDC answer with no working, so a wrong answer scores nothing | AI SL, AI HL | ~9 | AI SL M22 TZ1 P1, M22 TZ2 P1, M23 TZ2 P1, M24 TZ1 P1, M25 TZ2 P1; AI HL M22 TZ2 P2, M24 TZ2 P1, M25 TZ1 P1 | paper-wide | Notation and working |
| E28 | Asymptote or axis of symmetry not written as an equation; vertical and horizontal swapped | AA SL, AI SL | ~7 | AA SL M22 TZ1 P2, M24 TZ2 P1, M25 TZ1 P2, M25 TZ2 P1; AI SL M22 TZ2 P1, M23 TZ1 P2, M23 TZ2 P1 | AA SL 2.8; AI SL 2.4 | Notation and working |
| E29 | Sketch without key features, labels or domain ends; one branch of a rational function | all four | ~11 | AA SL M23 TZ1 P2, M24 TZ1 P1, M25 TZ1 P2; AA HL M24 TZ1 P1, N23 P3; AI SL M23 TZ2 P1; AI HL M24 TZ2 P1–P2, M25 TZ1 P1 | AA SL 2.3, 2.8; AI SL 2.3 | Notation and working |
| E30 | Constant of integration left out, or not found from the given point | all four | ~14 | AA SL N23 TZ1 P1, M25 TZ1 P2; AA HL N23 P2, M24 TZ2 P2–P3; AI SL M22 TZ1 P1, M24 TZ1 P2, M25 TZ1 P1; AI HL N22 P3, M24 TZ2 P2, N24 P3 | AA SL 5.5, 5.10; AI SL 5.5; AI HL 5.14 | Notation and working |
| E31 | Line not given in the required form ax + by + d = 0 with integer coefficients | AI SL | 3 | AI SL N21 P1, M22 TZ1 P1, M22 TZ2 P1 | AI SL 2.1 | Notation and working |
| E32 | Induction proof without a clear assumption for n = k, a weak inductive step or no conclusion | AA HL | ~7 | AA HL M23 TZ1 P3, M23 TZ2 P1, M24 TZ1 P1, M24 TZ2 P1, M25 TZ1 P1, N23 P1, N24 P3 | AA HL 1.15 | Notation and working |
| E33 | f⁻¹(x) read as a reciprocal or as the derivative; domain of the inverse not taken from the range of f | all four | ~12 | AA SL M23 TZ1 P1, M24 TZ1 P2, M25 TZ1 P2; AA HL M23 TZ1 P1, M25 TZ1 P2; AI SL N21 P1, N23 TZ1 P1, M25 TZ2 P1; AI HL M25 TZ1 P2, M25 TZ2 P1 | AA SL 2.2, 2.5; AI SL 2.2; AI HL 2.7 | Notation and working |
| E34 | Chain rule left out when differentiating, or when integrating by inspection | AA SL, AA HL, AI HL | ~14 | AA SL N22 P1, M23 TZ2 P1, N23 P1, M24 TZ1 P1, M25 TZ1 P2; AA HL M24 TZ1 P1, M25 TZ1 P1, N23 P3; AI HL N22 P1, N23 P1, N24 P1 | AA SL 5.6, 5.10; AI HL 5.9, 5.11 | Algebra slip |
| E35 | Log laws misused (ln(a − b) as ln a − ln b), log 1 = 0 forgotten | AA SL, AA HL, AI SL, AI HL | ~7 | AA SL N22 P1, N23 TZ1 P1, M24 TZ1 P1, N24 TZ1 P1; AA HL M23 TZ2 P3; AI SL M24 TZ2 P1; AI HL M25 TZ1 P1 | AA SL 1.5, 1.7; AI SL 1.5; AI HL 1.9 | Algebra slip |
| E36 | Terms with x in the denominator (negative powers) differentiated or integrated wrongly | AI SL | 5 | AI SL N21 P1, M22 TZ2 P1, N22 P1, N24 TZ1 P1, N24 TZ2 P1 | AI SL 5.3, 5.5 | Algebra slip |
| E37 | Mean or SD from a frequency table: frequencies ignored, divided by the number of classes | AA SL, AI SL, AI HL | ~6 | AA SL M24 TZ1 P1, N24 P2; AI SL N21 P1, M24 TZ1 P1, N24 TZ1 P1; AI HL N23 P2 | AA SL 4.3; AI SL 4.3 | Algebra slip |
| E38 | Var(aX + b) or variance of a sum wrong (Var(2L) as 2 Var(L)) | AA HL, AI HL, AI SL | ~8 | AA HL N23 P2, M25 TZ1 P2, M25 TZ2 P2; AI HL N22 P2, M23 TZ1 P1, M24 TZ2 P2, N24 P1; AI SL M24 TZ1 P1 | AA HL 4.14; AI HL 4.14 | Algebra slip |
| E39 | Upper or lower bound of a rounded measurement wrong (1.249 as the upper bound of 1.2) | AI SL, AI HL, AA SL | ~9 | AI SL M23 TZ1 P1, M24 TZ1 P1, N23 P1, N24 TZ2 P1, M25 TZ2 P1; AI HL M22 TZ2 P1, N23 P1, M25 TZ2 P1; AA SL M24 TZ2 P2 | AI SL 1.6 | Wrong method |
| E40 | Units left out, wrong, or not converted | AI SL, AI HL, AA SL | ~10 | AI SL M22 TZ1 P1–P2, M24 TZ1 P1, N23 P2, N24 P1; AI HL M23 TZ1 P1, N23 P2, M25 TZ1 P2; AA SL M24 TZ1 P2, M25 TZ1 P2 | AI SL 1.6, 3.1 | Notation and working |
| E41 | Volume of revolution about the y-axis without re-expressing x in terms of y or changing the limits | AA HL, AI HL | ~9 | AA HL M23 TZ1 P1, M23 TZ2 P2, M24 TZ2 P2, N24 P1; AI HL N22 P2, M23 TZ1 P3, M23 TZ2 P1, N24 P1, M25 TZ1 P2 | AA HL 5.17; AI HL 5.12 | Wrong method |
| E42 | Trapezoidal rule: wrong strip width h, x-values used for y-values | AI SL, AI HL | ~8 | AI SL N21 P1, M22 TZ1 P1, M23 TZ1 P1, N23 P2, N24 P2; AI HL M22 TZ2 P1, M24 TZ2 P2 | AI SL 5.8 | Wrong method |
| E43 | Tied ranks not handled before Spearman's coefficient | AI SL, AI HL | 3 | AI SL M23 TZ1 P1; AI HL M22 TZ1 P2, M23 TZ2 P1 | AI SL 4.10 | Wrong method |
| E44 | χ² degrees of freedom wrong when a parameter was estimated from the data | AI HL | 3 | AI HL N22 P3, M23 TZ1 P2, N24 P3 | AI HL 4.11 (goodness of fit) | Wrong method |
| E45 | Impossible answer left unchecked (probability outside [0, 1], a length the diagram rules out) | AA SL, AI SL | ~5 | AA SL M22 TZ1 P2, M22 TZ2 P2, N23 TZ2 P1; AI SL N23 TZ2 P1, M25 TZ1 P1 | AA SL 4.5; AI SL 4.5 | Other |
| E46 | Statistics compared or interpreted vaguely, not in context (no median and IQR comparison) | AA SL, AI SL | ~7 | AA SL M22 TZ2 P2, M24 TZ1 P2; AI SL M22 TZ1 P2, M23 TZ1 P1–P2, M25 TZ1 P1, N24 TZ1 P1 | AA SL 4.2–4.4; AI SL 4.2–4.4, 4.10 | Other |

A few of the reports' own words, to show the register (each checked against the downloaded text):

- AI SL M23 TZ2 P2: "The mistake of using right angled trig ratios was the most common mistake seen."
- AA HL M23 TZ1 P2: "a few students who treated the triangle as if it was right-angled."
- AA SL M22 TZ2 P2: "Almost all candidates … thought the greatest speed was the same as the maximum of v."
- AI HL M24 TZ1 P1: "The most common error was a failure to assign opposite signs to PV and PMT."

## 2. The errors by type

### Wrong method chosen (Dissector territory)

The student can do the mathematics but reaches for the wrong part of the syllabus. This is the Dissector's own ground, and it is the largest group: E2, E5, E9–E12, E14–E18, E20, E33 (domain of the inverse), E39, E41–E44.

- **Triangles** (E9, E10, E11, E12). Right-triangle ratios without a right angle is named in all four courses and, in AI SL M23 TZ2, as the most common mistake on the question. The reverse error (sine rule on a right triangle) and pairing an angle with the wrong side are its neighbours. Bearings and angles of elevation are a recognition failure about where the angle is measured from.
- **Probability models** (E2, E16, E17, E18). Missing a "given", missing a binomial frame, mixing independent with mutually exclusive, and not reaching for inverse normal are all "which model is this?" failures.
- **Kinematics words** (E14, E15). "Speed" against "velocity", "distance travelled" against "displacement": the wording decides the method.
- **Calculator or by hand** (E5). On a calculator paper students differentiate and solve by hand when the GDC finds the maximum in one step. The reports treat this as poor method choice, not as an arithmetic problem.
- **HL set pieces** (E41, E44) and **AI data skills** (E20, E39, E42, E43): each is a known step that students fail to recognise is needed.

### Misreading the command term

E6, E21, E22, E23, E25. "Show that" answered by verifying; "hence" ignored; coordinates asked, a value given; "exact" asked, a decimal given; a named method ignored. The reports' recommendations repeat, session after session, that command terms should be taught explicitly; the same paragraph is in every AA HL Paper 3 section from M23 to N24.

### GDC and answer format

E1, E3, E4, E7, E13, E19, E24. Angle mode is the single most repeated error in the whole set. Rounding (too early, or to 2 s.f.) and ignoring a stated accuracy are next. Finance-solver entry is an AI problem every session. Cumulative-probability bounds on the GDC are a recognition problem in disguise: "at least 5" must become a lower bound of 5.

### Notation and working

E8, E26–E33, E40. Hypotheses, asymptotes as equations, lines in ax + by + d = 0, the constant of integration, f⁻¹ notation, units, induction write-ups, E-notation and bare GDC answers.

### Algebra slips

E34–E38. The chain rule, log laws, negative powers, frequency tables and variance of a linear combination.

### Teacher themes (from the reports' recommendations)

- Whole questions left blank because a topic was not taught (AI HL M23 TZ1 P2; AA SL M24 TZ2 P2), and AI HL classes prepared for the SL content only (AI HL N23 P2, N24 P2).
- GDC skills not taught: the finance app, distribution menus, quartiles, mode (AI HL N22 P1, M23 TZ2 P1; AA SL M24 TZ2 P2), with over-reliance on the calculator's own notation (AI HL M22 TZ1 P1).
- Command terms not taught explicitly (AA HL Paper 3 every session M23–N24; AA SL M22, M24 TZ1, M25 TZ1).
- Students weak when a question does not say which method to use (AI HL M22 P3; AI SL M24 TZ1 P2; AA SL M24 TZ1 P1). This is the Dissector's case in the examiners' own words.
- Disorganised working and poor handwriting (AA SL M24 TZ1 P1; AA HL Paper 3 most sessions).

## 3. Proposals for the Dissector

Fourteen question types, each aimed at named errors. **Data** says whether today's data can be the answer key:

- **Now**: the tags, `SIGNALS`, `START` and `data/dissector-first-marks.json` already decide the right answer.
- **Partly**: today's data covers some cases or gives a heuristic that a teacher would have to accept.
- **New data**: needs a reviewed per-part field that does not exist yet.

All of them stay inside [ADR-0007](../adr/0007-dissect-exam-questions-without-working.md): they name a rule, a model or a requirement, never a value, a line of working or an answer.

| # | Prompt | Aimed at | What the student picks | Answer key | Data |
| --- | --- | --- | --- | --- | --- |
| P1 | **"Is there a right angle?"** before the triangle rule step: "Yes, marked or stated", "Yes, the situation makes one (vertical height, north line)", "No: use the sine or cosine rule" | E9, E11, E12 | One of three | Triangle parts whose first-mark `rules` contain `right` or `pythagoras` → yes; `sine`, `cosine-*` or `triangle-area` only → no. 94 parts in the four courses have a non-right start | **Now** for yes/no. Which kind of yes needs a per-part field |
| P2 | **"Which angle pairs with which side?"** on a generated triangle exercise: pick the side opposite the given angle | E10 | A side label | The Practice generator knows its own triangle | **New data**: generated exercises only, needs a generator hook that exposes the labelled figure; exam questions would need per-part figure labels |
| P3 | **"Degrees or radians?"** for any part with angles: "Degrees", "Radians", "Either: no angle is computed" | E1, E13 | One of three | "radian" in the part's OCR text (46 questions) or a ° sign; arc/sector statements (AA SL 3.4 radians; AI SL 3.4 degrees; AI HL 3.7 radians); calculus of trig functions (AA SL 5.6, 5.9 with 3.7) is radians | **Partly**. A reviewed per-part `angleMode` makes it exact |
| P4 | **"Exact or 3 s.f.?"**: "Exact (surd, fraction, π, ln)", "3 s.f., keeping full accuracy until the end", "The accuracy the question states" | E3, E4, E23, E24 | One of three | `exact` signal → exact; `rounding` signal → as stated; AA Paper 1 → exact; otherwise 3 s.f. After the answer: "round only at the end" | **Partly**: signals cover 62 + 172 questions; the default needs a per-part `answerForm` to cover money (2 d.p.), integers in context and exact decimals |
| P5 | **"Show that: where do you start?"** after the show-that signal: "From what you are given or found earlier, ending on the printed result", "From the printed result, working back", "Put the printed answer in and check it" | E6 | One of three | Always the first; the other two are the errors the reports name | **Now**. General wording, no question data needed |
| P6 | **"Hence: which result do you use?"** after the hence signal: the earlier parts by label | E21 | A part label | Which earlier part a "hence" part uses | **New data**: a per-part `uses` link. The page already names the part before; that is a guess, not a key |
| P7 | **"What form is the answer?"**: "A number", "Coordinates (x, y)", "An equation (x = …, y = …)", "An expression in the letters named", "A reason in words" | E22, E28, E31, E8 | One of five | "in terms of", "justify" and "show that" signals; OCR words "coordinates", "equation of", "in the form" | **Partly**: OCR seeds it; a reviewed `answerType` per part is needed before it is a key |
| P8 | **"Speed or velocity? Distance or displacement?"** as two new skill signals on kinematics parts (AA SL 5.9, AI HL 5.13): "speed" → "the size of v: look at the largest |v|, not the largest v"; "distance travelled" → "integrate |v|, not v" | E14, E15 | Signal meaning, as now | Signal wording plus the kinematics tags | **Now**: two entries in `SIGNALS`; the tags and OCR text exist |
| P9 | **"Which probability model?"** for a probability part: conditional, binomial, normal, independent events, mutually exclusive events, none of these (count outcomes) | E2, E16, E17, E18 | One of three | The part's skill tags under AA SL 4.6, 4.8, 4.9, 4.11 and AI SL 4.6–4.9; the `given-that`, `binomial-frame`, `normal-frame`, `independent` and `mutually-exclusive` signals | **Now**. Mostly a new start-point group (`START`), as the open questions in the Dissector doc already ask for |
| P10 | **"GDC or by hand?"** on a calculator paper: "GDC: graph or solver gives it directly", "By hand, the question asks for exact or for working", "Both: set it up, then GDC" | E5, E23, E27 | One of three | Paper (AA P1 is by hand), `exact`/`show-that` signals; otherwise needs the markscheme | **Partly**. Full key needs a reviewed `gdc` field; the markscheme reading in `dissector-first-marks.json` could be extended to record it |
| P11 | **"Which regression line, and can you trust it?"**: "y on x", "x on y", "Neither: outside the data" | E20 | One of three | AA SL 4.10 tag → x on y; 4.4 alone → y on x | **Partly**: the extrapolation option needs a per-part flag |
| P12 | **"Formula or finance solver?"** on a finance part: "Compound interest formula (no regular payment)", "Finance solver with PMT", "Geometric series"; then on a generated exercise only, "Which of PV, PMT, FV are negative?" | E7 | One of three | AA SL / AI SL 1.4 against AI SL 1.7 tags | **Partly**: the first step is **now**; the sign step needs a generator hook (generated exercises only) |
| P13 | **"What does the hypothesis test need?"** for a part tagged AI SL 4.11 or AI HL 4.18: "H₀ about the population, stated in context", "Compare p with the significance level and conclude in context", "Degrees of freedom: subtract the estimated parameters" | E8, E44 | Which of three the part asks for | Skill tags under AI SL 4.11 and AI HL 4.18 | **Now** for the tag-to-requirement match; the wording needs a teacher's review |
| P14 | **"The part gives a point on the curve. What is it for?"** as a skill signal on integration parts: "Find the constant of integration" | E30 | Signal meaning, as now | New `SIGNALS` entry ("passes through", "when x =", "initial") restricted to integration tags (AA SL 5.5, 5.10; AI SL 5.5; AI HL 5.14) | **Now**: one `SIGNALS` entry |

**Not proposed:** the algebra slips (E34–E38) and most notation errors need the student to do the mathematics, which the Dissector does not ask for; they belong in Practice. E45 (sense-check the answer) also needs an answer.

### Suggested order

1. **P3 degrees or radians** and **P4 exact or 3 s.f.** The most repeated errors in every course, and cheap: a heuristic key exists today, and a reviewed `angleMode`/`answerForm` per part can follow.
2. **P1 is there a right angle?** The Dissector's founding example, now with the examiners naming it in all four courses, and fully supported by the markscheme readings.
3. **P9 which probability model?** The second most repeated error, and a new start-point group the data already supports.
4. **P5 show that: where do you start?** General wording, needs no data, and answers the most repeated AA HL complaint.
5. Then P8 and P14 (new signals, one line of data each), P13, P12, P11, P10, P7, P6, P2.

## How far to trust this

- **Reports read through an unofficial mirror.** All 46 reports were read from one third-party mirror of IB documents, not from the IB. The text has the IB headers, footers and section structure, and four quotations were checked word for word against the downloaded files, but the source is not an official channel. Check a row against the IB Programme Resource Centre before quoting it to students or in anything published.
- **Gaps.** No May 2021 reports, no November 2021 for three courses, no AA HL May or November 2022. The 2016–2020 reports were not read.
- **Counts are lower bounds.** The reports were searched for about 40 themes plus each "areas found difficult" list; question-by-question comments were not all read line by line, so a rarer error mentioned once may be missing. November TZ1 and TZ2 reports often share text and are counted once.
- **Syllabus codes are ours.** The reports almost never give statement numbers (AA SL M25 TZ1 P2 and AI HL M23 TZ1 P3 do). The codes in the table were mapped by us to the 2021 guides and to `data/syllabus*.json`, and should be checked before being used as tags.
- **Teacher voices are thin.** Reddit, ThinkIB and the TI resource page could not be reached from an automated browser, and no first-hand teacher complaints about exam errors were found on IB Maths Resources or TES. The teacher themes are the examiners' recommendations, not teachers' own words. The only public complaint found was students' reaction to the AA SL May 2025 papers.
- **The proposals are untested.** The counts in the Data column come from the current `data/` files (December 2026). The heuristics in P3, P4, P7 and P10 would make some wrong keys until a teacher reviews per-part fields. None of the prompt wording has been reviewed by a teacher.
- The research was done by an automated agent and checked in part by a second one. Nothing here was taken from or written into a past paper or markscheme.
