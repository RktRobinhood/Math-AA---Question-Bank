/* Original Practice Challenges W3-02 and W3-03; inventory #319. */
(function (root) {
  "use strict";
  const E = root.QBEngine, { ans, fmt } = E, T = String.raw;
  const M = x => "$" + x + "$", N = x => M(fmt.num(x));
  const dim = (v, unit = "cm") => M(T`${fmt.num(v)}\,\text{${unit}}`);
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const keys = (rng, options, key) => ans.choice(rng, options.find(o => o.value === key),
    options.filter(o => o.value !== key), options.length);

  E.register({
    type: "fn-wave3-composite-calibration", unknown: "distinguish-reflected-affine-rules", representation: "equation",
    format: "value", home: "aa-sl", notFor: ["ai-sl", "ai-hl"], syllabus: ["2.5", "2.6"],
    skills: ["SL2.5.composite-expression", "SL2.5.inverse-domain-range", "SL2.6.vertex"],
    levels: [5], calculator: false, title: "Find two possible linear functions, then use limits on their values",
    build({ rng }) {
      const mode = rng.pick(["interior", "closed", "above", "below", "cross"]);
      const k = rng.int(2, 6), c = rng.int(5, 23), v = rng.int(-7, 7);
      const side = rng.sign(), bandSide = rng.sign(), slope = side * bandSide;
      const dMin = rng.int(1, 4), dMax = dMin + rng.int(4, 6);
      const req0 = Math.max(0, dMin + rng.int(-2, 1)), req1 = dMax + rng.int(-1, 3);
      const left = rng.int(1, 4), right = rng.int(1, 5);
      const [bandLow, bandHigh] = [c + bandSide * k * dMin, c + bandSide * k * dMax].sort((a, b) => a - b);
      const [runLow, runHigh] = (mode === "cross" ? [v - left, v + right]
        : [v + side * req0, v + side * req1]).sort((a, b) => a - b);
      const d0 = Math.max(dMin, req0), d1 = Math.min(dMax, req1);
      const [validLow, validHigh] = [v + side * d0, v + side * d1].sort((a, b) => a - b);
      const dist = mode === "above" ? d1 + rng.int(1, 3) : mode === "below" ? d0 - 1
        : mode === "closed" ? rng.pick([d0, d1]) : rng.int(d0 + 1, d1 - 1);
      const response = (k * dist) ** 2, input = v + side * dist;
      const offset = fmt.lin(1, -v), outer = fmt.lin(1, -c, "t");
      const same = T`$g_{+}(x)=${c}+${k}(${offset}),\quad g_{-}(x)=${c}-${k}(${offset})$`;
      const stem = T`Let $g(x)=mx+b$ and $F(t)=(${outer})^{2}$. It is given that $(F\circ g)(x)=${k * k}(${offset})^{2}$ for all real $x$. A machine changes an input $x$ into the output $(F\circ g)(x)$. It works only when $${runLow}\le x\le ${runHigh}$ and $${bandLow}\le g(x)\le ${bandHigh}$.`;
      const derivation = [
        T`The coefficient of $x^{2}$ in $(g(x)-${c})^{2}$ is $m^{2}$, so $m=\pm${k}$.`,
        T`When $x=${v}$, $(F\circ g)(x)=0$, so $g(${v})=${c}$. Together these give exactly two possible functions: ${same}.`,
        "Both of these functions give the correct expression for $(F\\circ g)(x)$.",
      ];
      const ruleOptions = [
        O("plus", "Only the function with the positive gradient.", "Check whether the allowed values of $x$ are on the left or the right of the value of $x$ used in part (b)."),
        O("minus", "Only the function with the negative gradient.", "Check whether the allowed values of $g(x)$ are above or below the value in part (b)."),
        O("cross", "Both functions, but neither of them for every value of $x$ in the given interval.", "The allowed values of $g(x)$ are all on one side of the value in part (b)."),
        O("none", "Neither function.", "Check the values of $g(x)$ at both ends of the interval for $x$."),
      ];
      // Crossing windows must reach the band on both sides. Enlarge one or both halves
      // before displaying them; this also provides exact cases sitting on the band edge.
      if (mode === "cross") {
        const a = Math.max(left, dMin), b = Math.max(right, dMin);
        const revisedLow = v - a, revisedHigh = v + b;
        const radius = k * Math.max(a, b), yMax = radius ** 2;
        return {
          params: { mode, k, c, v, runLow: revisedLow, runHigh: revisedHigh, bandLow, bandHigh },
          stem: T`Let $g(x)=mx+b$ and $F(t)=(${outer})^{2}$. It is given that $(F\circ g)(x)=${k * k}(${offset})^{2}$ for all real $x$. A machine changes an input $x$ into the output $(F\circ g)(x)$. It works only when $${revisedLow}\le x\le ${revisedHigh}$ and $${bandLow}\le g(x)\le ${bandHigh}$.`,
          parts: [
            P("Find the value of $|m|$.", 2, ans.int(k), ...derivation),
            P(T`Find the value of $g(${v})$.`, 2, ans.int(c), derivation[1]),
            P("There are two possible functions $g$. For which of them is there a value of $x$ at which the machine works?", 3, keys(rng, ruleOptions, "cross"),
              T`At $x=${v}$, both functions have value $${c}$, which is not allowed. One function has allowed values for some $x<${v}$ and the other for some $x>${v}$. The interval for $x$ is long enough on both sides, so each function works for some values of $x$ but not for all of them.`),
            P(T`The condition on $g(x)$ is changed to $${c}-D\le g(x)\le ${c}+D$. Find the smallest value of $D$ for which the machine works for all $${revisedLow}\le x\le ${revisedHigh}$.`, 3, ans.int(radius),
              T`For both functions, the distance of $g(x)$ from $${c}$ is $${k}|${offset}|$.`,
              T`The value of $x$ farthest from $${v}$ is at a distance of $${Math.max(a, b)}$, so $D=${radius}$.`),
            P(T`Find the maximum output for $${revisedLow}\le x\le ${revisedHigh}$.`, 3, ans.int(yMax),
              T`The output is greatest at the endpoint farthest from $${v}$, giving $${radius}^{2}=${fmt.num(yMax)}$.`),
          ],
        };
      }
      const chosenRule = slope > 0 ? "plus" : "minus";
      const inRange = mode === "closed" || mode === "interior";
      const final = inRange
        ? P(T`Find the value of $x$ for which the machine works and gives an output of $${fmt.num(response)}$.`, 4, ans.int(input),
          T`Solving $(F\circ g)(x)=${fmt.num(response)}$ gives $${offset}=\pm ${dist}$. The machine works only at $x=${input}$.`,
          "The other solution does not satisfy the condition on $g(x)$.")
        : P(T`Can the machine give an output of $${fmt.num(response)}$?`, 4,
          keys(rng, [
            O("below", "No, this is less than the minimum output.", "Find the output at each end of the interval from parts (d) and (e)."),
            O("above", "No, this is greater than the maximum output.", "Find the output at each end of the interval from parts (d) and (e)."),
            O("yes", "Yes, for two different values of $x$.", "Check whether the machine works at the solutions of the equation."),
          ], mode),
          T`The distance from $x=${v}$ ranges from $${d0}$ to $${d1}$. The outputs therefore go from $${fmt.num((k*d0)**2)}$ to $${fmt.num((k*d1)**2)}$, inclusive.`,
          T`The value $${fmt.num(response)}$ is ${mode === "above" ? "above" : "below"} this interval.`);
      return {
        params: { mode, k, c, v, runLow, runHigh, bandLow, bandHigh, response },
        stem, parts: [
          P("Find the value of $|m|$.", 2, ans.int(k), ...derivation),
          P(T`Find the value of $g(${v})$.`, 2, ans.int(c), derivation[1]),
          P("There are two possible functions $g$. For which of them is there a value of $x$ at which the machine works?", 2, keys(rng, ruleOptions, chosenRule),
            T`The allowed values of $g(x)$ are ${bandSide > 0 ? "above" : "below"} $${c}$, and the allowed values of $x$ are ${side > 0 ? "greater" : "less"} than $${v}$${req0 === 0 ? T` or equal to $${v}$` : ""}. So the gradient must be ${slope > 0 ? "positive" : "negative"}.`),
          P("Find the smallest value of $x$ at which the machine works.", 1, ans.int(validLow),
            T`For this function, the condition on $g(x)$ means that the distance of $x$ from $${v}$ is from $${dMin}$ to $${dMax}$. The condition on $x$ must also be satisfied, so $${validLow}\le x\le ${validHigh}$.`),
          P("Find the largest value of $x$ at which the machine works.", 2, ans.int(validHigh),
            T`The upper end of the interval in part (d) is $x=${validHigh}$, and this value is included.`),
          final,
        ],
      };
    },
  });

  // (Short leg, long leg, hypotenuse) in a compact exhibit-size scale.
  const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37]];
  E.register({
    type: "t3-wave3-hinged-prism-cover", unknown: "recover-and-test-two-folded-profiles", representation: "diagram",
    format: "value", home: "ai-sl", notFor: ["aa-sl", "aa-hl"], syllabus: ["3.1", "3.2"],
    skills: ["SL3.1.volume-solids", "SL3.2.right-angle"], levels: [5], calculator: true,
    title: "Choose between two covers with equal volume",
    build({ rng }) {
      const [baseS, baseL, basePanel] = rng.pick(triples), scale = rng.int(2, 5), L = rng.int(30, 85);
      const p = scale * baseS, q = scale * baseL, panel = scale * basePanel, volume = p * q * L;
      const scenario = rng.pick(["a", "b", "both", "neither", "cap", "footprint"]);
      const angleA = rng.bool();
      const dp = angleA ? p : q, dh = angleA ? q : p, angle = Math.atan2(dh, dp) * 180 / Math.PI;
      const dims = T`Cover A: width ${dim(2*p)}, height ${dim(q)}. Cover B: width ${dim(2*q)}, height ${dim(p)}.`;
      const choices = [
        O("a", "Only cover A fits.", "The narrower cover is taller. Check the height as well as the width."),
        O("b", "Only cover B fits.", "The lower cover is wider. Check the width as well as the height."),
        O("both", "Both covers fit.", "Check the width and the height of each cover."),
        O("neither", "Neither cover fits.", "A cover with exactly the same width or height as the space fits."),
      ];
      let limits = {}, last;
      if (scenario === "cap") {
        limits = { lowWidth: 2*q };
        last = P(T`The cover must fit in a space of width ${dim(limits.lowWidth)} and height $H$ cm, where $H$ is a whole number. A cover with exactly the same width or height as the space fits. Find the largest value of $H$ for which cover B fits but cover A does not.`, 4, ans.int(q - 1),
          dims, T`Both covers are narrow enough. If the height were ${dim(q)}, cover A would also fit. The greatest whole number below it is ${dim(q-1)}, which is at least the height ${dim(p)} of cover B.`);
      } else if (scenario === "footprint") {
        limits = { minHead: p };
        last = P(T`The height of the cover must be at least ${dim(limits.minHead)}. Find the smallest width of floor space, in centimetres, for which both covers can be used.`, 4, ans.int(2*q),
          dims, T`Both covers are high enough, so the floor space must be at least as wide as the wider cover, ${dim(2*q)}.`);
      } else {
        const wMax = ["a", "neither"].includes(scenario) ? 2*p : 2*q + rng.int(0, 7);
        const hMax = ["b", "neither"].includes(scenario) ? p : q + rng.int(0, 6);
        limits = { wMax, hMax };
        last = P(T`The cover must fit in a space of width ${dim(wMax)} and height ${dim(hMax)}. A cover with exactly the same width or height as the space fits. Which of the covers fit?`, 4, keys(rng, choices, scenario),
          dims, "Check the width and the height of each cover.", choices.find(o => o.value === scenario).text);
      }
      return {
        params: { panel, L, volume, scenario, angleA, ...limits },
        stem: T`A cover for a model is made from two rectangular panels that meet along the top edge. Each panel measures ${dim(panel)} from the top edge to the floor and ${dim(L)} along the top edge. The space under the cover is a triangular prism with volume ${M(fmt.num(volume) + T`\,\text{cm}^{3}`)}. The diagram shows its isosceles cross-section and is not to scale. The width of the floor is $2x$ cm and the height is $h$ cm. There are two possible covers: A is the narrower one and B is the wider one.`,
        graph: { alt: "Triangular cross-section of the prism, with height h and half width x.", shapes: [
          { type: "polygon", points: [[-6, 0], [6, 0], [0, 5]] },
          { type: "line", from: [0, 0], to: [0, 5], label: "h", dashed: true, side: 1 },
          { type: "line", from: [0, 0], to: [6, 0], label: "x", side: -1 },
          { type: "angle", at: [0, 0], from: [6, 0], to: [0, 5], right: true },
        ] },
        parts: [
          P("Find the value of $xh$.", 2, ans.int(p*q),
            "The area of the triangular cross-section is $xh$, because the floor width is $2x$.",
            T`Multiply by the length $${L}$ of the prism and set this equal to the volume: $xh=${fmt.num(p*q)}$.`),
          P("Find the width of the floor for cover A, in centimetres.", 3, ans.int(2*p),
            T`Pythagoras gives $x^{2}+h^{2}=${panel}^{2}$. With the product, $(x+h)^{2}=${fmt.num((p+q)**2)}$ and $(x-h)^{2}=${fmt.num((q-p)**2)}$.`,
            T`As both lengths are positive, $x+h=${p+q}$ and $|x-h|=${q-p}$. Therefore the two possible half widths are $${p}$ and $${q}$, and the width of the floor for cover A is ${dim(2*p)}.`),
          P("Find the height of cover B, in centimetres.", 2, ans.int(p),
            T`For cover B the half width is ${dim(q)}, so the volume equation gives height ${dim(p)}.`),
          P(T`Find the acute angle between a panel and the floor for cover ${angleA ? "A" : "B"}, in degrees to three significant figures.`, 2, ans.sf(angle, 3),
            T`Use the right triangle with opposite side $${dh}$ and adjacent side $${dp}$. The angle is $\tan^{-1}\left(${fmt.frac(dh, dp)}\right)\approx ${fmt.sf(angle, 3)}^{\circ}$.`),
          last,
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
