/* Original Practice Challenge W2-11 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num}=fmt;
  const M=x=>"$"+x+"$", N=x=>M(num(x)), percent=x=>M(num(x)+"\\%");
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  const rates=[[90,60,80,50],[90,50,80,40],[80,50,70,30],[90,50,70,40],[80,40,70,30],[90,40,70,30]];
  const allowed=[10,20,30,40,50,60,70,80,90];
  E.register({
    home:"aa-sl",notFor:["aa-hl","ai-hl"],calculator:false,
    type:"t4-probability-basic",unknown:"reverse-overall-ranking-by-changing-the-group-mix",
    representation:"table",format:"value",levels:[5],syllabus:["4.6"],
    skills:["SL4.6.conditional-diagram"],
    title:"How the number of each type of job changes a comparison",
    build({rng}){
      const [au,al,bu,bl]=rng.pick(rates), x=rng.pick(allowed.slice(0,4));
      const total=(a,b,k)=>(a*k+b*(100-k))/100;
      const A=total(au,al,x), eq=total(bu,bl,x);
      const least=allowed.find(k=>total(bu,bl,k)>A), margin=total(bu,bl,least)-A;
      const options=[
        O("same-weights","A has the higher percentage for each type of job, and both studios have the same number of jobs of each type.","Compare the studios for each type of job, then add."),
        O("same-total","Both studios handle the same total number of jobs, so the number of each type cannot change the comparison.","Equal totals do not mean equal numbers of each type of job."),
        O("raw-average","The overall percentage is always the mean of the two percentages in the table.","The type with more jobs has a greater effect on the overall percentage."),
      ];
      return {
        params:{au,al,bu,bl,x},
        stem:"Two print studios each handle "+N(100)+" jobs. Each job is either a standard job or a custom job. The table gives the percentage of each type of job that was finished on time. Studio A handled "+N(x)+" standard jobs. Studio B handled at least one job of each type, and its number of standard jobs is a multiple of ten.",
        table:{head:["Studio","Standard jobs on time","Custom jobs on time"],rows:[["A",percent(au),percent(al)],["B",percent(bu),percent(bl)]]},
        parts:[
          P("Find the number of studio A’s jobs that were finished on time.",2,ans.int(A),[
            "Find the number of each type finished on time, then add: "+M(num(au/100)+"\\cdot"+x+"+"+num(al/100)+"\\cdot"+(100-x)+"="+A)+"."]),
          P("Suppose studio B handled the same number of standard jobs as studio A. Find the number of B’s jobs that would be finished on time.",2,ans.int(eq),[
            "Use "+N(x)+" standard and "+N(100-x)+" custom jobs, with B’s percentages. The total is "+N(eq)+"."]),
          P("Find the smallest number of standard jobs for which studio B finishes more jobs on time than studio A.",2,ans.int(least),[
            "With "+M("k")+" standard jobs, B finishes "+M(num(bu/100)+"k+"+num(bl/100)+"(100-k)="+num((bu-bl)/100)+"k+"+bl)+" jobs on time.",
            "This number increases with "+M("k")+". At "+N(least-10)+" it is "+N(total(bu,bl,least-10))+", which is not greater than "+N(A)+". The next possible value is "+N(least)+", giving "+N(total(bu,bl,least))+"."]),
          P("With this number of standard jobs, find how many more jobs studio B finishes on time than studio A.",1,ans.int(margin),[
            "Subtract the total for A from the total for B to get "+N(margin)+"."]),
          P("Suppose both studios handle the same number of standard jobs. Why can studio B never finish more jobs on time than studio A?",2,
            ans.choice(rng,options[0],options.slice(1),3),[
              "For each studio, multiply the percentage for each type by the number of jobs of that type, then add.",
              "The numbers of jobs are the same for both studios, and A’s percentage is greater for each type, so A’s total is always greater."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
