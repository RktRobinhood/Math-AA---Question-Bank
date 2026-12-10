"use strict";
globalThis.StatsLesson=(()=>{
const M=BinomialTest;
const fmt=x=>String(Number(x.toPrecision(8)));
const demo={n:12,p0:.25,p1:.55,alpha:.05};
const assigned={n:14,p0:.2,p1:.5,alpha:.05};
function cutoff({n,p0,alpha}){
 // Binary search on decreasing exact upper tails. Equality obeys this
 // allowed maximum: the actual Type I probability may equal the limit.
 let lo=1,hi=n+1;
 while(lo<hi){
  const c=Math.floor((lo+hi)/2);
  if(M.exactDecision(n,p0,c,n,alpha,true)==="reject")hi=c;
  else lo=c+1;
 }
 return lo;
}
function validate({n,p0,p1,alpha}){
 if(!Number.isInteger(n)||n<2||n>50)return "Use 2 to 50 independent trials.";
 if(!(p0>=.001&&p1>p0&&p1<=.999))return "Choose probabilities 0.001 ≤ p₀ < p₁ ≤ 0.999.";
 if(!(alpha>=.001&&alpha<=.2))return "Enter a significance limit between 0.001 and 0.2.";
 if(cutoff({n,p0,alpha})>n)return "No attainable rejection count fits that limit. Change the inputs.";
 return "";
}
const solution=d=>{
 const c=cutoff(d);
 return {c,actual:M.mass(d.n,d.p0,c,d.n),preceding:M.mass(d.n,d.p0,c-1,d.n),beta:M.mass(d.n,d.p1,0,c-1),power:M.mass(d.n,d.p1,c,d.n)};
};
return {
 id:"SUP-BINOMIAL-CRITICAL-REGION",app:"Calculator",title:"Binomial Cdf",
 demo,assigned,validate,cutoff,solution,
 input:[["n","Independent trials n"],["p0","Null pass probability p₀"],["p1","Alternative pass probability p₁"],["alpha","Significance limit (as a proportion)"]],
 answers:[["cutoff","First rejection count"],["preceding","Null tail at one lower"],["actual","Actual Type I probability"],["beta","Type II probability β"],["power","Power"]],
 menu:[["1: Actions","2: Number","3: Algebra","4: Calculus","5: Probability","6: Statistics","7: Matrix & Vector","8: Finance"],["1: Factorial","2: Permutations","3: Combinations","4: Random","5: Distributions"],["⋮","D: Binomial Pdf","E: Binomial Cdf","F: Inverse Binomial"]],
 path:["5","5","e"],fields:[["Num Trials",""],["Probability of Success",""],["Lower Bound",""],["Upper Bound",""]],
 choices:{},twoEnter:true,setup:null,
 task:d=>"In "+d.n+" independent trials, test for an increase above the usual pass chance of "+d.p0+". Find the first rejection count with a null tail at or below "+d.alpha+". Then find β and power if the true pass chance is "+d.p1+". Finish by running the β calculation on the handheld.",
 evaluate(v,num){
  const [n,p,lo,hi]=v.map(num);
  if([n,p,lo,hi].includes(null))throw Error("Enter all four fields.");
  return {n,p,lo,hi,value:M.mass(n,p,lo,hi)};
 },
 command:v=>"binomCdf("+v.join(",")+")",display:r=>[["Tail probability",fmt(r.value)]],
 grade(d,r,a,match){
  const q=solution(d);
  if(!/^\d+$/.test(a.cutoff.trim())||+a.cutoff!==q.c)return "Choose the smallest count whose upper tail under p₀ passes the significance limit.";
  if(!match(a.preceding,q.preceding))return "Try a null CDF with lower bound one below your cutoff; keep the upper bound at n.";
  if(!match(a.actual,q.actual))return "For the actual Type I probability, use p₀ and the inclusive rejection region.";
  if(r.n!==d.n||r.p!==d.p1||r.lo!==0||r.hi!==q.c-1)return "Finish on the handheld: for β, use p₁ and the inclusive non-rejection bounds 0 through one below the cutoff.";
  if(!match(a.beta,q.beta))return "Read the lower tail under the specified alternative. That is β.";
  const beta=+a.beta.trim().replace("−","-");
  if(!match(a.power,q.power)&&!match(a.power,1-beta))return "Subtract β from 1 to find power; do not subtract the Type I probability.";
  return "";
 },
 success:"Correct. The cutoff stays fixed: Type I uses the null probability, and power uses the alternative.",
 keys:BinomialCriticalTape
};
})();
