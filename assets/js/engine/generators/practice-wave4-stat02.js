/* Original Practice Wave 4: a mean recovers the missing entries, but spread identifies the file. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const F=n=>"$"+fmt.num(n)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const C=(rng,options,key)=>ans.choice(rng,options.find(x=>x.value===key),options.filter(x=>x.value!==key),options.length);
  const meanOf=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const pop=a=>Math.sqrt(a.reduce((sum,v)=>sum+(v-meanOf(a))**2,0)/a.length);
  const sig=(n,p)=>Number(n.toPrecision(p));
  // These profiles preserve the mean. Retain true ties at 3 significant figures
  // only when one more significant figure actually separates the two spreads.
  const rounding=[];
  for(let k=1;k<=3;k++)for(let q=140;q<=168;q+=4)for(let t=92;t<=108;t+=4){
    const first=[-300,-q,0,t,q,300-t].map(x=>x*k);
    const second=first.slice();
    second[2]+=k;second[3]-=k;
    const a=pop(first),b=pop(second);
    if(sig(a,3)===sig(b,3)&&sig(a,4)!==sig(b,4))rounding.push([first,second]);
  }
  register({
    type:"t4-cw4-which-measurement-log",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["4.3"],skills:["SL4.3.mean-totals","SL4.3.sd-variance","SL4.3.constant-changes","SL4.3.compare-average-spread"],
    unknown:"recover-missing-readings-and-test-precision",representation:"table",format:"value",
    levels:[5],calculator:true,title:"Which measurement file fits the summary?",
    build({rng}){
      const mode=rng.pick(["only-a","only-b","rounded-tie","neither"]);
      const shift=rng.pick([-5,-3,-2,2,3,5,7]);
      let center,patterns;
      if(mode==="rounded-tie"){
        const [u,v]=rng.pick(rounding);
        patterns=rng.pick([true,false])?[u,v]:[v,u];
        center=Math.max(...patterns.flat().map(Math.abs))+rng.int(41,160);
      }else{
        const u=rng.int(3,8),v=u+rng.int(2,7),w=v+rng.int(3,9),k=rng.int(1,3);
        patterns=[[-w,-v,-u,u,v,w].map(x=>k*x),[-w+2,-v+1,-u,u,v-1,w-2].map(x=>k*x)];
        if(rng.pick([true,false]))patterns.reverse();
        center=Math.max(...patterns.flat().map(Math.abs))+rng.int(18,70);
      }
      const logs=patterns.map(a=>rng.shuffle(a).map(v=>center+v));
      const missing=[rng.int(0,5),rng.int(0,5)],deviations=logs.map(pop);
      const reported=mode==="rounded-tie"||mode==="only-a"?sig(deviations[0],3):
        mode==="only-b"?sig(deviations[1],3):sig(Math.max(...deviations)+3,3);
      const fits=deviations.map(x=>sig(x,3)===reported);
      const expected=mode==="rounded-tie"?"both":mode==="neither"?"neither":mode==="only-a"?"a":"b";
      const choice=[
        O("a","Only file A, although both files agree with the mean.","Compare each rounded standard deviation with the given value."),
        O("b","Only file B, although both files agree with the mean.","Compare each rounded standard deviation with the given value."),
        O("both","Both files. A fourth significant figure would be needed to choose between them.","The two rounded standard deviations are equal, although the unrounded values differ."),
        O("neither","Neither file, although both files agree with the mean.","Both rounded standard deviations differ from the given value.")
      ];
      return {params:{mode,shift,center,logs,missing,deviations,reported,fits},
        stem:"The table shows two files, A and B. Each may be the record of the same six sensor readings, and one reading is missing from each file. A constant of "+F(shift)+" was added to each of the six original readings. The new values have mean "+F(center+shift)+" and population standard deviation $"+fmt.sf(reported,3)+"$, correct to three significant figures.",
        table:{head:["Reading","File A","File B"],rows:Array.from({length:6},(_,i)=>[F(i+1),...logs.map((x,j)=>missing[j]===i?"?":F(x[i]))])},
        parts:[
          P("Find the mean of the original readings.",1,ans.int(center),"Subtract the constant from the mean of the new values. The original mean is "+F(center)+"."),
          P("Find the sum of the six original readings.",1,ans.int(center*6),"Multiply the original mean by "+F(6)+"."),
          ...logs.map((x,i)=>P("Find the missing reading in file "+(i?"B":"A")+" that gives the mean in part (a).",1,ans.int(x[missing[i]]),
            "Subtract the sum of the five known readings from the sum in part (b). The missing reading is "+F(x[missing[i]])+".")),
          ...logs.map((x,i)=>P("Find the population standard deviation of the six readings in file "+(i?"B":"A")+". Give your answer to three significant figures.",1,ans.sf(deviations[i]),
            "Enter all six readings in a list and use one-variable statistics. Use the population value, not the sample value. It is $"+fmt.sf(deviations[i],3)+"$.")),
          P("Why can the standard deviations of the readings in the files be compared directly with $"+fmt.sf(reported,3)+"$?",2,
            C(rng,[O("unchanged","Adding the constant changes each reading and the mean by the same amount, so the deviations from the mean do not change.","The population sum of squared deviations and the number of readings are unchanged."),
              O("same-shift","The standard deviation increases by the same amount as the mean.","Shifting every reading leaves the distances from the new mean unchanged."),
              O("rescales","The standard deviation is multiplied by the constant.","The constant is added to the readings, not multiplied by them.")],"unchanged"),
            "A reading and its mean both shift by "+F(shift)+", so their difference is unchanged. The population standard deviation stays the same."),
          P("Which files agree with the standard deviation of $"+fmt.sf(reported,3)+"$ given to three significant figures?",3,C(rng,choice,expected),
            "Both completed files have mean "+F(center)+". Compare the population standard deviations after rounding to three significant figures: A is $"+fmt.sf(deviations[0],3)+"$, B is $"+fmt.sf(deviations[1],3)+"$.",
            mode==="rounded-tie"?"At four significant figures, A is $"+fmt.sf(deviations[0],4)+"$ and B is $"+fmt.sf(deviations[1],4)+"$. The question does not give this extra figure.":
            mode==="neither"?"Neither rounded value equals the given standard deviation, so neither file can be the correct record.":
            "Only the rounded value from file "+(mode==="only-a"?"A":"B")+" matches the given standard deviation.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
