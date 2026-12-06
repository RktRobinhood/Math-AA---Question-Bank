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
    title:"When a different mix reverses the overall ranking",
    build({rng}){
      const [au,al,bu,bl]=rng.pick(rates), x=rng.pick(allowed.slice(0,4));
      const total=(a,b,k)=>(a*k+b*(100-k))/100;
      const A=total(au,al,x), eq=total(bu,bl,x);
      const least=allowed.find(k=>total(bu,bl,k)>A), margin=total(bu,bl,least)-A;
      const options=[
        O("same-weights","A has the higher rate in each category, and the two category rates are given the same weights in the two totals.","Use matching category proportions before comparing the weighted totals."),
        O("same-total","Both studios handle the same total number of jobs, so category proportions cannot change the comparison.","Equal total sizes do not imply equal proportions in each category."),
        O("raw-average","The overall rate is the simple average of the two category rates regardless of the category sizes.","A category with more jobs has more weight."),
      ];
      return {
        params:{au,al,bu,bl,x},
        stem:"Two print studios each handle "+N(100)+" jobs. Each job is either a standard job or a custom job. The table gives the percentage of each category finished by its deadline. Studio A handled "+N(x)+" standard jobs. The number of standard jobs at studio B is a positive multiple of ten, and both categories must be represented.",
        table:{head:["Studio","Standard jobs on time","Custom jobs on time"],rows:[["A",percent(au),percent(al)],["B",percent(bu),percent(bl)]]},
        parts:[
          P("How many of studio A’s jobs were finished on time?",2,ans.int(A),[
            "Work out the number finished on time in each category, then add: "+M(num(au/100)+"\\cdot"+x+"+"+num(al/100)+"\\cdot"+(100-x)+"="+A)+"."]),
          P("If studio B had the same mix as studio A, how many of B’s jobs would be finished on time?",2,ans.int(eq),[
            "Keep the counts at "+N(x)+" standard and "+N(100-x)+" custom, but use B’s rates. The total is "+N(eq)+"."]),
          P("Find the smallest number of standard jobs studio B must handle to finish strictly more jobs on time than studio A overall.",2,ans.int(least),[
            "With "+M("k")+" standard jobs, B finishes "+M(num(bu/100)+"k+"+num(bl/100)+"(100-k)="+num((bu-bl)/100)+"k+"+bl)+" jobs on time.",
            "The count increases with "+M("k")+". At "+N(least-10)+" it is "+N(total(bu,bl,least-10))+", not strictly above "+N(A)+". The next allowed count is "+N(least)+", giving "+N(total(bu,bl,least))+"."]),
          P("With that smallest mix, how many more jobs did B finish on time than A?",1,ans.int(margin),[
            "Subtract A’s count from the new total for B to get "+N(margin)+"."]),
          P("If both studios instead had any identical category mix, why could B never lead overall?",2,
            ans.choice(rng,options[0],options.slice(1),3),[
              "Multiply each studio’s standard rate by the common standard proportion and each custom rate by the common custom proportion.",
              "A’s rate is strictly greater in each category, so combining them with the same positive weights preserves A’s lead."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
