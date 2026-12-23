/* Original Practice Challenges W3-05 and W3-06; inventory #319. */
(function (root) {
  "use strict";
  const E = root.QBEngine, { ans, fmt } = E, T = String.raw;
  const M = x => "$" + x + "$", N = x => M(fmt.num(x)), R = (a,b) => M(fmt.frac(a,b));
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const choose = (rng, options, key) => ans.choice(rng, options.find(o => o.value === key),
    options.filter(o => o.value !== key), options.length);

  // Pre-select nondegenerate reports rather than letting random inputs create
  // impossible data sets or collapse the exercise into one feasible table.
  const pools = { "-1": [], "0": [], "1": [] };
  for (let h=7;h<=18;h++) for (let f=1;f<=Math.min(h-3,8);f++) for (let d=-6;d<=9;d++) {
    const m=2*h-f, lo=Math.max(1,1-d), hi=Math.min(h-f-1,h-1-d,Math.floor((m-d-1)/2));
    if (hi-lo>=2) pools[Math.sign(d)].push({h,f,d,lo,hi});
  }

  E.register({
    type: "t4-wave3-frequency-audit", unknown: "recover-sharp-count-bounds-from-mean-and-median",
    representation: "table", format: "value", home: "ai-sl", notFor: ["aa-sl", "aa-hl"], syllabus: ["4.3"],
    skills: ["SL4.3.mean-median-mode", "SL4.3.mean-totals"],
    levels: [5], calculator: true, title: "Find missing frequencies using a mean and a median",
    build({ rng }) {
      const mode = rng.pick(["guaranteed", "possible", "impossible", "largest-threshold", "exact-tally"]);
      const {h,f,d,lo,hi} = rng.pick(pools[rng.pick([-1,0,1])]), n=2*h, m=n-f;
      const base = rng.int(7,25), step = rng.pick([2,3,4,5,8,10]), scores = [0,1,2,3].map(j=>base+j*step);
      const total = n*base+step*(2*m+d), lower = rng.bool();
      const cut = lower ? "below " : "at least ";
      const count = x => lower ? f+x : m-x;
      const [minX,maxX] = lower ? [lo,hi] : [hi,lo], min=count(minX), max=count(maxX);
      const witness = x => [f,x,m-2*x-d,x+d].join(",\ ");
      const rankWorking = [
        T`Both middle scores must be $${scores[2]}$. They cannot be the scores on either side of $${scores[2]}$, because $${scores[2]}$ occurs at least once and lies between them.`,
        T`There are $f+x$ scores below the median and $z$ above it, so each count is at most $${h-1}$. Since $x$, $y$ and $z$ are also positive, $${lo}\le x\le ${hi}$, where $x$ is an integer.`,
      ];
      let claim, last;
      if (mode === "largest-threshold") {
        last = P(T`It is certain that at least $K$ sessions have scores ${cut}$${scores[2]}$, where $K$ is an integer. Find the greatest possible value of $K$.`, 3, ans.int(min),
          T`Every possible table has at least $${min}$ such sessions, and there is a table with exactly $${min}$. So a greater value of $K$ is not certain.`);
      } else if (mode === "exact-tally") {
        claim=rng.int(min+1,max-1);
        const x = lower ? claim-f : m-claim;
        last = P(T`It is now given that exactly $${claim}$ sessions have scores ${cut}$${scores[2]}$. Find the frequency of the score $${scores[3]}$.`, 3, ans.int(x+d),
          lower ? T`The new count is $f+x=${claim}$, so $x=${x}$.` : T`The new count is $y+z=${m}-x=${claim}$, so $x=${x}$.`,
          T`The frequencies, in order of score, are $${witness(x)}$. They give the correct total, mean and median.`);
      } else {
        claim=mode==="guaranteed"? min : mode==="possible"? rng.int(min+1,max) : Math.min(n-1,max+rng.int(1,2));
        const options = [
          O("guaranteed", "It must be true.", "Compare the claim with the smallest possible number of sessions, not the largest."),
          O("possible", "It could be true, but it does not have to be true.", "Compare the claim with both the smallest and the largest possible number of sessions."),
          O("impossible", "It cannot be true.", "Compare the claim with the largest possible number of sessions."),
        ];
        last = P(T`A coach claims that at least $${claim}$ sessions have scores ${cut}$${scores[2]}$. Which statement about this claim is correct?`, 3, choose(rng,options,mode),
          T`The smallest possible number of sessions is $${min}$ and the largest is $${max}$.`,
          mode==="guaranteed" ? T`The claim is at least $${claim}$, which is true even for the smallest number.` :
            mode==="possible" ? T`The largest number is at least $${claim}$, but the smallest is not.` :
            T`The number $${claim}$ is greater than the largest possible number, so the claim is false.`);
      }
      return {
        params: { mode,n,f,scores,total,lower,claim:claim??null },
        stem: T`The table shows the scores for $${n}$ training sessions. The frequencies $x$, $y$ and $z$ are unknown positive integers. The mean score is exactly ${R(total,n)} and the median score is $${scores[2]}$.`,
        table: { head:["Score",...scores.map(N)], rows:[["Frequency",N(f),"$x$","$y$","$z$"]] },
        parts: [
          P("Find the sum of all the scores.", 2, ans.int(total),
            T`Multiply the exact mean by the number of sessions: $${fmt.frac(total,n)}\times ${n}=${fmt.num(total)}$.`),
          P("Hence find the value of $z-x$.", 2, ans.int(d),
            T`The missing frequencies sum to $x+y+z=${m}$. Subtract the lowest score from each score and divide by $${step}$ so that the four scores become $0,1,2,3$.`,
            T`The adjusted total gives $x+2y+3z=${2*m+d}$. Subtract twice the sum of the missing frequencies to get $z-x=${d}$, so $z=x${d<0?d:d>0?"+"+d:""}$ and $y=${m-d}-2x$.`),
          P(T`Find the smallest possible number of sessions with scores ${cut}$${scores[2]}$.`, 3, ans.int(min),
            ...rankWorking, T`The count is ${lower?T`$${f}+x$`:T`$${m}-x$`}. Its minimum is $${min}$ at $x=${minX}$. The frequencies are then, in order of score, $${witness(minX)}$.`),
          P(T`Find the largest possible number of sessions with scores ${cut}$${scores[2]}$.`, 3, ans.int(max),
            T`Use the other endpoint, $x=${maxX}$, to get $${max}$. The frequencies are then, in order of score, $${witness(maxX)}$.`),
          last,
        ],
      };
    },
  });

  E.register({
    type: "t5-wave3-compare-two-peaks", unknown: "compare-peaks-with-signed-accumulation",
    representation: "equation", format: "value", home: "aa-sl", notFor: ["ai-sl","ai-hl"], syllabus: ["5.8","5.11"],
    skills: ["SL5.8.closed-interval-extremes","SL5.8.classify-stationary-points","SL5.11.evaluate-definite","SL5.11.unknown-limit-or-parameter"],
    levels: [5], calculator: false, title: "Use an integral to compare two temperature maxima",
    build({ rng }) {
      const mode=rng.pick(["left-only","right-only","touch-left","touch-right","straddle","tie","identify","incompatible"]);
      const a=rng.int(1,5), s=rng.int(1,3), c=a+s, b=c+s, k=rng.int(1,3);
      const start=a-rng.int(1,a), end=b+rng.int(1,3);
      const diagnosis=mode==="identify" || mode==="incompatible";
      const i=rng.int(-3,3), centerPhrase=T`(${c}-m)`;
      const kf=diagnosis?"k":k===1?"":String(k);
      const stem=T`The temperature of a device, in degrees Celsius, after $t$ minutes is $T(t)$, for $${start}\le t\le ${end}$. Its rate of change is $T'(t)=-${kf}(t-${a})(t-m)(t-${b})$, where $${a}<m<${b}$${diagnosis?" and $k>0$":""}.`;
      const candidate = [
        O("peaks", T`At $t=${a}$, $t=${b}$, or both.`, "The greatest value can only be at a stationary point where the derivative changes from positive to negative."),
        O("middle", T`Only at $t=m$.`, "A derivative changing from negative to positive makes a minimum, not a maximum."),
        O("end", T`At $t=${start}$, $t=${end}$, or both.`, "Check whether the temperature is increasing just after the start or decreasing before the end."),
      ];
      const first = P("By considering the sign of $T'(t)$, decide when the greatest temperature can occur.", 3, choose(rng,candidate,"peaks"),
        T`The successive signs are $+,-,+,-$. The middle stationary point is a minimum, and the temperature at each endpoint is lower than at the nearest maximum.`,
        T`Only $t=${a}$ and $t=${b}$ can give the greatest temperature.`);
      const Delta=T`T(${b})-T(${a})`, k1=diagnosis?1:k;
      const second = P(T`By integrating, $${Delta}$ can be written in the form $K${diagnosis?"k":""}${centerPhrase}$, where $K$ is a constant. Find the exact value of $K$.`, 4, ans.frac(4*k1*s**3,3),
        T`The difference is $\displaystyle\int_{${a}}^{${b}}T'(t)\,\mathrm{d}t$.`,
        T`Substitute $u=t-${c}$. The integrand becomes $-${kf}(u^{2}-${s*s})(u+${c}-m)$, and the limits are $-${s}$ and $${s}$.`,
        T`The integral of the odd part is zero on this symmetric interval. Integrate the remaining part, $${kf}${centerPhrase}(${s*s}-u^{2})$.`,
        T`The definite integral gives $${Delta}=${fmt.frac(4*k1*s**3,3)}${diagnosis?"k":""}${centerPhrase}$.`);
      const third = diagnosis
        ? P(T`It is given that $${Delta}=${fmt.frac(k*s**3*i,3)}$. Find the value of $H=k${centerPhrase}$.`,1,ans.frac(k*i,4),
            T`From the previous part, the difference is $${fmt.frac(4*s**3,3)}H$. Divide the given difference by this coefficient to get $H=${fmt.frac(k*i,4)}$.`)
        : P(T`It is given that $${Delta}=${fmt.frac(k*s**3*i,3)}$. Find the exact value of $m$.`,1,ans.frac(4*c-i,4),
            T`Divide the difference by $K$ to get $${c}-m=${fmt.frac(i,4)}$, so $m=${fmt.frac(4*c-i,4)}$.`);

      if (diagnosis) {
        const inner1=fmt.frac(2*c-s,2),inner2=fmt.frac(2*c+s,2);
        const innerDiffN=11*k*i*s**3, innerShownN=innerDiffN+(mode==="incompatible"?8:0);
        const localRN=3*k*s*s*(i-2*s);
        const diff2=T`T\left(${inner2}\right)-T\left(${inner1}\right)`;
        const desc = T`A technician also reports that $${diff2}=${fmt.frac(innerShownN,48)}$.`;
        const compare = [
          O("agree","The two differences are consistent, but they do not determine both $k$ and $m$.","Both differences depend only on the product $H$, so they do not give two separate equations."),
          O("bad","The two differences cannot both be correct for this model.","Compare the reported difference with the exact value predicted by the model."),
          O("unique","The two differences are consistent and they determine both $k$ and $m$.","Check whether the second equation is just a multiple of the first."),
        ];
        const fourth = P(desc+" Which statement is correct?", 2, choose(rng,compare,mode==="incompatible"?"bad":"agree"),
          T`The same integration over $-\dfrac{${s}}{2}\le u\le \dfrac{${s}}{2}$ predicts $${diff2}=${fmt.frac(11*s**3,12)}H=${fmt.frac(innerDiffN,48)}$.`,
          mode==="incompatible" ? "This is not the reported value, so no values of $k$ and $m$ fit both differences."
            : "This is the reported value, but both differences give the same equation for $H$. They do not determine both $k$ and $m$.");
        const last = mode==="incompatible"
          ? [P(T`It is known that the value of $${Delta}$ is correct. Find the exact correct value of $${diff2}$.`,3,ans.frac(innerDiffN,48),
                T`Since $H=${fmt.frac(k*i,4)}$, the correct difference is $${fmt.frac(11*s**3,12)}H=${fmt.frac(innerDiffN,48)}$.`)]
          : [P(T`It is also given that $T'\left(${inner1}\right)=${fmt.frac(localRN,16)}$. Find the value of $k$.`,2,ans.int(k),
                T`At this time $u=-${fmt.frac(s,2)}$, and the derivative is $${fmt.frac(3*s*s,4)}\left(H-${s===2?"":fmt.frac(s,2)}k\right)$. Substitute the given derivative and the value of $H$ to get $k=${k}$.`),
             P("Find the exact value of $m$.",1,ans.frac(4*c-i,4),
                T`Now $H=k(${c}-m)$ gives $m=${fmt.frac(4*c-i,4)}$.`)];
        return {params:{mode,a,s,b,start,end,outerNumerator:k*s**3*i,innerNumerator:innerShownN,localNumerator:localRN},stem,
          parts:[first,second,third,fourth,...last]};
      }

      const edge=rng.int(1,2);
      const [lo,hi]={
        "left-only":[-3,-edge], "right-only":[edge,3], "touch-left":[-edge,0],
        "touch-right":[0,edge], straddle:[-edge,rng.int(1,3)], tie:[0,0],
      }[mode];
      const options = [
        O("left-only",T`The greatest temperature must occur at $t=${a}$ only.`,"If the difference is always negative, the first maximum is higher."),
        O("right-only",T`The greatest temperature must occur at $t=${b}$ only.`,"If the difference is always positive, the second maximum is higher."),
        O("touch-left",T`The greatest temperature must occur at $t=${a}$, and it may also occur at $t=${b}$.`,"The difference can be zero, and then the two temperatures are equal."),
        O("touch-right",T`The greatest temperature must occur at $t=${b}$, and it may also occur at $t=${a}$.`,"The difference can be zero, and then the two temperatures are equal."),
        O("straddle",T`The greatest temperature could occur at $t=${a}$ only or at $t=${b}$ only.`,"The difference can be positive or negative."),
        O("tie",T`The greatest temperature must occur at both $t=${a}$ and $t=${b}$.`,"This is true only if the difference is exactly zero."),
      ];
      const lower = fmt.frac(k*s**3*lo,3), upper=fmt.frac(k*s**3*hi,3);
      const report=lo===hi?T`$${Delta}=${lower}$`:T`$${lower}\le ${Delta}\le ${upper}$`;
      const bound=T`Because $K>0$, $m=${c}-\dfrac{${Delta}}{K}$ is smallest when the difference is greatest, and greatest when the difference is smallest.`;
      return {
        params:{mode,a,s,b,k,start,end,outerNumerator:k*s**3*i,lowerNumerator:k*s**3*lo,upperNumerator:k*s**3*hi},stem,
        parts:[first,second,third,
          P(T`The device is tested again. In this test $m$ may have a different value, but the rest of the formula for $T'(t)$ is the same, and ${report}. Find the smallest possible value of $m$.`,1,ans.frac(4*c-hi,4),bound),
          P("Find the greatest possible value of $m$ in this test.",1,ans.frac(4*c-lo,4),bound),
          P("Which statement about the greatest temperature in this test is correct?",3,choose(rng,options,mode),
            "A negative difference means the first maximum is higher, a positive difference means the second is higher, and zero means they are equal.",
            T`It is given that ${report}. ${options.find(o=>o.value===mode).text}`),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
