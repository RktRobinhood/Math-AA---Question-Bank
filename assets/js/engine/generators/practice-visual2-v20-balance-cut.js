/* V2-20: equal area is not equal width. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,ans.int(x),...w);
const T=(p,m,x,...w)=>P(p,m,ans.sf(x,3),...w);
const C={type:"t5-v2-balance-cut",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.11"],skills:["AI-AHL5.11.exact-definite-integral","AI-AHL5.11.standard-integrals"],representation:"graph",format:"value",situationKey:"balance-cut-reciprocal"};
const calc={...C,calculator:true};
const set=r=>{const s=r.int(2,7),m=r.int(2,4),k=r.int(8,20);return {s,m,k,end:s*(m*m-1),cut:s*(m-1)};};
const area=(z,a,b)=>z.k*Math.log((b+z.s)/(a+z.s));
const exactArea=(z,a,b)=>ans.exact(area(z,a,b),z.k+"\\ln\\left("+fmt.frac(b+z.s,a+z.s)+"\\right)");
const intro="A flat panel lies between the horizontal axis and the curve. A vertical cut divides it into a left piece and a right piece.";
const eq=z=>intro+" The curve is "+M("h(x)=\\dfrac{"+z.k+"}{x+"+z.s+"}")+".";
const end=z=>" The panel runs from "+M("x=0")+" to "+M("x="+z.end)+".";
function plot(z,cut,labels=[]) {
 const f={type:"rational",num:[z.k],den:[z.s,1]}, x=z.end;
 const points=labels.map(([t,label])=>({x:t,y:z.k/(z.s+t),label}));
 return {params:z,graph:{x:[-x/12,1.53*x],y:[0,(z.k/z.s)*1.22],xLabel:"x",yLabel:"Height",functions:[{fn:f,domain:[0,x]}],
  ...(cut>0&&cut<x?{regions:[{fn:0,x:[0,cut]}],asymptotes:[{x:cut}]}:{}),points,
  alt:"A positive decreasing curve above the horizontal axis."+(cut>0&&cut<x?" The left piece under the curve is shaded up to the dashed cut.":"")+" "+labels.map(x=>x[1]).join("; ")}};
}
register({...C,unknown:"cut-read-interval",title:"Balance the Cut: read an interval",levels:[1],build({rng:r}){
 const z=set(r),left=Math.floor(z.end/3),x=z.end-left;
 return {...plot({...z,left},left,[[left,"Cut at x = "+left],[z.end,"End: x = "+z.end]]),stem:intro,parts:[
  Q("Read the horizontal width of the right piece.",2,x,"Subtract the coordinate of the cut from the coordinate of the right edge.")]};
}});
register({...calc,unknown:"cut-left-area",title:"Balance the Cut: calculate a shaded area",levels:[2],build({rng:r}){
 const z=set(r),u=r.int(Math.ceil(z.end/4),Math.floor(z.end*.66));
 return {...plot({...z,u},u,[[u,"Cut at x = "+u]]),stem:eq(z)+" The dashed cut is shown.",parts:[
  T("Find the shaded area. Give your answer to three significant figures.",4,area(z,0,u),"Use the marked cut as the upper limit of the integral. The lower limit is zero.")]};
}});
register({...C,unknown:"cut-compare-width-area",title:"Balance the Cut: compare width and area",levels:[3],build({rng:r}){
 const z=set(r),u=Math.max(1,z.cut+r.pick([-2,-1,1,2]));
 return {...plot({...z,u},u,[[u,"Cut at x = "+u]]),stem:eq(z)+end(z),parts:[
  P("Find the exact area to the left of the marked cut.",2,exactArea(z,0,u),"Integrate from the left edge to the cut. Combine the logarithms."),
  P("Find the exact area to the right of that cut.",2,exactArea(z,u,z.end),"Integrate from the cut to the right edge."),
  Q("Which piece has the larger area? Enter one for left or two for right.",2,u>z.cut?1:2,"Both exact areas are the same positive constant times a logarithm. Compare the arguments of the two logarithms.")]};
}});
register({...calc,unknown:"cut-find-balance",title:"Balance the Cut: solve for an equal-area division",levels:[4],build({rng:r}){
 const z=set(r),total=area(z,0,z.end);
 return {...plot(z,0),stem:eq(z)+end(z),parts:[
  T("Find the total area. Give your answer to three significant figures.",2,total,"Integrate over the entire interval."),
  Q("Find the exact coordinate of the cut that makes the two areas equal.",4,z.cut,"Use the full area without rounding. The integral from the left edge to the cut must be half the total area. Combine the logarithms and take the positive square root.")]};
}});
register({...calc,unknown:"cut-recover-right-edge",title:"Balance the Cut: recover a missing edge",levels:[5],build({rng:r}){
 const z=set(r),q=r.int(2,4),u=z.s*(q-1),x=z.s*(q*q-1),limit=x-r.pick([-3,-2,2,3]),draft={...z,end:u,u,x,limit};
 return {...plot(draft,0,[[u,"Cut position: x = "+u]]),stem:eq(z)+" The drawing shows only the piece to the left of the cut. The marked cut must divide the finished panel into two equal areas. The furthest permitted right edge is "+M("x="+limit)+".",parts:[
  T("Find the area of the piece shown. Give your answer to three significant figures.",2,area(z,0,u),"Integrate from the origin to the cut coordinate read from the diagram."),
  Q("Find where the right edge would have to be for the areas to be equal.",4,x,"Set the two logarithmic integrals equal. The cut coordinate plus the shift is the geometric mean of the shifted endpoints."),
  T("With the right edge at its permitted limit, find the area of the right piece minus the area of the left piece. Give your answer to three significant figures.",3,area(z,u,limit)-area(z,0,u),"Use the permitted edge for the right-piece integral. A negative result means the available width cannot provide equal area.")]};
}});
register({...calc,unknown:"cut-infer-curve-shift",title:"Balance the Cut: recover the curve from a known cut",levels:[5],build({rng:r}){
 const z=set(r),d=r.pick([-1,1]),offset=r.int(1,2),u=z.cut+d*offset,draw={...z,u};
 // Do not display the real curve’s height: it is part of the unknown model.
 const sketch={x:[-.2*z.end,1.53*z.end],y:[0,1.3],yStep:2,xLabel:"x",yLabel:"Height",functions:[{fn:{type:"rational",num:[1],den:[1,1/z.end]},domain:[0,z.end]}]};
 sketch.points=[{x:z.cut,y:1/(1+z.cut/z.end),label:"Cut at x = "+z.cut},{x:z.end,y:.5,label:"End: x = "+z.end}];
 sketch.alt="Schematic only, not for reading heights. Equal-area cut x = "+z.cut+"; right edge x = "+z.end+".";
 return {params:draw,graph:sketch,stem:intro+" The schematic marks a cut known to give equal areas, and shows the right edge. The height is "+M("h(x)=\\dfrac{"+z.k+"}{x+s}")+", where "+M("s>0")+". Heights are not shown to scale.",parts:[
  Q("Find the value of "+M("s")+".",5,z.s,"Equating the integral to the left and to the right gives the square of the shifted cut coordinate equal to the product of the shifted endpoints. Expand and solve for the shift."),
  T("If the cut moves to "+M("x="+u)+", find the new area of the left piece minus the new area of the right piece. Give your answer to three significant figures.",3,area(z,0,u)-area(z,u,z.end),"Substitute the shift and integrate over the new left and right intervals. Keep the requested subtraction order.")]};
}});
})(typeof window==="undefined"?globalThis:window);
