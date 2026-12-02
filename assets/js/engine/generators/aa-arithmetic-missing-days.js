/* Recover two lost positions using a finite arithmetic total and the distance between entries. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  register({
    type:"t1-arithmetic-sequence",unknown:"two-omitted-records-with-gap",representation:"words",format:"value",
    home:"aa-sl",notFor:["ai-sl","ai-hl"],levels:[3],calculator:false,syllabus:["1.2"],
    skills:["SL1.2.nth-term","SL1.2.sum","SL1.2.find-n"],
    title:"Recover two missing days from an arithmetic total",
    build({rng}){
      const n=rng.int(11,17), d=rng.nonzero(-5,5), first=rng.int(28,52)+Math.max(0,-d*(n-1)),
        start=rng.int(3,n-5), gap=rng.int(2,Math.min(5,n-start-2)), end=start+gap;
      const days=i=>first+(i-1)*d;
      const full=n*(first+days(n))/2, lost=days(start)+days(end), observed=full-lost;
      return {params:{n,d,first,gap,observed},stem:`A workshop records its output each day for $${n}$ consecutive days. The daily counts form an arithmetic sequence with first term $${first}$ and common difference $${d}$. Two days were left out of the exported record; the counts still in the record add to $${observed}$. The second missing day was $${gap}$ days after the first.`,parts:[
        P("Find the combined output from the two missing days.",2,ans.int(lost,{misconceptions:[{value:full,text:"This is the output for all days. Subtract the output that was still recorded."}]}),
          `The full total is $S_{${n}}=\\dfrac{${n}}{2}\\left(${first}+${days(n)}\\right)=${full}$.`,
          `Subtract what is still in the record: $${full}-${observed}=${lost}$.`),
        P("What was the day number of the first missing record?",2,ans.int(start,{misconceptions:[{value:start-1,text:"The first day is the first term. It does not count as a step."},{value:end,text:"This is the later missing day. The question asks for the first."}]}),
          `If the first missing count is $u$, the second is $u+${gap}d$. Thus $2u+${gap}(${d})=${lost}$, giving $u=${days(start)}$.`,
          `For the first missing day $j$, solve $${first}+(j-1)(${d})=${days(start)}$. This gives $j=${start}$.`),
        P("What was the day number of the second missing record?",1,ans.int(end),
          `It was $${gap}$ days later, so its day number was $${start}+${gap}=${end}$.`),
        P("If the time gap were unknown, would the exported total alone identify the two missing days?",2,ans.choice(rng,
          O("no","No. Another pair of days can give the same missing total."),
          [O("yes","Yes. Each day has a different output.","Distinct counts do not guarantee distinct pair sums."),
           O("same","Yes. Each missing day must have half the missing total.","A mean of two daily counts need not equal either count."),
           O("changed","No. The two missing counts would then have a different combined total.","The full total and the recorded total have not changed.")]),
          `Days $${start-1}$ and $${end+1}$ would also give $${days(start-1)}+${days(end+1)}=${lost}$. One count changes by $-d$ and the other by $d$, so the sum stays the same.`)
      ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
