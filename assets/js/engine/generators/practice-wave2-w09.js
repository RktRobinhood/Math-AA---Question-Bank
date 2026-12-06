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
    title:"Find the earliest withdrawal a fixed monthly top-up can support",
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
        stem:"A savings plan would just reach its target at the end of month "+N(n)+". The account earns "+M(num(basis/100)+"\\%")+" interest each month. The existing opening balance and regular payments will stay the same. The saver needs one extra withdrawal of "+N(withdraw)+" euros at the end of a month from "+N(first)+" to "+N(n-1)+", inclusive. To offset this, they can make an extra deposit of "+money(top)+" euros at the end of every month from month "+N(start)+" to month "+N(n)+", inclusive, regardless of when they withdraw. Monthly interest is added before any end-of-month transactions. There are sufficient funds to make the withdrawal. Ignore fees and do not round intermediate values.",
        parts:[
          P("By the end of the final month, how much do the extra deposits add to the balance, in euros, to two decimal places?",3,ans.dp(deposits,2),[
            "The final deposit earns no interest before the target date. The first earns "+N(n-start)+" months of compound interest.",
            "The deposit effect is the sum of those future values: "+M(dp(top,2)+"\\left(1+"+num(r)+"+\\cdots+"+num(r)+"^{"+(n-start)+"}\\right)")+".",
            "This gives "+money(deposits)+" euros."]),
          P("If the withdrawal is made at the end of month "+N(first)+", by how much does it reduce the final balance compared with no withdrawal, in euros, to two decimal places?",2,ans.dp(loss(first),2),[
            "The withdrawal removes both the withdrawn amount and the interest it would have earned for the remaining months.",
            "The reduction is "+M(num(withdraw)+"\\times"+num(r)+"^{"+(n-first)+"}")+", giving "+money(loss(first))+" euros."]),
          P("Find the earliest month at whose end the withdrawal can be made while still reaching the savings target.",2,ans.int(month),[
            "The original plan just reaches the target, so compare only the effects of the new deposits and withdrawal.",
            "The loss from withholding this money decreases as withdrawal is delayed. Month "+N(month-1)+" would cost "+money(loss(month-1))+" euros at the end, more than the extra deposits. Month "+N(month)+" would cost "+money(loss(month))+" euros, which is covered."]),
          P("At the earliest feasible withdrawal date, how far above the target is the final balance, in euros, to two decimal places?",2,ans.dp(excess,2),[
            "Subtract the final value of the withdrawal from the final value of all the extra deposits.",
            "Use unrounded intermediate values and report "+money(excess)+" euros above the target."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
