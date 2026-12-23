/* V18: same triangular profile, two axes, different token volumes. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine;
 const M=x=>"$"+x+"$",N=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const type="t5-v18-token-mould",base={type,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.12"],
   skills:["AI-AHL5.12.volume-x-axis","AI-AHL5.12.volume-y-axis","AI-AHL5.12.composite-volume"],representation:"graph",format:"value",situationKey:"token-mould",calculator:true};
 const L=(from,to,dashed=false)=>({type:"line",from,to,dashed});
 const T=(at,text)=>({type:"text",at,text});
 function figure(w,h,a=null){
   const f=5/Math.max(w,h),X=w*f,Y=h*f;
   const shapes=[L([0,Y],[X,0]),L([0,0],[X,0]),L([0,0],[0,Y]),T([X,0.27],"("+w+", 0)"),T([0.54,Y+.27],"(0, "+h+")"),T([.3,-.25],"O")];
   const offset=a!==null;
   if(offset){const o=typeof a==="number"?a*f:1.04;shapes.push(L([-.2,-o],[X+.62,-o],true),T([X/2,-o-.28],typeof a==="number"?"axis y = -"+a:"axis y = -a"));}
   return {shapes,alt:"Triangle OAB with O at the origin, A at ("+w+", 0) and B at (0, "+h+")."+(offset?" The dashed line below the triangle is the shifted horizontal axis.":"")};
 }
 function sample(rng){
   const h=rng.int(3,10),w=rng.int(4,17),a=rng.int(5,37)/10;
   return {h,w,a};
 }
 const profile=s=>"A game-token mould starts from the triangular region bounded by the axes and the line through "+M("("+s.w+",0)")+" and "+M("(0,"+s.h+")")+". All lengths are in cm.";
 const top=s=>M("y="+s.h+"\\left(1-\\frac{x}{"+s.w+"}\\right)");
 const make=(s,extra,parts,a=null)=>({stem:profile(s)+" "+extra,graph:figure(s.w,s.h,a),parts,params:s});
 register({...base,unknown:"pick-slice-radius",title:"Token mould: read a disc radius",levels:[1],build({rng}){
   const s=sample(rng);s.vertical=rng.int(0,1)===1;const ansVal=s.vertical?s.w:s.h;
   return make(s,"The region rotates around the "+M(s.vertical?"y":"x")+"-axis.",
     [P("Find the radius of the disc at the origin, in cm.",2,ans.int(ansVal),
      "Measure from the axis of rotation to the opposite end of the edge at the origin. Read the "+M(s.vertical?"x":"y")+"-intercept.")]);
 }});
 register({...base,unknown:"read-interior-disc",title:"Token mould: get a radius and an area from a cross-section",levels:[2],build({rng}){
   const s=sample(rng);s.h*=4;s.w*=4;s.n=rng.int(1,3);const r=s.h*(4-s.n)/4;
   return make(s,"The region rotates around the "+M("x")+"-axis. Its top edge is "+top(s)+".",
      [P("Find the radius of the circular cross-section at "+M("x="+s.n*s.w/4)+", in cm.",2,ans.int(r),"Substitute that horizontal coordinate into the height rule."),
       P("The area of this cross-section is "+M("A")+". Find the exact value of "+M("A/\\pi")+".",2,ans.int(r*r),"Square the radius to obtain the coefficient of "+M("\\pi")+".")]);
 }});
 register({...base,calculator:false,unknown:"compare-axis-volumes",title:"Token mould: compare two perpendicular rotations",levels:[3],build({rng}){
   const s=sample(rng);s.w=s.h+(rng.int(0,1)===0?-1:1)*rng.int(1,s.h-1);
   return make(s,"Make two solids: rotate one copy of the triangle around the "+M("x")+"-axis and another around the "+M("y")+"-axis. Their volumes are "+M("V_x")+" and "+M("V_y")+".",
      [P("Find the exact value of "+M("\\dfrac{V_x}{\\pi}")+".",3,ans.frac(s.w*s.h*s.h,3),"The first solid is a cone of radius "+N(s.h)+" and height "+N(s.w)+"."),
       P("Find the exact ratio "+M("\\dfrac{V_x}{V_y}")+".",2,ans.frac(s.h,s.w),"The second cone has radius "+N(s.w)+" and height "+N(s.h)+". Divide their volumes and cancel the shared factors.")]);
 }});
 register({...base,unknown:"integrate-an-offset-washer",title:"Token mould: integrate washers about a shifted axis",levels:[4],build({rng}){
   const s=sample(rng);const r=s.a+s.h/2, token=s.w*s.h*(s.h/3+s.a);
   return make(s,"The region rotates around the dashed line "+M("y=-"+s.a)+". The gap between this axis and the region leaves a cylindrical hole through the token. The top edge is "+top(s)+".",
     [P("Find the outer radius at the midpoint of the base, in cm.",2,ans.sf(r),"The outer radius is the height of the top edge plus the distance from the base to the rotation axis."),
      P("Calculate the volume of the resulting token, in "+M("\\mathrm{cm}^{3}")+".",4,ans.sf(Math.PI*token),
        "The inner radius is constant at "+N(s.a)+". Integrate "+M("\\pi[(y+"+s.a+")^2-"+s.a+"^2]")+" from "+M("x=0")+" to "+M("x="+s.w)+".")],s.a);
 }});
 register({...base,unknown:"match-volumes-then-test-a-shift",title:"Token mould: match the volumes, then check a setup error",levels:[5],build({rng}){
   const s=sample(rng);s.w=s.h+rng.int(2,11);s.sign=rng.int(0,1)?1:-1;const a=(s.w-s.h)/3;
   s.a=Number((a/5).toFixed(3)); s.error=s.sign*s.a; const pDiff=Math.PI*s.w*s.h*s.error;
   const desc=s.sign>0?"further below the base":"closer to the base";
   const larger=s.sign>0?"The shifted-axis token is larger.":"The token rotated about the $y$-axis is larger.";
   const other=s.sign<0?"The shifted-axis token is larger.":"The token rotated about the y-axis is larger.";
   return make(s,"Machine H rotates the triangle around "+M("y=-a")+" with "+M("a>0")+". Machine V rotates a copy around the "+M("y")+"-axis. In Machine H, the gap between the axis and the triangle leaves a cylindrical hole through the token. Both machines are set to make equal volumes. A technician then moves the horizontal axis "+N(s.a)+" cm "+desc+" without changing the triangle.",
      [P("Find the exact volume of Machine V’s token divided by "+M("\\pi")+".",2,ans.frac(s.h*s.w*s.w,3),"Machine V makes a cone of radius "+N(s.w)+" and height "+N(s.h)+"."),
       P("Find the exact value of "+M("a")+" in the equal-volume setting.",4,ans.frac(s.w-s.h,3),
        "Measure heights from the rotation axis: this is the volume under the raised top edge minus a cylinder. A washer has outer radius "+M("a+y")+" and inner radius "+M("a")+". Its area divided by "+M("\\pi")+" expands to "+M("y^2+2ay")+". The integral of "+M("y")+" is the area of the triangle. Equate the two volumes."),
       P("Find the magnitude of the resulting difference in volumes, in "+M("\\mathrm{cm}^{3}")+".",2,ans.sf(Math.abs(pDiff)),
        "Only the "+M("2ay")+" term changes. Integrate the change or multiply the shift by "+M("\\pi\\times "+s.w+"\\times "+s.h)+"."),
       P("Which token is now larger?",2,ans.choice(rng,{text:larger,value:s.sign},[{text:other,value:-s.sign},{text:"The volumes are still equal.",value:0}]),
        "As the horizontal axis moves further from the base, the washer volume increases. The vertical-axis token does not change.")],"a");
 }});
})(typeof window==="undefined"?globalThis:window);
