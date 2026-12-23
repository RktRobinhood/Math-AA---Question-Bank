/* V19: an arcade chamber cools. Two plausible settings give two Euler predictions. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine;
 const M=x=>"$"+x+"$",N=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const type="t5-v19-euler-cooling-band",base={type,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.16"],
   skills:["AI-AHL5.16.single-equation","AI-AHL5.16.compare-values","AI-AHL5.16.use-output"],representation:"graph",format:"value",situationKey:"euler-cooling-band",calculator:true};
 const rise=(start,room,k,step,n)=>{
   let y=start;for(let i=0;i<n;i++) y+=step*k*(room-y);
   return y;
 };
 function setup(rng){
   const room=rng.int(13,23),gap=4*rng.int(7,15),slow=rng.int(2,4),fast=slow+rng.int(2,4),n=rng.int(3,6),mode=rng.int(0,2);
   return {room,gap,start:room+gap,slow,fast,n,mode};
 }
 const label=(at,text)=>({type:"text",at,text});
 function fig(s,limit=null){
   const y=limit===null?null:4*(limit-s.room)/s.gap;
   const shapes=[{type:"line",from:[0,0],to:[4.6,0],dashed:true},label([2.4,-.23],"room "+s.room),
    {type:"line",from:[0,4],to:[4.6,4]},label([2.4,4.22],"start "+s.start)];
   if(y!==null){shapes.push({type:"line",from:[0,y],to:[4.6,y],dashed:true},label([2.4,y+.22],"limit "+limit));}
   return {shapes,alt:"Temperature reference lines. Start "+s.start+"; room "+s.room+(limit===null?".":"; limit "+limit+".")};
 }
 const vars=s=>"The temperature of a chamber is "+M("T^{\\circ}\\mathrm{C}")+" at time "+M("t")+" minutes. When "+M("t=0")+", "+M("T="+s.start)+". The temperature of the room is always "+M(s.room+"^{\\circ}\\mathrm{C}")+". The temperature of the chamber is modelled by "+M("\\dfrac{\\mathrm dT}{\\mathrm dt}=k("+s.room+"-T)")+".";
 const run=(s,k,step,n)=>rise(s.start,s.room,k/10,step,n);
 const val=(s,detail,parts,limit=null)=>({stem:vars(s)+" "+detail,graph:fig(s,limit),parts,params:s});
 const row="Multiply the rate at the start of the current step by the step size, then add it to the current temperature.";
 const up=["Both settings.","Only the faster setting.","Neither setting."];
 const decision=(rng,k)=>ans.choice(rng,{text:up[k],value:k},up.flatMap((text,i)=>i===k?[]:[{text,value:i}]));
 register({...base,unknown:"read-initial-cooling-rate",title:"Cooling chamber: evaluate the initial rate",levels:[1],build({rng}){
   const s=setup(rng);return val(s,"Use "+M("k="+fmt.frac(s.slow,10))+".",
     [P("Find the value of "+M("\\dfrac{\\mathrm dT}{\\mathrm dt}")+" when "+M("t=0")+", in degrees Celsius per minute.",2,ans.sf(-s.slow*s.gap/10),"Substitute the starting temperature into the differential equation. A negative value means that the temperature is decreasing.")]);
 }});
 register({...base,unknown:"take-one-euler-step",title:"Cooling chamber: make one Euler estimate",levels:[2],build({rng}){
   const s=setup(rng);s.step=[.5,1,1.5][rng.int(0,2)];const a=-s.slow*s.gap/10,b=run(s,s.slow,s.step,1);
   return val(s,"Use "+M("k="+fmt.frac(s.slow,10))+" and Euler's method with step size "+N(s.step)+(s.step===1?" minute.":" minutes."),
     [P("Find the value of "+M("\\dfrac{\\mathrm dT}{\\mathrm dt}")+" when "+M("t=0")+", in degrees Celsius per minute.",2,ans.sf(a),"Substitute the starting temperature."),
      P("Estimate the temperature after one step, in degrees Celsius.",2,ans.sf(b),row)]);
 }});
 register({...base,calculator:false,unknown:"recompute-rate-at-second-row",title:"Cooling chamber: update the rate for the second step",levels:[3],build({rng}){
   const s=setup(rng);s.kden=[2,4][rng.int(0,1)];s.gap=s.kden*s.kden*rng.int(2,6);s.start=s.room+s.gap;
   const a=s.start-s.gap/s.kden,b=a-(a-s.room)/s.kden;
   return val(s,"Use "+M("k="+fmt.frac(1,s.kden))+" and Euler's method with a step size of one minute.",
      [P("Find the exact estimate of the temperature after the first step, in degrees Celsius.",2,ans.int(a),row),
       P("Find the exact estimate of the temperature after the second step, in degrees Celsius.",3,ans.int(b),"Use the temperature from part (a) to calculate the next rate. The room temperature does not change.")]);
 }});
 register({...base,unknown:"compare-coarse-and-fine-estimates",title:"Cooling chamber: compare two Euler step sizes",levels:[4],build({rng}){
   const s=setup(rng);const a=run(s,s.slow,1,s.n),b=run(s,s.slow,.5,2*s.n);
   return val(s,"Use "+M("k="+fmt.frac(s.slow,10))+". Euler's method is used to estimate the temperature when "+M("t="+s.n)+".",
      [P("Find the estimate given by a step size of one minute, in degrees Celsius.",2,ans.sf(a),row),
       P("Find the estimate given by a step size of half a minute, in degrees Celsius.",2,ans.sf(b),row),
       P("Find the difference between the two estimates, in degrees Celsius. Use unrounded values.",2,ans.sf(b-a),"Subtract the smaller unrounded estimate from the larger one. This is not the error in either estimate.")]);
 }});
 register({...base,unknown:"certify-across-two-model-settings",title:"Cooling chamber: compare two settings with a limit",levels:[5],build({rng}){
   const s=setup(rng); s.n=rng.int(3,4); s.fast=Math.min(6,s.fast);
   const a=run(s,s.fast,.5,2*s.n),b=run(s,s.slow,.5,2*s.n);
   s.limit=Math.round(10*(s.mode===0?b+2:s.mode===1?(a+b)/2:(a+s.room)/2))/10;
   return val(s,"The chamber can be opened when "+M("t="+s.n)+" if its estimated temperature is then at most "+M(fmt.num(s.limit)+"^{\\circ}\\mathrm{C}")+". There are two possible settings: "+M("k="+fmt.frac(s.fast,10))+" (faster cooling) and "+M("k="+fmt.frac(s.slow,10))+" (slower cooling). Use Euler's method with a step size of half a minute for both settings.",
      [P("Estimate the temperature when "+M("t="+s.n)+" for the faster setting, in degrees Celsius.",3,ans.sf(a),row),
       P("Estimate the temperature when "+M("t="+s.n)+" for the slower setting, in degrees Celsius.",3,ans.sf(b),row),
       P("According to these estimates, for which settings can the chamber be opened when "+M("t="+s.n)+"?",2,decision(rng,s.mode),"Compare each unrounded estimate with the temperature limit.")],s.limit);
 }});
})(typeof window==="undefined"?globalThis:window);
