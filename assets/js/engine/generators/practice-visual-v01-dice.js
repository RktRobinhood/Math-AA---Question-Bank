/* V01: compare two legal strategies under a common dice model. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", F=(a,b)=>M(fmt.frac(a,b));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const polygon=(x,y)=>({type:"polygon",points:[[x,y],[x+1.6,y],[x+1.6,y+1.6],[x,y+1.6]]});
  const txt=(x,y,text)=>({type:"text",at:[x,y],text});
  const graph={alt:"Plan A: two dice, keep the higher roll. Plan B: one die, add the bonus.",shapes:[
    polygon(0.7,1.3),polygon(2.6,1.3),polygon(7.5,1.3),
    {type:"circle",centre:[1.5,2.1],radius:.12,fill:true},
    {type:"circle",centre:[3.15,1.85],radius:.12,fill:true},
    {type:"circle",centre:[3.65,2.35],radius:.12,fill:true},
    {type:"circle",centre:[8.3,2.1],radius:.12,fill:true},
    txt(2.45,3.8,"Plan A"),txt(8.3,3.8,"Plan B"),
    txt(2.45,0.3,"Keep higher"),txt(8.3,0.3,"Add bonus")
  ]};
  const type="t4-v01-dice-strategy", skills=["SL4.6.sample-space-grid","SL4.5.equally-likely"];
  const core={type,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["4.6"],skills,representation:"graph",format:"value",situationKey:"dice-strategy-plans"};
  const aNum=(n,t)=>n*n-(t-1)*(t-1);
  const bNum=(n,b,t)=>Math.min(n,Math.max(0,n-t+b+1));
  const diff=(n,b,t)=>aNum(n,t)-n*bNum(n,b,t);
  function setup(rng){
    const [n,b]=rng.pick([[12,2],[16,2],[16,3],[20,2],[20,3],[20,4],[24,3],[24,4]]);
    const good=Array.from({length:n},(_,i)=>i+1).filter(t=>diff(n,b,t)>0);
    const mid=rng.pick(good.slice(1,-1)), high=rng.pick(Array.from({length:n-good.at(-1)},(_,i)=>good.at(-1)+i+1).filter(t=>diff(n,b,t)<0));
    const stem="In a game, a player reaches the target if their score is greater than or equal to the target. Each die is fair and has faces numbered from "+M(1)+" to "+M(n)+". Rolls are independent. In Plan A, the player rolls two dice and the score is the higher result. In Plan B, the player rolls one die and the score is the result plus "+M(b)+".";
    return {n,b,mid,high,good,stem};
  }
  const target=t=>" The target is "+M(t)+".";
  // Parentheses make the squared fraction unambiguous in the worked solution.
  const probA=(n,t)=>"Plan A fails only if both rolls are below the target. The probability of success is "+M("1-\\left("+fmt.frac(t-1,n)+"\\right)^{2}="+fmt.frac(aNum(n,t),n*n))+".";
  const probB=(n,b,t)=>"With the bonus, all rolls from "+M(t-b)+" through "+M(n)+" succeed. The probability is "+F(bNum(n,b,t),n)+".";
  register({...core,unknown:"count-one-roll",title:"Dice strategy: count the winning faces",levels:[1],calculator:false,
    build({rng}){const {n,b,mid:t,stem}=setup(rng);return {graph,params:{n,b,t},stem:stem+target(t),parts:[
      P("Find the probability that Plan B reaches the target. Give an exact fraction.",2,ans.frac(bNum(n,b,t),n),probB(n,b,t))
    ]};}});
  register({...core,unknown:"use-the-complement",title:"Dice strategy: use the complement",levels:[2],calculator:false,
    skills:[...skills,"SL4.5.complement"],
    build({rng}){const {n,b,mid:t,stem}=setup(rng);return {graph,params:{n,b,t},stem:stem+target(t),parts:[
      P("Find the probability that the result of a single roll is below the target.",1,ans.frac(t-1,n),"Faces below "+M(t)+" are the first "+M(t-1)+" faces."),
      P("Find the probability that Plan A reaches the target.",3,ans.frac(aNum(n,t),n*n),probA(n,t))
    ]};}});
  register({...core,unknown:"rescue-a-missed-roll",title:"Dice strategy: use the second roll",levels:[3],calculator:false,
    skills:[...skills,"SL4.6.conditional-diagram"],
    build({rng}){const {n,b,mid:t,stem}=setup(rng);return {graph,params:{n,b,t},stem:stem+target(t),parts:[
      P("Given that the first roll in Plan A is below the target, find the probability that Plan A reaches the target.",2,ans.frac(n-t+1,n),"The known first roll cannot succeed. Independence leaves the second roll unchanged."),
      P("Find the probability that, in Plan A, the first roll is below the target and the second roll reaches the target.",2,ans.frac((t-1)*(n-t+1),n*n),"Multiply the probability that the first roll is below the target by the probability that the second roll reaches it."),
      P("Hence, or otherwise, find the probability that Plan A reaches the target.",2,ans.frac(aNum(n,t),n*n),"Either the first roll reaches the target, or the first roll is below it and the second roll reaches it.",probA(n,t))
    ]};}});
  register({...core,unknown:"compare-two-targets",title:"Dice strategy: when the better plan changes",levels:[4],calculator:true,
    skills:[...skills,"SL4.5.complement"],
    build({rng}){const {n,b,mid:t,high:u,stem}=setup(rng);
      const question=(k)=>"The target is "+M(k)+". Find the probability that Plan A reaches the target minus the probability that Plan B reaches the target. Give an exact fraction.";
      return {graph,params:{n,b,t,u},stem,parts:[
        P(question(t),3,ans.frac(diff(n,b,t),n*n),probA(n,t),probB(n,b,t),"Subtract. A positive result means that Plan A is more likely to reach the target."),
        P(question(u),3,ans.frac(diff(n,b,u),n*n),probA(n,u),probB(n,b,u),"Subtract. A negative result means that Plan B is more likely to reach the target.")
      ]};}});
  register({...core,unknown:"recover-the-winning-window",title:"Dice strategy: find the targets that favour Plan A",levels:[5],calculator:true,
    syllabus:["4.6","1.8"],skills:[...skills,"SL4.5.complement","AI-SL1.8.polynomial-equation","AI-SL1.8.select-roots"],
    build({rng}){const {n,b,mid:t,good,stem}=setup(rng);const min=good[0],max=good.at(-1);
      const notation="Let the target be "+M("T")+" and let "+M("x=T-1")+". Compare "+M("1-\\left(\\dfrac{x}{"+n+"}\\right)^{2}")+" with "+M("\\dfrac{"+(n+b)+"-x}{"+n+"}")+" for the given targets.";
      const bounds="The boundary equation is "+M("x^{2}-"+n+"x+"+(n*b)+"=0")+". Plan A is more likely to reach the target strictly between its roots. Check the integer targets after converting back from "+M("x")+".";
      return {graph,params:{n,b,t},stem:stem+" The target is an integer from "+M(b+2)+" to "+M(n)+", inclusive.",parts:[
        P("Find the probability that Plan A reaches the target when the target is "+M(t)+".",2,ans.frac(aNum(n,t),n*n),probA(n,t)),
        P("Find the smallest target that Plan A is more likely to reach than Plan B.",3,ans.int(min),notation,bounds,"The first allowed target between the boundaries is "+M(min)+"."),
        P("Find the largest target that Plan A is more likely to reach than Plan B.",3,ans.int(max),bounds,"The last allowed target between the boundaries is "+M(max)+".")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
