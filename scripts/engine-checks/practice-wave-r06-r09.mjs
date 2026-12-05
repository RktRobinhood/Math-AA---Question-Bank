// Verify the tolerance through the direct error definition and the quadratic through
// tangency plus finite differences, independently of the student-facing rearrangements.
export default {
  "t1-ai-percentage-error/true-value-from-reading/words": (q, T) => {
    const { reading, percent, lowCandidate, highCandidate } = q.params;
    const direct = (m) => 100 * Math.abs(reading - m) / m - percent;
    const naive = (m) => 100 * Math.abs(reading - m) / reading <= percent;
    const lowOK = direct(lowCandidate) <= 0, highOK = direct(highCandidate) <= 0;
    T.require(reading > 0 && lowCandidate > 0 && lowCandidate < highCandidate && percent > 0 && percent < 100);
    T.require(naive(lowCandidate) !== lowOK && naive(highCandidate) !== highOK);
    const lo = T.bisect(direct, reading / 2, reading);
    const hi = T.bisect(direct, reading, reading * 2);
    T.require(T.close(lo, Math.round(lo)) && T.close(hi, Math.round(hi)));
    const choice = lowOK ? (highOK ? "both" : "low") : (highOK ? "high" : "neither");
    return { a: Math.round(lo), b: Math.round(hi), c: T.optionWhere(q, "c", (v) => v === choice) };
  },
  "fn-quadratic-from-conditions/parameter-from-minimum-and-decrease/words": (q, T) => {
    const { sign, constant, minimum, left, right } = q.params;
    // f(x)-minimum touches zero iff its discriminant is zero.
    const delta = constant - minimum;
    const candidateMagnitude = Math.sqrt(delta);
    T.require(candidateMagnitude > 0 && Number.isInteger(candidateMagnitude) && left < right);
    const candidates = [candidateMagnitude, -candidateMagnitude];
    for (const a of candidates) T.require((2 * sign * a) ** 2 - 4 * delta === 0);
    // For quadratics the unit secant starting at the right endpoint has slope above
    // its derivative there; the unit secant ending at the left endpoint has slope below it.
    const falls = [], rises = [];
    for (const a of candidates) {
      const f = (x) => T.poly([1, 2 * sign * a, constant], x);
      if (f(right + 1) < f(right)) falls.push(a);
      if (f(left - 1) < f(left)) rises.push(a);
    }
    T.require(falls.length === 1 && rises.length === 1 && falls[0] !== rises[0]);
    return { a: candidates[0], b: candidates[1], c: falls[0] };
  },
};
