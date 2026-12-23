/* V2-13: a score's gradient must obey a rule only on marked windows. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t5-v2-green-windows", S=["SL5.3.power-rule","SL5.3.gradient-at-point","SL5.3.unknown-coefficients"];
 const C={type:K,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.3"],skills:S,representation:"graph",format:"value",situationKey:"score-check-windows",calculator:true};
 const intro="In a game, the score depends on the position "+M("x")+". The solid bars mark the two intervals of positions that are checked, including the endpoints. The rule is that the gradient of the score must be greater than or equal to zero at every checked position.";
 const orientation=" For example, if the bars went from "+F(20)+" to "+F(24)+" and from "+F(28)+" to "+F(30)+", then position "+F(24)+" would be checked but position "+F(26)+" would not.";
 const form=(a,b,c)=>M("G(x)="+(a===1?"":a)+"x^3-"+3*a*b+"x^2"+(c==="c"?"+cx":c===0?"":(c>=0?"+":"-")+fmt.num(Math.abs(c))+"x"));
 const deriv=(a,b,c)=>M("G'(x)="+3*a+"x^2-"+6*a*b+"x"+(c==="c"?"+c":c===0?"":(c>=0?"+":"-")+fmt.num(Math.abs(c))));
 const square=(a,b)=>M("G'(x)="+3*a+"(x-"+b+")^2+c-"+3*a*b*b);
 const slope=(a,b,c,x)=>3*a*x*x-6*a*b*x+c;
 function setup(r){
   const b=r.int(5,9),a=r.int(1,3),start=r.int(0,1),end=2*b+r.int(0,3);
   const p=r.int(1,3),q=r.pick([1,2,3].filter(x=>x!==p));
   return {a,b,start,end,L:b-p,R:b+q};
 }
 function board(s){
   const {start,end,L,R}=s, label=(x,y)=>({type:"point",at:[x,y],label:String(x)});
   return {shapes:[{type:"line",from:[start,0],to:[L,0]},{type:"line",from:[R,0],to:[end,0]},
    label(start,0),label(L,0),label(R,0),label(end,0)],alt:"The checked intervals are from "+start+" to "+L+" and from "+R+" to "+end+", including endpoints. Positions between the bars are not checked."};
 }
 const base=s=>({params:s,graph:board(s)});
 register({...C,calculator:false,unknown:"read-unchecked-gap",levels:[1],title:"Green Windows: read the gap",build({rng:r}){
  const s=setup(r), mode=r.int(0,3);
  const items=[
   ["Find the length of the interval between the two bars that is not checked.",s.R-s.L,"Read the two inner endpoints of the bars and subtract the smaller from the larger."],
   ["Find the length of the checked interval on the left.",s.L-s.start,"Subtract the left endpoint of the left bar from its right endpoint."],
   ["Find the length of the checked interval on the right.",s.end-s.R,"Subtract the left endpoint of the right bar from its right endpoint."],
   ["Find the total length of the two checked intervals.",s.L-s.start+s.end-s.R,"Find each bar’s length and add them without including the gap."]
  ];
  const [ask,key,work]=items[mode];
  return {...base({...s,mode}),stem:intro+orientation,parts:[P(ask,mode===3?2:1,ans.int(key),work)]};
 }});
 register({...C,calculator:false,unknown:"gradient-at-marked-boundary",levels:[2],title:"Green Windows: find a boundary gradient",build({rng:r}){
  const s=setup(r), c=r.int(8,40), left=r.pick([true,false]), x=left?s.L:s.R;
  return {...base({...s,c,left}),stem:intro+" The score is "+form(s.a,s.b,c)+".",parts:[
   P("Find the gradient of the score at the "+(left?"right end of the left":"left end of the right")+" bar.",3,ans.int(slope(s.a,s.b,c,x)),
     "Differentiate: "+deriv(s.a,s.b,c)+". Read "+F(x)+" from the bar and substitute it into the derivative.")
  ]};
 }});
 register({...C,calculator:false,unknown:"recover-control-from-gradient",levels:[3],title:"Green Windows: find an unknown coefficient",build({rng:r}){
  const s=setup(r), c=r.int(3,60),left=r.pick([true,false]),x=left?s.L:s.R, g=slope(s.a,s.b,c,x);
  return {...base({...s,c,left,g}),stem:intro+" The score is "+form(s.a,s.b,"c")+". Its gradient at the "+(left?"right end of the left":"left end of the right")+" bar is "+F(g)+".",parts:[
    P("Find the value of "+M("c")+".",3,ans.int(c),"Substitute "+F(x)+" into "+deriv(s.a,s.b,"c")+" and solve the resulting linear equation."),
    P("Find the gradient of the score at the "+(left?"left end of the right":"right end of the left")+" bar.",2,ans.int(slope(s.a,s.b,c,left?s.R:s.L)),"Use your value of "+M("c")+" and evaluate the derivative at this endpoint.")
  ]};
 }});
 register({...C,unknown:"audit-continuous-gradient-rule",levels:[4],title:"Green Windows: check the gradient rule",build({rng:r}){
  const s=setup(r), {a,b,L,R}=s;
  const minAt=b-L<R-b?L:R, threshold=3*a*(b*b-(minAt-b)**2);
  const c=threshold+r.pick([1,-1])*r.int(1221,8997)/1000;
  const m=slope(a,b,c,minAt);
  return {...base({...s,c}),stem:intro+" The score is "+form(a,b,c)+".",parts:[
   P("Find the smallest gradient of the score at a checked position. Give your answer to three significant figures.",4,ans.sf(m,3),"Differentiate and write "+deriv(a,b,c)+" as a positive multiple of "+M("(x-"+b+")^2")+" plus a constant. The checked position closest to "+F(b)+" is "+F(minAt)+". A GDC graph of the derivative restricted to the two intervals also works."),
   P("Find the smallest non-negative integer that can be added to the coefficient of "+M("x")+" so that the score meets the rule.",2,ans.int(Math.max(0,Math.ceil(-m))),
     "An increase of one in the coefficient raises every gradient by one. Use the unrounded smallest gradient and round the amount needed up to the next integer. If the smallest gradient is not negative, the answer is zero.")
  ]};
 }});
 register({...C,unknown:"design-two-check-windows",levels:[5],title:"Green Windows: make a board meet the rule",build({rng:r}){
   const s=setup(r),{a,b,L,R}=s, at=b-L<R-b?L:R, threshold=3*a*(b*b-(at-b)**2);
   if(r.pick([true,false])){
     return {...base({...s,mode:"threshold"}),stem:intro+" The score is "+form(a,b,"c")+".",parts:[
       P("Find the least value of "+M("c")+" for which the score meets the rule.",5,ans.int(threshold),
        "Use "+square(a,b)+". Of the positions on both bars, "+F(at)+" is nearest "+F(b)+", so it gives the smallest gradient. Set that gradient to zero."),
       P("Every position from the start of the first bar to the end of the second bar is now checked. Find the increase in the least value of $c$.",3,ans.int(3*a*b*b-threshold),
        "The checked positions now include "+F(b)+". The minimum now occurs there, so the coefficient must be at least "+F(3*a*b*b)+". Subtract the first least value.")
     ]};
   }
   const d=r.int(2,3), c=3*a*(b*b-d*d), left=r.pick([true,false]), boardNow={...s,L:left?b-d+1:b-d,R:left?b+d:b+d-1,mode:"move",c,d,left};
   const opts=[{text:"Move the "+(left?"left bar’s right end one unit left.":"right bar’s left end one unit right."),value:0},
    {text:"Move the "+(left?"right bar’s left end one unit right.":"left bar’s right end one unit left."),value:1},
    {text:"Move the "+(left?"left bar’s right end one unit right.":"right bar’s left end one unit left."),value:2}];
   return {...base(boardNow),stem:intro+" The score is "+form(a,b,c)+". At present the board does not meet the rule. One endpoint of a bar can be moved, and the other three endpoints stay fixed.",parts:[
    P("Find the smaller of the two positions at which the gradient of the score is zero.",3,ans.int(b-d),"Set "+deriv(a,b,c)+" equal to zero; rearranging gives "+M("(x-"+b+")^2="+d*d)+"."),
    P("Find the larger of those two positions.",1,ans.int(b+d),"Use the positive square root."),
    P("Which move makes the score meet the rule?",4,ans.choice(r,opts[0],opts.slice(1)),
     "Between the two zero-gradient positions the derivative is negative. The "+(left?"left":"right")+" bar includes some of these positions. Only moving its inner end away by one removes all checked positions with a negative gradient.")
   ]};
 }});
})(typeof window==="undefined"?globalThis:window);
