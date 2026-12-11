/* Original Practice, inspired by 2024 games. */

(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=fmt.m,N=x=>M(fmt.num(x)),F=(n,d)=>M(fmt.frac(n,d));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const MC=(rng,values,correct)=>{const a=values.map(([value,text])=>({value,text}));return ans.choice(rng,a.find(i=>i.value===correct),a.filter(i=>i.value!==correct));};

 const modes=[["choose-full-house",3,"Count two distinct card-hand patterns"],["balance-hand-tokens",5,"Choose a payout using exact hand counts"]];
 function reg(unknown,level,title,build){register({type:"t1-games-2024-card-hand-ranks",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.10"],skills:["AHL1.10.combinations","AHL1.10.counting-principle"],unknown,title,representation:"words",levels:[level],calculator:false,format:"value",situationKey:"game-year-2024",build});}

 const C=(n,k)=>{let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return Math.round(x);};
 for(const [unknown,level,title] of modes)reg(unknown,level,title,({rng:r})=>{
   const ranks=r.int(3,8),suits=r.int(3,6),two=C(ranks,2)*C(suits,2)**2*(ranks-2)*suits,full=ranks*(ranks-1)*C(suits,3)*C(suits,2);
   const g=(a,b)=>b?g(b,a%b):a, d=g(two,full), mode=r.int(0,2), base=full/d, bonus=two/d+(mode===0?-1:mode===2?1:0);
   let stem="A card puzzle uses "+N(ranks)+" ranks, each with "+N(suits)+" cards in distinct suits. A hand is five cards drawn uniformly without replacement, with order ignored. Two pairs means the rank pattern $2,2,1$. A full house has the pattern $3,2$.";
   if(level===5)stem+=" The two-pair plan earns "+N(base)+" tokens only on two pairs. The full-house plan earns "+N(bonus)+" tokens only on a full house.";
   const parts=[
     P("Find the number of two-pair hands.",level===5?3:2,ans.int(two),
       "Choose the two paired ranks without ordering them, choose two suits for each pair, then choose a different rank and any suit for the single card: "+M("\\binom{"+ranks+"}{2}\\binom{"+suits+"}{2}^{2}("+ranks+"-2)"+suits+"="+fmt.num(two))+"."),
     P("Find the number of full houses.",level===5?3:3,ans.int(full),
       "Choose the triple rank and its three suits, then a different rank and its two suits. The rank roles differ, so use "+M(ranks+"("+ranks+"-1)\\binom{"+suits+"}{3}\\binom{"+suits+"}{2}="+fmt.num(full))+".")
   ];
   if(level===5)parts.push(
     P("By what factor is a two-pair hand more likely than a full house?",2,ans.frac(two,full),"The total number of possible hands cancels, so the factor is "+F(two,full)+"."),
     P("Which plan earns more tokens on average per draw?",2,MC(r,[[0,"The two-pair plan"],[1,"Both plans have the same mean"],[2,"The full-house plan"]],mode),
       "Multiply each winning-hand count by the corresponding award and compare: "+N(two*base)+" versus "+N(full*bonus)+". Both products have the same denominator when converted to expected tokens.")
   );
   return {stem,parts,params:{ranks,suits,base,bonus,mode}};
 });
})(typeof window==="undefined"?globalThis:window);
