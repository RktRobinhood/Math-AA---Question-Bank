export default {
  "t4-ai-normal-combination/mode-weighted-tail-decision/words": (q, T) => {
    const { mu, cut, quietPct, quietA, quietB, boostA, boostB, capPct } = q.params;
    const w = quietPct / 100, vQ = quietA + quietB, vB = boostA + boostB;
    // Numerically integrate the density. The generator uses the normal CDF series.
    const tail = (v) => T.integrate(T.normalPdf, (cut - 2 * mu) / Math.sqrt(v), 10, 400);
    const proper = w * tail(vQ) + (1 - w) * tail(vB);
    const shortcut = tail(w * vQ + (1 - w) * vB), cap = capPct / 100;
    T.require(vQ > 0 && vB > vQ && w > 0 && w < 1);
    T.require(Math.abs(proper - cap) >= 0.00599 && Math.abs(shortcut - cap) >= 0.00599);
    T.require((proper < cap) !== (shortcut < cap));
    return { a: 2 * mu, b: vQ, c: vB, d: proper, e: shortcut,
      f: T.optionWhere(q, "f", (v) => v === (proper < cap ? "actual" : "shortcut")) };
  },
  "t5-ai-trapezoidal/flow-limit-from-one-sided-estimate/words": (q, T) => {
    const { estimate, second, n, h, n2, h2, lowTarget, highTarget, lowCap, highCap } = q.params;
    // Positive smooth flow curves with identical time samples and different integrals.
    // On each equal interval add or subtract a sinusoidal bump, zero at both endpoints.
    const witnesses = (e, cells, width, sign, gap) => [0, gap / 4, 2 * gap].map((shift) => {
      const base = e / (cells * width);
      const curve = (x) => {
        const t = x / width, u = t - Math.floor(t);
        return base + sign * (2 * shift / (cells * width)) * Math.sin(Math.PI * u) ** 2;
      };
      T.require(T.range(0, cells * width, width / 8).every((x) => curve(x) > 0));
      T.require(T.range(0, cells * width, width).every((x) => T.close(curve(x), base)));
      return T.integrate(curve, 0, cells * width, cells * 48);
    });
    const under = witnesses(estimate, n, h, 1, highTarget - estimate);
    const over = witnesses(second, n2, h2, -1, second - lowCap);
    T.require(lowTarget < estimate && highTarget > estimate && lowCap < second && highCap > second);
    T.require(under.every((v) => v >= lowTarget) && under.some((v) => v < highTarget) && under.some((v) => v >= highTarget));
    T.require(over.every((v) => v <= highCap) && over.some((v) => v > lowCap) && over.some((v) => v <= lowCap));
    return { a: T.optionWhere(q, "a", (v) => v === "lower"),
      b: T.optionWhere(q, "b", (v) => v === "first"),
      c: T.optionWhere(q, "c", (v) => v === "second") };
  },
};
