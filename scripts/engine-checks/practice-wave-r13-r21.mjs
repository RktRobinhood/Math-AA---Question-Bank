export default {
  "t1-ai-matrix-algebra/right-inverse-and-multiply-back/equation": (q, T) => {
    const { A, C, i, j } = q.params;
    const trans = (M) => M[0].map((_, i) => M.map(r => r[i]));
    const multiply = (X, Y) => X.map(r => trans(Y).map(c => r.reduce((s, v, k) => s + v * c[k], 0)));
    // Eliminate in the associated systems directly, instead of forming an adjugate.
    const solve = (M, rhs) => {
      const Mx = M.map((r, k) => r.concat(rhs[k]));
      if (Math.abs(Mx[0][0]) < Math.abs(Mx[1][0])) Mx.reverse();
      const f = Mx[1][0] / Mx[0][0];
      const lower = Mx[1].map((z, k) => z - f * Mx[0][k]);
      const y = lower[2] / lower[1];
      return [(Mx[0][2] - Mx[0][1] * y) / Mx[0][0], y];
    };
    const right = C.map(row => solve(trans(A), row));
    const wrong = trans(trans(C).map(col => solve(A, col)));
    const check = multiply(right, A), mismatch = multiply(wrong, A);
    T.require(check.every((r, j) => r.every((v, k) => T.close(v, C[j][k]))));
    T.require(!T.close(mismatch[i][j], C[i][j]));
    const same = (M, N) => M.every((r, i) => r.every((v, j) => T.close(v, N[i][j])));
    T.require(!same(right, multiply(A,C)) && !same(right, multiply(C,A)));
    return { a: T.optionWhere(q, "a", (v) => v === "right"), b: right[i][0], c: right[i][1], d: check[i][j], e: mismatch[i][j] };
  },
  "t4-binomial/check-if-exact-moments-are-binomial/equation": (q, T) => {
    const { mu, v, w } = q.params;
    // Search for an integer number of trials independently. For a fixed mean, the
    // generated variance increases strictly with n, so the real continuation has one solution.
    const variance = (n) => n * (mu / n) * (1 - mu / n);
    const trialRange = T.range(mu, 10 * mu);
    const options = [v, w].map(u => trialRange.find(n => n * (10 * mu - u) === 10 * mu ** 2));
    T.require(options.filter(Boolean).length === 1);
    const ns = [v, w].map(u => T.bisect(n => variance(n) - u / 10, mu, 10 * mu));
    for (let k=0; k<2; k++) {
      if (options[k]) T.require(T.close(ns[k], options[k]));
      else T.require(Math.abs(ns[k] - Math.round(ns[k])) >= 0.129999);
    }
    const answer = options[0] ? "first" : "second";
    return { a: mu / ns[0], b: ns[0], c: mu / ns[1], d: ns[1], e: T.optionWhere(q, "e", (val) => val === answer) };
  },
};
