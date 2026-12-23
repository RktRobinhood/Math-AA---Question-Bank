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
 const profile=s=>"The diagram shows the triangular region bounded by the axes and the line through "+M("("+s.w+",0)")+" and "+M("(0,"+s.h+")")+". Game tokens are designed by rotating this region about a line. All lengths are in cm.";
 const top=s=>M("y="+s.h+"\\left(1-\\frac{x}{"+s.w+"}\\right)");
 const make=(s,extra,parts,a=null)=>({stem:profile(s)+" "+extra,graph:figure(s.w,s.h,a),parts,params:s});
 register({...base,unknown:"pick-slice-radius",title:"Game token: find a radius",levels:[1],build({rng}){
   const s=sample(rng);s.vertical=rng.int(0,1)===1;const ansVal=s.vertical?s.w:s.h;
   return make(s,"The region is rotated through "+M("2\\pi")+" about the "+M(s.vertical?"y":"x")+"-axis.",
     [P("Find the radius of the circular face of the token at the origin, in cm.",2,ans.int(ansVal),
      "The radius is the distance from the origin to the "+M(s.vertical?"x":"y")+"-intercept of the line.")]);
 }});
 register({...base,unknown:"read-interior-disc",title:"Game token: find a radius and an area of a cross-section",levels:[2],build({rng}){
   const s=sample(rng);s.h*=4;s.w*=4;s.n=rng.int(1,3);const r=s.h*(4-s.n)/4;
   return make(s,"The region is rotated through "+M("2\\pi")+" about the "+M("x")+"-axis. The equation of the line is "+top(s)+".",
      [P("Find the radius of the circular cross-section at "+M("x="+s.n*s.w/4)+", in cm.",2,ans.int(r),"Substitute this value of "+M("x")+" into the equation of the line."),
       P("The area of this cross-section is "+M("A")+". Find the exact value of "+M("A/\\pi")+".",2,ans.int(r*r),"Square the radius to obtain the coefficient of "+M("\\pi")+".")]);
 }});
 register({...base,calculator:false,unknown:"compare-axis-volumes",title:"Game token: compare rotations about the two axes",levels:[3],build({rng}){
   const s=sample(rng);s.w=s.h+(rng.int(0,1)===0?-1:1)*rng.int(1,s.h-1);
   return make(s,"When the region is rotated through "+M("2\\pi")+" about the "+M("x")+"-axis, the solid formed has volume "+M("V_x")+". When it is rotated through "+M("2\\pi")+" about the "+M("y")+"-axis, the solid formed has volume "+M("V_y")+".",
      [P("Find the exact value of "+M("\\dfrac{V_x}{\\pi}")+".",3,ans.frac(s.w*s.h*s.h,3),"The first solid is a cone of radius "+N(s.h)+" and height "+N(s.w)+"."),
       P("Find the exact value of "+M("\\dfrac{V_x}{V_y}")+".",2,ans.frac(s.h,s.w),"The second cone has radius "+N(s.w)+" and height "+N(s.h)+". Divide their volumes and cancel the shared factors.")]);
 }});
 register({...base,unknown:"integrate-an-offset-washer",title:"Game token: rotate about a line parallel to the x-axis",levels:[4],build({rng}){
   const s=sample(rng);const r=s.a+s.h/2, token=s.w*s.h*(s.h/3+s.a);
   return make(s,"The region is rotated through "+M("2\\pi")+" about the dashed line "+M("y=-"+s.a)+", so the token has a cylindrical hole through it. The equation of the line through the two given points is "+top(s)+".",
     [P("Find the outer radius of the cross-section of the token at "+M("x="+s.w/2)+", in cm.",2,ans.sf(r),"The outer radius is the value of "+M("y")+" on the line plus the distance from the "+M("x")+"-axis to the axis of rotation."),
      P("Calculate the volume of the token, in "+M("\\mathrm{cm}^{3}")+".",4,ans.sf(Math.PI*token),
        "The inner radius is constant at "+N(s.a)+". Integrate "+M("\\pi[(y+"+s.a+")^2-"+s.a+"^2]")+" from "+M("x=0")+" to "+M("x="+s.w)+".")],s.a);
 }});
 register({...base,unknown:"match-volumes-then-test-a-shift",title:"Game token: make two volumes equal, then move the axis",levels:[5],build({rng}){
   const s=sample(rng);s.w=s.h+rng.int(2,11);s.sign=rng.int(0,1)?1:-1;const a=(s.w-s.h)/3;
   s.a=Number((a/5).toFixed(3)); s.error=s.sign*s.a; const pDiff=Math.PI*s.w*s.h*s.error;
   const desc=s.sign>0?"further from the region":"closer to the region";
   const larger=s.sign>0?"Token H":"Token V";
   const other=s.sign<0?"Token H":"Token V";
   return make(s,"Token H is formed by rotating the region through "+M("2\\pi")+" about the line "+M("y=-a")+", where "+M("a>0")+", so it has a cylindrical hole through it. Token V is formed by rotating the region through "+M("2\\pi")+" about the "+M("y")+"-axis.",
      [P("The volume of token V is "+M("k\\pi\\,\\mathrm{cm}^{3}")+". Find the exact value of "+M("k")+".",2,ans.frac(s.h*s.w*s.w,3),"Token V is a cone of radius "+N(s.w)+" and height "+N(s.h)+"."),
       P("Find the exact value of "+M("a")+" for which the two tokens have equal volumes.",4,ans.frac(s.w-s.h,3),
        "The volume of token H is the volume of a larger solid minus the volume of a cylinder. Its cross-section has outer radius "+M("a+y")+" and inner radius "+M("a")+". Its area divided by "+M("\\pi")+" expands to "+M("y^2+2ay")+". The integral of "+M("y")+" is the area of the triangle. Equate the two volumes."),
       P("The axis of rotation for token H is now moved "+N(s.a)+" cm "+desc+" than in part (b). Find the positive difference between the volumes of the two tokens, in "+M("\\mathrm{cm}^{3}")+".",2,ans.sf(Math.abs(pDiff)),
        "Only the "+M("2ay")+" term changes. Integrate the change or multiply the shift by "+M("\\pi\\times "+s.w+"\\times "+s.h)+"."),
       P("Which token now has the larger volume?",2,ans.choice(rng,{text:larger,value:s.sign},[{text:other,value:-s.sign},{text:"The volumes are equal.",value:0}]),
        "As the axis of rotation moves further from the region, the volume of token H increases. The volume of token V does not change.")],"a");
 }});
})(typeof window==="undefined"?globalThis:window);
