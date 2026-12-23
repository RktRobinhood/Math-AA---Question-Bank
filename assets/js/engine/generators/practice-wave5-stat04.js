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
      const table={head:["Statistic","Batch A","Batch B"],rows:[
        ["Number of times",F(n),F(n)],["Mean (seconds)",F(M-d),F(M+d)],["$s_{n-1}$ (seconds)",F(a),F(b)]
      ]};
      const identity="Add $(n-1)s_{n-1}^2+n(\\bar{x}-m)^2$ for the two batches. If each batch mean is $d$ from $m$, the sum of the squared differences is $"+W+"+"+(2*n)+"d^2$.";
      let final;
      if(mode==="reverse-gap"){
        final=P("Now suppose the means of batches A and B are $"+M+"-j$ and $"+M+"+j$, where $j$ is an integer and $j\\ge0$. The values of $n$ and $s_{n-1}$ do not change. Find the largest value of $j$ for which the half-width of the $95\\%$ confidence interval is at most "+limit+" seconds.",4,ans.int(k),
          "The sum of the squared differences is now $"+W+"+"+(2*n)+"j^2$, so the half-width increases with $j$.",
          "At "+F(k)+" it is "+S(half(k))+" seconds, within the limit. At "+F(k+1)+" it is "+S(half(k+1))+" seconds, above the limit.");
      }else if(mode==="too-narrow"){
        final=P("Now suppose the means of batches A and B are $"+M+"-j$ and $"+M+"+j$, where $j$ is an integer and $j\\ge0$. The values of $n$ and $s_{n-1}$ do not change. Is there a value of $j$ for which the half-width of the $95\\%$ confidence interval is at most "+limit+" seconds?",4,
          pick(rng,"no",[O("no","No. The interval is too wide even when the two means are equal."),O("zero","Yes. The half-width is zero when the two means are equal."),O("all","Yes. The mean of the combined sample does not change, so the half-width does not change.")]),
          "The half-width is smallest when the batch means are equal. Even then it is "+S(half(0))+" seconds, which is greater than "+limit+" seconds.");
      }else{
        final=P("For which data is the half-width of the $95\\%$ confidence interval at most "+limit+" seconds?",4,
          pick(rng,"shifted",[O("shifted","Only the changed data."),O("original","Only the original data."),O("both","Both the original data and the changed data."),O("neither","Neither the original data nor the changed data.")]),
          "The half-width is "+S(half(0))+" seconds for the changed data and "+S(half(d))+" seconds for the original data. Only the first is at most "+limit+" seconds.",
          "Changing the data is not a valid way to obtain a narrower interval.");
      }
      return {params:{n,M,d,a,b,tcrit,mode,cap},table,
        stem:"A laboratory measures processing times in two batches, A and B. The table shows the number of times in each batch, their mean and $s_{n-1}$, the square root of the unbiased estimate of the variance. Assume that all the times are independent and come from one normal population with unknown variance. The two batches are combined into one sample, and a $95\\%$ confidence interval for the population mean is found using the $t$-distribution. The critical value of $t$ is $"+tcrit.toFixed(3)+"$. Let $m$ be the mean of the combined sample. The sum of the squared differences of all the times from $m$ is found by adding $(n-1)s_{n-1}^2+n(\\bar{x}-m)^2$ for the two batches, where $n$ and $\\bar{x}$ are the number of times and the mean for each batch. The half-width of a confidence interval is half the difference between its upper and lower limits. Give answers that are not integers to three significant figures.",
        parts:[
          P("Find the mean of the combined sample, in seconds.",2,ans.int(M),
            "The batches have the same size, so the combined mean is the average of their means."),
          P("Find the unbiased estimate of the population variance from the combined sample, in seconds squared.",3,ans.sf(variance(d),3),
            identity,"Here $d="+d+"$. Divide this sum by "+F(2*n-1)+", one less than the total sample size."),
          P("Find the half-width of the $95\\%$ confidence interval, in seconds.",2,ans.sf(half(d),3),
            "Take the square root of the variance from part (b), divide by the square root of the total sample size, and multiply by the critical value."),
          P("A student changes the data. The student adds a constant to every time in batch A and subtracts the same constant from every time in batch B, so that both batches have mean $m$. Find the half-width of the $95\\%$ confidence interval for the changed data, in seconds.",2,ans.sf(half(0),3),
            "This does not change $s_{n-1}$ for either batch, but both terms $n(\\bar{x}-m)^2$ are now zero. Use the same sample size, with a sum of squared differences of "+F(W)+"."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
