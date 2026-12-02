# Explainers Alpha | 2021 syllabus

Explainers teach the syllabus; Calculator Skills teach a device workflow. Reuse the existing calculator evaluator or deep-link to an existing Try. Do not copy the calculator player or its signed narration. Alpha labels the section; Practice and Calculator Skills retain Beta.

## One lesson at a time
1. Read the next supplied storyboard, verify its course-specific syllabus codes, and add a single release row to `catalogue.js` plus its own file in `lessons/`. Only implemented lessons appear. Exclude optional enrichment unless explicitly commissioned. Keep real exam questions as references for style; the learner sees original examples.
2. Keep stable beat IDs, exact spoken lines, board work and visual directions separate. Use strict KaTeX for maths. Lead with the concept and an analytical worked question, then let learners attempt the next question before an explicit reveal. Calculator demos follow the reveal where useful, never replacing an AA Paper 1 method.
3. Run `node scripts/check-explainers.mjs`, `node scripts/check-calculator-shell.mjs`, and the repository checks. Check the actual route on phone and desktop: course routing, navigation, a hidden solution before reveal, exact captions, calculator links, theme, keyboard, and no broken older route. Use a scoped PR and verify the resulting Pages deployment.

## Narration handoff
- Beat IDs are filenames, e.g. `N01-01.mp3`; no file for the silent attempt. Read the `spoken` strings (not the screen copy); keep natural 1× delivery. The included VTT is the editorial, pre-recording timing reference, not measured synchronization.
- The player does not request audio when `status:'pending'`. To attach reviewed recordings later, place them beneath the lesson’s `clipDirectory`, map each voiced ID to its relative filename in `clips`, adjust voice/scene times to measured boundaries without stretching speech, run the caption generator, check playback/seek/pause in both viewports, then set status to ready in the same patch. Don’t publish missing, silent, or unverified assets.
- Evidence should distinguish step-by-step caption playback, supplied audio attached, and exact student-site release. Sources: supplied production script, N01 pp. 8–9, N02 pp. 10–11, N03 pp. 12–13. N01 and N02 expand the calculator beats for visible button pacing; N03 deliberately stays analytical.
