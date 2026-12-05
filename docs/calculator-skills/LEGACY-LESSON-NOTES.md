# Historical calculator lesson notes

These are earlier development and rehearsal records, not current live lesson, narration or recording status. Use the [shared Watch guide](WATCH-TEMPLATE.md) for current behavior.

## inverse-normal

```text
CT40 · Inverse Normal
Captioned rehearsal using the TI-Nspire CX II-T non-CAS teaching shell,
not firmware. The question-bank Watch controls belong to the lesson.

Watch uses the 75th percentile and top 10% of a common distribution
(mean 50, SD 8). Calculator → Menu → 5 Probability → 5 Distributions
→ 3 Inverse Normal. Wizard: left Area, mean, standard deviation.
Confirm with Enter, then Enter again to evaluate the inserted command.
The learner converts a right-tail probability; no Tail selector is
shown. The chart is a lesson illustration, not on the device itself.

Watch starts in Screen view and shares the saved Screen/Full preference
with other supported lessons. The bottom controls play, seek, set speed,
show the caption script and enter fullscreen. The key readout is separate.
Try always uses the full calculator. Edit the distribution in the LCD
wizard; the separate written checker covers only the practice prompt.
Going back to Watch does not replace your Try work. Reset restores it.

Typed handoff: ?mode=try&tail=right&p=.15&mean=57&sd=6
Right-tail links show the original right area and prefill μ, σ in the
wizard; Area remains empty. Left links can prefill the given left area.
All three givens required exactly once; tail defaults to left. Use
?mode=try&example=demo alone for the independent default. Partial,
duplicate, invalid, or unusable input falls back visibly with no result.

Model bounds: Area from 10^-15 through 1−10^-15, |μ| at most 10^9,
positive SD no greater than 10^9; an unrepresentably small spread is
rejected. LCD simulation displays up to 13 significant digits; the
checker accepts the required 2 d.p. rounded from the visible result
or from the internally retained cutoff. No audio is shipped here.

The optional embedded ct40-narration-manifest contract is unchanged:
watch-media.js adopts already-verified local audio only with measured
cue, key and tail-context times and a matching decoded duration.
narration.js remains the captioned rehearsal source.
```

## normal-parameter

```text
CT41 Unknown normal mean or standard deviation
Private caption-only rehearsal. No narration or final independent voice gate.
Uses the CX II-T teaching shell, not firmware. Open site/normal-parameter/
index.html alongside handheld/, normal/ and inverse-normal/.

Watch: P(X<20)=.10, SD=5 → mean ≈26.4078; then P(X<63)=.90, mean=52
→ SD ≈8.58335. Both type invNorm(left area,0,1) via Menu → 5 Probability
→ 5 Distributions → 3 Inverse Normal, then calculate with the internal
unrounded Ans.
Device shortcut Ctrl then (−) on the handheld, Ctrl+- on ordinary keyboard.
Hardware-reference wording and menu are in the notes; audio alignment pending.

Try starts with a different problem: 75% above 37 and known SD 4. It requires
converting to a left area; the linked right-tail wizard preloads 0 and 1 only.
The learner supplies the probability, then manually types the rearrangement.
No answer is rendered through prefill. Entry has no automatic solve shortcut.
Early Take over forks Watch when appropriate; a linked problem or existing
Try overrides a fork. Returning restores the exact timestamp and frame.

Examples:
?mode=try&example=demo
?mode=try&target=sd&tail=right&p=.2&x=44&mean=35
?mode=try&target=mean&tail=left&p=.25&x=37&sd=4
Complete query fields validate together. Invalid ranges, nonpositive SD
solutions and non-identifiable/inconsistent median cases explain the issue.
Use an actual permitted George/Google recording to retime narration.js.
```

## normal

```text
CT39 Normal intervals and tails · CX II-T non-CAS teaching reconstruction

Open normal/index.html beside the shared handheld/ folder. The staged lesson is
caption-only, includes no audio or firmware, and works offline. No measured
cue sheet, script timing, media code or keys were changed in this revision.

Watch demonstrates a bounded interval (mu 20, SD 2, endpoints 18 and 23)
then an upper tail beyond 22, with deterministic key lights and seek. Press
the central Play or use the transport. Short screens start in Focus (Escape
or Exit focused view to leave it). Mid-Watch Take over pauses and copies the
exact calculator frame; Return restores the paused Watch time and focus.
Up to 32 distinct cursor drafts are held for this page session. Return to
your Try leaves the fork without deleting it. End-of-Watch Open Try and the
Try tab open the independent exercise, preserving learner draft, conditional
workbench and correct/wrong feedback. Reset Try restores that assignment.

Calculator workflow: Menu > 5 Probability > 5 Distributions > 2 Normal Cdf.
Menu > 6 Statistics > 5 Distributions > 2 also reaches it. Fields are lower,
upper, mean and SD; confirm OK to insert the command and Enter to evaluate.
In the reconstruction unbounded endpoints start at ±∞. In its wizard, use
the physical Tab/number keys, a keyboard or touch; enter “infinity” on the
simulator for an unbounded field. The TI reference documents −9E999 for a
lower-tail lower bound. The simulation additionally accepts signed 9E999
sentinels for bound fields only. Focus the shell (or press M from the Try
panel/body). Enter opens no answer unless arguments are valid and submitted.
The normal curve is continuous; including an endpoint does not affect area.

Standalone ?mode=try opens the original upper-tail exercise with a neutral
calculator. Legacy ?mode=try&example=demo also remains valid; its wizard
sets model parameters but leaves the threshold blank for the student.
Bank integration accepts one complete tuple (do not mix with example=demo):
  ?mode=try&event=upper&lower=35&mean=32&sd=3
  ?mode=try&event=lower&upper=33&mean=32&sd=3
  ?mode=try&event=range&lower=13&upper=19&mean=17&sd=3
Omit the unbounded endpoint for a tail. All supplied numbers must be finite;
positive SD, ordered finite range, |means| and SD <= 10^9, |bounds| <= 10^10,
one value per recognized input. Invalid links visibly fall back to original
Try. Links transmit input only, never the probability. The exercise checks
the linked event (four decimal places); the optional workbench supports
editable variants, with the fixed assignment hidden when loading a different
case and restored on Reset. View the calculator result to see its normal
curve. Implausibly tiny positive probabilities below representable magnitude
are described as below display range rather than exactly zero.

TI primary evidence:
- https://education.ti.com/-/media/files/activities/us/math/statistics/is-it-normal/nspire-isitnormal-teacher-pdf.pdf
  p.4: Calculator route via Probability, field order and upper-tail ∞.
- https://education.ti.com/en/customer-support/knowledge-base/ti-nspire-family/product-usage/36294
  Family Calculator route via Statistics, labels and final result.
- https://education.ti.com/html/webhelp/eg_tinspire/en/content/m_calculator/ca_enter_evaluate_math_expr.HTML
  Calculator wizard OK inserts the expression; Enter evaluates it.
- https://education.ti.com/-/media/5570054579E94ABA88612EAD9D0B4165
  Reference Guide p.102: argument order, default μ=0, σ=1, lower sentinel.
No physical CX II-T OS checked: exact virgin form defaults and any OS-specific
single-Enter shortcut are not claimed. The documented names matter if a
Calculator OS/menu layout differs.
```

## solve

```text
CT06 Numerical Solve · TI-Nspire CX II non-CAS
Open index.html on the live site or through a local static HTTP server. Watch uses a narrated original example;
Try is independent and lets you edit equations and bounds.

Routes relative to site root:
  solve/?mode=try&example=demo       Original x²=5, bounds [2,3]
  solve/?mode=try&example=negative   Original x²=5, bounds [-3,-2]
  solve/?mode=try&case=roots-demo    Alias of the first route
Only known case IDs preload practice data; input in the URL is not executed.

The screen is an educational recreation, not an emulator. The practice solver
scans the finite chosen interval and bisects the first sign change. It accepts
real expressions in x, positive-base exponentials, whole powers of variable
bases, sin/cos (radians), exp, and division by nonzero constants. It can miss
touching roots and multiple closely spaced crossings. An answer is one root,
not a proof there are no others. It is not TI's solver algorithm.

Watch keeps the original voice at 1× and gives each group of key actions
its own adjustable teaching pause. Captions follow the recorded lines as heard,
not the keys. The key trail works without audio and follows rewinds. Full and
Screen-only are manual and remembered. Deep links do not change the example.

main.js is the live module; watch-plan.js maps audio cuts to action groups;
solver.js and screen.js are shared within this lesson. The historical app.js
bundle and video are not the live Watch player. Three.js r180 (MIT) is served
locally; the Canvas renderer works without WebGL.
```
