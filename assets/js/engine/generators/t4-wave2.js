/* Topic 4, second original variety wave. Loaded by the native practice registry. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E,{num,frac,sf}=F,T=String.raw;
const N=x=>T`$${num(x)}$`,P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(params,stem,parts,table)=>({params,stem,parts,...(table?{table}:{})});
const table=(head,rows)=>({head,rows}),row=(...v)=>v.map(x=>typeof x==="number"?N(x):x);
const val=(text,value,why)=>({text,value,why});
const choice=(r,c,d)=>A.choice(r,c,d);
const rg=(slug,title,home,code,level,representation,skills,build,calculator=false,niceOk=false)=>E.register({type:"t4-wave2-"+slug,title,home,syllabus:[code],levels:[level],skills,unknown:"solve",representation,format:"value",source:"original-wave2",build,calculator,niceOk});
const S="aa-sl",I="ai-sl",H="ai-hl";
// Integrate the normal density's convergent power series; these generated z-scores are small.
function phi(z){
 let term=z,sum=term;
 for(let i=1;i<=40;i++){term*=-z*z*(2*i-1)/(2*i*(2*i+1));sum+=term;}
 return .5+sum/Math.sqrt(2*Math.PI);
}
rg("repair-disproportionate-sample","Estimate a total from two samples",S,"4.1",4,"table",["SL4.1.bias-reliability","SL4.1.stratified-numbers"],({rng:r})=>{
 const n1=r.int(12,21),n2=r.int(22,32),w1=r.int(6,10),w2=r.int(14,23),a=r.int(2,5),b=r.int(n2-7,n2-2),n=n1*w1+n2*w2,h=a*w1+b*w2;
 return Q({n1,n2,w1,w2,a,b}, "A company has two depots, A and B. A simple random sample of workers is taken at each depot to estimate the fraction of all the workers who cycle to work.",[
  P("Use the sample from each depot to estimate the total number of workers who cycle to work.",3,A.int(h),T`Each sampled worker represents $${w1}$ workers at A and $${w2}$ at B. Thus the estimated numbers of cyclists are $${a}\times${w1}$ and $${b}\times${w2}$. Their sum is $${h}$.`),
  P("Estimate the fraction of all the workers who cycle to work. Give an exact fraction.",2,A.frac(h,n),T`Divide the estimated total by the whole workforce, not by the sample size: $${frac(h,n)}$.`),
  P("The two samples are combined, and the fraction of cyclists in the combined sample is found. How does this compare with the answer to part (b)?",2,choice(r,val("It is smaller.","under"),[val("It is larger.","over"),val("It is the same.","same")]),"Depot B has the larger proportion of cyclists, but a smaller fraction of its workers were sampled. So the fraction in the combined sample is too low.")
 ],table(["Depot","Workforce","Sample size","Cyclists in sample"],[row("A",n1*w1,n1,a),row("B",n2*w2,n2,b)]));
},true,true);
rg("histogram-split-bins","Use a histogram to estimate a percentage and a percentile",S,"4.2",4,"table",["SL4.2.frequency-histogram","SL4.2.cumfreq-quartiles"],({rng:r})=>{
 const a=r.int(3,8)*2,b=r.int(4,11)*2,c=r.pick([5,6,7,8,9,10,11,12,13].filter(u=>u*2!==a))*2,d=r.int(2,5),e=r.int(5,8),f=r.int(2,6),x=a+b/2,n=a*d+b*e+c*f,at=a*d+b*e/2,rank=Math.ceil((100*at/n+100*(a*d+b*e)/n)/2),target=rank*n/100,l=a+(target-a*d)/e;
 return Q({a,b,c,d,e,f,x,rank},"The table gives the frequency density for each class of a histogram. Assume that the observations in each class are evenly spread.",[
  P(T`Estimate the percentage of observations below $${x}$.`,3,A.sf(100*at/n),T`The first bar contributes $${a*d}$ observations, and half the middle bar contributes $${b*e/2}$. Divide $${at}$ by the full area $${n}$ and multiply by $100$: approximately $${sf(100*at/n)}\%$.`),
  P(T`Estimate the value below which $${rank}\%$ of the observations lie.`,3,A.sf(l),T`The target cumulative count is $${num(target)}$, inside the middle class. The first bar accounts for $${a*d}$; at density $${e}$ the additional width is $\dfrac{${num(target)}-${a*d}}{${e}}$. Add $${a}$ to obtain $${sf(l)}$.`)
 ],table(["Class interval","Frequency density"],[[T`$0\leq x<${a}$`,N(d)],[T`$${a}\leq x<${a+b}$`,N(e)],[T`$${a+b}\leq x<${a+b+c}$`,N(f)]]));
},true);
rg("conditional-removal-reversal","Find probabilities after a bead is removed",S,"4.6",4,"words",["SL4.6.tree","SL4.6.conditional-diagram"],({rng:r})=>{
 const a=r.int(4,10),b=r.int(3,10),d=a+b,w=(d-1)*(d-2),rr=(a-1)*(a-2),rb=a*(a-1),total=a*rr+b*rb,den=d*w;
 return Q({a,b},T`A pouch starts with $${a}$ amber beads and $${b}$ blue beads. One bead is taken at random and hidden, so its colour is not seen. Two more beads are then taken at random from the pouch, without replacement.`,[
  P("Find the probability that both of these two beads are amber. Give an exact fraction.",4,A.frac(total,den),T`If amber was hidden, the conditional probability is $${frac(rr,w)}$; if blue was hidden, it is $${frac(rb,w)}$. Weight these by $${frac(a,d)}$ and $${frac(b,d)}$ to get $${frac(total,den)}$.`),
  P("Given that both of these two beads are amber, find the probability that the hidden bead is blue. Give an exact fraction.",3,A.frac(b*rb,total),T`Divide the probability that the hidden bead is blue and the next two are amber by the answer to part (a). This gives $${frac(b*rb,total)}$.`)
 ]);
},true,true);
rg("capped-payout-expectation","Compare expected costs with and without a waiver",S,"4.7",4,"table",["SL4.7.table-probabilities","SL4.7.expected-value","SL4.7.fair-game"],({rng:r})=>{
 const d=r.int(19,28),a=r.int(3,6),b=r.int(3,6),c=r.int(2,5),w=d-a-b-c,m=r.int(3,7),j=r.int(2,5),u=m+j+r.int(4,8),cap=m+r.int(1,j-1);
 const fee=r.int(1,2),free=a*m+b*(m+j)+c*u,limited=(a*m+(b+c)*cap)+d*fee;
 return Q({d,a,b,c,m,j,u,cap,fee},"A customer who hires a bicycle must pay for any damage to it. The table shows the probability distribution of the damage cost, in points. The customer can choose to buy a waiver. A customer with a waiver pays a fixed fee, plus the damage cost up to a maximum amount.",[
  P(T`Find the exact expected cost, in points, without the waiver.`,2,A.frac(free,d),T`Multiply each damage cost by its probability and add: $${frac(free,d)}$.`),
  P(T`The fee for the waiver is $${fee}$ ${fee===1?"point":"points"}, and the customer with a waiver pays at most $${cap}$ points for damage. Find the exact expected total cost, in points, with the waiver.`,3,A.frac(limited,d),T`Use the damage cost when it is less than $${cap}$, and use $${cap}$ for both higher costs, then add the fee for every outcome: $${frac(limited,d)}$.`),
  P("Find the probability that, for one hire, the total cost is lower with the waiver than without it. Give an exact fraction.",2,A.frac((m+j>cap+fee?b:0)+c,d),T`For each row, compare the cost without the waiver and the total cost with the waiver. Add the probabilities of the rows where the cost with the waiver is lower. This gives $${frac((m+j>cap+fee?b:0)+c,d)}$.`)
 ],table(["Damage cost","Probability"],[[N(0),T`$${frac(w,d)}$`],[N(m),T`$${frac(a,d)}$`],[N(m+j),T`$${frac(b,d)}$`],[N(u),T`$${frac(c,d)}$`]]));
},true,true);
function ranks(xs){
 const sorted=xs.slice().sort((a,b)=>a-b);
 return xs.map(x=>(sorted.indexOf(x)+sorted.lastIndexOf(x)+2)/2);
}
function correlation(x,y){
 const avg=a=>a.reduce((s,b)=>s+b,0)/a.length;
 const u=avg(x),v=avg(y);
 return x.reduce((s,a,i)=>s+(a-u)*(y[i]-v),0)/Math.sqrt(x.reduce((s,a)=>s+(a-u)**2,0)*y.reduce((s,a)=>s+(a-v)**2,0));
}
rg("spearman-transform-one-score","Changes to readings and Spearman's rank correlation coefficient",I,"4.10",3,"table",["AI-SL4.10.rank-data","AI-SL4.10.calculate-rs","AI-SL4.10.compare-with-r"],({rng:r})=>{
 const o=r.int(7,35),d=r.int(2,7),p=r.int(8,29),e=r.int(2,6),ord=r.pick([[0,1,1,3,4,5],[0,2,2,1,4,5],[0,1,1,4,3,5],[1,2,2,0,4,5]]),x=ord.map((_,i)=>o+d*i),y=ord.map(v=>p+e*v),a=r.int(2,4),b=r.int(1,8),y2=y.slice(),i=r.pick([1,2]),h=r.int(1,3);
 y2[i]=p+(5+h)*e;
 const u=Number(correlation(ranks(x),ranks(y)).toFixed(3)),old=ranks(y),next=ranks(y2),other=i===1?2:1;
 return Q({x,y,a,b,i,newY:y2[i]},T`Two devices, X and Y, measured the same six samples. For each device, the readings are ranked from smallest (rank $1$) to largest, and equal readings are given the mean of their ranks. Spearman's rank correlation coefficient is $${num(u)}$, correct to three decimal places.`,[
  P(T`All the readings $y$ from device Y are changed to new units using $y' = ${a}y+${b}$. Write down Spearman's rank correlation coefficient for the new readings, correct to three decimal places.`,2,A.dec(u),"The conversion is strictly increasing. The order of readings and all ties stay the same, so the coefficient does not change."),
  P(T`The change of units is not used. Instead, the Y reading of sample $${i+1}$ in the table is corrected to $${y2[i]}$. Find the increase in the Y rank of this sample. Give an exact value.`,2,A.frac(2*(next[i]-old[i]),2),T`The corrected reading becomes the largest, breaking the tie. Its rank moves from $${num(old[i])}$ to $${next[i]}$.`),
  P(T`Find the new Y rank of sample $${other+1}$.`,1,A.int(next[other]),T`Only one of the two equal readings has changed. Rank the readings again to obtain rank $${next[other]}$.`)
 ],table(["Sample","Device X","Device Y"],x.map((u,j)=>row(j+1,u,y[j]))));
});
rg("test-observed-direction","Find a one-tailed p-value from a two-tailed p-value",I,"4.11",3,"words",["AI-SL4.11.hypotheses","AI-SL4.11.two-sample-t-test","AI-SL4.11.conclusion"],({rng:r})=>{
 const a=r.int(28,76)/10,d=r.int(5,23)/10,s=r.pick([-1,1]),two=r.pick([r.int(32,99),r.int(101,179)])/1000,l=r.pick([1,5,10]),high=a+s*d,one=Number((s>0?two/2:1-two/2).toFixed(4)),reject=one<l/100;
 return Q({a,high,two,l},T`Before collecting any data, a team decides to test whether coating A gives a higher population mean output than coating B. The independent samples satisfy the conditions for a pooled two-sample $t$-test. The sample means are $${num(high)}$ for A and $${num(a)}$ for B. By mistake, the team uses a two-tailed test, which gives a $p$-value of exactly $${num(two)}$.`,[
  P("Find the exact $p$-value for the one-tailed test that the team planned.",3,A.dec(one),T`The two-tailed $p$-value includes both tails equally. The sample mean for A is ${s>0?"higher":"lower"} than the sample mean for B, which ${s>0?"agrees":"does not agree"} with the alternative hypothesis. ${s>0?"Halve the $p$-value.":"Subtract half the $p$-value from $1$."} This gives $${num(one)}$.`),
  P(T`Which conclusion is correct at the $${l}\%$ significance level?`,2,choice(r,reject?val("There is evidence that coating A gives a higher population mean output.","reject"):val("There is insufficient evidence that coating A gives a higher population mean output.","retain"),[reject?val("There is insufficient evidence that coating A gives a higher population mean output.","retain"):val("There is evidence that coating A gives a higher population mean output.","reject"),val("The two population means have been shown to be equal.","equal")]),T`Compare the one-tailed $p$-value with $${num(l/100)}$. ${reject?"There is sufficient evidence for a higher population mean.":"There is not sufficient evidence for a higher population mean. This does not show that the means are equal."}`)
 ]);
},false);
rg("test-retest-versus-calibration","Decide whether a sensor is reliable and valid",H,"4.12",3,"table",["AI-AHL4.12.reliability","AI-AHL4.12.validity"],({rng:r})=>{
 const a=r.int(21,45),d=r.int(4,8),e=r.int(7,12),b=r.int(3,9),k=r.pick([-1,1]),j=r.int(0,1);
 const ref=[a,a+d,a+d+e],one=ref.map(v=>v+k*b),two=one.map((v,i)=>v+(i===j?1:0));
 return Q({ref,one,two},"A new sensor is tested twice on the same three standard masses, under the same conditions. The table shows the known reference value for each mass and the two readings from the sensor. The sensor will be used where its readings must be within one unit of the true value.",[
  P("For each mass, the error in the first run is the reading minus the reference value. Find the mean error in the first run.",2,A.int(k*b),T`The errors in the first run are all the same: the sensor reads $${b}$ units ${k>0?"too high":"too low"} for all three masses. The mean error is $${k*b}$.`),
  P("Which conclusion do these data support for this use of the sensor?",3,choice(r,val("Good test–retest reliability but poor agreement with the reference values.","reliable-only"),[val("Poor test–retest reliability but good agreement with the reference values.","valid-only"),val("Good test–retest reliability and good agreement with the reference values.","both"),val("Poor test–retest reliability and poor agreement with the reference values.","neither")]),"The two runs agree to within one unit, but all the readings are more than one unit from the reference values.")
 ],table(["Mass","Reference value","First run","Second run"],ref.map((x,i)=>row(i+1,x,one[i],two[i]))));
});
rg("held-out-residual-check","Compare two models using new data",H,"4.13",3,"table",["AI-AHL4.13.ssres","AI-AHL4.13.r-squared","AI-AHL4.13.compare-models"],({rng:r})=>{
 const scale=r.int(2,7),start=r.int(5,11),d=r.int(2,5),startY=r.int(25,45),rA=r.int(1,4),rB=r.int(5,8),side=r.pick([-1,1]),low=r.int(84,92),high=r.int(94,99),swap=r.bool(),[r1,r2]=swap?[high,low]:[low,high],X=swap?"B":"A",Y=swap?"A":"B";
 const observed=Array.from({length:3},(_,i)=>startY+scale*i*i),x=observed.map((_,i)=>start+d*i),better=observed.map((y,i)=>y+side*([1,rA,2][i])),worse=observed.map((y,i)=>y+side*([rB,4,5][i])),[pa,pb]=swap?[worse,better]:[better,worse];
 const ss=q=>observed.reduce((s,y,i)=>s+(y-q[i])**2,0);
 return Q({x,observed,pa,pb,r1,r2},T`${swap?"Cubic":"Quadratic"} model A and ${swap?"quadratic":"cubic"} model B were fitted to the same data. For these data, $R^2$ is $${num(r1/100)}$ for model A and $${num(r2/100)}$ for model B. The two models are then used to predict the values of three new observations, shown in the table. The better model for prediction is the one with the smaller sum of squared residuals for the new observations.`,[
  P("Find the sum of squared residuals for model A, using the new observations.",2,A.int(ss(pa)),T`Subtract each prediction from its observed value, square each residual, then sum: $${ss(pa)}$.`),
  P("Find the sum of squared residuals for model B, using the new observations.",2,A.int(ss(pb)),T`Use the predictions from model B in the same way. The sum is $${ss(pb)}$.`),
  P("Which model is better for prediction?",1,choice(r,val(`Model ${X}, because its sum of squared residuals for the new observations is smaller.`,X),[val(`Model ${Y}, because its value of $R^2$ is larger.`,Y),val("Neither, because the sums of squared residuals for the new observations are equal.","tie")]),"A larger value of $R^2$ for the original data does not mean that the predictions for new observations are better.")
 ],table(["Input","Observed","Model A prediction","Model B prediction"],x.map((u,i)=>row(u,observed[i],pa[i],pb[i]))));
});
rg("paired-independent-contrasts","Find the mean and variance of a linear combination",H,"4.14",2,"words",["AI-AHL4.14.linear-combination","AI-AHL4.14.linear-transformation"],({rng:r})=>{
 const a=r.int(10,18),b=r.int(3,9),sdA=r.int(2,6),sdB=r.int(1,5),k=r.int(2,4),c=r.int(3,8),m=a-k*b+c,v=sdA**2+(k*sdB)**2;
 return Q({a,b,sdA,sdB,k,c},T`The independent random variables $X$ and $Y$ have means $${a}$ and $${b}$, and standard deviations $${sdA}$ and $${sdB}$ respectively. The random variable $D$ is defined by $D=X-${k}Y+${c}$.`,[
  P(T`Find the expected value of $D$.`,2,A.int(m),T`Use linearity: $${a}-${k}(${b})+${c}=${m}$.`),
  P(T`Find the variance of $D$.`,2,A.int(v),T`Adding a constant does not change the variance. Since $X$ and $Y$ are independent, add the variances: $${sdA}^2+${k}^2(${sdB}^2)=${v}$.`)
 ]);
});
rg("two-normal-batches-disagree","Find the chance that one sample mean exceeds another",H,"4.15",4,"words",["AI-AHL4.15.normal-combination","AI-AHL4.15.sample-mean"],({rng:r})=>{
 const m=r.int(18,48),delta=r.int(2,7)/2,s=r.int(6,13),t=r.int(5,12),n=r.pick([4,9,16,25]),j=r.pick([9,16,25,36]),gap=r.int(1,4),v=s*s/n+t*t/j,z=(gap-delta)/Math.sqrt(v),p0=1-phi(z);
 return Q({m,delta,s,t,n,j,gap},T`Measurements from process A are normally distributed with mean $${num(m+delta)}$ and standard deviation $${s}$. Measurements from process B are normally distributed with mean $${m}$ and standard deviation $${t}$. Independent random samples of $${n}$ measurements from A and $${j}$ measurements from B are taken. Let $D$ be the mean of sample A minus the mean of sample B.`,[
  P(T`Find the standard deviation of $D$.`,2,A.sf(Math.sqrt(v)),T`The sample means are independent. The variance of their difference is the sum of their variances, giving standard deviation $\sqrt{\dfrac{${s}^2}{${n}}+\dfrac{${t}^2}{${j}}}\approx${sf(Math.sqrt(v))}$.`),
  P(T`Find $\mathrm{P}(D>${gap})$.`,3,A.sf(p0),T`$D$ is normally distributed with mean $${num(delta)}$ and the standard deviation from part (a). Find the upper-tail probability to obtain $${sf(p0)}$.`)
 ]);
},true);
rg("confidence-precision-tradeoff","Compare the widths of two confidence intervals",H,"4.16",3,"words",["AI-AHL4.16.find-interval","AI-AHL4.16.interval-conditions"],({rng:r})=>{
 const sigma=r.int(11,32),m=r.int(23,51),n=r.pick([25,36,49,64,81]),root=Math.sqrt(n),ci=r.pick([[90,165,95,196],[90,165,99,258],[95,196,99,258]]),[l,z1,h,z2]=ci;
 const boundary=sigma*z1/z2, candidate=Math.floor(boundary)+r.int(0,2),ok=candidate<=boundary;
 return Q({sigma,m,n,l,z1,h,z2,candidate},T`A random sample of size $${n}$ is taken from a normal population with standard deviation $${sigma}$. The sample mean is $${m}$. In this question, use the critical values $${num(z1/100)}$ for a $${l}\%$ confidence interval and $${num(z2/100)}$ for a $${h}\%$ confidence interval.`,[
  P(T`Find the exact margin of error for the $${l}\%$ confidence interval for the population mean.`,2,A.frac(z1*sigma,100*root),T`The standard error is $${frac(sigma,root)}$. Multiplying by the stated critical value gives margin $${frac(z1*sigma,100*root)}$.`),
  P(T`A new instrument is used, and the measurements are still normally distributed but with a different known standard deviation. The sample size is the same. Find the greatest standard deviation for which the new $${h}\%$ confidence interval is not wider than the original $${l}\%$ confidence interval. Give an exact fraction.`,3,A.frac(z1*sigma,z2),T`Match the two margins. Since the sample sizes cancel, the new standard deviation cannot exceed $${frac(z1*sigma,z2)}$.`),
  P(T`With another instrument, the standard deviation is $${candidate}$. Does this instrument satisfy the condition in part (b)?`,1,choice(r,ok?val("Yes.","yes"):val("No.","no"),[ok?val("No.","no"):val("Yes.","yes"),val("There is not enough information to decide.","unknown")]),T`Compare $${candidate}$ with the greatest value from part (b). ${ok?"It meets":"It exceeds"} the limit.`)
 ]);
});
rg("poisson-separate-windows","Find Poisson means for two recorders",H,"4.17",3,"words",["AI-AHL4.17.poisson-probability","AI-AHL4.17.rescale-mean","AI-AHL4.17.sum-of-poissons"],({rng:r})=>{
 const a=r.int(3,7),b=r.int(3,8),c=r.int(3,9),k=r.int(3,8),rate=k/4;
 const count=(label,total)=>val(T`$${num(total)}$: ${label}`,total);
 return Q({a,b,c,k},T`The number of events in any time interval has a Poisson distribution, with a mean of $${num(rate)}$ ${rate===1?"event":"events"} per minute. The numbers of events in intervals that do not overlap are independent. Recorder A runs from minute $0$ to minute $${a+b}$, and recorder B runs from minute $${a}$ to minute $${a+b+c}$. Each recorder records every event that happens while it is running.`,[
  P("Find the mean number of events that are recorded by both recorders.",2,A.frac(b*k,4),T`Both recorders are running for $${b}$ minutes. Multiply this time by the rate, giving $${frac(b*k,4)}$.`),
  P("Find the mean number of events that are recorded by at least one recorder.",2,A.frac((a+b+c)*k,4),T`At least one recorder is running for the whole $${a+b+c}$ minutes. Multiplying by the rate gives $${frac((a+b+c)*k,4)}$.`),
  P("Which Poisson mean should be used to find the probability that no events are recorded by either recorder?",2,choice(r,count("the mean for the time when at least one recorder is running",(a+b+c)*rate),[count("the mean for the time when both recorders are running",b*rate),count("the sum of the means for the two recorders",(a+2*b+c)*rate)]),"No events are recorded only if no events happen while at least one recorder is running. Do not count the time when both are running twice.")
 ]);
});
rg("markov-recover-transition","Find an unknown transition probability",H,"4.19",3,"words",["AI-AHL4.19.transition-matrix","AI-AHL4.19.n-step"],({rng:r})=>{
 const x=r.int(2,8),y=r.pick([2,3,4,5,6,7,8].filter(v=>v!==x)),a=r.int(1,6),b=r.int(1,6),p=x/10,q=y/10,f=p*p+(1-p)*q;
 return Q({x,y,a,b},T`A Markov chain has two states, A and B. The transition probabilities are the same at every step. For a chain that starts in state A, the probability of being in state A is $${num(p)}$ after one step and $${num(Number(f.toFixed(2)))}$ after two steps.`,[
  P("Find the probability of moving from state B to state A in one step.",3,A.dec(q),T`The two paths A→A→A and A→B→A add to $${num(Number(f.toFixed(2)))}$. Set $${num(p)}^2+(1-${num(p)})q=${num(Number(f.toFixed(2)))}$, giving $q=${num(q)}$.`),
  P(T`For another chain with the same transition probabilities, the initial probabilities of states A and B are in the ratio $${a}:${b}$. Find the exact probability of being in state A after one step.`,2,A.frac(a*x+b*y,10*(a+b)),T`Weight the two one-step probabilities by their initial state probabilities, giving $${frac(a*x+b*y,10*(a+b))}$.`)
 ]);
});
})(typeof globalThis==="undefined"?this:globalThis);
