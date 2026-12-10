/* AI SL Wave 5: exact fee boundary when two future loan-payment plans compete. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const euro=c=>ans.dp(c/100,2).display;
  const answer=c=>ans.dp(c/100,2);
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["AI-SL1.7.find-payment","AI-SL1.7.outstanding-balance","AI-SL1.7.compare-interpret"];
  register({type:"t1-cw5-early-payoff-fee",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["1.7"],skills,unknown:"find-strict-early-settlement-fee-cap",representation:"words",format:"value",
    levels:[5],calculator:true,title:"What early repayment fee is still worth paying?",
    build({rng}){
      const mode=rng.pick(["later-binds","maturity-binds","exact-tie"]),q=rng.pick(mode==="exact-tie"?[60,75,80,100,120]:[100,120,150,200]);
      const r=1/q, term=mode==="exact-tie"?3:rng.pick([18,24,30]),
        now=mode==="exact-tie"?1:rng.pick([4,6,8]),later=mode==="exact-tie"?2:now+rng.pick([3,5,7]);
      const scale=rng.int(1,2),g=q+1;
      const principal=mode==="exact-tie"?scale*q*(g*g+q*g+q*q):10000*rng.int(45,180);
      const pv=n=>(1-(1+r)**(-n))/r;
      const pay=mode==="exact-tie"?scale*g**3:principal/pv(term);
      const B=j=>mode==="exact-tie"?(j===1?scale*q*(g*g+q*g):scale*q*g*g):pay*pv(term-j);
      const finish=(term-now)*pay, delayBase=(later-now)*pay+B(later);
      const laterFee=mode==="exact-tie"?pay-B(later):
        Math.round(finish-delayBase)+(mode==="later-binds"?-1:1)*rng.int(25,75);
      const delayed=delayBase+laterFee, threshold=Math.min(delayed,finish)-B(now);
      const maxFee=mode==="exact-tie"?threshold-1:Math.ceil(threshold-1e-8)-1;
      const binding=mode==="exact-tie"?"both":mode==="later-binds"?"delay":"finish";
      const comparisons="From today, delayed settlement costs €"+euro(delayed)+" and keeping the loan costs €"+euro(finish)+". Compare their unrounded totals.";
      return {params:{q,term,now,later,principal,laterFee,mode},stem:"A group borrows €"+euro(principal)+" at "+F(1200/q)+" percent nominal interest per year, compounded monthly. It repays the loan with "+F(term)+" equal end-of-month payments, leaving no balance. Today, payment "+F(now)+" has just been made. The group can repay the remaining balance today plus a fee, make regular payments through payment "+F(later)+" and clear the remaining balance just after that payment for an extra fee of €"+euro(laterFee)+", or keep the loan to the end. Compare only euros paid from today onwards, without discounting. Use unrounded values in calculations and give currency answers to the nearest cent.",
        parts:[
          P("Find the regular monthly payment in euros.",2,answer(pay),
            "Use the loan solver with present value €"+euro(principal)+", "+F(term)+" payments, monthly payments and compounding, end-of-period timing, and zero future value. Take the positive payment amount, €"+euro(pay)+"."),
          P("Find the balance in euros immediately after today's payment.",2,answer(B(now)),
            "The balance is the present value of the remaining "+F(term-now)+" payments. Keep the unrounded payment in the calculation. The balance is €"+euro(B(now))+"."),
          P("Find the total future cost in euros if the group chooses delayed settlement.",3,answer(delayed),
            "Add the next "+F(later-now)+" payments, the balance just after payment "+F(later)+" (€"+euro(B(later))+"), and the delayed fee."),
          P("Which alternative sets the tighter limit on an immediate fee?",2,pick(rng,binding,[
            O("delay","Delayed settlement"),O("finish","Keeping the loan until the end"),O("both","Neither is tighter; their future costs are exactly equal.")
          ]),comparisons,"An immediate payment must beat the cheaper of these two alternatives."),
          P("Find the greatest immediate fee, in euros and in whole cents, for which repaying today is strictly cheaper than both alternatives.",3,answer(maxFee),
            "Subtract today's balance from the smaller future cost. The fee must be strictly below that difference. Check whole cents without rounding the difference first.",
            "The last qualifying fee is €"+euro(maxFee)+". The next cent, €"+euro(maxFee+1)+", is not strictly cheaper.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
