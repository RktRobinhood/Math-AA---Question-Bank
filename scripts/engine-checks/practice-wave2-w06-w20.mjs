export default {
  "fn-ai-choose-model/decide-between-identical-fit-models-by-cycle/table": (q, T) => {
    const { h, a, base, periodicFirst, times, observations } = q.params;
    const wave = t => base + a * Math.sin(Math.PI * t / (2 * h));
    const parabola = t => base + a - a * ((t - h) / h) ** 2;
    T.require(times.every((t, i) => T.close(wave(t), observations[i]) && T.close(parabola(t), observations[i])));
    const u = wave(4 * h), v = parabola(4 * h);
    T.require(u > 0 && v > 0 && !T.close(u, v) && T.close(u, wave(0)));
    return {
      a: observations[0], b: Math.round(periodicFirst ? u : v), c: Math.round(periodicFirst ? v : u),
      d: T.optionWhere(q, "d", value => value === "periodic"),
    };
  },
  "t4-binomial/compare-equal-mean-plans-under-two-tail-constraints/table": (q, T) => {
    const { m, plans, floor, cap, tight } = q.params;
    // Alternative to the authored exact combinatorial sum: run independent Bernoulli
    // transitions for every possible count. Small tolerance only permits floating error
    // near the deliberately exact finite-decimal boundaries.
    const probabilities = plan => {
      let dist = [1], p = plan.p[0] / plan.p[1];
      while (dist.length <= plan.n) {
        const next = new Array(dist.length + 1).fill(0);
        dist.forEach((v, k) => { next[k] += v * (1 - p); next[k + 1] += v * p; });
        dist = next;
      }
      T.require(T.close(dist.reduce((a, b) => a + b, 0), 1));
      T.require(T.close(dist.reduce((a, b, k) => a + b * k, 0), m));
      return [m, 2 * m].map(k => dist.slice(k).reduce((a, b) => a + b, 0));
    };
    const limits = plans.map(p => ({ ...p, tails: probabilities(p) }));
    const best = limit => limits.filter(p => p.tails[0] >= floor - 1e-14 && p.tails[1] <= limit + 1e-14)
      .sort((a, b) => a.cost - b.cost)[0]?.id || "none";
    T.require(limits.every((p, i) => limits.every((q, j) => i === j || !T.close(p.tails[0], q.tails[0]))));
    return {
      a: m, b: limits[0].tails[0], c: limits[0].tails[1],
      d: T.optionWhere(q, "d", v => v === best(cap)), e: T.optionWhere(q, "e", v => v === best(tight)),
      f: T.optionWhere(q, "f", v => v === "different-tails"),
    };
  },
};
