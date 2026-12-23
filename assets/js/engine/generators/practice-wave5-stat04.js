/* AI HL Wave 5: audit precision when the overall mean hides two different batch means. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const S=n=>ans.sf(n,3).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["AI-AHL4.14.unbiased-variance","AI-AHL4.16.find-interval","AI-AHL4.16.interpret-interval","AI-AHL4.16.interval-conditions"];
  register({type:"t4-cw5-confidence-summary",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["4.14","4.16"],skills,unknown:"audit-width-from-two-batch-summaries",representation:"table",format:"value",
    levels:[5],calculator:true,title:"Same mean, different confidence interval",
    build({rng}){
      const n=rng.int(5,8), M=rng.int(38,64), d=rng.int(2,5), a=rng.int(1,4),b=rng.int(1,4),
        tcrit=[2.262,2.201,2.160,2.131][n-5],mode=rng.pick(["reverse-gap","too-narrow","compare-reports"]);
      const W=(n-1)*(a*a+b*b), variance=j=>(W+2*n*j*j)/(2*n-1);
      const half=j=>tcrit*Math.sqrt(variance(j)/(2*n));
      const k=rng.int(1,4);
      const cap=Math.round(100*(mode==="reverse-gap"?(half(k)+half(k+1))/2:mode==="too-narrow"?half(0)*.8:(half(0)+half(d))/2))/100;
      const limit="$"+cap.toFixed(2)+"$";
      const table={head:["Summary","Batch A","Batch B"],rows:[
        ["Number of readings",F(n),F(n)],["Mean (s)",F(M-d),F(M+d)],["Sample SD (s)",F(a),F(b)]
      ]};
      const identity="Each batch contributes its sum of squared deviations from its own mean plus its size times the square of the shift to the overall mean. The combined sum of squares is $"+W+"+"+(2*n)+"d^2$ for a shift of $d$ on each side.";
      let final;
      if(mode==="reverse-gap"){
        final=P("For a sensitivity check, keep both sample sizes and standard deviations fixed. Replace the means with $"+M+"-j$ and $"+M+"+j$, for a nonnegative integer $j$. Find the largest $j$ for which the new interval's half-width is at most "+limit+" seconds.",4,ans.int(k),
          "Using the same method, the contribution from differences between the batch means is $"+(2*n)+"j^2$. The half-width increases with $j$.",
          "At "+F(k)+" it is "+S(half(k))+" seconds, within the limit. At "+F(k+1)+" it is "+S(half(k+1))+" seconds, above the limit.");
      }else if(mode==="too-narrow"){
        final=P("For a sensitivity check, keep both sample sizes and standard deviations fixed. Replace the means with $"+M+"-j$ and $"+M+"+j$, for any nonnegative integer $j$. Can any $j$ give a half-width of at most "+limit+" seconds?",4,
          pick(rng,"no",[O("no","No. Even setting the two means equal gives an interval that is too wide."),O("zero","Yes. Equal batch means make the half-width zero."),O("all","Yes. The overall mean stays fixed, so the half-width never changes.")]),
          "The half-width is smallest when the batch means are equal. Even then it is "+S(half(0))+" seconds, above the requested limit.");
      }else{
        final=P("The report requires a half-width of at most "+limit+" seconds. Which data set appears to meet that requirement?",4,
          pick(rng,"shifted",[O("shifted","Only the data after shifting the batches."),O("original","Only the original data."),O("both","Both data sets."),O("neither","Neither data set.")]),
          "The shifted interval has half-width "+S(half(0))+" seconds; the original has half-width "+S(half(d))+" seconds. Only the shifted result meets the cutoff.",
          "Shifting the observations is not a valid way of improving the precision of the original report.");
      }
      return {params:{n,M,d,a,b,tcrit,mode,cap},table,
        stem:"A lab takes two independent batches of measurements of processing time. For this question, assume all the original observations are independent and come from one normal population with unknown variance. The sample standard deviations in the table use the sample-size-minus-one denominator. The lab combines the batches to compute a single "+F(95)+" percent one-sample $t$ confidence interval. Use critical value $"+tcrit.toFixed(3)+"$ and keep unrounded intermediate values. To combine two batches, add for each batch $(n-1)s^2+n(\\bar{x}-m)^2$, where $n$, $s$ and $\\bar{x}$ are its size, sample standard deviation and mean, and $m$ is the overall mean. The total is the sum of squared deviations of all the readings from $m$. Give noninteger numerical answers to three significant figures.",
        parts:[
          P("Find the mean of the combined observations in seconds.",2,ans.int(M),
            "The batches have the same size, so the combined mean is the average of their means."),
          P("Find the sample variance of all the original observations about their combined mean.",3,ans.sf(variance(d),3),
            identity,"Here $d="+d+"$. Divide the combined sum of squares by "+F(2*n-1)+" to estimate the variance."),
          P("Find the half-width of the confidence interval for the original observations, in seconds.",2,ans.sf(half(d),3),
            "Take the square root of the combined variance, divide by the square root of the total sample size, and multiply by the critical value."),
          P("A colleague shifts all readings in each batch by a constant so that both batch means equal the original combined mean. Using the same interval method on those altered observations, find the half-width in seconds.",2,ans.sf(half(0),3),
            "Shifting does not change the spread within either batch, but it removes the contribution from the difference between their means. Use the same sample size and a combined sum of squares of "+F(W)+"."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
