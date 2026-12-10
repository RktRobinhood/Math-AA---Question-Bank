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
    // Constant flow matches all samples and has the exact estimated volume. It is
    // an admissible counterexample to any stricter target on the relevant side.
    // A nonzero positive bump gives a different integral without changing samples.
    const { a, b } = q.params;
    const witness = r => {
      const dt=r.n*r.h, base=r.estimate/dt, sign=r.lower?1:-1;
      const rate=x=>base+sign*(base/2)*Math.sin(Math.PI*x/r.h)**2;
      T.require(T.range(0,dt,r.h/4).every(x=>rate(x)>0), "positive sample-compatible curved witness");
      T.require(T.range(0,dt,r.h).every(x=>T.close(rate(x),base)), "matches every sample");
      const area=T.integrate(rate,0,dt,r.n*48);
      T.require(r.lower?area>r.estimate:area<r.estimate, "true integral moves only on the asserted side");
      const guaranteed=r.cut.map(v=>r.lower?r.estimate>=v:r.estimate<=v);
      return T.option(["neither","second","first","both"][(guaranteed[0]?2:0)+(guaranteed[1]?1:0)]);
    };
    return { a:T.option(a.lower?"lower":"upper"), b:witness(a), c:witness(b) };
  },
};
