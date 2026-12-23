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
    levels:[5],calculator:true,title:"Compare the costs of repaying a loan early",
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
      const comparisons="From today, option B costs €"+euro(delayed)+" and option C costs €"+euro(finish)+". Compare the unrounded values.";
      return {params:{q,term,now,later,principal,laterFee,mode},stem:"A group borrows €"+euro(principal)+" at "+F(1200/q).slice(0,-1)+"\\%$ nominal annual interest, compounded monthly. The loan is repaid in "+F(term)+" equal payments, one at the end of each month. Payment "+F(now)+" has just been made. The group now has three options. Option A: pay the remaining balance now, together with a fee. Option B: continue the monthly payments up to and including payment "+F(later)+", then immediately pay the remaining balance and a fee of €"+euro(laterFee)+". Option C: continue the monthly payments until the loan is repaid. The cost of an option is the total amount paid from now on. Give answers in euros correct to two decimal places.",
        parts:[
          P("Find the monthly payment, in euros.",2,answer(pay),
            "Use the finance solver on the calculator with present value €"+euro(principal)+", "+F(term)+" payments in total, "+F(12)+" payments and "+F(12)+" compounding periods per year, payments at the end of each period, and future value zero. The monthly payment is €"+euro(pay)+"."),
          P("Find the remaining balance, in euros, immediately after payment "+F(now)+".",2,answer(B(now)),
            "The balance is the present value of the remaining "+F(term-now)+" payments. Keep the unrounded payment in the calculation. The balance is €"+euro(B(now))+"."),
          P("Find the cost of option B, in euros.",3,answer(delayed),
            "Add the next "+F(later-now)+" payments, the balance just after payment "+F(later)+" (€"+euro(B(later))+"), and the fee."),
          P("Which of options B and C has the lower cost?",2,pick(rng,binding,[
            O("delay","Option B"),O("finish","Option C"),O("both","Neither, because their costs are exactly equal.")
          ]),comparisons),
          P("Find the greatest fee for option A, in euros and cents, for which option A costs less than both of the other options.",3,answer(maxFee),
            "Subtract the remaining balance now from the lower cost of options B and C. The fee must be less than this difference. Do not round the difference before comparing.",
            "The greatest fee is €"+euro(maxFee)+". With a fee of €"+euro(maxFee+1)+", option A does not cost less than both of the other options.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
