/* V2-15: equal-width survey strips; separate reports identify a single mislabeled correction. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t5-v2-survey-check",S=["AI-SL5.8.from-table","AI-SL5.8.interval-width"];
 const C={type:K,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.8"],skills:S,representation:"graph",format:"value",situationKey:"survey-split-cross-check",calculator:false};
 const flags=[..."ABCDE"];
 const intro="The plot shows the width of a planted strip at evenly spaced stakes. The survey estimates area by drawing a straight line between each pair of neighbouring readings.";
 const example=" For example, two widths of three and seven metres measured two metres apart give an area estimate of ten square metres for that section.";
 const area=(h,w,a=0,b=4)=>h.slice(a,b).reduce((s,z,i)=>s+w*(z+h[a+i+1])/2,0);
 function setup(r){
   const w=r.int(2,12),h=Array.from({length:5},()=>r.int(2,8)*2),delta=r.int(2,4)*2;
   return {w,h,delta};
 }
 function fig(s) {
   const {w,h}=s, xs=h.map((_,i)=>i*w);
   const functions=h.slice(0,-1).map((y,i)=>{
      const m=(h[i+1]-y)/w;
      return {fn:{type:"poly",coeffs:[y-xs[i]*m,m]},domain:[xs[i],xs[i+1]]};
   });
   return {x:[0,4*w+w/2],y:[0,18],xStep:w,yStep:2,xLabel:"Position (m)",yLabel:"Width (m)",functions,
     points:h.map((y,i)=>({x:xs[i],y,label:flags[i]})),
     alt:"Recorded widths in metres: "+h.map((y,i)=>flags[i]+" at "+xs[i]+" metres reads "+y+" metres").join("; ")+". The stakes are evenly spaced."};
 }
 const part=(s,p)=>({params:p??s,graph:fig(s)});
 const upd=(s,i)=>s.h.map((x,j)=>x+(i===j?s.delta:0));
 const half=(s)=>area(s.h,s.w,0,2);
 const total=(s)=>area(s.h,s.w);
 register({...C,unknown:"read-the-stake-spacing",levels:[1],title:"Survey check: read the spacing between stakes",build({rng:r}){
  const s=setup(r), i=r.int(0,3);
  return {...part(s,{...s,i}),stem:intro+example,parts:[
    P("Use the plot to find the distance in metres from stake "+flags[i]+" to stake "+flags[i+1]+".",1,ans.int(s.w),"Subtract the positions, not the widths.")
  ]};
 }});
 register({...C,unknown:"estimate-one-survey-strip",levels:[2],title:"Survey check: find one trapezoid's area",build({rng:r}){
  const s=setup(r),i=r.int(0,3);
  return {...part(s,{...s,i}),stem:intro+example,parts:[
    P("Estimate the area in square metres between "+flags[i]+" and "+flags[i+1]+".",3,ans.int(area(s.h,s.w,i,i+1)),
      "Read the two widths at the marked stakes. Multiply their mean by the distance between the stakes.")
  ]};
 }});
 register({...C,unknown:"compare-half-survey-estimates",levels:[3],title:"Survey check: estimate and compare two halves",build({rng:r}){
  const s=setup(r), left=half(s), right=total(s)-left;
  return {...part(s),stem:intro+" The first team covers A to C and the second covers C to E.",parts:[
    P("Find the total area in square metres from A to E.",3,ans.int(total(s)),"Add the four trapezoid areas. The three interior widths appear twice, each endpoint width once."),
    P("Find the absolute difference in square metres between the two teams' estimates.",2,ans.int(Math.abs(left-right)),"Apply the rule separately to A–C and C–E, then take the nonnegative difference.")
  ]};
 }});
 register({...C,calculator:true,unknown:"audit-a-corrected-reading",levels:[4],title:"Survey check: reconstruct a corrected endpoint or interior reading",build({rng:r}){
  const s=setup(r),i=r.int(0,4),fixed=area(upd(s,i),s.w),ratio=fixed/total(s);
  return {...part(s,{...s,i,fixed}),stem:intro+" All plotted readings are original. After correcting only the width at stake "+flags[i]+", the new estimated area is "+F(fixed)+" square metres.",parts:[
    P("Find the corrected width at this stake, in metres.",4,ans.int(s.h[i]+s.delta),"Subtract the original area from the new total. Divide this area change by the stake spacing if the reading is interior, or by half the spacing at an endpoint."),
    P("Find the corrected area as a percentage of the original estimate. Give three significant figures.",2,ans.sf(100*ratio,3),"Divide the corrected estimate by the original estimate, and multiply by one hundred.")
  ]};
 }});
 register({...C,calculator:true,unknown:"identify-the-unlabelled-correction",levels:[5],title:"Survey check: identify the corrected stake from two reports",build({rng:r}){
   const s=setup(r);
   if(r.pick([true,false])){
     const forward=r.pick([true,false]), a=forward?1:0, b=forward?4:3;
     const win=flags[a]+" to "+flags[b];
     const whole=total(s)+s.w*s.delta;
     const choices=["A to E","B to D",win].map((text,value)=>({text,value}));
     const work="From the plot, first estimate "+win+" with the uncorrected widths. An endpoint change affects one trapezoid; an interior change affects two.";
     return {...part(s,{...s,mode:"choose-report",a,b,whole}),stem:intro+example+" Exactly one of the recorded widths at B and D must be increased by "+F(s.delta)+" metres. The corrected A to E area estimate is "+F(whole)+" square metres. You may request one corrected area estimate over one of the stretches listed in part (a).",
       parts:[
        P("Which report would identify the stake that needs correcting, regardless of which one it is?",3,ans.choice(r,choices[2],choices.slice(0,2)),
          "Both suspected stakes are interior in A to E and both are endpoints in B to D. Neither report distinguishes them.",
          "In "+win+", one suspected stake is interior and the other is an endpoint, so the two corrections have different effects."),
        P("For the report you identified in part (a), find the corrected estimate if B is the stake that needs correcting. Give your answer in square metres.",3,ans.int(area(upd(s,1),s.w,a,b)),work),
        P("For the report you identified in part (a), find the corrected estimate if D is the stake that needs correcting. Give your answer in square metres.",3,ans.int(area(upd(s,3),s.w,a,b)),work)
       ]};
   }
   const i=r.int(0,4),areaAll=area(upd(s,i),s.w),
     right=r.pick([true,false]), a=right?2:0,b=right?4:2, areaPart=area(upd(s,i),s.w,a,b), old=area(s.h,s.w,a,b);
   const opts=flags.map((text,value)=>({text,value}));
   return {...part(s,{...s,i,a,b,areaAll,areaPart}),stem:intro+example+" The plot shows the original readings. A technician then increases exactly one width by "+F(s.delta)+" metres, but the corrected stake label is missing. The revised A–E estimate is "+F(areaAll)+" square metres, and the revised "+flags[a]+"–"+flags[b]+" estimate is "+F(areaPart)+" square metres.",parts:[
    P("Find the increase in the A–E estimate, in square metres.",3,ans.int(areaAll-total(s)),"Find the estimate from the plotted widths and subtract it from the revised total."),
    P("Find the increase in the "+flags[a]+"–"+flags[b]+" estimate, in square metres.",3,ans.int(areaPart-old),"Use only the two strips in the named section. The middle width appears twice; its two end widths appear once."),
    P("Which stake's reading was corrected?",3,ans.choice(r,opts[i],opts.filter(x=>x.value!==i)),"The full report distinguishes an endpoint from an interior stake.",
     "For the shorter report, a change at an outside stake has no effect; one at a section endpoint counts once, and one at its interior stake counts twice. Only stake "+flags[i]+" satisfies both reports.")
   ]};
 }});
})(typeof window==="undefined"?globalThis:window);
