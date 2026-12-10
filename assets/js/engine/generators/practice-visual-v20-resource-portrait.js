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
   return {shapes,alt:"Phase portrait of resource deviations x and y, with direction arrows and origin O."+extra};
 }
 const cf=(n,v)=>(n===1?"":n===-1?"-":String(n))+v;
 const plus=(n,v)=>(n>=0?"+":"")+cf(n,v);
 const rule=s=>M("\\dfrac{\\mathrm{d}x}{\\mathrm{d}t}="+cf(s.p,"x")+plus(s.q,"y"))+" and "+M("\\dfrac{\\mathrm{d}y}{\\mathrm{d}t}="+cf(s.q,"x")+plus(s.p,"y"));
 const narrative="A game board tracks two resources. The coordinates "+M("x")+" and "+M("y")+" are signed deviations from the target levels, so both targets are met at the origin.";
 const problem=(s,extra,parts)=>({stem:narrative+" "+extra,graph:board(s,s.x,s.y),params:s,parts});
 const eq=s=>"The rates are "+rule(s)+".";
 const quadrants=["Right and up","Left and up","Right and down","Left and down"];
 const classNames=["Stable node","Saddle","Unstable node"];
 const choice=(rng,items,k)=>ans.choice(rng,{text:items[k],value:k},items.flatMap((text,i)=>i===k?[]:[{text,value:i}]));
 const d=(a,b)=>a>0?(b>0?0:2):(b>0?1:3);
 register({...base,unknown:"read-motion-at-marked-state",title:"Resource board: read an arrow at a marked state",levels:[1],build({rng}){
   const s=init(rng);const n=rng.int(2,7);s.x=(rng.int(0,1)?1:-1)*n;s.y=(rng.int(0,1)?1:-1)*n;
   const [a,b]=rate(s,s.x,s.y);
   return problem(s,"The board shows the arrow starting at "+M("P")+", whose coordinates are "+point(s.x,s.y)+".",
      [P("Which direction does the state initially move?",2,choice(rng,quadrants,d(a,b)),"Read the arrow starting at P. Right or left tells you the sign of the horizontal change; up or down tells you the sign of the vertical change.")]);
 }});
 register({...base,unknown:"evaluate-two-component-rates",title:"Resource board: calculate the two rates at a state",levels:[2],build({rng}){
   const s=init(rng);s.x=rng.int(-5,5);s.y=rng.int(1,7);const [a,b]=rate(s,s.x,s.y);
   return problem(s,eq(s)+" The board starts at "+point(s.x,s.y)+".",
      [P("Find the initial signed rate of change of "+M("x")+".",2,ans.int(a),"Substitute both starting coordinates into the first equation."),
       P("Find the initial signed rate of change of "+M("y")+".",2,ans.int(b),"Use the second equation at the same starting state.")]);
 }});
 register({...base,calculator:false,unknown:"read-rates-on-two-diagonals",title:"Resource board: recover eigenvalues along the two diagonals",levels:[3],build({rng}){
   const s=init(rng);s.x=rng.int(2,7);s.y=s.x;
   return problem(s,eq(s)+" Consider nonzero states on the diagonals "+M("y=x")+" and "+M("y=-x")+".",
      [P("On "+M("y=x")+", find the multiplier that takes the state vector to its rate vector.",3,ans.int(s.grow),"Substitute "+M("y=x")+". Both components are multiplied by "+N(s.grow)+"."),
       P("On "+M("y=-x")+", find the corresponding multiplier.",2,ans.int(s.stable),"Substitute "+M("y=-x")+". The rate vector is now "+N(s.stable)+" times the state vector.")]);
 }});
 register({...base,unknown:"find-nullcline-and-classify",title:"Resource board: distinguish instantaneous balance from long-term stability",levels:[4],build({rng}){
   const s=init(rng);s.x=rng.int(2,7);s.y=rng.int(1,7);s.factor=rng.int(2,7);
   return problem(s,eq(s)+" The straight line where the horizontal rate is zero has equation "+M("y=mx")+".",
      [P("Find the exact value of "+M("m")+".",2,ans.frac(-s.p,s.q),"Set the first rate equal to zero and rearrange for "+M("y")+"."),
       P("Find the larger eigenvalue of the coefficient matrix.",1,ans.int(s.grow),"The equal-coordinate state and the opposite-coordinate state are eigendirections. The larger multiplier is "+N(s.grow)+"."),
       P("Classify the equilibrium at the origin.",2,choice(rng,classNames,s.saddle?1:0),"The signs of the two eigenvalues classify the origin. A zero horizontal rate somewhere else on the board does not imply equilibrium."),
       P("Now start at a nonzero state on "+M("y=x")+". How long does it take for the magnitude of the horizontal deviation to "+(s.saddle?"multiply by ":"divide by ")+N(s.factor)+"?",2,ans.sf(Math.log(s.factor)/Math.abs(s.grow)),"On that diagonal the deviation is exponential. Set "+M("\\mathrm{e}^{"+s.grow+"t}")+" equal to the required ratio and solve for "+M("t")+".")]);
 }});
 register({...base,unknown:"restore-along-stable-diagonal",title:"Resource board: recover from a saddle with one adjustment",levels:[5],build({rng}){
   const s=init(rng,true);s.x=rng.int(2,6)*(rng.int(0,1)?1:-1);
   s.y=(Math.abs(s.x)+rng.int(1,4))*(rng.int(0,1)?-Math.sign(s.x):Math.sign(s.x));
   s.axis=rng.int(0,1);s.error=rng.int(1,3)*(rng.int(0,1)?1:-1);
   const v=s.axis===0?"x":"y",fix=-s.x-s.y,delta=s.error>0?"larger":"smaller";
   const outcomes=["Both deviations eventually increase without bound.","Both deviations eventually decrease without bound.","Both deviations tend to zero."];
   return problem(s,eq(s)+" Initially the state is "+point(s.x,s.y)+". You can make one signed adjustment to "+M(v)+", then leave the system to evolve freely. A positive adjustment adds to the chosen coordinate.",
      [P("Find the positive eigenvalue of this system.",2,ans.int(s.grow),"Add the two rate equations. The sum of the coordinates is multiplied in its rate equation by "+N(s.grow)+"."),
       P("Find the unique signed adjustment to "+M(v)+" that lets the state tend to the origin.",4,ans.int(fix),"The growing component is proportional to the sum of the coordinates. Make the sum zero: on the opposite-coordinate line the multiplier is negative, so both deviations shrink to zero."),
       P("The actual adjustment is "+N(Math.abs(s.error))+" units "+delta+" than the one you calculated. What does the linear model predict in the long term?",2,choice(rng,outcomes,s.error>0?0:1),
         "The sign of the remaining sum determines the sign of the growing component. It eventually outweighs the decaying difference of the two coordinates.")]);
 }});
})(typeof window==="undefined"?globalThis:window);
