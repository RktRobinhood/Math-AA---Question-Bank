/* Original Practice, inspired by 2026 games. */

(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=fmt.m,N=x=>M(fmt.num(x)),F=(n,d)=>M(fmt.frac(n,d));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const MC=(rng,values,correct)=>{const a=values.map(([value,text])=>({value,text}));return ans.choice(rng,a.find(i=>i.value===correct),a.filter(i=>i.value!==correct));};

 const modes=[["score-target",4,"Find a binomial probability from a number of points"],["change-target",5,"Compare two shooting plans for different numbers of points"]];
 function reg(unknown,level,title,build){register({type:"t4-games-2026-shot-plan-comeback",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:level===5?["4.8","4.7"]:["4.8"],skills:level===5?["SL4.8.cumulative-probability","SL4.8.binomial-in-context","SL4.7.expected-value"]:["SL4.8.cumulative-probability","SL4.8.binomial-in-context"],unknown,title,representation:"words",levels:[level],calculator:true,format:"value",situationKey:"game-year-2026",build});}

 const mass=(p,k)=>{const choose=[1,3,3,1][k];return choose*p**k*(100-p)**(3-k);};
 const atLeast=(p,k)=>{let q=0;for(let j=k;j<=3;j++)if(j>=0)q+=mass(p,j);return q;};
 const bag=[[],[],[]];
 for(let p=48;p<=78;p+=2)for(let q=30;q<=68;q+=2){
   const f=atLeast(p,2)-atLeast(q,2),g=atLeast(p,3)-atLeast(q,2);
   if(p===q||f===0||g===0)bag[1].push([p,q]);
   else if(f*g<0)bag[0].push([p,q]);
   else bag[2].push([p,q]);
 }
 const cmp=(a,b)=>a>b?"two":a===b?"tie":"three";
 const opts=[["two","The two-point plan"],["three","The three-point plan"],["tie","Both plans are equally likely"]];
 for(const [unknown,level,title] of modes)reg(unknown,level,title,({rng:r})=>{
   const [p,q]=r.pick(bag[r.int(0,2)]), A4=atLeast(p,2),B4=atLeast(q,2),A5=atLeast(p,3),B5=B4,
         one=r.pick([2,3]), target=r.pick([2,3,4,5,6]), prob=one===2?p:q, k=Math.ceil(target/one);
   const row=one===2?"two":"three";
   const stem=level===4
     ?"In a basketball drill, a player takes three "+row+"-point shots. The probability that each shot is successful is "+F(prob,100)+". The shots are independent."
     :"In a basketball drill, a player takes three shots. In the two-point plan, all three are two-point shots. In the three-point plan, all three are three-point shots. The probability of success is "+F(p,100)+" for each two-point shot and "+F(q,100)+" for each three-point shot. The shots are independent.";
   let parts;
   if(level===4)parts=[
     P("Find the smallest number of successful shots needed to score at least "+N(target)+" points.",2,ans.int(k),"Divide the required total by "+N(one)+" and round up to a whole number of shots."),
     P("Find the probability that the player scores at least "+N(target)+" points, to three significant figures.",3,ans.sf(atLeast(prob,k)/1e6,3),"Use the binomial distribution to find the probability of at least "+N(k)+" successful shots out of three, then round.")
   ];else parts=[
     P("Find the expected number of points in the two-point plan.",2,ans.frac(6*p,100),"The expected number of successful shots is "+M("3\\times"+fmt.frac(p,100))+". Multiply by two points for each one."),
     P("Find the expected number of points in the three-point plan.",2,ans.frac(9*q,100),"The expected number of successful shots is "+M("3\\times"+fmt.frac(q,100))+". Multiply by three points for each one."),
     P("Which plan is more likely to score at least four points?",2,MC(r,opts,cmp(A4,B4)),
       "Each plan needs at least two successful shots. The probabilities for the two-point plan and the three-point plan are "+N(A4/1e6)+" and "+N(B4/1e6)+"."),
     P("Which plan is more likely to score at least five points?",2,MC(r,opts,cmp(A5,B5)),
       "The two-point plan now needs three successful shots, so its probability is "+N(A5/1e6)+". The three-point plan still needs two or more, with probability "+N(B5/1e6)+".")
   ];
   return {stem,parts,params:{p,q,one,target}};
 });
})(typeof window==="undefined"?globalThis:window);
