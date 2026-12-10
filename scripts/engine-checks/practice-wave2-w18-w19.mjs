export default {
  "fn-ai-test-model/shared-exponential-ceiling-from-two-measurement-bands/table": (q, T) => {
    const { start, first, center, half, second } = q.params;
    const cFor = (t, y) => (y - start / 2 ** t) / (1 - 1 / 2 ** t);
    const [a, b] = first.map(y => cFor(1, y));
    const [s, t] = second.map(y => cFor(2, y));
    const overlap = Math.min(b, t) - Math.max(a, s);
    const verdict = T.close(overlap, 0) ? "one" : overlap < 0 ? "none" : "many";
    const fitCentre = cFor(2, center);
    const fit = fitCentre < a ? a : fitCentre > b ? b : fitCentre;
    const fittedReading = fit + (start - fit) * 0.25;
    T.require(a > start && s > start && second[0] === center - half && second[1] === center + half);
    return { a, b, c: T.optionWhere(q, "c", v => v === verdict), d: Math.round(Math.abs(center - fittedReading)), e: fit };
  },
  "t4-ahl-bayes/normal-tails-reverse-the-more-likely-source/table": (q, T) => {
    const { a, b, u, v, k, i, j } = q.params;
    const p0 = u / v, aTail = a / 100, bTail = b / 100;
    const byOdds = (prior, ratio) => 1 / (1 + (1 - prior) / prior * ratio);
    const equalPrior = (aWeight, bWeight) => 1 / (1 + aWeight / bWeight);
    const pLow = equalPrior(1-aTail, 1-bTail), pHigh = equalPrior(aTail,bTail);
    const pMid = (pLow + pHigh) / 2;
    T.require(k - (k - i) === ((k - i) - (k - 2*i)) && k - (k - j) === ((k - j) - (k - 2*j)));
    T.require(pLow < pHigh && byOdds(pMid,bTail/aTail)<0.5 && byOdds(pMid,(1-bTail)/(1-aTail))>0.5);
    return {
      a:aTail, b:bTail, c:byOdds(p0,bTail/aTail), d:byOdds(p0,(1-bTail)/(1-aTail)),
      e:pLow, f:pHigh, g:T.optionWhere(q, "g", value => value === "strict-middle"),
    };
  },
};
