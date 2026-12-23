/* Original Practice Challenge W2-09 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num,dp}=fmt;
  const M=x=>"$"+x+"$", N=x=>M(num(x)), money=x=>M(dp(x,2));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  E.register({
    home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],calculator:true,
    type:"t1-ai-annuity",unknown:"earliest-withdrawal-with-a-fixed-top-up",
    representation:"words",format:"value",levels:[5],syllabus:["1.7"],
    skills:["AI-SL1.7.future-value-deposits","AI-SL1.7.outstanding-balance","AI-SL1.7.number-of-payments"],
    title:"Find the earliest withdrawal that extra monthly deposits allow",
    build({rng}){
      const n=rng.int(6,10), first=2, start=rng.int(2,4);
      const month=rng.int(first+1,n-1), basis=rng.pick([50,75,100,125,150,200]);
      const r=1+basis/10000, withdraw=20*rng.int(11,28), cash=n-start+1;
      const factor=Array.from({length:cash},(_,i)=>r**i).reduce((a,b)=>a+b,0);
      const loss=m=>withdraw*r**(n-m);
      const cents=Math.round(100*(loss(month)+loss(month-1))/(2*factor));
      const top=cents/100, deposits=top*factor, excess=deposits-loss(month);
      return {
        params:{n,first,start,basis,withdraw,cents,month},
        stem:"With its present regular payments, a savings plan will contain exactly the target amount at the end of month "+N(n)+". The account pays "+M(num(basis/100)+"\\%")+" interest each month. The saver now needs to withdraw "+N(withdraw)+" euros once, at the end of one of the months from month "+N(first)+" to month "+N(n-1)+", inclusive. To make up for this, the saver will make an extra deposit of "+money(top)+" euros at the end of every month from month "+N(start)+" to month "+N(n)+", inclusive. The regular payments do not change. Each month, interest is added before any payment or withdrawal is made, and there is always enough money in the account for the withdrawal.",
        parts:[
          P("Find the amount that the extra deposits add to the balance at the end of month "+N(n)+". Give your answer in euros, to two decimal places.",3,ans.dp(deposits,2),[
            "The final deposit earns no interest. The first earns compound interest for "+N(n-start)+(n-start===1?" month.":" months."),
            "The amount added is the sum of the future values: "+M(dp(top,2)+"\\left(1+"+num(r)+"+\\cdots+"+num(r)+"^{"+(n-start)+"}\\right)")+".",
            "This gives "+money(deposits)+" euros."]),
          P("Suppose that the withdrawal is made at the end of month "+N(first)+". Find the amount by which it reduces the balance at the end of month "+N(n)+". Give your answer in euros, to two decimal places.",2,ans.dp(loss(first),2),[
            "The withdrawal removes both the withdrawn amount and the interest it would have earned for the remaining months.",
            "The reduction is "+M(num(withdraw)+"\\times"+num(r)+"^{"+(n-first)+"}")+", giving "+money(loss(first))+" euros."]),
          P("The withdrawal is made at the end of month "+M("m")+". Find the smallest value of "+M("m")+" for which the plan still reaches its target.",2,ans.int(month),[
            "The original plan just reaches the target, so compare only the effects of the new deposits and withdrawal.",
            "The later the withdrawal is made, the less it reduces the final balance. A withdrawal in month "+N(month-1)+" reduces it by "+money(loss(month-1))+" euros, which is more than the extra deposits add. A withdrawal in month "+N(month)+" reduces it by "+money(loss(month))+" euros, which is less than they add."]),
          P("For this value of "+M("m")+", find the amount by which the final balance is greater than the target. Give your answer in euros, to two decimal places.",2,ans.dp(excess,2),[
            "Subtract the final value of the withdrawal from the final value of all the extra deposits.",
            "Using unrounded values, the final balance is "+money(excess)+" euros above the target."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
