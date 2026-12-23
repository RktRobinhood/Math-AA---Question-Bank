/* Original statistics and probability variety pack. */
(function (root) {
  "use strict";
  const E=root.QBEngine, {ans,fmt}=E, {num,frac,lin,sf,point}=fmt;
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const Q=(params,stem,parts,extras={})=>({params,stem,parts,...extras});
  const N=x=>`$${num(x)}$`, F=(a,b)=>`$${frac(a,b)}$`;
  const fix=(x,n=8)=>Number(x.toFixed(n));
  const tb=(head,rows)=>({head,rows});
  function bc(n,p,l,h) {
    let mass=(1-p)**n, total=l===0?mass:0;
    for(let k=1;k<=h;k++){mass*=((n-k+1)*p)/(k*(1-p));if(k>=l)total+=mass;}
    return total;
  }
  function pp(l,k) { let a=Math.exp(-l); for(let j=1;j<=k;j++) a*=l/j; return a; }
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-partition-right-tail", "unknown": "partition-right-tail", "representation": "equation", "syllabus": ["4.5"], "levels": [0], "skills": ["SL4.5.complement"], "format": "value", "calculator": false, "title": "Find the probability of a complement", "source": "aa-sl-2026-may-tz2-p2-q08.c", build({rng}) {
const d=rng.pick([5,8,10,12,15]),k=rng.int(1,d-1);
return Q({d,k},`A tile is drawn at random from a bag. The probability that it is blue is ${F(k,d)}.`,[
 P("Find the probability that the tile is not blue.",1,ans.frac(d-k,d),[`Subtract the blue probability from one: $1-\\dfrac{${k}}{${d}}=${frac(d-k,d)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-stratum-reverse", "unknown": "stratum-reverse", "representation": "table", "syllabus": ["4.1"], "levels": [2], "skills": ["SL4.1.stratified-numbers"], "format": "value", "calculator": false, "title": "Find a population from a stratified sample", "source": "aa-sl-2026-may-tz3-p1-q01.a", build({rng}) {
const a=rng.int(3,16),b=rng.int(3,16),c=rng.int(3,16),f=rng.int(3,15);
const table=tb(["Depot","Number of workers","Number chosen"],[["North",N(a*f),N(a)],["South","Unknown",N(b)],["West","Unknown",N(c)]]);
return Q({a,b,c,f},"A company has three depots. It takes a stratified sample of its workers, so the same fraction of the workers is chosen in every depot. The table shows the number of workers and the number chosen.",[
 P("Find the number of workers at the South depot.",2,ans.int(b*f),[`Each chosen worker represents $${a*f}\\div${a}=${f}$ workers. The answer is $${b}\\times${f}=${b*f}$.`]),
 P("Find the total number of workers at the three depots.",2,ans.int((a+b+c)*f),[`Scale the total sample by the same factor: $${a+b+c}\\times${f}=${(a+b+c)*f}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-histogram-missing-width", "unknown": "histogram-missing-width", "representation": "table", "syllabus": ["4.2"], "levels": [2], "skills": ["SL4.2.frequency-histogram"], "format": "value", "calculator": false, "title": "Find a class boundary from frequency density", "source": "aa-sl-2023-nov-tz1-p1-q07.a", build({rng}) {
const a=rng.int(2,8),b=rng.int(3,9),p=rng.int(2,8),r=rng.int(3,12);
const table=tb(["Interval","Frequency","Frequency density"],[[`$0\\le x<${a}$`,N(a*p),N(p)],[`$${a}\\le x<c$`,N(b*r),N(r)]]);
return Q({a,b,p,r},"The table shows information about two classes in a histogram that uses frequency density.",[
 P("Find the value of $c$.",3,ans.int(a+b),[`Frequency equals bar width times density. The second width is $${b*r}\\div${r}=${b}$, so $c=${a+b}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-remove-duplicate-mean", "unknown": "remove-duplicate-mean", "representation": "words", "syllabus": ["4.3"], "levels": [3], "skills": ["SL4.3.mean-totals"], "format": "value", "calculator": false, "title": "Find a new mean after a value is removed or corrected", "source": "aa-sl-2026-may-tz2-p2-q01.b", build({rng}) {
const mean=rng.int(18,36),n=rng.int(5,14),old=mean+rng.pick([-1,1])*n,
  newMean=mean+(mean-old)/(n-1), correct=old+rng.int(1,n-1),replaceMean=mean+(correct-old)/n;
return Q({mean,n,old,correct},`A list of ${N(n)} values has mean ${N(mean)}. One of the values in the list is ${N(old)}.`,[
 P("Find the sum of the values in the list.",1,ans.int(mean*n),[`Multiply the number of values by the mean: $${n}\\times${mean}=${n*mean}$.`]),
 P(`The value ${N(old)} was entered twice by mistake, so one of these entries is deleted. Find the exact value of the new mean.`,2,ans.frac(mean*n-old,n-1),[`Subtract ${N(old)} from the sum and divide by one value fewer: $${frac(mean*n-old,n-1)}$.`]),
 P(`Suppose instead that no value is deleted, and one entry of ${N(old)} is changed to ${N(correct)}. Find the exact value of the new mean.`,2,ans.frac(mean*n-old+correct,n),[`The sum increases by $${correct-old}$, but the number of values stays the same: $${frac(mean*n-old+correct,n)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-regression-residual-swap", "unknown": "regression-residual-swap", "representation": "table", "syllabus": ["4.4"], "levels": [4], "skills": ["SL4.4.predict", "SL4.4.interpret-ab"], "format": "value", "calculator": true, "title": "Find residuals from a regression line", "source": "aa-sl-2026-may-tz3-p2-q01.c", build({rng}) {
const a=rng.int(52,139)/10,b=rng.int(14,41)/13,x=rng.int(3,20),y=rng.int(11,33),x2=x+rng.int(4,8),y2=y+rng.int(2,10);
const displayed=Number(b.toFixed(4)), pred=a+displayed*x,pred2=a+displayed*x2;
const table=tb(["$x$","Observed value of $y$"],[[N(x),N(y)],[N(x2),N(y2)]]);
return Q({a,b:displayed,x,y,x2,y2},`The regression line of $y$ on $x$ for a set of data is $y=${lin(displayed,a)}$. The table shows two of the data points. A residual is the observed value of $y$ minus the predicted value of $y$.`,[
 P("Find the predicted value of $y$ for the first data point.",2,ans.sf(pred),[`Substitute $x=${x}$ into the line to obtain $${sf(pred)}$.`]),
 P("Find the residual for the first data point.",2,ans.sf(y-pred),[`Subtract the unrounded prediction from ${N(y)} to get $${sf(y-pred)}$.`]),
 P("Find the residual for the second data point.",2,ans.sf(y2-pred2),[`Predict at $x=${x2}$ before subtracting from ${N(y2)}. The residual is $${sf(y2-pred2)}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-unequal-experiment-comparison", "unknown": "unequal-experiment-comparison", "representation": "table", "syllabus": ["4.5"], "levels": [2], "skills": ["SL4.5.relative-frequency"], "format": "value", "calculator": false, "title": "Compare relative frequencies rather than raw counts", "source": "aa-sl-2024-nov-tz1-p2-q07.a", build({rng}) {
const p=rng.int(2,5),q=rng.int(p+2,p+5),u=rng.int(4,12),v=rng.int(4,12),
  x=p*u,y=(p+1)*v,n=q*u,m=(q+2)*v;
return Q({x,y,n,m},"A factory tests two batches of light bulbs. The table shows the number of bulbs tested and the number that are faulty.",[
 P("Find the relative frequency of faulty bulbs in batch A.",1,ans.frac(x,n),[`Divide the number of faulty bulbs by the number tested, giving $${frac(x,n)}$.`]),
 P("Find the relative frequency of faulty bulbs in batch B.",1,ans.frac(y,m),[`Use the number tested in batch B, giving $${frac(y,m)}$.`])
 ,P("Which batch has the greater relative frequency of faulty bulbs?",2,((o,i)=>ans.pick(o[i],o.filter((_,j)=>j!==i)))([{text:"They are equal",value:"equal"},{text:"Batch A",value:"A"},{text:"Batch B",value:"B"}],x*m===y*n?0:x*m>y*n?1:2),["Compare the two fractions using a common denominator. The numbers of faulty bulbs alone do not decide the answer."])
],{table:tb(["Batch","Faulty","Tested"],[["A",N(x),N(n)],["B",N(y),N(m)]])});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-venn-exactly-one-reverse", "unknown": "venn-exactly-one-reverse", "representation": "words", "syllabus": ["4.6"], "levels": [3], "skills": ["SL4.6.venn", "SL4.6.union"], "format": "value", "calculator": false, "title": "Find the numbers in a Venn diagram", "source": "aa-sl-2026-may-tz2-p2-q02.a", build({rng}) {
const a=rng.int(5,22),b=rng.int(5,22),c=rng.int(3,15),d=rng.int(3,21),n=a+b+c+d;
return Q({a,b,c,d},`There are ${N(n)} volunteers. Of these, ${N(a+c)} attend the morning session, ${N(b+c)} attend the afternoon session, and ${N(a+b)} attend exactly one of the two sessions.`,[
 P("Find the number of volunteers who attend both sessions.",2,ans.int(c),[`Adding the two attendance totals counts the overlap twice. Subtract the number who attend exactly one session, then divide by two to get ${N(c)}.`]),
 P("Find the number of volunteers who attend neither session.",2,ans.int(d),[`Subtract ${N(a+b+c)}, the number attending at least one, from the total to get ${N(d)}.`]),
 P("One volunteer is chosen at random. Find the probability that this volunteer attends only the afternoon session. Give an exact fraction.",2,ans.frac(b,n),[`The number who attend only the afternoon session is $${b+c}-${c}=${b}$. Divide by ${N(n)} to get $${frac(b,n)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-discrete-fair-stake", "unknown": "discrete-fair-stake", "representation": "table", "syllabus": ["4.7"], "levels": [3], "skills": ["SL4.7.expected-value", "SL4.7.fair-game"], "format": "value", "calculator": false, "title": "Find the fair price of a game and the probability of a gain", "source": "aa-sl-2026-may-tz3-p2-q04.c", build({rng}) {
const d=rng.pick([8,10,12,15,16]),k=rng.int(1,3),j=rng.int(2,4),a=rng.int(2,7),b=a+rng.int(2,9);
const e=a*k+b*j,table=tb(["Prize","Probability"],[[N(0),F(d-k-j,d)],[N(a),F(k,d)],[N(b),F(j,d)]]);
return Q({d,k,j,a,b},"A player buys a ticket for a game, using points. The table shows the probability of each prize, in points.",[
 P("Find the expected prize. Give an exact answer.",2,ans.frac(e,d),[`Weight the positive prizes by their probabilities. The expectation is $${frac(e,d)}$ points.`]),
 P("Find the ticket price, in points, that makes the game fair. Give an exact answer.",1,ans.frac(e,d),[`A fair price equals the expected prize: $${frac(e,d)}$ points.`]),
 P("The ticket is sold at the fair price. Find the probability that the prize is greater than the ticket price.",2,ans.frac((a*d>e?k:0)+(b*d>e?j:0),d),[`Include only prizes greater than the fair price. Add their probabilities to get $${frac((a*d>e?k:0)+(b*d>e?j:0),d)}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-binomial-majority-vs-tie", "unknown": "binomial-majority-vs-tie", "representation": "words", "syllabus": ["4.8"], "levels": [4], "skills": ["SL4.8.identify", "SL4.8.exact-probability", "SL4.8.cumulative-probability", "SL4.8.binomial-in-context"], "format": "value", "calculator": true, "title": "Use a binomial distribution for a vote", "source": "ai-sl-2026-may-tz3-p1-q04.b", build({rng}) {
const n=rng.pick([8,10,12,14,16,18]),p=rng.int(32,66)/100,s=n/2;
const win=bc(n,p,s+1,n),tie=bc(n,p,s,s),loss=bc(n,p,0,s-1);
return Q({n,p,s},`Each of ${N(n)} people votes yes or no on a proposal. The probability that a person votes yes is ${N(p)}, independently of the others. The proposal passes only if there are more yes votes than no votes.`,[
 P("Find the probability that the numbers of yes votes and no votes are equal.",2,ans.sf(tie),[`This means exactly ${N(s)} yes votes. Use the binomial distribution to find the probability of this value: $${sf(tie)}$.`]),
 P("Find the probability that the proposal passes.",2,ans.sf(win),[`Passing requires strictly more than ${N(s)} yes votes, so use bounds ${N(s+1)} to ${N(n)}. The probability is $${sf(win)}$.`]),
 P("Find the probability that there are fewer yes votes than no votes.",2,ans.sf(loss),[`Subtract the answers to parts (a) and (b) from one. Using unrounded values, the answer is $${sf(loss)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-normal-probability-complement-map", "unknown": "normal-probability-complement-map", "representation": "equation", "syllabus": ["4.9"], "levels": [3], "skills": ["SL4.9.symmetry-probability", "SL4.9.central-interval"], "format": "value", "calculator": false, "title": "Use the symmetry of a normal distribution", "source": "aa-sl-2025-nov-tz1-p2-q02.c", build({rng}) {
const m=rng.int(26,93),d=rng.int(3,12),inside=rng.int(43,89)/100,l=m-d,r=m+d,tail=fix((1-inside)/2),below=fix(1-tail);
return Q({m,d,inside},`For a normal variable $X$ with mean ${N(m)}, $\\mathrm{P}(${l}<X<${r})=${num(inside)}$.`,[
 P(`Find $\\mathrm{P}(X>${r})$.`,2,ans.dec(tail),[`The interval is symmetric about the mean. Subtract its probability from one and divide by two to get $${num(tail)}$.`]),
 P(`Find $\\mathrm{P}(X<${r})$.`,2,ans.dec(below),[`Subtract the upper-tail probability from one to get $${num(below)}$.`]),
 P(`Find $\\mathrm{P}(${m}<X<${r})$.`,1,ans.dec(fix(inside/2)),[`By symmetry this is half of the given probability, $${num(fix(inside/2))}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-inverse-regression-disagreement", "unknown": "inverse-regression-disagreement", "representation": "equation", "syllabus": ["4.10"], "levels": [3], "skills": ["SL4.10.choose-line", "SL4.10.predict-x"], "format": "value", "calculator": false, "title": "Choose the correct regression line to estimate x", "source": "aa-sl-2025-may-tz1-p2-q05.a", build({rng}) {
const x0=rng.int(5,20),y0=rng.int(15,32),s=rng.pick([1,2,3]),t=rng.pick([.1,.2,.25]),d=rng.pick([2,4,8,10]),yy=y0+d;
return Q({x0,y0,s,t,d},`For a set of data, the regression line of $y$ on $x$ is $y-${y0}=${s===1?`x-${x0}`:` ${s}\\left(x-${x0}\\right)`}$ and the regression line of $x$ on $y$ is $x-${x0}=${num(t)}\\left(y-${y0}\\right)$. The lines meet at the mean point $${point(x0,y0)}$.`,[
 P(`Use the appropriate regression line to estimate the value of $x$ when $y=${yy}$.`,2,ans.dec(fix(x0+t*d)),[`Use the regression line of $x$ on $y$, which gives $${num(fix(x0+t*d))}$.`]),
 P(`A student instead substitutes $y=${yy}$ into the regression line of $y$ on $x$ and solves for $x$. Find the exact value of $x$ that the student obtains.`,2,ans.frac(x0*s+d,s),[`Solving the first line gives $x=${x0}+${s===1?d:`\\dfrac{${d}}{${s}}`}$, or $${frac(x0*s+d,s)}$.`]),
 P("Which statement explains why the two methods can give different values of $x$?",2,ans.pick({text:"One line is fitted using distances in the $y$-direction and the other using distances in the $x$-direction.",value:"residuals"},[{text:"The two lines do not pass through the same mean point.",value:"mean-point",why:"Both regression lines pass through the mean point."},{text:"There must be a mistake in the equation of one of the lines.",value:"mistake",why:"Both lines can be correct: they answer different questions."},{text:"The correlation coefficient changes when $x$ and $y$ are exchanged.",value:"correlation",why:"The correlation coefficient stays the same."}]),["The line of $y$ on $x$ is used to predict $y$, and the line of $x$ on $y$ is used to predict $x$. In general, rearranging one equation does not give the other."])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-independence-cell-repair", "unknown": "independence-cell-repair", "representation": "table", "syllabus": ["4.11"], "levels": [3], "skills": ["SL4.11.independence-unknown", "SL4.11.test-independence"], "format": "value", "calculator": false, "title": "Complete a two-way table for independent events", "source": "aa-sl-2026-may-tz1-p1-q06.b", build({rng}) {
const a=rng.int(2,6),b=rng.int(2,6),c=rng.int(4,7),d=rng.int(4,7),n=(a+b)*(c+d),
  A=a*(c+d), B=(a+b)*c, both=a*c;
const table=tb(["Group","Chose B","Did not choose B","Total"],[["A","Unknown","Unknown",N(A)],["Not A","Unknown","Unknown",N(n-A)],["Total",N(B),N(n-B),N(n)]]);
return Q({A,B,n},"The table shows the totals from a survey. One person is chosen at random. Event $A$ is that the person is in group A, and event $B$ is that the person chose B. Events $A$ and $B$ are independent.",[
 P("Find the number of people in group A who chose B.",3,ans.int(both),[`The events are independent, so $\\mathrm{P}(A\\cap B)=\\mathrm{P}(A)\\,\\mathrm{P}(B)=\\dfrac{${A}}{${n}}\\times\\dfrac{${B}}{${n}}$. Multiply this probability by ${N(n)} to get ${N(both)}.`]),
 P("Find the number of people who are not in group A and did not choose B.",2,ans.int(b*d),[`There are ${N(n-A)} people who are not in group A. Of these, $${B}-${both}=${B-both}$ chose B. The answer is $${n-A}-${B-both}=${b*d}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-standardise-opposite-scales", "unknown": "standardise-opposite-scales", "representation": "table", "syllabus": ["4.12"], "levels": [3], "skills": ["SL4.12.z-score", "SL4.12.compare-z"], "format": "value", "calculator": false, "title": "Compare two results using z-scores", "source": "aa-sl-2025-nov-tz3-p2-q06.b", build({rng}) {
const a=rng.int(28,65),b=rng.int(60,92),s=rng.pick([4,8,12]),t=rng.pick([8,12,16]),
  f=rng.pick([.25,.5,.75]),g=rng.pick([.25,.5,.75]),x=a-s*f,y=b+t*g;
const table=tb(["Event","Result of the athlete","Mean","Standard deviation"],[["Time",N(x),N(a),N(s)],["Score",N(y),N(b),N(t)]]);
return Q({a,b,s,t,x,y},"An athlete takes part in two events. In the first event the result is a time, and a lower time is better. In the second event the result is a score, and a higher score is better. The table shows the results of the athlete and the mean and standard deviation of all the results in each event.",[
 P("Find the $z$-score of the time.",2,ans.dec(-f),[`Subtract the mean then divide by the standard deviation to get ${N(-f)}.`]),
 P("Find the $z$-score of the score.",2,ans.dec(g),[`Subtract the mean then divide by the standard deviation to get ${N(g)}.`]),
 P("Which result is better, compared with the other results in its event?",2,((o,i)=>ans.pick(o[i],o.filter((_,j)=>j!==i)))([{text:"They are equally good.",value:"equal"},{text:"The time, because it is a greater number of standard deviations better than the mean.",value:"time"},{text:"The score, because it is a greater number of standard deviations better than the mean.",value:"score"}],f===g?0:f>g?1:2),["A time below the mean is good, so its negative $z$-score shows a good result. Compare the sizes of the two $z$-scores without their signs."])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-hl", "type": "t4-scale-bayes-reverse-mixture", "unknown": "bayes-reverse-mixture", "representation": "equation", "syllabus": ["4.13"], "levels": [3], "skills": ["AHL4.13.total-probability", "AHL4.13.bayes-formula"], "format": "value", "calculator": false, "title": "Find an unknown probability and use Bayes’ theorem", "source": "aa-hl-2023-may-tz1-p2-q07.b", build({rng}) {
const d=20,a=rng.int(3,7),b=rng.int(10,18),p=rng.int(2,8),mixed=a*p+b*(10-p);
return Q({d,a,b,p,mixed},`A parcel is sent by company A or by company B. The probability that it is delayed is ${F(a,d)} with company A and ${F(b,d)} with company B. The probability that a parcel chosen at random is delayed is ${F(mixed,d*10)}.`,[
 P("Find the probability that a parcel is sent by company A. Give an exact answer.",3,ans.frac(p,10),[`Let $w$ be the probability that a parcel is sent by company A. Solve $\\dfrac{${a}}{${d}}w+\\dfrac{${b}}{${d}}(1-w)=${frac(mixed,d*10)}$ to get $${frac(p,10)}$.`]),
 P("Given that a parcel is delayed, find the probability that it was sent by company A.",3,ans.frac(a*p,mixed),[`The probability that a parcel is sent by company A and is delayed is $${frac(a*p,10*d)}$. Divide this by the probability of a delay, obtaining $${frac(a*p,mixed)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-hl", "type": "t4-scale-pdf-triangular-median", "unknown": "pdf-triangular-median", "representation": "equation", "syllabus": ["4.14", "5.11"], "levels": [5], "skills": ["AHL4.14.pdf-normalise", "AHL4.14.pdf-probability", "AHL4.14.median-mode", "AHL4.14.linear-transformation", "SL5.11.evaluate-definite"], "format": "value", "calculator": true, "title": "Find the median of a continuous random variable", "source": "aa-hl-2025-may-tz2-p2-q11.d", build({rng}) {
const s=rng.int(3,14),h=rng.int(3,22),k=2/(s*s),bound=s/2;
return Q({s,h},`A continuous random variable $X$ has probability density function $f(x)=kx$ for $0\\le x\\le ${s}$, and $f(x)=0$ otherwise, where $k$ is a constant. Let $Y = ${h} + 2X$.`,[
 P("Use a definite integral to find the exact value of $k$.",2,ans.frac(2,s*s),[`The total probability is $\\int_{0}^{${s}}kx\\,\\mathrm{d}x=\\dfrac{${s*s}k}{2}=1$, so $k=${frac(2,s*s)}$.`]),
 P(`Find the exact value of $\\mathrm{P}(X\\le ${num(bound)})$.`,2,ans.frac(1,4),["The area is a triangle with half the base and half the height of the whole triangle, giving probability $\\dfrac{1}{4}$."]),
 P("Find the median of $X$. Give your answer to three significant figures.",2,ans.sf(s/Math.sqrt(2)),[`A median $m$ divides the area in half, so $\\left(\\dfrac{m}{${s}}\\right)^{2}=\\dfrac{1}{2}$ and $m\\approx${sf(s/Math.sqrt(2))}$.`]),
 P("Find the median of $Y$. Give your answer to three significant figures.",2,ans.sf(h+Math.SQRT2*s),[`$Y$ increases as $X$ increases, so substitute the unrounded median of $X$ into $${h}+2X$. This gives $${sf(h+Math.SQRT2*s)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "ai-sl", "type": "t4-scale-rank-correct-swapped-orders", "unknown": "rank-correct-swapped-orders", "representation": "table", "syllabus": ["4.10"], "levels": [4], "skills": ["AI-SL4.10.rank-data", "AI-SL4.10.calculate-rs", "AI-SL4.10.interpret-rs"], "format": "value", "calculator": true, "title": "Find a rank correlation coefficient before and after a change", "source": "ai-sl-2025-may-tz2-p1-q10.b", build({rng}) {
const n=rng.pick([6,7,8]),A=Array.from({length:n},(_,i)=>i+1);
let B,u,v,before,after,D,D2;
do {
 B=rng.shuffle(A.slice());u=rng.int(0,n-2);v=rng.int(u+1,n-1);D=A.reduce((s,x,i)=>s+(x-B[i])**2,0);
 before=1-6*D/(n*(n*n-1));D2=D-(A[u]-B[u])**2-(A[v]-B[v])**2+(A[u]-B[v])**2+(A[v]-B[u])**2;
 after=1-6*D2/(n*(n*n-1));
}while(Math.abs(before)<.03||Math.abs(after)<.03||Math.abs(before)>.97||Math.abs(after)>.97||(Math.abs(before-Number(before.toPrecision(2)))<1e-9&&Math.abs(after-Number(after.toPrecision(2)))<1e-9));
const table=tb(["Competitor","Rank from judge A","Rank from judge B"],A.map((x,i)=>[String.fromCharCode(65+i),N(x),N(B[i])]));
return Q({A,B,u,v},`Two judges rank the competitors in a contest. The table shows the ranks. Judge B later exchanges the ranks of competitors ${String.fromCharCode(65+u)} and ${String.fromCharCode(65+v)}.`,[
 P("Find Spearman's rank correlation coefficient for the ranks in the table.",3,ans.sf(before),[`For the original ranks, $\\sum d^{2}=${D}$. Substitution in the formula for Spearman's rank correlation coefficient gives $${sf(before)}$.`]),
 P("Find Spearman's rank correlation coefficient after judge B exchanges the two ranks.",3,ans.sf(after),[`Only two of the differences change. Find them again to get $\\sum d^{2}=${D2}$ and $r_{s}\\approx${sf(after)}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "ai-sl", "type": "t4-scale-chi-decision-changed-level", "unknown": "chi-decision-changed-level", "representation": "table", "syllabus": ["4.11"], "levels": [4], "skills": ["AI-SL4.11.expected-frequencies", "AI-SL4.11.degrees-of-freedom", "AI-SL4.11.conclusion"], "format": "value", "calculator": true, "title": "Compare a p-value with two significance levels", "source": "ai-sl-2026-may-tz3-p1-q03.c", build({rng}) {
const labels=rng.pick([["Early","Late"],["Early","On time","Late"],["Early","On time","Late","Very late"]]);
const A=labels.map(()=>rng.int(12,26)), B=labels.map(()=>rng.int(12,26));
const total=row=>row.reduce((x,y)=>x+y,0), n=total(A)+total(B), e=total(A)*(A[0]+B[0])/n, df=labels.length-1;
const region=rng.int(0,2), p=(region===0?rng.int(2,8):region===1?rng.int(12,48):rng.int(55,95))/1000;
const table=tb(["Route",...labels],[["North",...A.map(N)],["South",...B.map(N)]]);
const decisions=["Reject $\\mathrm{H}_{0}$ at both significance levels.","Do not reject $\\mathrm{H}_{0}$ at the lower level; reject it at the higher level.","Do not reject $\\mathrm{H}_{0}$ at either significance level."];
const comparisons=["The p-value is less than both significance levels.","The p-value is between the two significance levels.","The p-value is greater than both significance levels."];
return Q({A,B,n,p},`The table shows the results of a survey of buses on two routes. A $\\chi^{2}$ test is used, where $\\mathrm{H}_{0}$ is that arrival time is independent of route. A second survey is then carried out, and the test for its results gives a p-value of ${N(p)}.`,[
 P("For the first survey, find the expected frequency of early buses on the North route.",2,ans.sf(e),[`Multiply the North and Early totals and divide by the total ${N(n)}. The expected frequency is $${sf(e)}$.`]),
 P("Write down the number of degrees of freedom for the first survey.",1,ans.int(df),[`Multiply $(2-1)$ by $(${labels.length}-1)$ to obtain $${df}$.`]),
 P("For the second survey, what are the decisions at the $1\\%$ and $5\\%$ significance levels?",3,ans.pick({text:decisions[region],value:region},[0,1,2].filter(i=>i!==region).map(i=>({text:decisions[i],value:i})).concat({text:"Reject $\\mathrm{H}_{0}$ at the lower level; do not reject it at the higher level.",value:3,why:"A p-value less than $0.01$ is also less than $0.05$."})),[comparisons[region],"Compare the p-value for the second survey with $0.01$ and with $0.05$."])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-merge-tail-df-cost", "unknown": "merge-tail-df-cost", "representation": "table", "syllabus": ["4.12"], "levels": [3], "skills": ["AI-AHL4.12.combine-categories", "AI-AHL4.12.reduce-df"], "format": "value", "calculator": false, "title": "Combine categories and find the degrees of freedom", "source": "ai-hl-2024-nov-tz0-p3-q02.d(ii)", build({rng}) {
const n=rng.int(5,8),p=rng.int(0,2),d=rng.int(2,4),e=rng.int(3,4),largest=Array.from({length:n-2},()=>rng.int(9,28));
const tail=d+e, freq=[...largest,d,e], w=n-1;
const table=tb(["Category","Expected frequency"],freq.map((v,i)=>[N(i+1),N(v)]));
return Q({n,p,d,e,largest},`The table shows the expected frequencies for a $\\chi^{2}$ goodness of fit test. ${p===0?"No parameters of the distribution were":p===1?"One parameter of the distribution was":"Two parameters of the distribution were"} estimated from the sample. The last two categories are combined so that every expected frequency is at least ${N(5)}.`,[
 P("Find the expected frequency of the combined category.",2,ans.int(tail),[`Add the last two expected frequencies: $${d}+${e}=${tail}$.`]),
 P("Write down the number of categories after they are combined.",1,ans.int(w),[`Combining two categories reduces the number of categories by one, giving ${N(w)}.`]),
 P("Find the number of degrees of freedom for the test.",2,ans.int(w-p-1),[`Subtract $1$ for the fixed total and ${N(p)} for the parameters estimated. This leaves ${N(w-p-1)} degrees of freedom.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-residual-score-model-switch", "unknown": "residual-score-model-switch", "representation": "table", "syllabus": ["4.13"], "levels": [4], "skills": ["AI-AHL4.13.ssres", "AI-AHL4.13.compare-models"], "format": "value", "calculator": true, "title": "Choose the better model by squared residuals", "source": "ai-hl-2025-may-tz3-p3-q02.e", build({rng}) {
const shift=rng.int(3,15),w=rng.int(5,18)/10,z=rng.int(4,13)/10;
const y=[shift,shift+2,shift+6],close=[shift+w,shift+2-w,shift+6+z],far=[shift-2*w,shift+2+z,shift+6+2*z],[a,b]=rng.bool()?[close,far]:[far,close],X=a===close?"A":"B",Y=a===close?"B":"A";
const E=(p)=>p.reduce((s,v,i)=>s+(y[i]-v)**2,0),ea=E(a),eb=E(b);
const table=tb(["Observed","Model A prediction","Model B prediction"],y.map((x,i)=>[N(x),N(a[i]),N(b[i])]));
return Q({y,a,b},"Two models are used to predict the same three observed values. The table shows the observed values and the predictions.",[
 P("Calculate the sum of the squares of the residuals for model A.",2,ans.sf(ea),[`Square each observed-minus-predicted value and sum. The result is $${sf(ea)}$.`]),
 P("Calculate the sum of the squares of the residuals for model B.",2,ans.sf(eb),[`Repeat with the model B predictions. The result is $${sf(eb)}$.`]),
 P("Which model is a better fit for these observed values?",2,ans.pick({text:"Model "+X+", because its sum of squared residuals is lower",value:X},[{text:"Model "+Y+", because its sum of squared residuals is higher",value:"higher",why:"Smaller residuals mean a closer fit."},{text:"Model "+Y+", because its sum of squared residuals is lower",value:Y,why:"Compare the two sums again."},{text:"Neither, because no residual is zero",value:"neither",why:"A model can fit better without passing through any point."}]),["The model with the smaller sum is the better fit for these data. This does not prove that it is better for other data."])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-unbias-and-rescale", "unknown": "unbias-and-rescale", "representation": "words", "syllabus": ["4.14"], "levels": [3], "skills": ["AI-AHL4.14.unbiased-variance", "AI-AHL4.14.linear-transformation"], "format": "value", "calculator": false, "title": "Find an unbiased estimate of a variance and rescale it", "source": "ai-hl-2026-may-tz2-p3-q02.e", build({rng}) {
const n=rng.pick([5,7,9,11,13,15]),m=rng.int(2,13),v=(n-1)*m,k=rng.pick([2,3,4]);
return Q({n,v,k},`A random sample of ${N(n)} measurements has variance ${N(v)}. This is the sum of the squared deviations from the mean divided by ${N(n)}.`,[
 P("Find the sum of the squared deviations from the mean.",1,ans.int(n*v),[`Reverse the original division: $${n}\\times${v}=${n*v}$.`]),
 P("Find an unbiased estimate of the population variance.",2,ans.int(n*m),[`Divide the same sum by $n-1$, giving ${N(n*m)}.`]),
 P(`Every measurement is multiplied by ${N(k)}. Find an unbiased estimate of the population variance of the new measurements.`,2,ans.int(k*k*n*m),[`Multiplying the measurements by ${N(k)} multiplies the variance by $${k}^{2}$. The estimate is ${N(k*k*n*m)}.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-sample-mean-backsolve-n", "unknown": "sample-mean-backsolve-n", "representation": "equation", "syllabus": ["4.15"], "levels": [3], "skills": ["AI-AHL4.15.sample-mean", "AI-AHL4.15.central-limit-theorem"], "format": "value", "calculator": false, "title": "Find a sample size from the standard deviation of the sample mean", "source": "ai-hl-2026-may-tz1-p2-q06.e", build({rng}) {
const mu=rng.int(28,79),s=rng.pick([3,4,5,6,7,8]),q=rng.pick([2,3,4]),sigma=s*q,n=s*s;
return Q({mu,s,sigma,q,n},`A normal population has mean ${N(mu)} and standard deviation ${N(sigma)}. A random sample of size $n$ is taken. The standard deviation of the sample mean is ${N(q)}.`,[
 P("Find the value of $n$.",2,ans.int(n),[`Set $\\dfrac{${sigma}}{\\sqrt{n}}=${q}$. Squaring the ratio gives $n=${n}$.`]),
 P("Write down the mean of the distribution of the sample mean.",1,ans.int(mu),[`The mean of the sample mean equals the population mean, ${N(mu)}.`]),
 P("The sample size is multiplied by $4$. Find the exact value of the new standard deviation of the sample mean.",2,ans.frac(q,2),[`Multiplying the sample size by $4$ halves the standard deviation, because $\\sqrt{4}=2$. The answer is $${frac(q,2)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-confidence-interval-deconstruct", "unknown": "confidence-interval-deconstruct", "representation": "equation", "syllabus": ["4.16"], "levels": [3], "skills": ["AI-AHL4.16.find-interval", "AI-AHL4.16.interpret-interval"], "format": "value", "calculator": false, "title": "Find the sample mean and margin of error from a confidence interval", "source": "ai-hl-2025-may-tz2-p1-q06.c", build({rng}) {
const m=rng.int(22,70),r=rng.int(2,8),test=m+rng.int(-12,12);
return Q({m,r,test},`A sample from a normal population is used to find a confidence interval for the population mean. The interval is $[${m-r},\\,${m+r}]$. A report claims that the population mean is ${N(test)}.`,[
 P("Find the sample mean.",2,ans.int(m),[`The sample mean is the midpoint of the interval, ${N(m)}.`]),
 P("Find the margin of error.",2,ans.int(r),[`The margin of error is half the width of the interval, ${N(r)}.`]),
 P("What does the interval show about the claimed mean?",1,((o,i)=>ans.pick(o[i],[o[1-i],o[2],o[3]]))([{text:"It is inside the interval, so the sample does not contradict the claim.",value:"inside"},{text:"It is outside the interval, so the sample does not support the claim.",value:"outside"},{text:"It is inside the interval, so it is certainly the true mean.",value:"certain",why:"An interval never proves that one value is the mean."},{text:"It is not the midpoint of the interval, so it is impossible.",value:"midpoint",why:"The population mean need not be the midpoint of the interval."}],Math.abs(test-m)>r?1:0),["Compare the claimed mean with both ends of the interval. A confidence interval does not prove the exact value of a population mean."])
]);
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-poisson-change-rate-and-mix", "unknown": "poisson-change-rate-and-mix", "representation": "words", "syllabus": ["4.17"], "levels": [4], "skills": ["AI-AHL4.17.rescale-mean", "AI-AHL4.17.sum-of-poissons", "AI-AHL4.17.poisson-probability"], "format": "value", "calculator": true, "title": "Add two independent Poisson variables", "source": "ai-hl-2026-may-tz2-p2-q05.c", build({rng}) {
const a=rng.int(14,37)/10,b=rng.int(10,27)/10,t=rng.pick([2,3]),j=rng.int(3,6),la=a*t,lb=b,lam=la+lb,
  exact=pp(lam,j),zero=Math.exp(-lam),atleast=1-zero;
return Q({a,b,t,j},`The numbers of cars that pass two cameras are independent and follow Poisson distributions. Camera A records a mean of ${N(a)} cars per hour and is used for ${N(t)} hours. Camera B records a mean of ${N(b)} cars per hour and is used for one hour. Let $T$ be the total number of cars recorded by the two cameras.`,[
 P("Find the mean of $T$.",2,ans.sf(lam),[`Multiply the first mean by ${N(t)}, then add the two means: $${sf(lam)}$.`]),
 P(`Find $\\mathrm{P}(T=${j})$.`,2,ans.sf(exact),[`The sum of independent Poisson variables is a Poisson variable. Use the mean from part (a). The probability is $${sf(exact)}$.`]),
 P("Find the probability that at least one car is recorded.",2,ans.sf(atleast),[`Subtract $\\mathrm{P}(T=0)$ from one to get $${sf(atleast)}$.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-critical-region-from-tail-table", "unknown": "critical-region-from-tail-table", "representation": "table", "syllabus": ["4.18"], "levels": [3], "skills": ["AI-AHL4.18.critical-region", "AI-AHL4.18.error-probability"], "format": "value", "calculator": false, "title": "Find a critical region from a table of probabilities", "source": "ai-hl-2024-may-tz1-p3-q01.f", build({rng}) {
const n=rng.pick([8,10,12,14]),p=rng.pick([.2,.25,.3,.35,.4,.45]),level=.05;
let k=1;while(bc(n,p,k,n)>level)k++;
const old=fix(bc(n,p,k-1,n),4),good=fix(bc(n,p,k,n),4),next=fix(bc(n,p,k+1,n),4);
return Q({n,p,k},`In a hypothesis test, $\\mathrm{H}_{0}$ is rejected when $X\\ge c$, where $X$ is a count and $c$ is a constant. The significance level is $5\\%$. The table shows probabilities, correct to four decimal places, calculated when $\\mathrm{H}_{0}$ is true.`,[
 P("Find the least value of $c$ for which the probability of a Type I error is at most $5\\%$.",2,ans.int(k),[`The least value of $c$ in the table with probability at most $0.05$ is ${N(k)}.`]),
 P("Write down the probability of a Type I error for this value of $c$.",2,ans.dec(good),[`A Type I error is rejecting $\\mathrm{H}_{0}$ when it is true. Its probability is $\\mathrm{P}(X\\ge ${k})=${num(good)}$ from the table.`]),
 P(`What is the decision if the observed value of $X$ is ${N(k-1)}?`,1,ans.pick({text:"Do not reject $\\mathrm{H}_{0}$",value:"keep"},[{text:"Reject $\\mathrm{H}_{0}$",value:"reject",why:"This value is not in the critical region."},{text:"Conclude that $\\mathrm{H}_{0}$ is certainly true",value:"certain",why:"A test never proves that $\\mathrm{H}_{0}$ is true."}]),["The observed value is less than $c$, so it is not in the critical region."])
],{table:tb(["$c$","$\\mathrm{P}(X\\ge c)$"],[[N(k-1),N(old)],[N(k),N(good)],[N(k+1),N(next)]])});
  }}]);
  E.registerAll({ }, [{"home": "ai-hl", "type": "t4-scale-markov-two-step-bridge", "unknown": "markov-two-step-bridge", "representation": "table", "syllabus": ["4.19"], "levels": [4], "skills": ["AI-AHL4.19.n-step", "AI-AHL4.19.sequence-probability"], "format": "value", "calculator": true, "title": "Find two-step probabilities in a Markov chain", "source": "ai-hl-2025-may-tz2-p2-q07.b", build({rng}) {
const a=rng.int(34,77)/100,b=rng.int(17,58)/100;
const stay=a*a,returning=(1-a)*b,end=stay+returning,cond=returning/end;
const table=tb(["Current location","Next location East","Next location West"],[["East",N(a),N(fix(1-a))],["West",N(b),N(fix(1-b))]]);
return Q({a,b},"A shuttle bus moves between two stations, East and West. The table shows the probability of its next location for each current location. The bus starts at East.",[
 P("Find the probability that the bus is at East after the first step and also after the second step.",2,ans.sf(stay),[`Multiply the East-to-East probability by itself, giving $${sf(stay)}$.`]),
 P("Find the probability that the bus is at East after two steps.",2,ans.sf(end),[`Add the probabilities of the two paths that end at East. The sum is $${sf(end)}$.`]),
 P("Given that the bus is at East after two steps, find the probability that it was at West after the first step.",2,ans.sf(cond),[`Divide the probability of the East-West-East path by the total probability of ending at East: $${sf(cond)}$.`])
],{table});
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-median-append-extreme", "unknown": "median-append-extreme", "representation": "terms", "syllabus": ["4.3"], "levels": [1], "skills": ["SL4.3.mean-median-mode"], "format": "value", "calculator": false, "title": "Find the median before and after a value is added", "source": "aa-sl-2026-may-tz2-p2-q01.b", build({rng}) {
const a=rng.int(8,27),b=a+rng.int(2,8),c=b+rng.int(1,10),d=c+rng.int(1,7),e=d+rng.int(1,10),f=e+rng.int(20,45);
const data=[a,b,c,d,e],m=(c+d)/2;
return Q({data,f},`A data set is $${data.join(",\\ ")}$. The value ${N(f)} is then added to the data set.`,[
 P("Find the original median.",1,ans.int(c),[`The third value is the middle value, ${N(c)}.`]),
 P("Find the new median.",1,ans.dec(m),[`There are now six values, so the median is the mean of the two middle values, ${N(c)} and ${N(d)}. This gives ${N(m)}.`])
]);
  }}]);
  E.registerAll({ }, [{"home": "aa-sl", "type": "t4-scale-normal-conditional-visual", "unknown": "normal-conditional-visual", "representation": "graph", "syllabus": ["4.9"], "levels": [2], "skills": ["SL4.9.normal-probability", "SL4.9.central-interval", "SL4.9.symmetry-probability"], "format": "mcq", "calculator": false, "title": "Find the probability of a shaded part of a normal curve", "source": "aa-sl-2025-nov-tz1-p2-q02.b", build({rng}) {
const c=rng.int(30,60),s=rng.pick([2,3,4]),l=c-4*s,r=c+4*s,a=c+s,b=c-s;
const ys=Array.from({length:161},(_,i)=>{const u=l+(r-l)*i/160;return [u,Math.exp(-(((u-c)/s)**2)/2)/(s*Math.sqrt(2*Math.PI))];});
const g=(u,v)=>({graph:{x:[l,r],y:[0,.48/s],xStep:s,yStep:1,
  functions:[{fn:{type:"pwl",points:ys}}],regions:[{fn:0,x:[u,v]}],yLabel:" ",alt:"A normal curve with an interval shaded"},value:[u,v]});
const k=rng.int(12,43)/100;
const choice=(u,v,why)=>({text:`$${u}<X<${v}$`,value:[u,v],why});
return Q({c,s,a,b,k},`The normal random variable $X$ has mean ${N(c)}, and $\\mathrm{P}(${b}<X<${a})=${num(k)}$. The graph shows the distribution of $X$ with one part shaded.`,[
 P("Which inequality describes the shaded part of the graph?",2,ans.choice(rng,choice(b,c),[
  choice(c,a,"The shaded part is to the left of the mean."),
  choice(b,a,"The shaded part stops at the mean."),
  choice(l,b,"The tail of the curve is not shaded.")
 ]),[`The shaded part starts at $${b}$ and stops at the mean, $${c}$.`]),
 P("Find the probability of the shaded part.",2,ans.dec(fix(k/2)),[`The interval from $${b}$ to $${a}$ is symmetric about the mean, so the shaded part has half of its probability, ${N(fix(k/2))}.`])
],{graph:g(b,c).graph});
  }}]);
})(typeof globalThis==="undefined"?this:globalThis);
