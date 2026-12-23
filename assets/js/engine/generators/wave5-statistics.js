/* Original Wave 5 practice: ranked data, sampling design and probability. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E,{num,frac,sf}=F,T=String.raw;
const I="ai-sl",S="aa-sl",H="ai-hl",L=n=>String.fromCharCode(65+n);
const seq=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((x,y)=>x+y,0);
const N=x=>T`$${num(x)}$`,P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const C=(r,k,o)=>{const all=o.map(([value,text])=>({value,text}));return A.choice(r,all.find(x=>x.value===k),all.filter(x=>x.value!==k));};
const Q=(params,stem,parts,head,rows)=>({params,stem,parts,...(head?{table:{head,rows:rows.map(z=>z.map(x=>typeof x==="number"?N(x):x))}}:{})});
const reg=(slug,title,home,code,level,representation,skills,build,calculator=false)=>E.register({type:"w5-statistics-"+slug,title,home,syllabus:[code],levels:[level],skills,unknown:"solve",representation,format:"value",source:"original-wave5",build,calculator,niceOk:slug==="stratified-capacity-exact"});
const rank=x=>x.map(v=>1+x.filter(z=>z<v).length+(x.filter(z=>z===v).length-1)/2);
function rho(rows){
 const a=rank(rows.map(z=>z[0])),b=rank(rows.map(z=>z[1])),u=(rows.length+1)/2;
 return sum(a.map((x,i)=>(x-u)*(b[i]-u)))/Math.sqrt(sum(a.map(x=>(x-u)**2))*sum(b.map(x=>(x-u)**2)));
}

reg("rank-agreement-pattern","Recognise complete rank agreement and reversal",I,"4.10",1,"table",["AI-SL4.10.calculate-rs","AI-SL4.10.interpret-rs"],({rng:r})=>{
 const n=r.int(5,9),a=r.shuffle(seq(n).map(i=>i+1)),kind=r.pick(["same","reverse","neither"]);
 let b=a.slice();
 if(kind==="reverse")b=b.map(x=>n+1-x);
 if(kind==="neither"){const p=r.int(0,n-1),q=(p+r.int(1,n-1))%n;[b[p],b[q]]=[b[q],b[p]];}
 return Q({a,b},T`Two judges each rank the same $${n}$ entries in a competition. Rank $1$ is the best entry, and there are no tied ranks.`,[
  P("Without calculating it, what can you say about the value of Spearman's rank correlation coefficient, $r_s$?",2,C(r,kind,[["same","It is exactly $+1$."],["reverse","It is exactly $-1$."],["neither","It is neither $+1$ nor $-1$."]]),
   kind==="same"?"The ranks agree for every entry, so the association is perfectly positive.":kind==="reverse"?T`Every rank $k$ is paired with $${n+1}-k$, so the rankings are exact reverses.`:"The ranks are neither identical nor exact reverses. For complete untied rankings, only identical or exactly reversed ranks give $+1$ or $-1$.")
 ],["Entry","Judge A rank","Judge B rank"],a.map((v,i)=>[L(i),v,b[i]]));
});

reg("coefficient-target-selection","Choose the most suitable correlation coefficient",I,"4.10",1,"words",["AI-SL4.10.compare-with-r","AI-SL4.10.interpret-rs"],({rng:r})=>{
 const caseId=r.int(0,17),k=caseId%3;
 const cases=[
  ["The charge on a battery rises rapidly at first and then more slowly, but it never decreases.","A student wants to measure how consistently the charge increases with time, not how close the graph is to a straight line."],
  ["The graph of the reading on a scale against the actual mass is approximately a straight line.","A technician wants to measure the strength and direction of the linear relationship, using the original values."],
  ["The growth rate of a plant increases with temperature up to a certain temperature, then decreases.","A biologist wants one coefficient to describe both the increase and the decrease."],
  ["The time runners take for a race falls with years of training, but by less each year.","A coach wants to measure how consistently the time falls as training increases, although the trend is not linear."],
  ["The volume of water delivered by a pump and its operating time have an approximately linear relationship.","An engineer wants to measure the linear association using the measured values, not just their order."],
  ["The cost per item falls at first as the number of items made increases, then rises again.","A manager wants one coefficient to describe both the fall and the rise."],
  ["The score in a game always increases with the time played, but the graph is a curve.","A designer wants to compare the order of the scores with the order of the times, not to test for a straight line."],
  ["The points on a graph of fuel used against distance travelled lie close to a straight line.","A researcher wants to measure the strength and direction of the linear association."],
  ["The number of passengers on a bus falls from early morning until midday, then rises again until evening.","A manager wants one coefficient to describe the link between time and passengers for the whole day."],
  ["The price of a used camera falls quickly in the first years and then more slowly, but it never rises.","A buyer wants to measure how strongly older cameras tend to be cheaper, without assuming a linear relationship."],
  ["The extension of a spring is close to a straight-line function of the load.","An engineer wants to measure how close the points are to a straight line."],
  ["The number of visitors to a beach rises until midday and falls in the afternoon.","A manager wants one coefficient to describe the link between the time and the number of visitors for the whole day."],
  ["Two judges put the same ten cakes in order from best to worst.","The aim is to measure how well the two orders agree."],
  ["The height and the arm length of a group of adults follow an approximately straight-line trend.","A researcher wants the strength of the linear association between the two measurements."],
  ["Fuel use per kilometre is high at low speeds, lowest at a medium speed and high again at high speeds.","A driver wants one coefficient to show the strong link between speed and fuel use."],
  ["The number of bacteria grows faster and faster with time and never falls.","A scientist wants to measure how consistently the number increases with time, not to fit a straight line."],
  ["The cost of a taxi journey and its distance lie close to a straight line.","The analyst wants to use the actual values, not their ranks, to measure the linear association."],
  ["The mark in a task is low for very little stress, highest for medium stress and low for very high stress.","A psychologist wants one coefficient to describe the link for all levels of stress."]
 ][caseId],key=["spearman","pearson","neither"][k];
 return Q({caseId},cases.join(" "),[
  P("Which measure is the most suitable?",2,C(r,key,[["spearman","Spearman's rank coefficient."],["pearson","Pearson's correlation coefficient."],["neither","Neither of these coefficients describes the whole pattern."]]),
   ["Spearman's coefficient uses ranks. It measures how consistently one variable increases or decreases with the other, even when the relationship is curved.","Pearson's coefficient measures linear association in the original values, which is what is wanted here.","The relationship changes direction, so one coefficient cannot describe both the increasing part and the decreasing part."][k])
 ]);
});

reg("rank-update-new-pair","Find how ranks change when a new observation is added",I,"4.10",3,"table",["AI-SL4.10.rank-data","AI-SL4.10.interpret-rs"],({rng:r})=>{
 const n=r.int(6,8),b=r.int(10,44),c=r.int(31,58),dx=r.int(3,6),dy=r.int(3,8),shift=r.int(1,n-2);
 const order=seq(n),perm=order.slice();[perm[shift],perm[shift+1]]=[perm[shift+1],perm[shift]];
 if(r.bool(.5))perm.reverse();
 const rows=r.shuffle(order.map(i=>[b+dx*i,c+dy*perm[i]]));
 const newRow=[b+dx*r.int(1,n-3)+1,c+dy*r.int(1,n-3)+1],all=[...rows,newRow];
 const xRanks=rank(all.map(z=>z[0])),yRanks=rank(all.map(z=>z[1]));
 const both=rows.filter(z=>z[0]>newRow[0]&&z[1]>newRow[1]).length;
 return Q({rows,newRow},T`The table shows the practice time, in minutes, and the test score of $${rows.length}$ students. A new student with practice time $${newRow[0]}$ minutes and test score $${newRow[1]}$ is then added to the data. Each variable is ranked, with rank $1$ for the smallest value.`,[
  P("Find the new student's rank for practice time.",1,A.int(xRanks.at(-1)),"Count the practice times that are less than the new student's time and add one."),
  P("Find the new student's rank for test score.",1,A.int(yRanks.at(-1)),"Count the test scores that are less than the new student's score and add one."),
  P("Find how many of the original students have both of their ranks increased by one when the new student is added.",2,A.int(both),"A student's rank increases by one only when the new value is less than that student's value. Count the students for whom this is true for both variables."),
  P("Is Spearman's rank correlation coefficient exactly $+1$ after the new student is added?",1,C(r,"no",[["no","No, because two of the original students are in opposite orders for the two variables."],["yes","Yes, because adding a student can reverse the order of two original students."],["unknown","It depends on the units used for practice time."]]),"For at least one pair of original students, the one with the longer practice time has the lower score. Adding a new student does not change this, so the two sets of ranks cannot be identical.")
 ],["Student","Practice time (minutes)","Test score"],rows.map((z,i)=>[L(i),...z]));
});

reg("rank-export-tie-check","Correct the ranks of tied scores",I,"4.10",3,"table",["AI-SL4.10.rank-data"],({rng:r})=>{
 const n=r.int(7,8),baseX=r.int(24,52),baseY=r.int(16,38),h=r.int(2,5),k=r.int(3,7);
 const groupsX=r.shuffle([0,0,1,2,2,...Array(n-5).fill(3)]),groupsY=r.shuffle([0,1,1,2,...Array(n-4).fill(3)]);
 const sx=groupsX.map(v=>baseX+h*v),sy=groupsY.map(v=>baseY+k*v);
 const shownX=sx.map(v=>1+sx.filter(z=>z<v).length),shownY=groupsY.map(v=>1+v),rx=rank(sx),ry=rank(sy),chosen=groupsY.indexOf(3);
 const gain=sum(rx)-sum(shownX),repairs=seq(n).filter(i=>rx[i]!==shownX[i]||ry[i]!==shownY[i]).length;
 return Q({sx,sy,shownX,shownY,chosen},T`A spreadsheet has ranked the scores of $${n}$ entries in two tests, X and Y, with rank $1$ for the smallest score. It has not ranked tied scores correctly. To calculate Spearman's rank correlation coefficient, tied scores must each be given the mean of the ranks they would otherwise occupy.`,[
  P("Find how much the sum of the ranks for test X increases when the ranks are corrected.",2,A.int(gain),T`For each group of tied scores, compare the sum of the spreadsheet ranks with the sum of the ranks the scores should occupy. The total increase is $${gain}$.`),
  P(T`Write down the correct rank of entry ${L(chosen)} for test Y.`,1,A.dec(ry[chosen]),T`The largest tied scores occupy the ranks from $5$ through $${n}$, with mean $${num(ry[chosen])}$.`),
  P("Find the number of entries that need at least one of their two ranks corrected.",2,A.int(repairs),"Find the correct ranks for both tests. Count the rows where at least one of the two spreadsheet ranks is wrong.")
 ],["Entry","Test X score","Spreadsheet rank for X","Test Y score","Spreadsheet rank for Y"],sx.map((x,i)=>[L(i),x,shownX[i],sy[i],shownY[i]]));
});

reg("rank-audit-missing-pair","Find a missing score from Spearman's rank correlation coefficient",I,"4.10",4,"table",["AI-SL4.10.rank-data","AI-SL4.10.calculate-rs"],({rng:r})=>{
 const off=r.int(31,67),scale=r.int(3,7),x0=r.int(8,20),xstep=r.int(2,5),n=6;
 const yPerm=r.shuffle(seq(n-1)),known=yPerm.map((v,i)=>[x0+xstep*i,off+scale*v]),newX=x0+xstep*n;
 const pool=[off-1,...seq(n-2).map(i=>off+scale*i+1),off+scale*(n-2)+1],slots=r.shuffle(pool).slice(0,3);
 const options=slots.map(y=>Number(rho([...known,[newX,y]]).toFixed(4))),distinct=new Set(options);
 // Inserting the maximum x into a new y rank strictly raises its correlation with x ranks as that y insertion rank rises.
 const j=r.int(0,slots.length-1),shown=options[j],winner=slots[j],wrong=Math.min(...slots.filter(y=>y!==winner)),wrongRho=rho([...known,[newX,wrong]]);
 if(distinct.size!==slots.length)throw Error("Rank audit candidates must be separable");
 return Q({known,newX,slots,shown},T`Six devices were each given a score in two tests, X and Y. The test Y score for device F is missing from the table. It is one of $${slots.join(",\ ")}$. For the complete data, Spearman's rank correlation coefficient is $${shown.toFixed(4)}$, correct to four decimal places.`,[
  P("Find the missing score.",3,A.int(winner),T`For each possible score, rank the six Y scores and calculate $r_s$. In the order given, the values of $r_s$ to four decimal places are $${options.map(x=>x.toFixed(4)).join(",\ ")}$. Only $${winner}$ gives the stated coefficient.`),
  P("Write down the rank of this score in test Y, with rank $1$ for the smallest.",1,A.int(rank([...known.map(z=>z[1]),winner]).at(-1)),"Count the Y scores less than this score and add one."),
  P("Find the value of $r_s$ if the missing score is replaced by the smaller of the two other possible scores. Give your answer to three significant figures.",2,A.sf(wrongRho),T`Use $${wrong}$ as the missing score, rank the scores again and calculate $r_s\approx${sf(wrongRho)}$.`)
 ],["Device","Test X","Test Y"],[...known.map((z,i)=>[L(i),...z]),[L(n-1),newX,"?"]]);
},true);

reg("systematic-periodic-start","See how a repeating list affects a systematic sample",S,"4.1",3,"table",["SL4.1.sampling-technique","SL4.1.bias-reliability"],({rng:r})=>{
 const slots=r.int(5,9),blocks=r.int(12,27),active=r.int(2,slots-2),pattern=r.shuffle([...Array(active).fill(1),...Array(slots-active).fill(0)]),start=r.int(1,slots),first=pattern[start-1];
 return Q({pattern,blocks,start},T`A list contains $${blocks}$ consecutive blocks of $${slots}$ jobs. The table shows which positions are urgent jobs. This is the same in every block. To take a systematic sample, a starting position is chosen at random from the first block, and that job and every $${slots}$th job after it are inspected. The starting position chosen is $${start}$.`,[
  P("Find the number of urgent jobs in this sample.",2,A.int(first*blocks),T`Every selection uses position $${start}$ in its block. All inspected jobs are therefore ${first?"urgent":"non-urgent"}.`),
  P("Before the starting position is chosen, find the exact probability that every inspected job will be urgent.",2,A.frac(active,slots),T`Exactly $${active}$ of the $${slots}$ possible starting positions are urgent jobs.`),
  P("Which statement about this sampling method is correct?",1,C(r,"period",[["period","Even with a random start, every job chosen is in the same position in its block."],["represent","A random start guarantees that the sample has the same proportion of urgent jobs as the full list."],["size","Adding more blocks with the same arrangement guarantees a representative sample."]]),"The sampling interval is equal to the length of the repeating pattern. Every job has the same chance of being chosen, but the sample contains only urgent jobs or only non-urgent jobs.")
 ],["Position within a block","Urgent?"],pattern.map((v,i)=>[i+1,v?"Yes":"No"]));
});

reg("sample-frame-duplicate-entries","See how repeated entries affect random selection",S,"4.1",3,"table",["SL4.1.population-sample","SL4.1.bias-reliability"],({rng:r})=>{
 const onlyA=r.int(22,42),onlyB=r.int(16,38),both=r.int(9,27),nb=onlyA+onlyB+both,entries=nb+both;
 return Q({onlyA,onlyB,both},T`The population for a survey is all the people who are on library list A, list B or both. The two lists are joined to make one long list, so a person on both lists appears twice. One entry is chosen at random from the long list.`,[
  P("Find the number of people in the population.",1,A.int(nb),T`Add the three groups. A person on both lists is counted only once.`),
  P("Find the exact probability that the entry chosen is for a person who is on both lists.",2,A.frac(2*both,entries),T`Every person on both lists has two entries, giving $${2*both}$ of the $${entries}$ entries.`),
  P("Find this probability if repeated entries are removed before the entry is chosen.",2,A.frac(both,nb),T`There are then $${both}$ people on both lists out of $${nb}$ equally likely people.`)
 ],["List","Number of people"],[["A only",onlyA],["B only",onlyB],["Both lists",both]]);
});

reg("stratified-capacity-exact","Find the largest stratified sample within limits on number and cost",S,"4.1",4,"table",["SL4.1.stratified-numbers","SL4.1.sampling-technique"],({rng:r})=>{
 const a=r.int(8,17),b=r.int(19,28),c=r.int(13,23),g=(x,y)=>y?g(y,x%y):x,d=g(g(a,b),c),weights=[a/d,b/d,c/d],scale=r.int(67,95),u=r.int(29,46),limit=r.int(0,2),basis=sum(weights);
 const pop=weights.map(x=>x*scale),caps=weights.map((x,i)=>i===limit?x*u+r.int(0,x-1):x*(u+r.int(1,4))+r.int(0,x-1));
 const cost=seq(3).map(()=>r.int(217,698)),unit=sum(cost.map((v,i)=>v*weights[i])),budgetBlocks=r.int(u-8,u+8),budget=budgetBlocks*unit+r.int(0,unit-1),k=Math.min(u,budgetBlocks),max=k*basis;
 return Q({pop,caps,cost,budget},T`A company has records at three sites. A stratified sample of the records must have exactly the same proportions from each site as the population, without rounding. The table shows the greatest number of records that can be sampled at each site and the cost of sampling one record. The total cost must be at most $${num(budget/100)}$ euros.`,[
  P("Ignoring the cost and the greatest numbers in the table, find the smallest possible sample size.",2,A.int(basis),T`Reduce the population counts to the whole-number ratio $${weights.join(":")}$. Its sum, $${basis}$, is the smallest possible sample size.`),
  P("Find the largest possible sample size that meets all the conditions.",3,A.int(max),T`One group of $${basis}$ records in this ratio costs $${num(unit/100)}$ euros. The cost allows at most $${budgetBlocks}$ groups, and the number available at site ${L(limit)} allows at most $${u}$ groups. Multiply the smaller of these numbers by $${basis}$.`),
  P("Find the number of records from site B in this largest sample.",1,A.int(k*weights[1]),T`Multiply the B term of the reduced ratio by $${k}$.`)
 ],["Site","Number of records","Greatest number that can be sampled","Cost per record (euros)"],pop.map((v,i)=>[L(i),v,caps[i],T`$${(cost[i]/100).toFixed(2)}$`]));
},true);

reg("overlapping-quota-feasibility","Find the shortest time needed for a quota sample",S,"4.1",4,"table",["SL4.1.sampling-technique","SL4.1.bias-reliability"],({rng:r})=>{
 const n=r.int(90,120),a=r.int(39,58),b=n-r.int(20,32),low=a+b-n,high=Math.min(a,b),cap=r.int(low+2,high-2);
 const t=seq(3).map(()=>r.int(150,540)),sign=r.pick([-1,1]);
 t.push(t[1]+t[2]-t[0]+sign*r.int(26,109));
 if(t[3]<80)t[3]=80+Number(t[0]-t[1]-t[2]+80===0);
 const slope=t[0]-t[1]-t[2]+t[3],x=slope>0?low:cap,groups=[x,a-x,b-x,n-a-b+x],minutes=sum(groups.map((v,i)=>v*t[i]))/100;
 return Q({n,a,b,cap,t},T`A quota sample must include exactly $${n}$ people, of whom exactly $${a}$ are cyclists and exactly $${b}$ are commuters. At most $${cap}$ people who are both cyclists and commuters are available. There are enough people in the other groups. The table shows the expected time needed to find and survey one person from each group.`,[
  P("Find the smallest possible number of people in the sample who are both cyclists and commuters.",2,A.int(low),T`At least $${a}+${b}-${n}=${low}$ people must be both cyclists and commuters.`),
  P("Find the minimum expected total time needed for the sample, in minutes, to three significant figures.",3,A.sf(minutes),T`With $x$ people in both groups, the four counts are $x$, $${a}-x$, $${b}-x$, and $${n-a-b}+x$. The time changes by $${num(slope/100)}$ minutes for each extra person in both groups. The minimum is when $x=${x}$, giving about $${sf(minutes)}$ minutes.`),
  P("The first people available in each group are surveyed until the required numbers are reached. Which statement about this sample is correct?",1,C(r,"quota",[["quota","The required numbers are reached, but this does not make the sample random."],["random","The sample is a simple random sample."],["full","The number in each of the four groups is fixed by the required numbers of cyclists and commuters."]]),"Quotas fix the numbers, but people who are available first are more likely to be chosen, so not everyone has the same chance.")
 ],["Group","Expected time per person (minutes)"],["Cyclist and commuter","Cyclist only","Commuter only","Neither"].map((v,i)=>[v,T`$${(t[i]/100).toFixed(2)}$`]));
},true);

reg("rounded-p-value-audit","Decide whether a rounded p-value is enough for a conclusion",I,"4.11",3,"table",["AI-SL4.11.conclusion","AI-SL4.11.test-conditions"],({rng:r})=>{
 const level=r.pick([1,5,10]),pbase=10*level,low=r.int(1,5),high=r.int(1,5),cases=r.shuffle([["below",pbase-low],["edge",pbase],["above",pbase+high]]);
 return Q({level,cases},T`Three $\chi^2$ tests for independence are carried out at the $${level}\%$ significance level. The table shows each $p$-value rounded to three decimal places. $H_0$ is rejected only if the unrounded $p$-value is less than the significance level.`,
 cases.map(([kind,p],i)=>P(T`Using only the table, what is the correct conclusion for test ${L(i)}?`,2,C(r,kind,[["below","Reject $H_0$."],["edge","The rounded $p$-value is not accurate enough to decide."],["above","Do not reject $H_0$."]]),
  T`A rounded value of $${(p/1000).toFixed(3)}$ means that the unrounded value is within $0.0005$ of it. ${kind==="edge"?"It could be below or above":kind==="below"?"It must be below":"It must be above"} $${(pbase/1000).toFixed(3)}$.`)),
 ["Test","$p$-value"],cases.map(([,x],i)=>[L(i),T`$${(x/1000).toFixed(3)}$`]));
});

reg("poisson-two-interval-composition","Find Poisson probabilities for two intervals with different rates",H,"4.17",4,"words",["AI-AHL4.17.rescale-mean","AI-AHL4.17.poisson-probability","AI-AHL4.17.sum-of-poissons"],({rng:r})=>{
 const rate1=r.int(12,23),rate2=r.int(5,10),t1=r.int(2,3)*5,t2=r.int(3,5)*5,a=rate1*t1/60,b=rate2*t2/60,l=a+b,
  total2=Math.exp(-l)*l*l/2,both=Math.exp(-l)*a*b;
 return Q({rate1,rate2,t1,t2},T`The number of messages arriving at an office follows a Poisson distribution. During the first $${t1}$ minutes the mean rate is $${rate1}$ messages per hour. During the next $${t2}$ minutes it is $${rate2}$ messages per hour. The numbers of messages in these two intervals are independent. Give your answers to $3$ significant figures.`,[
  P("Find the probability that there are exactly two messages in total.",2,A.sf(total2),T`The independent counts have means $${frac(rate1*t1,60)}$ and $${frac(rate2*t2,60)}$. Add the means and use the Poisson probability at $2$: $${sf(total2)}$.`),
  P("Find the probability that there is exactly one message in each interval.",2,A.sf(both),T`Multiply the two independent probabilities of exactly one message. This gives $${sf(both)}$.`),
  P("Given that there are exactly two messages in total, find the probability that there is one in each interval.",3,A.sf(both/total2),T`If there is one message in each interval, there are two in total. Divide its probability by the probability of the total, giving $${sf(both/total2)}$.`)
 ]);
},true);
})(typeof window==="undefined"?globalThis:window);
