/* Original Wave 6 Topic 4: instrument design, comparison and probability structures. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E,{num,frac,sf}=F,T=String.raw;
const H="ai-hl",I="ai-sl",S="aa-sl";
const sum=x=>x.reduce((a,b)=>a+b,0),seq=n=>Array.from({length:n},(_,i)=>i),label=i=>String.fromCharCode(65+i);
const N=x=>T`$${num(x)}$`,r2=x=>Math.round(100*x)/100;
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const C=(r,k,o)=>{const all=o.map(([value,text])=>({value,text}));return A.choice(r,all.find(x=>x.value===k),all.filter(x=>x.value!==k));};
const Q=(params,stem,parts,head,rows)=>({params,stem,parts,...(head?{table:{head,rows:rows.map(z=>z.map(x=>typeof x==="number"?N(x):x))}}:{})});
const reg=(slug,title,home,code,level,representation,skills,build,calculator=false)=>E.register({type:"w6-statistics-"+slug,title,home,syllabus:[code],levels:[level],skills,unknown:"solve",representation,format:"value",source:"original-wave6",build,calculator});
const ph=z=>{
 let term=z,v=z;
 for(let n=1;n<=200;n++){term*=z*z/(2*n+1);v+=term;if(Math.abs(term)<1e-18)break;}
 return .5+v*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
};
const upperChi3=x=>2*(1-ph(Math.sqrt(x)))+Math.sqrt(2*x/Math.PI)*Math.exp(-x/2);
const bin=(n,p,k)=>{let x=(1-p)**n;for(let i=1;i<=k;i++)x*=((n-i+1)/i)*p/(1-p);return x;};

reg("validation-across-operating-ranges","Compare methods of measurement for reliability and validity",H,"4.12",4,"table",["AI-AHL4.12.design-collection","AI-AHL4.12.reliability","AI-AHL4.12.validity"],({rng:r})=>{
 const limit=r.int(3,8),rep=r.int(86,91),d=()=>r.int(1,3),rOK=()=>rep+d(),rFail=()=>rep-d(),near=()=>limit-r.int(0,2),bad=()=>limit+d();
 const confusion=r.bool(),extra=r.bool(),rows=r.shuffle([
  {kind:"both",low:rOK(),high:rOK(),errL:near(),errH:near()},
  {kind:"stable",low:rOK(),high:rOK(),errL:confusion?near():bad(),errH:confusion?bad():near()},
  {kind:"agreement",low:confusion?rFail():rOK(),high:confusion?rOK():rFail(),errL:near(),errH:near()},
  {kind:"fail",low:extra?rOK():rFail(),high:rOK(),errL:bad(),errH:bad()}
 ]);
 const pass=rows.findIndex(z=>z.kind==="both"),stable=rows.findIndex(z=>z.kind==="stable");
 const errors=r.shuffle([-r.int(1,5),-r.int(2,5),-r.int(2,6),0,r.int(2,5),r.int(1,4),r.int(2,6)]),rmse=Math.sqrt(sum(errors.map(x=>x*x))/errors.length);
 return Q({limit,rep,rows,errors},T`A workshop compares four methods of measuring the tension in belts. Each method is used twice on the same belts, for low tension and for high tension. The table shows the correlation coefficient $r$ between the first and second measurements (test-retest), and the largest absolute error compared with a reference instrument. A method is accepted only if both correlation coefficients are at least $${num(rep/100)}$ and both largest errors are at most $${limit}\,\mathrm{N}$.`,[
  P(T`In a separate test of an instrument, the seven errors $e_i$, in newtons, are $${errors.map(num).join(",\\ ")}$. Find the root mean square error, $\sqrt{\dfrac{\sum e_i^2}{7}}$, to three significant figures.`,2,A.sf(rmse),T`Square the errors before finding the mean, because positive and negative errors could cancel. The result is $\sqrt{\dfrac{${sum(errors.map(x=>x*x))}}{7}}\approx${sf(rmse)}\,\mathrm{N}$.`),
  P("Which method is accepted?",2,C(r,label(pass),rows.map((_,i)=>[label(i),"Method "+label(i)+"."])),T`Only method $${label(pass)}$ satisfies all four conditions. Check both the correlation and the error for low and for high tension.`),
  P(T`Which statement about method $${label(stable)}$ is correct?`,1,C(r,"stable",[["stable","It satisfies the condition for the correlation but not the condition for the errors."],["valid","It satisfies the condition for the errors but not the condition for the correlation."],["skip","It satisfies the condition for the correlation, so the errors do not need to be checked."]]),"A high correlation shows that the method is reliable. It does not show that the measurements are close to those of the reference instrument, so the method may not be valid."),
  P("One of the methods is adjusted. Which test is best for checking that the adjusted method gives values close to those of the reference instrument?",2,C(r,"hold",[["hold","Use new belts with low and high tension, and compare the measurements with those of the reference instrument."],["reuse","Use only the belts that were used to make the adjustment."],["repeat","Use the adjusted method twice, without the reference instrument."],["one","Test only the tension range in which the original method was better."]]),"New belts are needed so that the method is not tested on the same data that were used to adjust it. Both tension ranges and the reference instrument are also needed.")
 ],["Method","Low tension","High tension"],rows.map((z,i)=>["Method "+label(i),T`Low: $r=${num(z.low/100)}$, max error $${z.errL}\,\mathrm{N}$`,T`High: $r=${num(z.high/100)}$, max error $${z.errH}\,\mathrm{N}$`]));
},true);

reg("sample-size-before-merging","Combine categories and find the smallest sample size",H,"4.12",4,"table",["AI-AHL4.12.combine-categories","AI-AHL4.12.reduce-df","AI-SL4.11.expected-frequencies"],({rng:r})=>{
 const a=r.int(2,5),z=a+r.int(1,2),b=r.int(12,17),c=r.int(13,19),e=r.int(18,24),d=100-a-b-c-e-z,w=[a,b,c,d,e,z];
 const variants=[
  {id:"none",weights:w},{id:"left",weights:[a+b,c,d,e,z]},{id:"right",weights:[a,b,c,d,e+z]},{id:"both",weights:[a+b,c,d,e+z]}
 ];
 const minimum=x=>Math.min(...x.weights),needed=x=>Math.floor(500/minimum(x))+1;
 const known=variants[3],fit=variants[1];
 const n=needed(known),expected=known.weights.map(v=>v*n/100),observed=expected.map(Math.floor),
 order=seq(4).sort((i,j)=>(expected[j]-observed[j])-(expected[i]-observed[i]));
 for(let i=0;i<n-sum(expected.map(Math.floor));i++)observed[order[i]]++;
 const statOf=()=>sum(observed.map((v,i)=>(v-expected[i])**2/expected[i]));
 if(r.bool()){
  const target=r.int(0,3),limit=r.int(850,1050)/100;
  for(let i=0;i<n&&statOf()<limit;i++){
   const donors=seq(4).filter(j=>j!==target&&observed[j]>0);
   const donor=donors[r.int(0,donors.length-1)];
   observed[target]++;observed[donor]--;
  }
 }else{
  const i=r.int(0,3),j=(i+r.int(1,3))%4;observed[i]--;observed[j]++;
 }
 const stat=r2(statOf()),p=upperChi3(stat),decision=p<.05?"reject":"retain";
 const choices=[["none","Do not combine any categories."],["left","Combine only the two lowest categories."],["right","Combine only the two highest categories."],["both","Combine both pairs."]];
 return Q({w,stat,observed},T`A manufacturer plans a chi-squared goodness of fit test. The table shows the expected percentage in each of six ordered categories. Before the data are collected, the two lowest categories can be combined, the two highest can be combined, both pairs can be combined, or no categories are combined. The test must have at least $3$ degrees of freedom, and every expected frequency must be greater than $5$. The percentages in the table are used to find the sample size for two plans, F and E.`,[
  P("In plan F, no parameters are estimated from the data. Which choice gives the smallest possible sample size?",1,C(r,"both",choices),"No parameters are estimated, so four categories give three degrees of freedom. Combining both pairs makes the smallest percentage as large as possible."),
  P("Find the smallest possible sample size for plan F.",1,A.int(needed(known)),T`The smallest percentage after combining is $${minimum(known)}\%$. Solve $n\times${frac(minimum(known),100)}>5$ and take the smallest integer that satisfies this inequality.`),
  P("In plan E, one parameter is estimated from the data. Which choice gives the smallest possible sample size?",1,C(r,"left",choices),T`With $k$ categories there are now $k-2$ degrees of freedom, so at least five categories are needed. The lowest category has the smallest percentage, so combine the two lowest categories.`),
  P("Find the smallest possible sample size for plan E.",1,A.int(needed(fit)),T`The highest category now has the smallest percentage, $${minimum(fit)}\%$. Solve $n\times${frac(minimum(fit),100)}>5$.`),
  P(T`The manufacturer uses plan F with this smallest sample size and obtains $\chi^2_{\mathrm{calc}}=${num(stat)}$. Find the $p$-value, to three significant figures.`,2,A.sf(p),T`Plan F has four categories and no estimated parameters, so there are three degrees of freedom. Evaluate $\mathrm{P}(\chi^2_3\geq${num(stat)})\approx${sf(p)}$.`),
  P(T`It is claimed that the percentages in the table are correct. State the conclusion of the test at the $5\%$ significance level.`,1,C(r,decision,[["reject","There is sufficient evidence that the percentages are not correct."],["retain","There is insufficient evidence that the percentages are not correct."],["prove","The test proves that the percentages are exactly correct."]]),T`Compare $p$ with $0.05$. Here $p${p<.05?"<":">"}0.05$, so ${p<.05?"reject":"do not reject"} the claim.`)
 ],["Category (low to high)","Expected percentage"],w.map((v,i)=>[label(i),v]));
},true);

reg("normal-paired-difference","Combine distinct independent normal measurements into a difference",H,"4.15",2,"words",["AI-AHL4.15.normal-combination"],({rng:r})=>{
 const b=r.int(44,70),d=r.int(4,12),k=r.int(1,4),a=b+d,offset=r.pick([-8,-6,-4,-2,2,4,6,8]),m=d+offset*k;
 const probability=1-ph(offset/5);
 return Q({a,b,k,m},T`The masses of two parcels, $X$ kg and $Y$ kg, are independent and normally distributed. $X$ has mean $${a}$ and standard deviation $${3*k}$, and $Y$ has mean $${b}$ and standard deviation $${4*k}$. Let $D=X-Y$.`,[
  P("Find the mean of $D$.",1,A.int(d),T`Subtract the means: $${a}-${b}=${d}$.`),
  P("Find the standard deviation of $D$.",1,A.int(5*k),T`$X$ and $Y$ are independent, so the variances are added, even for a difference: $\sqrt{${3*k}^2+${4*k}^2}=${5*k}$.`),
  P(T`Find $\mathrm{P}(D>${num(m)})$ to three significant figures.`,2,A.sf(probability),T`The standardised value is $z=${num(offset/5)}$. Use the upper tail of the normal distribution, giving $\mathrm{P}(D>${num(m)})\approx${sf(probability)}$.`)
 ]);
},true);

reg("confidence-label-recovery","Recover confidence levels from two intervals from the same sample",H,"4.16",2,"table",["AI-AHL4.16.interpret-interval"],({rng:r})=>{
 const mu=r.int(40,80)/2,se=r.int(9,27)/10,sw=r.bool(),a=r2(se*1.7530503557),b=r2(se*2.946712883);
 const wide=sw?"A":"B",narrow=sw?"B":"A",claim=r2(mu+r.pick([-1,1])*(a+b)/2);
 const rows=(sw?[b,a]:[a,b]).map((v,i)=>[label(i),r2(mu-v),r2(mu+v)]);
 return Q({rows,claim},T`Two confidence intervals, A and B, for a population mean time, in seconds, are calculated from the same sample using the $t$-distribution. One is a $90\%$ confidence interval and the other is a $99\%$ confidence interval.`,[
  P(T`Which is the $99\%$ confidence interval?`,1,C(r,wide,[["A","Interval A."],["B","Interval B."],["unknown","This cannot be decided from the intervals."]]),T`For the same sample, a higher confidence level gives a wider interval. Interval $${wide}$ is wider.`),
  P(T`It is claimed that the population mean is $${num(claim)}$ seconds. Which of the intervals contain this value?`,1,C(r,wide,[["A","Only interval A."],["B","Only interval B."],["both","Both."],["neither","Neither."]]),T`The stated value is outside $${narrow}$ but inside $${wide}$. This compares the value with the endpoints. It does not give the probability that the claim is true.`),
  P("Find the sample mean, in seconds.",1,A.dec(mu),"Both intervals are symmetric about the sample mean, so it is the midpoint of each interval.")
 ],["Interval","Values (s)"],rows.map(([id,l,u])=>["Interval "+id,T`$[${num(l)},\ ${num(u)}]$`]));
});

reg("recover-prediction-from-mean-point","Recover a missing coefficient before predicting with the regression of x on y",S,"4.10",2,"words",["SL4.10.mean-point-intersection","SL4.10.predict-x"],({rng:r})=>{
 const xbar=r.int(22,60),ybar=10*r.int(4,9)+5*r.int(0,1),slope=r.int(2,7)/10,d=r.pick([-8,-7,-6,6,7,8]),y=ybar+d;
 const intercept=r2(xbar-slope*ybar),pred=r2(xbar+slope*d);
 return Q({xbar,ybar,slope,y},T`The setting $x$ of a dial and the output $y$ of a machine are recorded several times. The means are $\bar{x}=${xbar}$ and $\bar{y}=${ybar}$. The regression line of $x$ on $y$ is $x=${num(slope)}y+b$, where $b$ is a constant. The value $y=${y}$ is within the range of the data.`,[
  P("Find the value of $b$.",2,A.dec(intercept),T`The regression line passes through the mean point. Substitute $x=${xbar}$ and $y=${ybar}$, giving $b=${num(intercept)}$.`),
  P(T`Use the regression line to predict the value of $x$ when $y=${y}$. Give the exact value.`,1,A.dec(pred),T`Substitute $y=${y}$ in the equation of the line. This gives $x=${num(pred)}$.`)
 ]);
});

reg("independence-through-complement","Use split conditional probabilities to test independence and recover a joint probability",S,"4.11",2,"table",["SL4.11.test-independence","SL4.11.multiplication-rule"],({rng:r})=>{
 const n=r.int(3,7),u=r.int(6,13),v=r.bool()?u:u+r.pick([-3,-2,2,3]);
 return Q({n,u,v},T`Some of the devices in a laboratory receive a software update, and then all the devices are tested. A device is chosen at random. Let $A$ be the event that it passes the test and $B$ be the event that it received the update. The table gives some probabilities.`,[
  P("Are $A$ and $B$ independent?",1,C(r,u===v?"yes":"no",[["yes","Yes."],["no","No."],["unknown","Not enough information."]]),T`Compare $\mathrm{P}(A\mid B)$ and $\mathrm{P}(A\mid B')$. The events are independent only if these are equal.`),
  P(T`Find the exact value of $\mathrm{P}(A\cap B')$.`,1,A.frac((10-n)*v,200),T`Multiply $\mathrm{P}(B')$ by $\mathrm{P}(A\mid B')$: $${frac(10-n,10)}\times${frac(v,20)}=${frac((10-n)*v,200)}$.`),
  P(T`Find the exact value of $\mathrm{P}(A)$.`,2,A.frac(n*u+(10-n)*v,200),T`Add $\mathrm{P}(A\cap B)$ and $\mathrm{P}(A\cap B')$: $${frac(n*u,200)}+${frac((10-n)*v,200)}=${frac(n*u+(10-n)*v,200)}$.`)
 ],["Update","Probabilities"],[["Received",T`$\mathrm{P}(B)=${frac(n,10)}$, $\mathrm{P}(A\mid B)=${frac(u,20)}$`],["Not received",T`$\mathrm{P}(B')=${frac(10-n,10)}$, $\mathrm{P}(A\mid B')=${frac(v,20)}$`]]);
});

reg("match-standard-score-across-scales","Compare scores from two normal distributions",S,"4.12",2,"table",["SL4.12.standardise"],({rng:r})=>{
 const m2=r.int(42,75),m1=m2+r.int(30,46),s1=2*r.int(2,6),s2=2*r.int(2,6),
 z1=r.pick([-1,-.5,0,.5]),z2=r.pick([1,1.5]),x1=m1+s1*z1,x2=m2+s2*z2,answer=m2+s2*z1;
 return Q({m1,m2,s1,s2,x1,x2},T`Two groups of students took different versions, A and B, of a test. The scores on each version are normally distributed. The table shows the mean and the standard deviation (SD) for each version, and the score of one student on each version.`,[
  P("Find the standardised value ($z$-score) of the score on version A.",1,A.dec(z1),T`Subtract the group mean, then divide by its standard deviation: $z_A=\dfrac{${x1}-${m1}}{${s1}}=${num(z1)}$.`),
  P("Which of the two scores is at the higher percentile for its version?",1,C(r,"B",[["A","The score on version A."],["B","The score on version B."],["same","They are at the same percentile."]]),T`For B, $z_B=\dfrac{${x2}-${m2}}{${s2}}=${num(z2)}$. This is greater than $z_A$, even though the score on version B is lower.`),
  P("Find the score on version B that is at the same percentile as the given score on version A.",1,A.int(answer),T`Keep $z_A$ and use the mean and standard deviation of version B: $x_B=${m2}+${s2}\times(${num(z1)})=${answer}$.`)
 ],["Version","Model and score"],[["Version A",T`Mean $${m1}$, SD $${s1}$, score $${x1}$`],["Version B",T`Mean $${m2}$, SD $${s2}$, score $${x2}$`]]);
});

reg("cap-and-coalesce-distribution","Find the distribution and mean when sales have a maximum",S,"4.7",2,"table",["SL4.7.build-distribution","SL4.7.expected-value"],({rng:r})=>{
 const c=r.int(6,12),x=[c-r.int(4,5),c-r.int(1,3),c,c+r.int(2,4),c+r.int(5,8)];
 const a=r.int(3,6),b=r.int(4,8),d=r.int(3,7),e=r.int(3,6),w=[a,b,d,e,32-a-b-d-e],m=sum(x.map((v,i)=>Math.min(c,v)*w[i]));
 return Q({x,w,c},T`The table shows the probability distribution of $X$, the number of components that customers want to buy from a store in one day. The store can sell at most $${c}$ components in a day. The number of components sold is $Y$, so $Y=X$ if $X\leq${c}$ and $Y=${c}$ if $X>${c}$.`,[
  P(T`Find the exact value of $\mathrm{P}(Y=${c})$.`,1,A.frac(sum(w.slice(2)),32),T`If $X\geq${c}$, then $Y=${c}$. Add the three probabilities for these values of $X$.`),
  P("Find the exact expected number of components sold per day.",2,A.frac(m,32),T`The possible values of $Y$ are $${x[0]},\ ${x[1]},\ ${c}$. Multiply each value by its probability, using the answer to part (a) for $${c}$, and add. The expected value is $${frac(m,32)}$.`)
 ],["$x$","$\\mathrm{P}(X=x)$"],x.map((v,i)=>[v,T`$${frac(w[i],32)}$`]));
});

reg("binomial-complement-counter","Find a binomial probability given numbers of failures",S,"4.8",2,"words",["SL4.8.identify","SL4.8.cumulative-probability"],({rng:r})=>{
 const n=r.int(9,16),s=r.int(6,16),p=s/20,a=r.int(2,n-5),b=a+r.int(2,4),lo=n-b+1,hi=n-a;
 const prob=sum(seq(hi-lo+1).map(i=>bin(n,p,lo+i)));
 return Q({n,s,a,b},T`A sample of $${n}$ devices is tested. Each device passes the test with probability $${num(p)}$, independently of the others. Let $X$ be the number of devices that pass. Let $E$ be the event that at least $${a}$ but fewer than $${b}$ devices fail.`,[
  P(T`The event $E$ can be written as $L\leq X\leq U$, where $L$ and $U$ are integers. Find the value of $L$.`,1,A.int(lo),T`Failures equal $${n}-X$. Fewer than $${b}$ failures means at most $${b-1}$ failures, so $L=${n}-(${b-1})=${lo}$.`),
  P("Find the value of $U$.",1,A.int(hi),T`At least $${a}$ failures means at most $${hi}$ passes.`),
  P("Find $\\mathrm{P}(E)$, to three significant figures.",2,A.sf(prob),T`Use $X\sim\mathrm{B}(${n},${num(p)})$ and subtract $\mathrm{P}(X\leq${lo-1})$ from $\mathrm{P}(X\leq${hi})$. This gives $${sf(prob)}$.`)
 ]);
},true);

reg("rank-swap-local-audit","Correct Spearman's rank correlation coefficient",I,"4.10",2,"table",["AI-SL4.10.rank-data","AI-SL4.10.calculate-rs"],({rng:r})=>{
 const n=r.int(5,8),a=r.shuffle(seq(n).map(i=>i+1)),b=r.shuffle(seq(n).map(i=>i+1)),i=r.int(0,n-1),j=(i+r.int(1,n-1))%n;
 const d2=z=>sum(a.map((v,k)=>(v-z[k])**2)),old=d2(b),newB=b.slice();[newB[i],newB[j]]=[newB[j],newB[i]];
 const d=d2(newB),den=n*(n*n-1),numerator=den-6*d;
 return Q({a,b,i,j,old},T`Two judges ranked the same $${n}$ entries in a competition. There were no equal ranks. In a report, Judge B's ranks for entries $${label(i)}$ and $${label(j)}$ were interchanged by mistake. The table shows the ranks in the report for these two entries only. Using the ranks in the report for all the entries, $\sum d_i^2=${old}$, where $d_i$ is the difference between the two ranks of an entry. When there are no equal ranks, Spearman's rank correlation coefficient is $r_s=1-\dfrac{6\sum d_i^2}{n(n^2-1)}$.`,[
  P("Find the correct value of $\\sum d_i^2$.",2,A.int(d),T`Subtract the two squared differences for the ranks in the report from $${old}$. Then interchange the two ranks of Judge B and add the new squared differences. The other entries do not change. The correct sum is $${d}$.`),
  P("Find the exact correct value of $r_s$.",1,A.frac(numerator,den),T`Substitute $\sum d_i^2=${d}$ and $n=${n}$ into the given formula: $r_s=${frac(numerator,den)}$.`)
 ],["Entry","Ranks in the report"],[i,j].map(k=>["Entry "+label(k),T`A: $${a[k]}$; B: $${b[k]}$`]));
});

reg("chi-square-equal-residuals","Compare contributions to a chi-squared statistic",I,"4.11",2,"table",["AI-SL4.11.expected-frequencies","AI-SL4.11.chi-squared-independence"],({rng:r})=>{
 const a=r.int(12,22),b=a+r.int(5,12),c=r.int(14,25),d=r.pick([-1,1])*r.int(2,5),swap=r.bool(),a1=swap?b:a,b1=swap?a:b;
 const row=[a1+d,b1-d,c],second=[a1-d,b1+d,c];
 return Q({row,second},T`Each person in two groups of equal size chose one of three types of activity, A, B or C. The table shows the observed frequencies. In a chi-squared test for independence, a cell with observed frequency $O$ and expected frequency $E$ contributes $\dfrac{(O-E)^2}{E}$ to the chi-squared statistic.`,[
  P("Find the expected frequency for type A in the first group.",1,A.int(a1),"The two row totals are equal, so split the total for type A equally between them."),
  P("In the first group, which cell makes the larger contribution: type A or type B?",2,C(r,swap?"B":"A",[["A","The type A cell."],["B","The type B cell."],["same","They make equal contributions."]]),T`For both cells, $(O-E)^2=${d*d}$. Divide by the expected frequencies $${a1}$ and $${b1}$ respectively. The smaller expected frequency gives the larger contribution.`),
  P("Find the exact total contribution of the two type A cells.",1,A.frac(2*d*d,a1),T`The two type A cells have the same expected frequency and the same value of $(O-E)^2$. Their total contribution is $${frac(2*d*d,a1)}$.`)
 ],["Group","Observed frequencies"],[row,second].map((z,i)=>[T`Group $${i+1}$`,T`A: $${z[0]}$; B: $${z[1]}$; C: $${z[2]}$`]));
});

reg("poisson-zero-one-ratio","Find a Poisson mean and use it for a longer time",H,"4.17",2,"words",["AI-AHL4.17.find-parameter","AI-AHL4.17.rescale-mean","AI-AHL4.17.poisson-probability"],({rng:r})=>{
 const r4=r.int(3,13),lambda=r4/4,minutes=r.pick([10,12,15,20]),scale=r.int(2,3),t=minutes*scale,k=r.int(1,4),
 mu=scale*lambda,prob=Math.exp(-mu)*mu**k/seq(k).reduce((z,i)=>z*(i+1),1);
 return Q({r4,minutes,scale,k},T`Faults in a printer occur independently and at a constant mean rate. The number of faults, $X$, in $${minutes}$ minutes has a Poisson distribution, and $\mathrm{P}(X=1)=${num(lambda)}\,\mathrm{P}(X=0)$.`,[
  P(T`Find the mean number of faults in $${minutes}$ minutes.`,2,A.dec(lambda),T`For a Poisson mean $\lambda$, $\mathrm{P}(X=1)=\lambda \mathrm{e}^{-\lambda}$ and $\mathrm{P}(X=0)=\mathrm{e}^{-\lambda}$. Their ratio is exactly $\lambda$.`),
  P(T`Find the probability of exactly $${k}$ faults in $${t}$ minutes, to three significant figures.`,2,A.sf(prob),T`Multiply the mean by $${scale}$ for the longer interval, then use $\mathrm{Po}(${num(mu)})$ at $${k}$. The probability is approximately $${sf(prob)}$.`)
 ]);
},true);

})(globalThis);
