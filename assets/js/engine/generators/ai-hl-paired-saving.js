/* Form one sample of within-person savings before fitting a one-sample interval. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine,{m,sf}=fmt;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const crit=2.364624251;
  register({
    type:"t4-ai-confidence-interval",unknown:"paired-time-saving",representation:"table",format:"value",
    home:"ai-hl",levels:[4],calculator:true,syllabus:["4.16"],
    skills:["AI-AHL4.16.find-interval","AI-AHL4.16.interval-conditions","AI-AHL4.16.interpret-interval"],
    title:"Build a confidence interval from time savings for the same people",
    build({rng}){
      const high=rng.bool(),mu=rng.int(high?9:1,high?13:2),factor=rng.int(1,2);
      const offsets=rng.shuffle([-6,-4,-1,0,1,2,3,5]);
      const differences=offsets.map(x=>mu+factor*x), n=differences.length;
      const before=differences.map(()=>rng.int(41,81)),after=before.map((b,i)=>b-differences[i]);
      const s=Math.sqrt(differences.reduce((sum,d)=>sum+(d-mu)**2,0)/(n-1));
      const margin=crit*s/Math.sqrt(n),lo=mu-margin,hi=mu+margin;
      const yes="The interval is entirely above zero, so it supports a positive population mean saving.";
      const no="The interval contains zero, so it does not give clear evidence of a positive population mean saving.";
      return {params:{before,after},
        stem:"A random sample of employees completes the same checklist with an old tool and a new tool. The table gives each employee's completion times in seconds. "+
          "Let the saving be old time minus new time. Assume the population of individual savings is normally distributed, with unknown standard deviation.",
        table:{head:["Employee","Old tool (s)","New tool (s)"],rows:before.map((b,i)=>[m(String(i+1)),m(String(b)),m(String(after[i]))])},
        parts:[
          P("What should be entered as the sample for a confidence interval for the mean saving?",1,
            ans.choice(rng,O("same-person","One difference per employee: old time minus new time."),
              [O("pool","All the old and new times in one list.","Pooling the times mixes the two conditions and estimates a different mean."),
               O("new-only","Only the new times.","The aim is the saving relative to the old tool, not the new completion time alone."),
               O("separate","Two independent samples, one per tool.","The two times on each row come from the same person, so the two samples are not independent.")]),
            "For each employee, subtract the new time from the old time. Treat those individual differences as a single sample."),
          P("Find the sample mean saving, in seconds.",1,ans.int(mu),
            "The savings are $"+differences.join(",\\ ")+"$. Their mean is $"+mu+"$ seconds."),
          P("Find the lower bound of a $95\\%$ confidence interval for the population mean saving.",2,ans.sf(lo),
            "Use a one-sample $t$-interval on the list of differences, with $"+(n-1)+"$ degrees of freedom.",
            "The sample standard deviation is $"+sf(s,5)+"$. Using full precision gives a lower bound of $"+sf(lo)+"$."),
          P("Find the upper bound of that interval.",1,ans.sf(hi),
            "Add the margin of error to the sample mean instead of subtracting it. The upper bound is $"+sf(hi)+"$."),
          P("What does the interval tell you about the population mean saving?",2,
            ans.choice(rng,O(high?"positive":"unclear",high?yes:no),
              [O(high?"unclear":"positive",high?no:yes,"Check whether zero lies between the two bounds."),
               O("all","Every employee saves time with the new tool.","This interval is for the mean, not for individual employees."),
               O("zero","The true mean saving is exactly zero.","A confidence interval describes a range; it does not prove a single exact value.")]),
            "The interval is from $"+sf(lo)+"$ to $"+sf(hi)+"$ seconds. "+(high?yes:no))
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
