/* Geometry and trigonometry: original bounded generation families. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E,{frac,surd,sf,num,br}=F;
const T=String.raw, D=Math.PI/180,C=x=>A.sf(x,3), I=x=>A.int(x);
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(params,stem,...parts)=>({params,stem,parts});
const V=(...z)=>T`\left(${z.map(num).join(",\\, ")}\right)`;
const S=x=>sf(x,3), M=x=>F.m(String(x));
function add(id,title,home,c,skills,lv,rep,build,extra={}){
 E.register({type:"t3-wave2-"+id,title,home,syllabus:[c],skills:skills.split(" "),levels:[lv],calculator:lv===4,representation:rep,unknown:"result",format:"value",build,...extra});
}
const AA="aa-sl", AH="aa-hl", AI="ai-sl", IH="ai-hl";

add("exact-included-angle","Find a side, an area and a height from the cosine of an angle",AA,"3.2","SL3.2.cosine-rule-side SL3.2.area-sine",3,"equation",({rng:r})=>{
 const a=5*r.int(1,4),b=r.int(6,18),m=r.pick([3,4]),n=7-m,d2=a*a+b*b-2*a*b*m/5, area=a*b*n/10,alt=b*n/5;
 return Q({a,b,m},T`Two sides of a triangle have lengths $${a}$ and $${b}$. The acute angle $\gamma$ between them satisfies $\cos\gamma=${frac(m,5)}$.`,
  P(T`The length of the third side is $\sqrt{K}$. Find the value of $K$.`,2,I(d2),T`Use the cosine rule. The square of the third side is $${a}^{2}+${b}^{2}-2(${a})(${b})\left(${frac(m,5)}\right)=${d2}$.`,T`The length is $${surd(d2)}$.`),
  P("Find the exact area of the triangle.",2,A.frac(a*b*n,10),T`Since the angle is acute, its sine is the positive square root of $1-\cos^{2}\gamma$, giving $${frac(n,5)}$.`,T`Use half the product of the two sides and the sine of their included angle: $${frac(a*b*n,10)}$.`),
  P(T`Find the perpendicular height when the side of length $${a}$ is the base.`,1,A.frac(b*n,5),T`Double the area and divide by the base to get $${frac(b*n,5)}$.`));
});
add("balcony-two-objects","Use an angle of elevation and an angle of depression",AA,"3.3","SL3.3.elevation-depression SL3.3.multi-triangle",3,"words",({rng:r})=>{
 const h=r.int(16,25),a=3*r.int(3,8),b=4*r.int(2,6),p=r.pick([1,2]),q=r.pick([1,2]),e=a*p/3, f=b*q/4, length=(a+b)**2+(e+f)**2;
 return Q({h,a,b,p,q},T`An observer is at a point $${h}\,\mathrm m$ above a flat courtyard. A light is due east of the observer, at a horizontal distance of $${a}\,\mathrm m$. The tangent of its angle of elevation from the observer is $${frac(p,3)}$. A sensor is due west of the observer, at a horizontal distance of $${b}\,\mathrm m$. The tangent of its angle of depression from the observer is $${frac(q,4)}$.`,
  P("Find the height of the light above the courtyard, in metres.",2,I(h+e),T`The light is above the observer. Its height is $${h}+${a}\left(${frac(p,3)}\right)=${h+e}$.`),
  P("Find the height of the sensor above the courtyard, in metres.",2,I(h-f),T`The sensor is below the observer. Its height is $${h}-${b}\left(${frac(q,4)}\right)=${h-f}$.`),
  P(T`The distance between the light and the sensor is $\sqrt{K}$ metres. Find the value of $K$.`,2,I(length),T`The horizontal separation is $${a+b}$ and the vertical separation is $${e+f}$. Pythagoras gives $${surd(length)}$.`));
});
add("double-angle-measurement","Use double-angle identities to find an angle",AA,"3.6","SL3.6.double-angle-values SL3.6.ratio-from-ratio",4,"words",({rng:r})=>{
 const n=r.int(27,83),q=n/100, a=(Math.PI-Math.asin(q))/2, c=-Math.sqrt(1-q*q),v=Math.sqrt((1-c)/2);
 return Q({n},T`It is given that $\sin(2\theta)=${q}$, where $\theta$ is in radians and $\dfrac{\pi}{4}<\theta<\dfrac{\pi}{2}$.`,
  P(T`Find the value of $\cos(2\theta)$ to three significant figures.`,2,C(c),T`The doubled angle is in quadrant two, so the cosine is negative: $-\sqrt{1-${q}^{2}}\approx${S(c)}$.`),
  P(T`Find the value of $\sin\theta$ to three significant figures.`,2,C(v),T`Rearrange $\cos(2\theta)=1-2\sin^{2}\theta$ and take the positive sine: $\sin\theta\approx${S(v)}$.`),
  P(T`Find the value of $\theta$ to three significant figures.`,1,C(a),T`Take the inverse sine of the unrounded value of $\sin\theta$. This gives $${S(a)}$ radians.`));
});
add("phase-threshold-two-times","Solve an equation with a sine and a cosine",AH,"3.10","AHL3.10.compound-angle AHL3.10.solve-equation",4,"equation",({rng:r})=>{
 const a=r.int(2,7),b=r.int(2,8),c=r.pick([.5,1.5,2.5]),R=Math.hypot(a,b), phi=Math.atan2(b,a), d=Math.acos(c/R), x=phi+d,y=phi-d<0?2*Math.PI+phi-d:phi-d;
 const lo=Math.min(x,y),hi=Math.max(x,y);
 return Q({a,b,c},T`Let $f(t)=${a}\cos t+${b}\sin t$ for $0\le t<2\pi$.`,
  P(T`The function can be written as $f(t)=R\cos(t-\phi)$, where $R>0$ and $0<\phi<\dfrac{\pi}{2}$. Find the value of $R$ to three significant figures.`,2,C(R),T`Expanding the difference gives $R\cos\phi=${a}$ and $R\sin\phi=${b}$. Squaring and adding gives $R\approx${S(R)}$.`),
  P(T`Find the smaller solution of $f(t)=${c}$, to three significant figures.`,2,C(lo),T`The value of $\phi$ is given by $\phi\approx${S(phi)}$. Solve $\cos(t-\phi)=\dfrac{${c}}{R}$ and give both solutions with $0\le t<2\pi$. The smaller is $${S(lo)}$.`),
  P(T`Find the larger solution of $f(t)=${c}$, to three significant figures.`,2,C(hi),T`Use the other solution of the cosine equation and add $2\pi$ if needed. The larger solution is $${S(hi)}$.`));
});
add("reflected-signal-difference","Use symmetry to simplify a trigonometric function",AH,"3.11","AHL3.11.symmetry-relations AHL3.11.simplify-expression",4,"equation",({rng:r})=>{
 const a=r.int(2,9),b=r.int(3,9),c=r.int(1,9)/2, t=Math.acos(c/(2*b)),y=a*Math.sin(t)+b*Math.cos(t);
 return Q({a,b,c},T`Let $f(x)=${a}\sin x+${b}\cos x$ and $g(x)=f(x)-f(\pi-x)$ for $0\le x\le\pi$. Angles are measured in radians.`,
  P("Simplify the expression for $g$.",2,A.expr(T`g(x)=${2*b}\cos x`,["x"]),T`Use $\sin(\pi-x)=\sin x$ and $\cos(\pi-x)=-\cos x$. Subtraction gives $g(x)=${2*b}\cos x$.`),
  P(T`Solve $g(x)=${c}$. Give your answer to three significant figures.`,2,C(t),T`Solve $\cos x=${frac(Math.round(2*c),4*b)}$. Cosine is strictly decreasing on this interval, so $x\approx${S(t)}$ is unique.`),
  P("Find the value of $f(x)$ at the solution in part (b), to three significant figures.",1,C(y),T`Substitute the unrounded value of $x$ into $f(x)$ to get $${S(y)}$.`));
});
add("force-rail-direction","Find the component of a force along a rail",AH,"3.13","AHL3.13.scalar-product AHL3.13.angle-between-vectors AHL3.13.scalar-product-algebra",4,"words",({rng:r})=>{
 const x=r.int(3,9),y=r.int(2,7),z=r.int(2,8), a=r.int(6,12),b=r.int(2,5),c=r.int(1,5), s=r.sign(), length=Math.hypot(x,y,z), dot=s*(a*x-b*y+c*z), f=Math.hypot(a,b,c), theta=Math.acos(dot/(length*f))/D;
 return Q({x,y,z,a,b,c,s},T`The forward direction of a straight rail is given by the vector $${V(x,y,z)}$. A force of $${V(s*a,-s*b,s*c)}$ newtons acts on an object on the rail.`,
  P("Find the component of the force in the forward direction, in newtons, to three significant figures.",3,C(dot/length),T`Use the rail's unit direction. The dot product with the given direction is $${dot}$, so dividing by its length gives $${S(dot/length)}$ newtons.`),
  P("Find the angle between the force and the forward direction, in degrees to three significant figures.",2,C(theta),T`Divide this component by the magnitude of the force to get the cosine. Hence the angle is $${S(theta)}^{\circ}$.`));
});
add("parallel-witness-coordinate","Show that two parallel lines are not the same",AH,"3.15","AHL3.15.classify-lines",1,"equation",({rng:r})=>{
 const x=r.int(1,8),y=r.int(1,8),z=r.int(1,8), k=r.int(1,5),a=r.int(1,4),b=r.int(2,5),c=r.int(2,5),g=r.pick([1,2]),d=r.int(1,5);
 const Q0=[x+k*a,y+k*b+(g===1?d:0),z+k*c+(g===2?d:0)], v=[a,b,c];
 const labels=["First coordinate","Second coordinate","Third coordinate"];
 return Q({x,y,z,k,a,b,c,Q0},T`The line $L$ passes through $${V(x,y,z)}$ with direction $${V(...v)}$. A second line is parallel to $L$ and passes through the point $Q${V(...Q0)}$. Point $P$ is the point on $L$ that has the same first coordinate as $Q$.`,
  P("Which coordinate of $P$ is different from the same coordinate of $Q$?",2,A.choice(r,{text:labels[g],value:g},[0,1,2].filter(t=>t!==g).map(t=>({text:labels[t],value:t,why:"Use the first coordinate to find the parameter, then compare the other coordinates."}))),T`The first coordinate gives $t=${k}$ on $L$, so $P$ is $${V(x+k*a,y+k*b,z+k*c)}$. Only the ${g===1?"second":"third"} coordinate is different, so the lines are not the same.`));
},{format:"mcq"});
add("plane-height-interpolation","Find the equation of a plane from three points",AH,"3.17","AHL3.17.plane-equation AHL3.17.point-in-plane",4,"words",({rng:r})=>{
 const a=r.int(7,15),b=r.int(8,18),c=r.int(15,48)/10,u=r.nonzero(-12,12)/10,v=r.nonzero(-12,12)/10,p=r.int(1,3)/10,q=r.int(4,6)/10,x=Number((a*p).toFixed(4)),y=Number((b*q).toFixed(4)),z=c+u*p+v*q;
 return Q({a,b,c,u,v,p,q},T`A flat surface passes through the points $${V(0,0,c)}$, $${V(a,0,Number((c+u).toFixed(2)))}$ and $${V(0,b,Number((c+v).toFixed(2)))}$. The height $z$ of the surface at the point $(x,y)$ is given by $z=px+qy+r$, where $p$, $q$ and $r$ are constants.`,
  P("Find the value of $p$ to three significant figures.",2,C(u/a),T`When $y=0$, the height changes by $${u}$ as $x$ increases by $${a}$. So $p\approx${S(u/a)}$.`),
  P("Find the value of $q$ to three significant figures.",2,C(v/b),T`When $x=0$, the height changes by $${v}$ as $y$ increases by $${b}$. So $q\approx${S(v/b)}$.`),
  P(T`Find the height of the surface at $(x,y)=${V(x,y)}$ to three significant figures.`,2,C(z),T`The value of $r$ is $${c}$. Substitute into the equation with unrounded values of $p$ and $q$ to get $z\approx${S(z)}$.`));
});
add("line-plane-parallel-gap","Decide whether a line meets a plane",AH,"3.18","AHL3.18.line-meets-plane",1,"equation",({rng:r})=>{
 const a=r.int(1,5),b=r.int(1,6),x=r.int(1,5),y=r.int(1,5),s=r.bool(),d=a*x+b*y+(s?0:r.int(1,5));
 const labels=["No points","Exactly one point","Every point on the line"];
 return Q({a,b,x,y,d},T`A line passes through $${V(x,y,0)}$ and has direction $${V(b,-a,0)}$. A plane has equation $${a===1?"":a}x+${b===1?"":b}y=${d}$.`,
  P("Which points on the line are also in the plane?",2,A.choice(r,{text:labels[s?2:0],value:s?2:0},[0,1,2].filter(i=>i!==(s?2:0)).map(i=>({text:labels[i],value:i,why:"The parameter cancels when you substitute. Compare the constants that remain."}))),T`The left side stays constant at $${a*x+b*y}$ along the line. ${s?"It equals the plane's constant, so the entire line lies in the plane.":"It differs from the plane's constant, so they have no common point."}`));
},{format:"mcq"});
add("ai-nearest-sensor-switch","Find when a rover is the same distance from two sensors",AI,"3.5","AI-SL3.5.bisector-equation AI-SL3.5.bisector-gradient",4,"words",({rng:r})=>{
 const a=r.int(4,9),b=r.int(4,10),x=r.int(1,3),y=r.int(1,3),u=r.int(4,9)/10,v=r.int(2,8)/10;
 const t=(a*a+b*b-a*x-b*y)/(a*u+b*v), px=x+u*t,py=y+v*t,dd=Math.hypot(px,py);
 const eq=T`$${a}x+${b}y=${a*a+b*b}$`;
 return Q({a,b,x,y,u,v},T`Two sensors are at $${V(0,0)}$ and $${V(2*a,2*b)}$. At time $t$, where $t\ge0$, a rover is at the point with coordinates $x=${x}+${u}t$ and $y=${y}+${v}t$.`,
  P("Find the equation of the line of points that are the same distance from both sensors.",2,A.expr(eq.replace(/\$/g,""),["x","y"],{equation:true}),T`Square both distances and equate them. The quadratic terms cancel, leaving ${eq}.`),
  P("Find the value of $t$ when the rover is the same distance from both sensors, to three significant figures.",2,C(t),T`Substitute the rover's coordinates into the equation of this line and solve for $t$: $t\approx${S(t)}$.`),
  P("Find the distance from the rover to each sensor at this time, to three significant figures.",2,C(dd),T`Use the unrounded time to find the position, then use the distance from the origin. This gives $${S(dd)}$.`));
});
add("ai-exact-reciprocal-tangent","Solve an equation with tangent",IH,"3.8","AI-AHL3.8.tan-quotient AI-AHL3.8.pythagorean-identity AI-AHL3.8.solve-trig-equation",3,"equation",({rng:r})=>{
 const shift=r.int(-5,5)*15, acute=r.pick([30,45,60]), sign=r.sign(), anchor=sign>0?acute:-acute, lo=anchor-shift, hi=lo+180;
 const tex=acute===30?T`\dfrac{\sqrt{3}}{3}`:acute===45?"1":T`\sqrt{3}`;
 const t=shift>0?T`x+${shift}^{\circ}`:shift<0?T`x-${-shift}^{\circ}`:"x";
 const cosSign=-1, cosTex=(cosSign<0?"-":"")+(acute===30?T`\dfrac{\sqrt{3}}{2}`:acute===45?T`\dfrac{\sqrt{2}}{2}`:frac(1,2));
 return Q({shift,acute,sign,anchor},T`Consider the equation $\tan(${t})=${sign<0?"-":""}${tex}$ for $-${shift+90}^{\circ}\le x<${270-shift}^{\circ}$.`,
  P("Find the larger solution, in degrees.",2,I(hi),T`For these values of $x$, the angle ${shift?T`$${t}$`:"$x$"} is from $-90^{\circ}$ to $270^{\circ}$. Its larger value is $${anchor+180}^{\circ}$.`,T`The larger solution for $x$ is $${hi}^{\circ}$.`),
  P("Find the smaller solution, in degrees.",2,I(lo),T`Tangent has period $180^{\circ}$. Subtract a period from the larger solution to get $${lo}^{\circ}$.`),
  P(T`What is the exact value of $\cos(${t})$ when $x$ is the larger solution?`,1,
   A.choice(r,{text:M(cosTex),value:acute},
     [{text:M(cosTex.slice(1)),value:-acute,why:"Check the sign of cosine for the larger angle."},
      ...[30,45,60].filter(z=>z!==acute).map(z=>({text:M(z===30?T`-\dfrac{\sqrt{3}}{2}`:z===45?T`-\dfrac{\sqrt{2}}{2}`:T`-\dfrac{1}{2}`),value:z,why:"Check the reference angle."}))]),
   T`The cosine is negative because the angle $${anchor+180}^{\circ}$ is between $90^{\circ}$ and $270^{\circ}$. The exact value is $${cosTex}$.`));
});
add("ai-bipartite-audit","Find the numbers of vertices and links in a bipartite graph",IH,"3.14","AI-AHL3.14.model-as-graph AI-AHL3.14.vertex-degree AI-AHL3.14.classify-graph",3,"words",({rng:r})=>{
 const a=r.int(3,7),b=r.int(4,10),d=r.int(1,3), n=a+b, full=a*b;
 return Q({a,b,d},T`A network has $${n}$ vertices in two groups. Every vertex in the first group is joined to every vertex in the second group by one undirected link. There are no links between vertices in the same group. Each vertex in the first group has degree $${b}$.`,
  P("Find the number of vertices in the first group.",2,I(a),T`A first-group vertex is adjacent to every vertex of the other group. Hence there are $${b}$ in the second group and $${a}$ in the first.`),
  P("Find the number of links.",2,I(full),T`Each of the $${a}$ first-group vertices contributes $${b}$ different links to the other group, giving $${full}$.`),
  P(T`$${d}$ ${d===1?"link is":"links are"} removed from the network. Find the new sum of the degrees of all the vertices.`,1,I(2*(full-d)),T`Each remaining link contributes two to the total degree. The sum is $2(${full-d})=${2*(full-d)}$.`));
});
add("ai-closed-walks-wheel","Count walks of length two and three",IH,"3.15","AI-AHL3.15.count-walks AI-AHL3.15.read-adjacency-matrix",3,"words",({rng:r})=>{
 const n=r.int(4,11),k=r.int(1,5);
 return Q({n,k},T`A simple undirected graph consists of $${n}$ outer vertices forming a single cycle. Each outer vertex is also joined to a central vertex $H$. The graph has $${k}$ more ${k===1?"vertex, which is joined only to $H$":"vertices, each joined only to $H$"}. Let $A$ be the adjacency matrix of the graph.`,
  P(T`Find the entry of $A^{2}$ in the row and column for $H$.`,2,I(n+k),T`This entry is the number of walks of length two from $H$ to $H$. Each one goes to a neighbour and straight back. There are $${n+k}$ neighbours.`),
  P(T`Find the entry of $A^{3}$ in the row and column for $H$.`,2,I(2*n),T`A walk of length three from $H$ to $H$ uses one edge between two outer vertices. Each of the $${n}$ outer edges can be used in both directions, giving $${2*n}$ walks.`),
  P(T`${k===1?"The vertex joined only to $H$ is":T`The $${k}$ vertices joined only to $H$ are`} removed. Find the decrease in the entry in part (a).`,1,I(k),T`Each removed vertex removes one walk of length two from $H$ to $H$, so the entry decreases by $${k}$.`));
});

})(typeof window==="undefined"?globalThis:window);
