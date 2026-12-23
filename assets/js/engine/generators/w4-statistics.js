/* Original native statistics and probability, Wave 4. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E,{num,frac,sf}=F,T=String.raw;
const N=x=>T`$${num(x)}$`,P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(params,stem,parts,table)=>({params,stem:stem+(parts.some(p=>p.answer.sigfigs&&!p.answer.exact)?" Give answers that are not exact to $3$ significant figures. Use unrounded values in later parts.":""),parts,...(table?{table}:{})});
const table=(head,rows)=>({head,rows:rows.map(r=>r.map(v=>typeof v==="number"?N(v):v))});
const V=(text,value)=>({text,value});
const largeFraction=(n,d)=>{
 const q=F.rat.Q(n,d);
 return A.frac(q.n,q.d,{display:T`$\dfrac{${num(q.n)}}{${num(q.d)}}$`});
};
const C=(r,k,v)=>A.choice(r,v.find(x=>x.value===k),v.filter(x=>x.value!==k));
const reg=(slug,title,code,level,rep,skills,build,calculator=false,niceOk=false)=>E.register({type:"w4-statistics-"+slug,title,home:"aa-sl",syllabus:Array.isArray(code)?code:[code],...(level===5?{notFor:["ai-sl","ai-hl"]}:{}),levels:[level],skills,unknown:"solve",representation:rep,format:"value",source:"original-wave4",build,calculator,niceOk});
const cdf=z=>{
 if(z===0)return .5;
 if(z>8)return 1;
 if(z< -8)return 0;
 const size=160,step=z/size,f=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
 let sum=f(0)+f(z);
 for(let i=1;i<size;i++)sum+=(i%2?4:2)*f(i*step);
 return .5+step*sum/3;
};
const inv=p=>{let lo=-6,hi=6;for(let i=0;i<54;i++){const m=(lo+hi)/2;if(cdf(m)<p)lo=m;else hi=m;}return (lo+hi)/2;};
reg("uniform-numbered-window","Adjust a uniform sample space when a series of tickets is withdrawn","4.5",3,"words",["SL4.5.equally-likely","SL4.5.expected-occurrences","SL4.5.complement"],({rng:r})=>{
 const size=r.int(54,98),a=r.int(11,24),b=a+r.int(9,20),d=r.int(3,7),m=r.int(4,11),eligible=size-b+a-1;
 const hit=Math.floor(size/d)-Math.floor(b/d)+Math.floor((a-1)/d),total=m*eligible;
 return Q({size,a,b,d,m},T`Tickets are numbered from $1$ to $${size}$. The tickets numbered from $${a}$ to $${b}$ inclusive are removed. A machine chooses one of the remaining tickets at random and then returns it before the next choice. A light flashes if the number on the ticket is a multiple of $${d}$.`,[
  P("Find the number of remaining tickets.",1,A.int(eligible),T`The removed interval contains $${b}-${a}+1$ tickets. Subtract this from $${size}$.`),
  P("Find the exact probability that the light flashes on one choice.",2,A.frac(hit,eligible),T`Count the multiples of $${d}$ before and after the removed tickets. There are $${Math.floor((a-1)/d)}$ and $${Math.floor(size/d)-Math.floor(b/d)}$ respectively, so the probability is $${frac(hit,eligible)}$.`),
  P(T`The machine makes $${total}$ choices. Find the expected number of choices for which the light does not flash.`,2,A.int(m*(eligible-hit)),T`Subtract the probability in (b) from one and multiply by $${total}$. The result is $${m*(eligible-hit)}$.`)
 ]);
});
reg("empirical-reroute-cap","Use relative frequencies to plan tests on two machines","4.5",4,"table",["SL4.5.relative-frequency","SL4.5.expected-occurrences"],({rng:r})=>{
 const s=r.int(7,14),t=r.int(9,15),lo=r.int(3,6),hi=lo+r.int(4,10),base=r.int(185,275),cap=r.int(21,48),delta=(hi-lo)/20,min=r.int(5,cap-3),
  target=Number((base*lo/20+delta*(min-.43)).toFixed(3)),initial=base*lo/20,max=initial+delta*cap;
 return Q({s,t,lo,hi,base,cap,target},T`A workshop tests parts on two machines, A and B. The table shows how many parts were tested on each machine in the past, and how many passed. For each machine, the relative frequency of a pass is used as the probability that a part passes. A new order has $${base}$ parts. At most $${cap}$ of these can be tested on machine B, and the rest are tested on machine A.`,[
  P("Find the expected number of parts that pass if all the parts are tested on machine A.",2,A.sf(initial),T`The probability of a pass on machine A is $${frac(lo,20)}$. The expected number is $${sf(initial)}$.`),
  P(T`The expected number of parts that pass must be at least $${num(target)}$. Find the smallest number of parts that must be tested on machine B.`,3,A.int(min),T`Moving one part from A to B increases its pass probability by $${num(delta)}$. With $x$ parts on machine B, the expected number is $${num(initial)}+${num(delta)}x$. Set this greater than or equal to $${num(target)}$, solve and round $x$ up to $${min}$. This is not more than $${cap}$.`),
  P("Find the greatest possible expected number of parts that pass.",2,A.sf(max),T`Machine B has the higher probability of a pass, so test the maximum of $${cap}$ parts on it. The expected number is $${sf(max)}$.`)
 ],table(["Machine","Parts tested","Parts that passed"],[["A",s*20,s*lo],["B",t*20,t*hi]]));
},true);
reg("percent-improvement-before-forecast","Revise an expected count after a relative change, not a percentage-point change","4.5",4,"table",["SL4.5.relative-frequency","SL4.5.expected-occurrences","SL4.5.complement"],({rng:r})=>{
 const weights=r.int(5,15),a=r.int(137,246),n=weights*1000,f=weights*a,d=r.int(11,27),c=r.int(400,650),k=r.int(1,19),original=a/1000,revised=original*(1+d/100),naive=original+d/100,round=naive*c-revised*c,req=revised*c+k,ps=a*(100+d),minTotal=c+Math.floor((k*100000+ps-1)/ps);
 return Q({weights,a,d,c,k},T`The table shows the number of bookings made with a theatre’s app, out of all its bookings. The proportion of bookings made with the app is expected to increase by $${d}\%$ of its present value. This new proportion is used as the probability that a booking is made with the app. The theatre expects $${c}$ bookings next week.`,[
  P("Find the new probability that a booking is not made with the app.",2,A.sf(1-revised),T`Multiply the present proportion by $${num(1+d/100)}$, then subtract the result from one: $${sf(1-revised)}$.`),
  P(T`A student makes a mistake and adds $${num(d/100)}$ to the present proportion instead of increasing it by $${d}\%$. Find how much greater the student’s expected number of app bookings for next week is than the correct expected number.`,3,A.sf(round),T`The student’s probability is $${num(naive)}$, the correct probability is $${num(revised)}$. Multiply their difference by $${c}$, giving $${sf(round)}$.`),
  P(T`The theatre wants the expected number of app bookings to be at least $${k}$ more than the correct expected number for next week. The new probability does not change. Find the smallest total number of bookings that is needed.`,2,A.int(minTotal),T`Divide $${num(req)}$ by the new probability. Round the total bookings up to $${minTotal}$.`)
 ],table(["Total number of bookings","Bookings made with the app"],[[n,f]]));
},true);
reg("reference-plus-signed-steps","Find a value a given number of standard deviations from the mean","4.12",0,"words",["SL4.12.standardise","SL4.12.z-score"],({rng:r})=>{
 const a=r.int(22,67),b=r.int(3,9),k=r.pick([-1,1])*r.int(2,5),x=a+b*k;
 return Q({a,b,k},T`A data set has mean $${a}$ and standard deviation $${b}$.`,[
  P(T`Find the data value that is $${Math.abs(k)}$ standard deviations ${k<0?"below":"above"} the mean.`,2,A.int(x),T`Calculate $${a}${k<0?"-":"+"}${Math.abs(k)}\times${b}=${x}$.`)
 ]);
});
reg("inverse-z-specification","Find a least accepted value from a z-score","4.12",2,"words",["SL4.12.z-score","SL4.12.standardise"],({rng:r})=>{
 const mean=r.int(40,94),sd=r.int(3,9)*2,z=-r.int(2,5)/2,cut=mean+sd*z,delta=r.int(-5,5),obs=cut+delta;
 return Q({mean,sd,z,obs},T`The lengths of metal rods, in millimetres, have mean $${mean}$ and standard deviation $${sd}$. A rod is accepted if the $z$-score of its length is at least $${num(z)}$.`,[
  P("Find the least length that is accepted, in millimetres.",2,A.int(cut),T`Reverse the standardisation: $x=${mean}+(${num(z)})(${sd})=${cut}$.`),
  P(T`A rod has length $${obs}$ millimetres. Is it accepted?`,1,C(r,delta>=0?"yes":"no",[V("Yes: its length is not below the least accepted length.","yes"),V("No: its length is below the least accepted length.","no"),V("It cannot be decided without knowing a probability.","unknown")]),T`Its length is ${delta>0?"greater than":delta===0?"equal to":"less than"} $${cut}$ millimetres. A length of exactly $${cut}$ millimetres is accepted.`)
 ]);
});
reg("pair-of-z-stamps","Find a mean and standard deviation from two z-scores","4.12",3,"table",["SL4.12.z-score","SL4.12.unknown-mean-and-sd","SL4.12.standardise"],({rng:r})=>{
 const mu=r.int(41,82),u=r.int(3,9),v=-r.int(2,6),w=r.int(2,6),k=r.int(-4,4),x=mu+u*v,y=mu+u*w;
 return Q({mu,u,v,w,k},T`The table shows two values from the same data set and their $z$-scores. The mean and the standard deviation of the data set are unknown.`,[
  P("Find the standard deviation.",2,A.int(u),T`The difference between the values is $${y-x}$ and the difference between the $z$-scores is $${w-v}$. Divide to find that the standard deviation is $${u}$.`),
  P("Find the mean.",2,A.int(mu),T`Use $x=\mu+\sigma z$ with either value to obtain $\mu=${mu}$.`),
  P(T`Find the value that has a $z$-score of $${k}$.`,1,A.int(mu+u*k),T`Use the mean and the standard deviation: $${mu}+(${u})(${k})=${mu+u*k}$.`)
 ],table(["Data value","$x$","$z$-score"],[["First",x,v],["Second",y,w]]));
});
reg("equal-percentile-window","Match percentiles in two normal distributions","4.12",3,"table",["SL4.12.compare-z","SL4.12.standardise"],({rng:r})=>{
 const a=r.int(48,79),b=r.int(102,145),s=r.int(2,7)*2,t=r.int(3,9)*2,z0=-r.int(1,4)/2,z1=r.int(1,5)/2,
  lo=a+s*z0,hi=a+s*z1,b0=b+t*z0,b1=b+t*z1,probe=r.pick([b0-r.int(1,4),b1+r.int(1,4),r.int(b0,b1)]);
 return Q({a,b,s,t,z0,z1,probe},T`The masses, in grams, of the items made by factory A and by factory B are normally distributed. The table shows the mean and the standard deviation for each factory. Factory A accepts items with masses in the interval $[${lo},${hi}]$. Factory B chooses its interval so that its lower and upper limits are at the same percentiles of its distribution as the limits of factory A.`,[
  P("Find the lower limit for factory B, in grams.",2,A.int(b0),T`The lower limit for A has $z=${num(z0)}$. The same value of $z$ for B gives $${b}+${t}(${num(z0)})=${b0}$.`),
  P("Find the upper limit for factory B, in grams.",2,A.int(b1),T`The upper limit for A has $z=${num(z1)}$. For B this is $${b1}$.`),
  P(T`An item from factory B has a mass of $${probe}$ grams. Where is this mass in relation to the interval for factory B?`,1,C(r,probe<b0?"low":probe>b1?"high":"inside",[V("Below the interval.","low"),V("Inside the interval.","inside"),V("Above the interval.","high")]),"Compare the mass with the two limits for factory B.")
 ],table(["Factory","Mean (g)","Standard deviation (g)"],[["A",a,s],["B",b,t]]));
});
reg("same-mean-binomial-risk","Compare the probabilities of no successes for two teams","4.8",2,"words",["SL4.8.mean-variance","SL4.8.exact-probability","SL4.8.binomial-in-context"],({rng:r})=>{
 const n=r.int(2,4),a=r.pick([1,2,3]),d=r.pick([4,5]),flip=r.int(0,1),strong={n,d,p:a},weak={n:2*n,d:2*d,p:a},u=flip?strong:weak,v=flip?weak:strong;
 return Q({n,a,d,flip},T`Two teams take shots in a game. All the shots are independent. Team A takes $${u.n}$ shots, and each shot is successful with probability $${frac(u.p,u.d)}$. Team B takes $${v.n}$ shots, and each shot is successful with probability $${frac(v.p,v.d)}$.`,[
  P("The expected number of successful shots is the same for both teams. Find its exact value.",1,A.frac(n*a,d),T`For each team, the number of shots multiplied by the probability of success is $${frac(n*a,d)}$.`),
  P("Find the exact probability that team A has no successful shots.",2,largeFraction((u.d-u.p)**u.n,u.d**u.n),T`All the shots taken by team A must fail. The shots are independent, so the probability is $\left(${frac(u.d-u.p,u.d)}\right)^{${u.n}}$.`),
  P("Which team has the smaller probability of having no successful shots?",1,C(r,flip?"A":"B",[V("Team A.","A"),V("Team B.","B"),V("The probabilities are equal.","tie")]),T`One team takes twice as many shots, each with half the probability of success. Two of these shots both fail with probability $\left(1-\dfrac{p}{2}\right)^2$, which is greater than $1-p$, the probability that one shot of the other team fails. ${flip?"Team A":"Team B"} takes fewer shots, so it has the smaller probability.`)
 ]);
});
function predictX(rows,y){
 const n=rows.length,mx=rows.reduce((s,z)=>s+z[0],0)/n,my=rows.reduce((s,z)=>s+z[1],0)/n;
 const covariance=rows.reduce((s,z)=>s+(z[0]-mx)*(z[1]-my),0),varY=rows.reduce((s,z)=>s+(z[1]-my)**2,0);
 return mx+covariance/varY*(y-my);
}
reg("reverse-fit-calibration-flag","Compare predictions of x from y with and without an outlier","4.10",4,"table",["SL4.10.x-on-y-line","SL4.10.choose-line","SL4.10.predict-x"],({rng:r})=>{
 const x0=r.int(23,43)+r.pick([.13,.17,.23,.37,.43,.51,.63,.77]),y0=r.int(14,31),step=r.int(2,5),slope=r.int(2,6)/2,k=r.int(5,12),sign=r.pick([-1,1]),
  rows=[[-3,1],[-1,-1],[1,-1],[3,1]].map(([u,e])=>[x0+slope*step*u+e,y0+step*u]),suspect=[x0+sign*k,y0],full=[...rows,suspect],y=y0+r.pick([-2,-1,1,2])*step,
  all=predictX(full,y),valid=predictX(rows,y),winner=r.int(0,1),observed=Number(((winner?valid:all)+.1*Math.sign(valid-all)).toFixed(3)),closer=Math.abs(observed-valid)<Math.abs(observed-all);
 return Q({rows,suspect,y,observed},"The table shows five pairs of values of $x$, the setting of a machine, and $y$, its output. The last pair is an outlier and may be a recording error. A regression line is used to predict $x$ from $y$, first with all five pairs and then without the outlier.",[
  P(T`Use the regression line for all five pairs to predict the value of $x$ when $y=${y}$.`,2,A.sf(all),T`Use the regression line of $x$ on $y$, because $x$ is being predicted. The mean point $(\bar{x},\,\bar{y})$ is $(${num(x0+sign*k/5)},\,${y0})$, and the coefficient of $y$ is $${num(slope)}$. The prediction is $${num(x0+sign*k/5)}+${num(slope)}(${y}-${y0})\approx ${sf(all)}$.`),
  P(T`The outlier is removed. Use the regression line for the other four pairs to predict the value of $x$ when $y=${y}$.`,2,A.sf(valid),T`Find the new regression line of $x$ on $y$. The mean point is $(${num(x0)},\,${y0})$ and the coefficient of $y$ is $${num(slope)}$. Substitute to obtain $${sf(valid)}$.`),
  P(T`A new measurement gives $x=${num(observed)}$ when $y=${y}$. Which prediction is closer to this value?`,1,C(r,closer?"retained":"all",[V("The prediction without the outlier.","retained"),V("The prediction from all five pairs.","all"),V("The two predictions are equally close.","same")]),"Find the difference between each unrounded prediction and the measured value, and compare the sizes of the differences.")
 ],table(["Setting $x$","Output $y$","Outlier?"],[...rows.map(v=>[...v,"No"]),[...suspect,"Yes"]]));
},true);
reg("pooled-ogive-placement","Find a percentile of two combined groups","4.2",4,"table",["SL4.2.cumfreq-quartiles","SL4.2.cumfreq-count","SL4.2.compare-distributions"],({rng:r})=>{
 const a=r.int(6,14),b=a+r.int(6,12),c=b+r.int(7,15),d=r.int(3,13),e=d+r.int(19,36),f=e+r.int(22,34),
  g=r.int(9,28),h=g+r.int(12,25),j=h+r.int(10,35),p=r.pick([45,55,65,75]),prefix=[0,d+g,e+h,f+j],xs=[0,a,b,c],target=(f+j)*p/100,
  u=prefix.findIndex(v=>v>=target),quant=xs[u-1]+(xs[u]-xs[u-1])*(target-prefix[u-1])/(prefix[u]-prefix[u-1]),above=100*(f+j-e-h)/(f+j);
 return Q({a,b,c,d,e,f,g,h,j,p},T`The table shows the cumulative frequencies of the times, in minutes, taken by two groups to complete a task. The two groups are combined. To estimate values between those in the table, the points on the cumulative frequency graph are joined by straight line segments.`,[
  P(T`Find the percentage of all the times that are greater than $${b}$ minutes.`,2,A.sf(above),T`Subtract the cumulative frequencies of both groups at $${b}$ minutes from the total of $${f+j}$. Divide by this total and write the result as a percentage: $${sf(above)}\%$.`),
  P(T`Estimate the time, in minutes, that $${p}\%$ of all the times do not exceed.`,3,A.sf(quant),T`Add the cumulative frequencies of the two groups first. The required cumulative frequency is $${num(target)}$. Use the straight line between $${xs[u-1]}$ and $${xs[u]}$ to obtain $${sf(quant)}$.`)
 ],table(["Time (at most)","Cumulative frequency, group A","Cumulative frequency, group B"],[[0,0,0],[a,d,g],[b,e,h],[c,f,j]]));
},true);
reg("equal-cohort-quota-policy","Find pass marks for two groups and use a common pass mark",["4.12","4.9","4.11"],5,"table",["SL4.12.standardise","SL4.12.compare-z","SL4.12.z-score","SL4.9.inverse-normal","SL4.9.normal-probability","SL4.11.reverse-conditional"],({rng:r})=>{
 const ma=r.int(58,67),mb=ma+r.int(2,6),sa=r.int(7,13),sb=r.int(5,10),na=r.int(95,182),nb=r.int(194,260),q=r.int(13,28),
  za=inv(1-q/na),zb=inv(1-q/nb),cA=ma+sa*za,cB=mb+sb*zb,nB=nb*(1-cdf((cA-mb)/sb)),po=nB/(q+nB);
 return Q({ma,mb,sa,sb,na,nb,q},T`The test scores of the applicants in each of two groups, A and B, are normally distributed. The table shows the number of applicants, the mean and the standard deviation for each group. Each group has a pass mark, which does not have to be an integer. An applicant qualifies if their score is greater than the pass mark. The pass marks are chosen so that the expected number of applicants who qualify is $${q}$ in each group.`,[
  P("Find the pass mark for group A.",2,A.sf(cA),T`The required upper-tail probability is $${frac(q,na)}$. The corresponding $z$-value is approximately $${sf(za,5)}$. Use the mean and standard deviation of group A to obtain $${sf(cA)}$.`),
  P("Find the pass mark for group B.",2,A.sf(cB),T`The required upper-tail probability is $${frac(q,nb)}$. The corresponding $z$-value is approximately $${sf(zb,5)}$. The pass mark is $${mb}+${sb}(${sf(zb,5)})\approx${sf(cB)}$.`),
  P("The unrounded pass mark for group A is now used for both groups. Find the expected number of applicants in group B who qualify.",2,A.sf(nB),T`Standardise the pass mark using the mean and standard deviation of group B: $z_B=\dfrac{x_A-${mb}}{${sb}}\approx${sf((cA-mb)/sb,5)}$. The expectation is $${nb}\left(1-\Phi(z_B)\right)\approx${sf(nB)}$, where $\Phi$ is the standard normal cumulative probability.`),
  P("An applicant is chosen at random from all the applicants in both groups. Given that this applicant qualifies with the common pass mark, find the probability that the applicant is from group B.",2,A.sf(po),T`Divide the expected number who qualify in group B by the expected number who qualify in both groups. The total number of applicants cancels. The probability is $${sf(po)}$.`)
 ],table(["Group","Applicants","Mean score","Standard deviation"],[["A",na,ma,sa],["B",nb,mb,sb]]));
},true);
})(typeof globalThis==="undefined"?this:globalThis);
