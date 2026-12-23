/* Original Practice, inspired by 2025 games. */

(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=fmt.m,N=x=>M(fmt.num(x)),F=(n,d)=>M(fmt.frac(n,d));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const MC=(rng,values,correct)=>{const a=values.map(([value,text])=>({value,text}));return ans.choice(rng,a.find(i=>i.value===correct),a.filter(i=>i.value!==correct));};

 const modes=[["timing-window",3,"Solve a sine inequality for a timing meter"],["wrapped-window",5,"Use a shifted sine model to find a probability"]];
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
   const stem="The value "+M("y")+" of a timing meter in a game is "+eq+" for "+M("0\\le t\\le "+T)+", where "+M("t")+" is the time in frames and can take any real value in this interval. A player presses a button once. The press succeeds if "+M("y\\ge "+fmt.num(threshold))+" at that time.";
   const phase="Subtract "+N(m)+" and divide by "+N(amp)+" so the sine must be at least "+F(z,2)+".";
   let parts;
   if(level===3)parts=[
     P("Find the period of the meter, in frames.",1,ans.int(T),"The angle changes by "+M("2\\pi")+" over "+N(T)+" frames."),
     P("Find the time, in frames, at which the first interval of successful times starts.",2,ans.int(R[0][0]),phase+" The first interval starts at "+M("t="+R[0][0])+"."),
     P("Find the time, in frames, at which this first interval ends.",2,ans.int(R[0][1]),"Use the second angle within the cycle. The first interval ends at "+M("t="+R[0][1])+".")
   ];else parts=[
     P("Find the number of separate time intervals in which a press succeeds.",2,ans.int(R.length),phase+" Shift the solution intervals by "+N(h)+" frames. Keep the parts within the given time interval."),
     P("Find the total length of these intervals, in frames.",3,ans.int(L),"Use the intervals "+M(R.map(([a,b])=>"["+a+","+b+"]").join("\\cup"))+". Add their lengths: "+N(L)+" frames."),
     P("The player presses the button at a random time in the interval "+M(T/2+"\\le t\\le "+T)+". All times in this interval are equally likely. Find the exact probability that the press succeeds.",3,ans.frac(W,T/2),
       "Intersect each successful interval with "+M("["+T/2+","+T+"]")+". The total length of these parts is "+N(W)+" frames. Divide it by "+N(T/2)+".")
   ];
   return {stem,parts,params:{T,m,amp,z,h,threshold}};
 });
})(typeof window==="undefined"?globalThis:window);
