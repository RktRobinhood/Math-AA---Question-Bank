/* Original practice family inspired by Elden Ring (2022): a simplified geometric upgrade model. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t1-games-2022-upgrade-budget";
  const core={type,home:"aa-sl",syllabus:["1.3"],skills:["SL1.3.nth-term","SL1.3.sum","SL1.3.model"],representation:"table",format:"value",situationKey:"games-2022-upgrade-budget",calculator:false};
  const costs=(a,p,d,n)=>Array.from({length:n},(_,i)=>a*p**i/d**i);
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const rate=(p,d)=>100*(p-d)/d;
  const serial=(a,p,d,n)=>M(fmt.num(a)+"\\,\\dfrac{("+fmt.num(p/d)+")^{"+n+"}-1}{"+fmt.num(p/d-1)+"}");
  function display(a,p,d, extra={}){
    const rows=[["First upgrade",F(a)+" tokens"],["Cost increase",M(fmt.pct(rate(p,d)))]];
    if(extra.budget!==undefined) rows.push(["Budget",F(extra.budget)+" tokens"]);
    return {stem:"In a game, players pay tokens for upgrades. Each upgrade costs a fixed percentage more than the previous one, and upgrades must be bought in order."+(extra.budget!==undefined?" A player has the budget shown in the table. Do not round the cost of any upgrade.":""),
      table:{head:["Item","Value"],rows},params:{a,p,d,...extra}};
  }
  register({...core,unknown:"compare-one-upgrade-with-total-cost",title:"Upgrade budget: one cost and the total cost",levels:[2],build({rng:r}){
    const [p,d]=r.pick([[3,2],[5,4],[9,8]]),n=r.int(2,4),a=d**(n-1)*r.int(2,16),C=costs(a,p,d,n);
    return {...display(a,p,d,{n}),parts:[
      P("Find the cost, in tokens, of upgrade number "+F(n)+".",2,ans.int(C[n-1]),
        "Each upgrade multiplies the preceding cost by "+F(p/d)+".",M(fmt.num(a)+"\\times "+fmt.num(p/d)+(n===2?"":"^{"+(n-1)+"}")+"="+fmt.num(C[n-1]))+"."),
      P("Find the total cost, in tokens, of the first "+F(n)+" upgrades.",2,ans.int(sum(C)),
        "Add each cost: "+M(C.map(fmt.num).join("+")+"="+fmt.num(sum(C)))+".","The total is the sum of all the costs, not only the cost of the last upgrade.")
    ]};
  }});
  register({...core,syllabus:["1.3","1.7"],skills:[...core.skills,"SL1.7.solve-with-logs"],unknown:"solve-and-check-an-upgrade-budget",title:"Upgrade budget: find the maximum number of upgrades",levels:[4],calculator:true,build({rng:r}){
    const [p,d]=r.pick([[3,2],[5,4]]), target=r.int(4,7), a=d**(target-1)*r.int(2,7);
    const boundary=sum(costs(a,p,d,target)), gap=costs(a,p,d,target+1)[target];
    const delta=r.pick([-1,0,1])*r.int(1,Math.floor(Math.min(gap-1,15))), budget=boundary+delta;
    const actual=target-(delta<0?1:0), spent=sum(costs(a,p,d,actual)), next=costs(a,p,d,actual+1)[actual];
    const limitD=a*d,limitN=limitD+budget*(p-d), reduced=fmt.Q(limitN,limitD);
    const limitTex=reduced.d===1?fmt.num(reduced.n):"\\dfrac{"+fmt.num(reduced.n)+"}{"+fmt.num(reduced.d)+"}";
    const logWork=["For "+M("n")+" upgrades, the total is "+serial(a,p,d,"n")+" tokens.", "The total must be at most the budget. Rearrange this inequality to "+M("("+fmt.num(p/d)+")^n\\leq "+limitTex)+".",
      "Taking logarithms does not change the direction of the inequality, because "+F(p/d)+" is greater than one: "+M("n\\leq \\dfrac{\\ln K}{\\ln("+fmt.num(p/d)+")}")+". Check the whole number using unrounded totals."];
    return {...display(a,p,d,{budget}),parts:[
      P("The player can buy "+M("n")+" upgrades if "+M("("+fmt.num(p/d)+")^n\\leq K")+". Find the exact value of "+M("K")+".",2,ans.frac(limitN,limitD,{sigfigs:undefined,tolerance:1e-10,display:M(limitTex)}),...logWork.slice(0,2)),
      P("Find the maximum number of upgrades the player can buy.",3,ans.int(actual),...logWork,
        "The first "+F(actual)+" cost "+F(spent)+" tokens. The first "+F(actual+1)+" cost "+F(spent+next)+" tokens. Compare both with the budget of "+F(budget)+" tokens."),
      P("The player buys this number of upgrades. Find how many more tokens the player needs to buy the next upgrade.",2,ans.dec(spent+next-budget),
        "The next upgrade costs "+F(next)+" tokens, and there are "+F(budget-spent)+" tokens left.",
        "The player still needs "+M(fmt.num(next)+"-"+fmt.num(budget-spent)+"="+fmt.num(spent+next-budget))+" tokens.")
    ]};
  }});
})(typeof window==="undefined"?globalThis:window);
