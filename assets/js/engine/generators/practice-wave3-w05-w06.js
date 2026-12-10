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
    levels: [5], calculator: true, title: "Work out what a missing frequency table can prove",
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
        T`Both central scores must be $${scores[2]}$. The two surrounding categories cannot be the central pair because $${scores[2]}$ occurs at least once and would lie between them.`,
        T`There are $f+x$ scores below the median and $z$ above it, so each count is at most $${h-1}$. Positivity of $x,y,z$ and these bounds give $${lo}\le x\le ${hi}$, with $x$ an integer.`,
      ];
      let claim, last;
      if (mode === "largest-threshold") {
        last = P(T`The report must guarantee that at least $K$ sessions have scores ${cut}$${scores[2]}$. What is the greatest integer $K$ it can guarantee?`, 3, ans.int(min),
          T`Every compatible table has at least $${min}$ such sessions, and a table with exactly $${min}$ is attainable. A higher threshold is not guaranteed.`);
      } else if (mode === "exact-tally") {
        claim=rng.int(min+1,max-1);
        const x = lower ? claim-f : m-claim;
        last = P(T`A new report gives exactly $${claim}$ sessions with scores ${cut}$${scores[2]}$. Find the frequency at score $${scores[3]}$.`, 3, ans.int(x+d),
          lower ? T`The new count is $f+x=${claim}$, so $x=${x}$.` : T`The new count is $y+z=${m}-x=${claim}$, so $x=${x}$.`,
          T`Then the recovered frequencies in score order are $${witness(x)}$. They satisfy the total, exact mean and median.`);
      } else {
        claim=mode==="guaranteed"? min : mode==="possible"? rng.int(min+1,max) : Math.min(n-1,max+rng.int(1,2));
        const options = [
          O("guaranteed", "Guaranteed for every compatible table.", "Compare the claim to the smallest possible count, not the largest."),
          O("possible", "Possible for some compatible tables, but not guaranteed.", "An attainable upper bound does not mean every table reaches that count."),
          O("impossible", "Impossible for every compatible table.", "Use the upper bound and allow equality with the claimed threshold."),
        ];
        last = P(T`A reviewer claims at least $${claim}$ sessions have scores ${cut}$${scores[2]}$. What can the known statistics establish about this claim?`, 3, choose(rng,options,mode),
          T`The smallest possible count is $${min}$ and the largest is $${max}$. Both are attainable.`,
          mode==="guaranteed" ? T`The threshold is $${claim}$, which even the smallest count meets.` :
            mode==="possible" ? T`The largest table meets $${claim}$, but the smallest does not.` :
            T`The threshold $${claim}$ exceeds the largest count, so no table can meet it.`);
      }
      return {
        params: { mode,n,f,scores,total,lower,claim:claim??null },
        stem: T`An archive has $${n}$ training sessions. Every session has one of the four scores shown, and every score category occurs. The exact mean score is ${R(total,n)} and the median is $${scores[2]}$. The frequencies $x,y,z$ are missing from the archive.`,
        table: { head:["Score",...scores.map(N)], rows:[["Frequency",N(f),"$x$","$y$","$z$"]] },
        parts: [
          P("Find the sum of all the scores.", 2, ans.int(total),
            T`Multiply the exact mean by the number of sessions: $${fmt.frac(total,n)}\times ${n}=${fmt.num(total)}$.`),
          P("Using that sum and the total frequency, find $z-x$.", 2, ans.int(d),
            T`The missing frequencies sum to $x+y+z=${m}$. Subtract the baseline score from each score and divide by $${step}$ so that the four scores become $0,1,2,3$.`,
            T`The adjusted total gives $x+2y+3z=${2*m+d}$. Subtract twice the missing-frequency total to get $z-x=${d}$, so $z=x${d<0?d:d>0?"+"+d:""}$ and $y=${m-d}-2x$.`),
          P(T`Find the smallest possible number of sessions with scores ${cut}$${scores[2]}$.`, 3, ans.int(min),
            ...rankWorking, T`The count is ${lower?T`$${f}+x$`:T`$${m}-x$`}. Its minimum is $${min}$ at $x=${minX}$. The table is attainable: in score order the frequencies are $${witness(minX)}$.`),
          P(T`Find the largest possible number of sessions with scores ${cut}$${scores[2]}$.`, 3, ans.int(max),
            T`Use the other endpoint, $x=${maxX}$, to get $${max}$. Its attainable frequencies in score order are $${witness(maxX)}$.`),
          last,
        ],
      };
    },
  });

  E.register({
    type: "t5-wave3-compare-two-peaks", unknown: "compare-peaks-with-signed-accumulation",
    representation: "equation", format: "value", home: "aa-sl", notFor: ["ai-sl","ai-hl"], syllabus: ["5.8","5.11"],
    skills: ["SL5.8.closed-interval-extremes","SL5.8.classify-stationary-points","SL5.11.evaluate-definite","SL5.11.unknown-limit-or-parameter"],
    levels: [5], calculator: false, title: "Use a signed integral to compare competing temperature peaks",
    build({ rng }) {
      const mode=rng.pick(["left-only","right-only","touch-left","touch-right","straddle","tie","identify","incompatible"]);
      const a=rng.int(1,5), s=rng.int(1,3), c=a+s, b=c+s, k=rng.int(1,3);
      const start=a-rng.int(1,a), end=b+rng.int(1,3);
      const diagnosis=mode==="identify" || mode==="incompatible";
      const i=rng.int(-3,3), centerPhrase=T`(${c}-m)`;
      const kf=diagnosis?"k":k===1?"":String(k);
      const stem=T`A device is monitored from $t=${start}$ to $t=${end}$ minutes. The temperature $T(t)$ is in degrees Celsius. Its rate of change is $T'(t)=-${kf}(t-${a})(t-m)(t-${b})$, where $${a}<m<${b}$${diagnosis?" and $k>0$":""}.`;
      const candidate = [
        O("peaks", T`At $t=${a}$, $t=${b}$, or both.`, "The two stationary points where the gradient changes from positive to negative are the only candidates."),
        O("middle", T`Only at $t=m$.`, "A derivative changing from negative to positive makes a minimum, not a maximum."),
        O("end", T`At $t=${start}$, $t=${end}$, or both.`, "Check whether the temperature is increasing just after the start or decreasing before the end."),
      ];
      const first = P("Use the signs of the derivative to identify the only times at which the greatest temperature could occur.", 3, choose(rng,candidate,"peaks"),
        T`The successive signs are $+,-,+,-$. The middle stationary point is a minimum, and the endpoints are beaten by their neighbouring peaks.`,
        T`Only $t=${a}$ and $t=${b}$ can be greatest on the full trial.`);
      const Delta=T`T(${b})-T(${a})`, k1=diagnosis?1:k;
      const second = P(T`By integrating, show that $${Delta}=K${diagnosis?"k":""}${centerPhrase}$. Enter the exact value of $K$.`, 4, ans.frac(4*k1*s**3,3),
        T`The signed difference is $\displaystyle\int_{${a}}^{${b}}T'(t)\,\mathrm{d}t$.`,
        T`Centre the variable at $u=t-${c}$. The rate becomes $-${kf}(u^{2}-${s*s})(u+${c}-m)$, and the bounds are $-${s}$ and $${s}$.`,
        T`The odd part contributes zero on this symmetric interval. Integrate the remaining part, $${kf}${centerPhrase}(${s*s}-u^{2})$.`,
        T`The definite integral gives $${Delta}=${fmt.frac(4*k1*s**3,3)}${diagnosis?"k":""}${centerPhrase}$.`);
      const third = diagnosis
        ? P(T`The measured difference between the two peak readings is $${Delta}=${fmt.frac(k*s**3*i,3)}$. Find the value of $H=k${centerPhrase}$.`,1,ans.frac(k*i,4),
            T`The preceding integral equals $${fmt.frac(4*s**3,3)}H$. Divide the reported difference by this coefficient to get $H=${fmt.frac(k*i,4)}$.`)
        : P(T`In one trial, $${Delta}=${fmt.frac(k*s**3*i,3)}$. Using $K=${fmt.frac(4*k*s**3,3)}$, find $m$ exactly.`,1,ans.frac(4*c-i,4),
            T`Divide the difference by $K$ to get $${c}-m=${fmt.frac(i,4)}$, so $m=${fmt.frac(4*c-i,4)}$.`);

      if (diagnosis) {
        const inner1=fmt.frac(2*c-s,2),inner2=fmt.frac(2*c+s,2);
        const innerDiffN=11*k*i*s**3, innerShownN=innerDiffN+(mode==="incompatible"?8:0);
        const localRN=3*k*s*s*(i-2*s);
        const diff2=T`T\left(${inner2}\right)-T\left(${inner1}\right)`;
        const desc = T`The same measurement record reports $${diff2}=${fmt.frac(innerShownN,48)}$. The inner measurement interval is centred at $t=${c}$.`;
        const compare = [
          O("agree","The two differences agree but do not determine both parameters.","Both symmetric differences depend on the same product, not on two independent parameter combinations."),
          O("bad","The measurements cannot both be correct under this model.","Compare the predicted inner difference with the measured one exactly."),
          O("unique","The two differences agree and uniquely determine both parameters.","Check whether the second equation is just a multiple of the first."),
        ];
        const fourth = P(desc+" What does the second difference establish?", 2, choose(rng,compare,mode==="incompatible"?"bad":"agree"),
          T`The same integration over $-\dfrac{${s}}{2}\le u\le \dfrac{${s}}{2}$ predicts $${diff2}=${fmt.frac(11*s**3,12)}H=${fmt.frac(innerDiffN,48)}$.`,
          mode==="incompatible" ? "This is not the measured value, so there is no pair of parameters fitting both differences."
            : "This matches the measured value, but both measurements give the same condition on the product. They cannot identify both parameters.");
        const last = mode==="incompatible"
          ? [P("If the outer difference is correct, what exact value must replace the inner difference?",3,ans.frac(innerDiffN,48),
                T`The outer difference fixes $H=${fmt.frac(k*i,4)}$. The only compatible inner difference is $${fmt.frac(innerDiffN,48)}$.`)]
          : [P(T`A separate measurement gives $T'\left(${inner1}\right)=${fmt.frac(localRN,16)}$. Find $k$.`,2,ans.int(k),
                T`At this time, the shifted input is $u=-${fmt.frac(s,2)}$. The rate is $${fmt.frac(3*s*s,4)}\left(H-${s===2?"":fmt.frac(s,2)}k\right)$. Use the observed rate and known $H$ to obtain $k=${k}$.`),
             P("Find $m$ exactly.",1,ans.frac(4*c-i,4),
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
        O("left-only",T`The maximum always occurs only at $t=${a}$.`,"A strictly negative signed difference means the first peak is higher."),
        O("right-only",T`The maximum always occurs only at $t=${b}$.`,"A strictly positive signed difference means the second peak is higher."),
        O("touch-left",T`The first peak is always a maximum, but can tie with the second.`,"The zero boundary is allowed; it is an actual tie."),
        O("touch-right",T`The second peak is always a maximum, but can tie with the first.`,"The zero boundary is allowed; it is an actual tie."),
        O("straddle","Either peak could be higher. Neither time is guaranteed to be a maximum.","The signed difference can be positive or negative within the report."),
        O("tie","Both peaks are maxima in every compatible trial.","This requires the reported difference to be exactly zero."),
      ];
      const lower = fmt.frac(k*s**3*lo,3), upper=fmt.frac(k*s**3*hi,3);
      const report=lo===hi?T`$${Delta}=${lower}$`:T`$${lower}\le ${Delta}\le ${upper}$`;
      const bound=T`Because $K>0$, $m=${c}-\dfrac{${Delta}}{K}$ is smallest for the greatest reported difference and greatest for the smallest reported difference.`;
      return {
        params:{mode,a,s,b,k,start,end,outerNumerator:k*s**3*i,lowerNumerator:k*s**3*lo,upperNumerator:k*s**3*hi},stem,
        parts:[first,second,third,
          P(T`In a different trial with the same $K$, the report says ${report}. Find the smallest possible $m$.`,1,ans.frac(4*c-hi,4),bound),
          P("Find the largest possible $m$ allowed by that report.",1,ans.frac(4*c-lo,4),bound),
          P("Which statement is guaranteed by this report about the greatest temperature?",3,choose(rng,options,mode),
            "A negative difference means the first is hotter, a positive difference means the second is hotter, and zero means the peaks tie.",
            T`The report is ${report}. ${options.find(o=>o.value===mode).text}`),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
