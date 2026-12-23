/* V2-15: equal-width survey strips; separate reports identify a single mislabeled correction. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t5-v2-survey-check",S=["AI-SL5.8.from-table","AI-SL5.8.interval-width"];
 const C={type:K,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.8"],skills:S,representation:"graph",format:"value",situationKey:"survey-split-cross-check",calculator:false};
 const flags=[..."ABCDE"];
 const intro="The graph shows the width of a planted strip of land, measured at five equally spaced stakes, A to E. The area of the strip is estimated using the trapezoidal rule.";
 const example=" For example, widths of "+F(3)+" metres and "+F(7)+" metres measured "+F(2)+" metres apart give an estimated area of "+F(10)+" square metres for that section.";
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
    P("Find the distance, in metres, from stake "+flags[i]+" to stake "+flags[i+1]+".",1,ans.int(s.w),"Subtract the positions, not the widths.")
  ]};
 }});
 register({...C,unknown:"estimate-one-survey-strip",levels:[2],title:"Survey check: find one trapezoid's area",build({rng:r}){
  const s=setup(r),i=r.int(0,3);
  return {...part(s,{...s,i}),stem:intro+example,parts:[
    P("Estimate the area, in square metres, of the section between stakes "+flags[i]+" and "+flags[i+1]+".",3,ans.int(area(s.h,s.w,i,i+1)),
      "Read the two widths at the marked stakes. Multiply their mean by the distance between the stakes.")
  ]};
 }});
 register({...C,unknown:"compare-half-survey-estimates",levels:[3],title:"Survey check: estimate and compare two halves",build({rng:r}){
  const s=setup(r), left=half(s), right=total(s)-left;
  return {...part(s),stem:intro+" One team measures the section from A to C and a second team measures the section from C to E.",parts:[
    P("Estimate the total area, in square metres, from A to E.",3,ans.int(total(s)),"Add the four trapezoid areas. The three interior widths appear twice, each endpoint width once."),
    P("Find the positive difference, in square metres, between the estimated areas of the two teams' sections.",2,ans.int(Math.abs(left-right)),"Use the trapezoidal rule separately from A to C and from C to E, then subtract the smaller estimate from the larger.")
  ]};
 }});
 register({...C,calculator:true,unknown:"audit-a-corrected-reading",levels:[4],title:"Survey check: find a corrected reading",build({rng:r}){
  const s=setup(r),i=r.int(0,4),fixed=area(upd(s,i),s.w),ratio=fixed/total(s);
  return {...part(s,{...s,i,fixed}),stem:intro+" The width at stake "+flags[i]+" was recorded incorrectly. When only this width is corrected, the estimated area from A to E becomes "+F(fixed)+" square metres.",parts:[
    P("Find the correct width at this stake, in metres.",4,ans.int(s.h[i]+s.delta),"Subtract the original area from the new total. Divide this area change by the stake spacing if the reading is interior, or by half the spacing at an endpoint."),
    P("Find the new estimated area as a percentage of the original estimate. Give your answer to three significant figures.",2,ans.sf(100*ratio,3),"Divide the new estimate by the original estimate, and multiply by one hundred.")
  ]};
 }});
 register({...C,calculator:true,unknown:"identify-the-unlabelled-correction",levels:[5],title:"Survey check: identify the stake with the corrected reading",build({rng:r}){
   const s=setup(r);
   if(r.pick([true,false])){
     const forward=r.pick([true,false]), a=forward?1:0, b=forward?4:3;
     const win=flags[a]+" to "+flags[b];
     const whole=total(s)+s.w*s.delta;
     const choices=["A to E","B to D",win].map((text,value)=>({text,value}));
     const work="First estimate the area from "+win+" with the uncorrected widths. An endpoint change affects one trapezoid; an interior change affects two.";
     return {...part(s,{...s,mode:"choose-report",a,b,whole}),stem:intro+example+" One of the widths at stakes B and D is wrong and must be increased by "+F(s.delta)+" metres. The other widths are correct. The corrected estimate of the area from A to E is "+F(whole)+" square metres. The surveyor can ask for one of the corrected area estimates listed in part (a).",
       parts:[
        P("Which corrected area estimate would show whether B or D is the stake with the wrong width?",3,ans.choice(r,choices[2],choices.slice(0,2)),
          "Both stakes are interior in the section A to E and both are endpoints of the section B to D. Neither of these estimates shows which stake is wrong.",
          "In "+win+", one of the two stakes is interior and the other is an endpoint, so the two corrections have different effects."),
        P("For the section you chose in part (a), find the corrected area estimate, in square metres, if B is the stake with the wrong width.",3,ans.int(area(upd(s,1),s.w,a,b)),work),
        P("For the section you chose in part (a), find the corrected area estimate, in square metres, if D is the stake with the wrong width.",3,ans.int(area(upd(s,3),s.w,a,b)),work)
       ]};
   }
   const i=r.int(0,4),areaAll=area(upd(s,i),s.w),
     right=r.pick([true,false]), a=right?2:0,b=right?4:2, areaPart=area(upd(s,i),s.w,a,b), old=area(s.h,s.w,a,b);
   const opts=flags.map((text,value)=>({text,value}));
   return {...part(s,{...s,i,a,b,areaAll,areaPart}),stem:intro+example+" The graph shows the original readings. One of these widths is then corrected by increasing it by "+F(s.delta)+" metres. The new estimate of the area from A to E is "+F(areaAll)+" square metres, and the new estimate of the area from "+flags[a]+" to "+flags[b]+" is "+F(areaPart)+" square metres.",parts:[
    P("Find the increase in the estimated area from A to E, in square metres.",3,ans.int(areaAll-total(s)),"Find the estimate from the widths on the graph and subtract it from the new estimate."),
    P("Find the increase in the estimated area from "+flags[a]+" to "+flags[b]+", in square metres.",3,ans.int(areaPart-old),"Use only the two strips in the named section. The middle width appears twice; its two end widths appear once."),
    P("At which stake was the width corrected?",3,ans.choice(r,opts[i],opts.filter(x=>x.value!==i)),"The increase in the estimate from A to E shows whether the stake is an endpoint or an interior stake.",
     "For the shorter section, a change at a stake outside it has no effect, a change at an endpoint counts once and a change at the interior stake counts twice. Only stake "+flags[i]+" agrees with both increases.")
   ]};
 }});
})(typeof window==="undefined"?globalThis:window);
