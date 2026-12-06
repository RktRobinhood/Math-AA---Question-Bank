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
    levels: [5], calculator: false, title: "Recover two calibration rules, then test their operating window",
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
      const stem = T`A signal with input $x$ is processed by an affine rule $g$, then by $F(t)=(${outer})^{2}$. Tests give $(F\circ g)(x)=${k * k}(${offset})^{2}$ for every real $x$. To operate, the system must have $${runLow}\le x\le ${runHigh}$ and $${bandLow}\le g(x)\le ${bandHigh}$. Both intervals include their endpoints.`;
      const derivation = [
        T`Write $g(x)=mx+b$. The coefficient of $x^{2}$ in $(g(x)-${c})^{2}$ is $m^{2}$, so $m=\pm${k}$.`,
        T`At the vertex $x=${v}$ the recorded output is zero, so $g(${v})=${c}$. Together these give exactly two rules: ${same}.`,
        "Substituting either rule into the outer square gives the same recorded curve.",
      ];
      const ruleOptions = [
        O("plus", "Only the positive-gradient rule works for at least one requested input.", "Check which side of the quadratic vertex the requested inputs are on."),
        O("minus", "Only the negative-gradient rule works for at least one requested input.", "Check the sign of the allowed sensor inputs relative to the vertex."),
        O("cross", "Both rules work on part of the window, but neither works on the whole interval.", "The permitted band is on just one side of the outer vertex."),
        O("none", "Neither rule works for any requested input.", "Check the input closest to the bounding edge as well as the far edge."),
      ];
      // Crossing windows must reach the band on both sides. Enlarge one or both halves
      // before displaying them; this also provides exact cases sitting on the band edge.
      if (mode === "cross") {
        const a = Math.max(left, dMin), b = Math.max(right, dMin);
        const revisedLow = v - a, revisedHigh = v + b;
        const radius = k * Math.max(a, b), yMax = radius ** 2;
        return {
          params: { mode, k, c, v, runLow: revisedLow, runHigh: revisedHigh, bandLow, bandHigh },
          stem: T`A signal with input $x$ is processed by an affine rule $g$, then by $F(t)=(${outer})^{2}$. Tests give $(F\circ g)(x)=${k * k}(${offset})^{2}$ for every real $x$. To operate, the system must have $${revisedLow}\le x\le ${revisedHigh}$ and $${bandLow}\le g(x)\le ${bandHigh}$. Both intervals include their endpoints.`,
          parts: [
            P("Find the magnitude of the gradient of $g$.", 2, ans.int(k), ...derivation),
            P(T`Find $g(${v})$.`, 2, ans.int(c), derivation[1]),
            P("Which statement is true of the two rules under the current operating limits?", 3, keys(rng, ruleOptions, "cross"),
              T`At $x=${v}$, both rules return $${c}$, which the current band excludes. Each rule moves into the band on a different side of $x=${v}$. The window reaches that band on both sides, so each works somewhere but neither works everywhere.`),
            P(T`The band is replaced by $${c}-D\le g(x)\le ${c}+D$. Find the smallest $D$ that lets either rule run throughout the requested interval.`, 3, ans.int(radius),
              T`The deviation from $${c}$ is $${k}|${offset}|$ for either rule.`,
              T`The farthest requested input has distance $${Math.max(a, b)}$ from the vertex, so $D=${radius}$.`),
            P("With that smallest band, find the maximum recorded output over the requested interval.", 3, ans.int(yMax),
              T`The squared deviation is greatest at the farthest endpoint, giving $${radius}^{2}=${fmt.num(yMax)}$.`),
          ],
        };
      }
      const chosenRule = slope > 0 ? "plus" : "minus";
      const inRange = mode === "closed" || mode === "interior";
      const final = inRange
        ? P(T`Find the operating input that gives output $${fmt.num(response)}$.`, 4, ans.int(input),
          T`The recorded quadratic alone gives $${offset}=\pm ${dist}$. Only $x=${input}$ is in the operating interval.`,
          "The reflected input is on the other side of the vertex and does not satisfy the band.")
        : P(T`Can the system produce output $${fmt.num(response)}$ while operating?`, 4,
          keys(rng, [
            O("below", "No, the output is below the operating minimum.", "Find the smallest squared deviation on the operating interval."),
            O("above", "No, the output exceeds the operating maximum.", "Find the largest squared deviation on the operating interval."),
            O("yes", "Yes, both algebraic roots describe operating inputs.", "Solving the equation alone does not check the sensor band."),
          ], mode),
          T`The distance from $x=${v}$ ranges from $${d0}$ to $${d1}$. The outputs therefore range from $${fmt.num((k*d0)**2)}$ to $${fmt.num((k*d1)**2)}$, inclusive.`,
          T`The target $${fmt.num(response)}$ is ${mode === "above" ? "above" : "below"} this interval. An algebraic root alone is not enough.`);
      return {
        params: { mode, k, c, v, runLow, runHigh, bandLow, bandHigh, response },
        stem, parts: [
          P("Find the magnitude of the gradient of $g$.", 2, ans.int(k), ...derivation),
          P(T`Find $g(${v})$.`, 2, ans.int(c), derivation[1]),
          P("Which calibration rule works for at least one requested input?", 2, keys(rng, ruleOptions, chosenRule),
            T`The active band is ${bandSide > 0 ? "above" : "below"} $${c}$, and the window lies ${side > 0 ? "to the right" : "to the left"} of $x=${v}$. The ${slope > 0 ? "positive" : "negative"} gradient is the only one with the required sign.`),
          P("Find the smallest operating input.", 1, ans.int(validLow),
            T`Under the selected rule the band permits distances $${dMin}$ to $${dMax}$ from the vertex on the requested side. Intersect this with the requested input interval to obtain $${validLow}\le x\le ${validHigh}$.`),
          P("Find the largest operating input.", 2, ans.int(validHigh),
            T`The upper end of that intersection is $x=${validHigh}$, and the band admits equality.`),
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
    title: "Choose between two hinged covers with equal volume",
    build({ rng }) {
      const [baseS, baseL, basePanel] = rng.pick(triples), scale = rng.int(2, 5), L = rng.int(30, 85);
      const p = scale * baseS, q = scale * baseL, panel = scale * basePanel, volume = p * q * L;
      const scenario = rng.pick(["a", "b", "both", "neither", "cap", "footprint"]);
      const angleA = rng.bool();
      const dp = angleA ? p : q, dh = angleA ? q : p, angle = Math.atan2(dh, dp) * 180 / Math.PI;
      const dims = T`Cover A: width ${dim(2*p)}, height ${dim(q)}. Cover B: width ${dim(2*q)}, height ${dim(p)}.`;
      const choices = [
        O("a", "Only cover A fits.", "The narrower cover is taller. Check the height limit as well as the width limit."),
        O("b", "Only cover B fits.", "The lower cover is wider. Check the width limit as well as the height limit."),
        O("both", "Both covers fit.", "Both limits must hold for the same cover."),
        O("neither", "Neither cover fits.", "An exact fit is allowed. Check each constraint at equality."),
      ];
      let limits = {}, last;
      if (scenario === "cap") {
        limits = { lowWidth: 2*q };
        last = P(T`A bay accepts widths up to ${dim(limits.lowWidth)}. The builder wants to set the largest possible height limit that permits only the lower cover. Heights and limits are whole numbers of centimetres, and equality is allowed. Find that height limit in centimetres.`, 4, ans.int(q - 1),
          dims, T`The bay accepts either width. A limit of ${dim(q)} would also allow cover A. The greatest whole number below it is ${dim(q-1)}, which is at least the height ${dim(p)} of cover B.`);
      } else if (scenario === "footprint") {
        limits = { minHead: p };
        last = P(T`The cover must be at least ${dim(limits.minHead)} high. Find the smallest available floor width in centimetres that permits both covers, including an exact fit.`, 4, ans.int(2*q),
          dims, T`Both heights are allowed, so the floor must be at least as wide as the wider cover, ${dim(2*q)}.`);
      } else {
        const wMax = ["a", "neither"].includes(scenario) ? 2*p : 2*q + rng.int(0, 7);
        const hMax = ["b", "neither"].includes(scenario) ? p : q + rng.int(0, 6);
        limits = { wMax, hMax };
        last = P(T`The available floor width is ${dim(wMax)} and the maximum permitted height is ${dim(hMax)}. Widths and heights equal to their limits are allowed. Which cover or covers fit?`, 4, keys(rng, choices, scenario),
          dims, "Test both limits for each cover. The equal volumes do not mean the covers take up equal floor space.", choices.find(o => o.value === scenario).text);
      }
      return {
        params: { panel, L, volume, scenario, angleA, ...limits },
        stem: T`Two rigid rectangular panels meet along the ridge of a model exhibit cover. Each panel is ${dim(panel)} from the ridge to the floor and ${dim(L)} along the ridge. The covered space is a triangular prism with an isosceles cross-section, as shown schematically (not to scale), and must enclose ${M(fmt.num(volume) + T`\,\text{cm}^{3}`)}. Let $x$ be half the floor width and $h$ the perpendicular height, both measured in centimetres. Use A for the narrower cover and B for the wider cover.`,
        graph: { alt: "Schematic triangular cross-section of the prism cover, with the vertical height h and the half width x.", shapes: [
          { type: "polygon", points: [[-6, 0], [6, 0], [0, 5]] },
          { type: "line", from: [0, 0], to: [0, 5], label: "h", dashed: true, side: 1 },
          { type: "line", from: [0, 0], to: [6, 0], label: "x", side: -1 },
          { type: "angle", at: [0, 0], from: [6, 0], to: [0, 5], right: true },
        ] },
        parts: [
          P("Use the volume to find the value of $xh$.", 2, ans.int(p*q),
            "The area of the triangular cross-section is $xh$, because the floor width is $2x$.",
            T`Multiply by the prism length $${L}$ and divide the required volume by that length: $xh=${fmt.num(p*q)}$.`),
          P("Find the full floor width of narrower cover A, in centimetres.", 3, ans.int(2*p),
            T`Pythagoras gives $x^{2}+h^{2}=${panel}^{2}$. With the product, $(x+h)^{2}=${fmt.num((p+q)**2)}$ and $(x-h)^{2}=${fmt.num((q-p)**2)}$.`,
            T`As both lengths are positive, $x+h=${p+q}$ and $|x-h|=${q-p}$. Therefore the two possible half widths are $${p}$ and $${q}$, giving the narrower floor width ${dim(2*p)}.`),
          P("Find the perpendicular height of wider cover B, in centimetres.", 2, ans.int(p),
            T`For cover B the half width is ${dim(q)}, so the volume equation gives height ${dim(p)}.`),
          P(T`Find the acute angle between a panel and the floor for cover ${angleA ? "A" : "B"}, in degrees to three significant figures.`, 2, ans.sf(angle, 3),
            T`Use the right triangle with opposite side $${dh}$ and adjacent side $${dp}$. The angle is $\tan^{-1}\left(${fmt.frac(dh, dp)}\right)\approx ${fmt.sf(angle, 3)}^{\circ}$.`),
          last,
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
