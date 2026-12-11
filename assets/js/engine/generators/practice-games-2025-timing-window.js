/* Original Practice, inspired by 2025 games. */

(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=fmt.m,N=x=>M(fmt.num(x)),F=(n,d)=>M(fmt.frac(n,d));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const MC=(rng,values,correct)=>{const a=values.map(([value,text])=>({value,text}));return ans.choice(rng,a.find(i=>i.value===correct),a.filter(i=>i.value!==correct));};

 const modes=[["timing-window",3,"Solve for an unshifted trigger window"],["wrapped-window",5,"Use phase and window overlap to predict a timed action"]];
 function reg(unknown,level,title,build){register({type:"t3-games-2025-timing-window",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["3.7","3.8"],skills:["SL3.7.model-context","SL3.7.transformations","SL3.8.solve-basic"],unknown,title,representation:"words",levels:[level],calculator:false,format:"value",situationKey:"game-year-2025",build});}

 const ranges=(T,h,z)=>{
   const a=z===1?T/12:z===0?0:-T/12, b=T/2-a, A=[];
   for(let k=-2;k<=2;k++){const l=Math.max(0,h+a+k*T),u=Math.min(T,h+b+k*T);if(u>l)A.push([l,u]);}
   return A;
 };
 for(const [unknown,level,title] of modes)reg(unknown,level,title,({rng:r})=>{
   const T=12*r.int(1,12),m=r.int(2,9),amp=2*r.int(1,5),z=r.pick([-1,0,1]);
   const wrapped=r.bool(), unit=T/12, candidates=[];
   for(let i=1;i<=11;i++){const a=ranges(T,i*unit,z);if(a.length===1+Number(wrapped)&&a[0][0]!==a[0][1]&&!a.some(x=>x[0]===T/2||x[1]===T/2))candidates.push(i*unit);}
   const h=level===3?0:r.pick(candidates), R=ranges(T,h,z), threshold=m+z*amp/2, L=R.reduce((a,[x,y])=>a+y-x,0);
   const W=R.reduce((a,[x,y])=>a+Math.max(0,y-Math.max(x,T/2)),0);
   const eq=M("y="+m+"+"+amp+"\\sin\\left(\\frac{\\pi "+(h?"(t-"+h+")":"t")+"}{"+T/2+"}\\right)");
   const stem="A turn-based game's timing meter is "+eq+" for "+M("0\\le t\\le "+T)+". Time is measured in frame intervals, but a press can happen between frame ticks. A press succeeds if the meter is at least "+N(threshold)+"."+(level===5?" The display runs once; the end does not join back to the start.":"");
   const phase="Subtract "+N(m)+" and divide by "+N(amp)+" so the sine must be at least "+F(z,2)+".";
   let parts;
   if(level===3)parts=[
     P("Find the period in frame intervals.",1,ans.int(T),"The angle changes by "+M("2\\pi")+" over "+N(T)+" frame intervals."),
     P("When does the first successful window of positive length begin?",2,ans.int(R[0][0]),phase+" The opening time is "+N(R[0][0])+" frame intervals."),
     P("When does that first window end?",2,ans.int(R[0][1]),"Use the second angle within the cycle. The main window ends at "+N(R[0][1])+" frame intervals.")
   ];else parts=[
     P("How many separate time intervals of positive length give success?",2,ans.int(R.length),phase+" Shift the sine windows by "+N(h)+" frame intervals. Retain the parts within the stated time range."),
     P("Find the total duration, in frame intervals, of all successful windows.",3,ans.int(L),"Use the intervals "+M(R.map(([a,b])=>"["+a+","+b+"]").join("\\cup"))+". Add their lengths: "+N(L)+" frame intervals."),
     P("A player presses at a uniformly random time in the second half of the displayed time interval. Find the exact probability of success.",3,ans.frac(W,T/2),
       "Intersect each successful interval with "+M("["+T/2+","+T+"]")+". The successful duration in that half is "+N(W)+" frame intervals; divide it by "+N(T/2)+".")
   ];
   return {stem,parts,params:{T,m,amp,z,h,threshold}};
 });
})(typeof window==="undefined"?globalThis:window);
