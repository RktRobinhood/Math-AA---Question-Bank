/* V20: a two-resource board describes signed deviations from target. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine;
 const M=x=>"$"+x+"$",N=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const type="t5-v20-resource-portrait",base={type,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.17"],
   skills:["AI-AHL5.17.classify-equilibrium","AI-AHL5.17.gradient-direction","AI-AHL5.17.matrix-form","AI-AHL5.17.long-term"],
   representation:"graph",format:"value",situationKey:"resource-portrait",calculator:true};
 const point=(x,y)=>M("("+x+","+y+")"),label=(at,text)=>({type:"text",at,text});
 const rate=(s,x,y)=>[s.p*x+s.q*y,s.q*x+s.p*y];
 function init(rng,onlySaddle=false){
   const stable=-(2*rng.int(3,5)),other=2*rng.int(1,2),saddle=onlySaddle||rng.int(0,1)===1;
   const grow=saddle?other:-other;
   return {stable,grow,saddle,p:(stable+grow)/2,q:(grow-stable)/2};
 }
 function board(s,x=0,y=0){
   const A=(from,to,arrow,dashed=false)=>({type:"line",from,to,arrow,dashed});
   const ext=Math.max(3,Math.abs(x),Math.abs(y))+1;
   const shapes=[A([-ext,0],[ext,0],"end"),A([0,-ext],[0,ext],"end"),
       label([ext+.25,0],"x"),label([0,ext+.25],"y"),label([.31,-.27],"O")];
   for(const i of [-.7,-.35,.35,.7])for(const j of [-.7,-.35,.35,.7]){
     const [a,b]=rate(s,i,j),m=Math.hypot(a,b);
     if(m>0)shapes.push(A([i*ext,j*ext],[(i+.16*a/m)*ext,(j+.16*b/m)*ext],"end"));
   }
   let tip=null;
   if(x||y){
     const [a,b]=rate(s,x,y),m=Math.hypot(a,b);
     if(m>0){tip=[x+.22*ext*a/m,y+.22*ext*b/m];shapes.push(A([x,y],tip,"end",true));}
     shapes.push(label([x+.15,y+.28],"P"));
   }
   const extra=x||y?" Marked point P is ("+x+", "+y+"); its dashed arrow shows the initial direction"+(tip?" and points towards ("+tip.map(v=>v.toFixed(2)).join(", ")+").":"."):"";
   return {shapes,alt:"Phase portrait for the amounts x and y, with direction arrows and origin O."+extra};
 }
 const cf=(n,v)=>(n===1?"":n===-1?"-":String(n))+v;
 const plus=(n,v)=>(n>=0?"+":"")+cf(n,v);
 const rule=s=>M("\\dfrac{\\mathrm{d}x}{\\mathrm{d}t}="+cf(s.p,"x")+plus(s.q,"y"))+" and "+M("\\dfrac{\\mathrm{d}y}{\\mathrm{d}t}="+cf(s.q,"x")+plus(s.p,"y"));
 const narrative="In a game, "+M("x")+" and "+M("y")+" are the amounts of two resources above their target levels at time "+M("t")+". A negative value means that the amount is below the target level.";
 const problem=(s,extra,parts)=>({stem:narrative+" "+extra,graph:board(s,s.x,s.y),params:s,parts});
 const eq=s=>"The amounts satisfy "+rule(s)+".";
 const quadrants=["Right and up","Left and up","Right and down","Left and down"];
 const classNames=["Stable node","Saddle","Unstable node"];
 const choice=(rng,items,k)=>ans.choice(rng,{text:items[k],value:k},items.flatMap((text,i)=>i===k?[]:[{text,value:i}]));
 const d=(a,b)=>a>0?(b>0?0:2):(b>0?1:3);
 register({...base,unknown:"read-motion-at-marked-state",title:"Resource board: read an arrow at a marked state",levels:[1],build({rng}){
   const s=init(rng);const n=rng.int(2,7);s.x=(rng.int(0,1)?1:-1)*n;s.y=(rng.int(0,1)?1:-1)*n;
   const [a,b]=rate(s,s.x,s.y);
   return problem(s,"The phase portrait shows the point "+M("P")+point(s.x,s.y)+" and an arrow starting at "+M("P")+".",
      [P("The system starts at "+M("P")+". In which direction does the point "+M("(x,y)")+" move at first?",2,choice(rng,quadrants,d(a,b)),"Read the arrow starting at P. Right or left tells you the sign of the horizontal change; up or down tells you the sign of the vertical change.")]);
 }});
 register({...base,unknown:"evaluate-two-component-rates",title:"Resource board: calculate the two rates at a state",levels:[2],build({rng}){
   const s=init(rng);s.x=rng.int(-5,5);s.y=rng.int(1,7);const [a,b]=rate(s,s.x,s.y);
   return problem(s,eq(s)+" Initially "+M("x="+s.x)+" and "+M("y="+s.y)+".",
      [P("Find the initial value of "+M("\\dfrac{\\mathrm{d}x}{\\mathrm{d}t}")+".",2,ans.int(a),"Substitute both starting values into the first equation."),
       P("Find the initial value of "+M("\\dfrac{\\mathrm{d}y}{\\mathrm{d}t}")+".",2,ans.int(b),"Substitute the same values into the second equation.")]);
 }});
 register({...base,calculator:false,unknown:"read-rates-on-two-diagonals",title:"Resource board: recover eigenvalues along the two diagonals",levels:[3],build({rng}){
   const s=init(rng);s.x=rng.int(2,7);s.y=s.x;
   return problem(s,eq(s)+" At every point on the line "+M("y=x")+", and at every point on the line "+M("y=-x")+", "+M("\\dfrac{\\mathrm{d}x}{\\mathrm{d}t}=\\lambda x")+" and "+M("\\dfrac{\\mathrm{d}y}{\\mathrm{d}t}=\\lambda y")+". The constant "+M("\\lambda")+" is different for the two lines.",
      [P("Find the value of "+M("\\lambda")+" for the line "+M("y=x")+".",3,ans.int(s.grow),"Substitute "+M("y=x")+". Both components are multiplied by "+N(s.grow)+"."),
       P("Find the value of "+M("\\lambda")+" for the line "+M("y=-x")+".",2,ans.int(s.stable),"Substitute "+M("y=-x")+". Both components are now multiplied by "+N(s.stable)+".")]);
 }});
 register({...base,unknown:"find-nullcline-and-classify",title:"Resource board: distinguish instantaneous balance from long-term stability",levels:[4],build({rng}){
   const s=init(rng);s.x=rng.int(2,7);s.y=rng.int(1,7);s.factor=rng.int(2,7);
   return problem(s,eq(s)+" The points where "+M("\\dfrac{\\mathrm{d}x}{\\mathrm{d}t}=0")+" form the straight line "+M("y=mx")+".",
      [P("Find the exact value of "+M("m")+".",2,ans.frac(-s.p,s.q),"Set the first rate equal to zero and rearrange for "+M("y")+"."),
       P("Find the larger eigenvalue of the coefficient matrix.",1,ans.int(s.grow),"The eigenvectors are along the lines "+M("y=x")+" and "+M("y=-x")+". The larger eigenvalue is "+N(s.grow)+"."),
       P("Classify the equilibrium at the origin.",2,choice(rng,classNames,s.saddle?1:0),"The signs of the two eigenvalues classify the origin. At other points on the line "+M("y=mx")+", only one of the two rates is zero, so these points are not in equilibrium."),
       P("The system starts at a point on the line "+M("y=x")+", not at the origin. Find the time taken for the value of "+M("x")+" to be "+(s.saddle?"multiplied by ":"divided by ")+N(s.factor)+".",2,ans.sf(Math.log(s.factor)/Math.abs(s.grow)),"On this line "+M("x")+" changes exponentially. Set "+M("\\mathrm{e}^{"+s.grow+"t}")+" equal to the required ratio and solve for "+M("t")+".")]);
 }});
 register({...base,unknown:"restore-along-stable-diagonal",title:"Resource board: recover from a saddle with one adjustment",levels:[5],build({rng}){
   const s=init(rng,true);s.x=rng.int(2,6)*(rng.int(0,1)?1:-1);
   s.y=(Math.abs(s.x)+rng.int(1,4))*(rng.int(0,1)?-Math.sign(s.x):Math.sign(s.x));
   s.axis=rng.int(0,1);s.error=rng.int(1,3)*(rng.int(0,1)?1:-1);
   const v=s.axis===0?"x":"y",fix=-s.x-s.y,delta=s.error>0?"larger":"smaller";
   const outcomes=["$x$ and $y$ both increase without limit.","$x$ and $y$ both decrease without limit.","$x$ and $y$ both tend to zero."];
   return problem(s,eq(s)+" Initially "+M("x="+s.x)+" and "+M("y="+s.y)+". A player can add a number "+M("k")+" to the initial value of "+M(v)+", where "+M("k")+" may be negative. After this the system changes with no further action from the player.",
      [P("Find the positive eigenvalue of this system.",2,ans.int(s.grow),"Add the two rate equations. The sum of the coordinates is multiplied in its rate equation by "+N(s.grow)+"."),
       P("Find the only value of "+M("k")+" for which "+M("x")+" and "+M("y")+" both tend to zero.",4,ans.int(fix),"The part of the solution that grows is proportional to "+M("x+y")+". Choose "+M("k")+" so that "+M("x+y=0")+". On the line "+M("y=-x")+" the eigenvalue is negative, so "+M("x")+" and "+M("y")+" both tend to zero."),
       P("The player instead adds a number that is "+N(Math.abs(s.error))+" "+delta+" than the value of "+M("k")+" found in part (b). What does the model predict in the long term?",2,choice(rng,outcomes,s.error>0?0:1),
         "The sign of "+M("x+y")+" after the change gives the sign of the part of the solution that grows. In the long term this part is much larger than the part that decays.")]);
 }});
})(typeof window==="undefined"?globalThis:window);
