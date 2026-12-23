/* Original 2021 AI HL Geometry and Trigonometry practice. Exam metadata is not source text. */
(function(root){"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const R=(s,...v)=>String.raw({raw:s},...v).replace(/@/g,"\\");
const q=(stem,params,...parts)=>({stem,params,parts}),p=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const I=A.int,X=A.self,T=x=>F.m(String(x));
const v=(...x)=>R`@begin{pmatrix}${x.join('@@')}@end{pmatrix}`;
const mat=rows=>R`@begin{pmatrix}${rows.map(x=>x.join('&')).join('@@')}@end{pmatrix}`;
const add=(id,u,rep,l,code,skills,title,build)=>E.register({type:"w6-geometry-"+id,unknown:u,representation:rep,format:"value",levels:[l],home:"ai-hl",syllabus:[code],skills:skills.split(" ").map(x=>"AI-AHL"+code+"."+x),title,calculator:false,source:"original-wave-6",build});
const pair=(a,b)=>R`@left(${a},${b}@right)`;
const scalar=(n)=>n<0?'('+n+')':String(n);
const point3=x=>R`@left(${x.join(',')}@right)`;

add("midpoint-image-readback","recover-matrix-entry-from-centre","equation",2,"3.9","image-under-transformation work-back-from-images","Find a matrix entry from the image of a midpoint",({rng:r})=>{
 const x=r.int(2,7),y=r.int(2,7),j=r.int(1,5),k=r.int(1,5),a=r.int(2,7),b=r.int(2,6),h=r.int(1,4),m=r.int(2,6),t=r.int(2,6);
 const P=[x-j,y-k],Q=[x+j,y+k],Mx=a*x+b*y,My=h*x+m*y;
 return q(R`The midpoint of $P${pair(...P)}$ and $Q${pair(...Q)}$ is $C$. A linear transformation maps $C$ to $C'${pair(Mx,My)}$. The matrix of the transformation is $${mat([[a,"k"],[h,m]])}$, where $k$ is a constant.`,{P,Q,Mx,My,a,h,m,t},
 p("Find the $x$-coordinate of $C$.",1,I(x),R`Find the mean of the $x$-coordinates of $P$ and $Q$: $@dfrac{${P[0]}+${scalar(Q[0])}}{2}=${x}$.`),
 p("Find the value of $k$.",2,I(b),R`The midpoint has $y$-coordinate $${y}$. Its image satisfies $${a}(@,${x}@,)+${y}k=${Mx}$, hence $k=${b}$.`),
 p(R`Find the $x$-coordinate of the image of $@left(0,${t}@right)$.`,1,I(b*t),R`The first component of the vector is zero, so only the second column of the matrix is used. The first component is $${b}(@,${t}@,)=${b*t}$.`));
});

add("vector-length-rescale","read-length-from-negative-scaling","equation",1,"3.10","magnitude parallel-vectors","Find the length of a multiple of a vector",({rng:r})=>{
 const m=r.int(5,32),k=r.int(2,8);
 return q(R`The length of vector $@mathbf{v}$ is $${m}$ units.`,{m,k},
 p(R`Find the length of $-${k}@mathbf{v}$.`,1,I(m*k),R`The minus sign reverses the direction, not the length. Multiply by $${k}$ to obtain $${k}(@,${m}@,)=${k*m}$ units.`));
});

add("missing-balance-leg","separate-resultant-from-missing-displacement","words",2,"3.10","displacement-vector magnitude","Find a missing displacement from the total displacement",({rng:r})=>{
 const m=r.int(1,5),flip=r.sign(),A1=[r.int(2,11)*r.sign(),r.int(2,9)*r.sign()],B1=[r.int(3,16)*r.sign(),r.int(1,12)*r.sign()];
 const C=[3*m*flip,-4*m],Z=[A1[0]+B1[0]+C[0],A1[1]+B1[1]+C[1]];
 return q(R`A survey team walks in a straight line three times, one after the other. Each displacement is given in metres as $@begin{pmatrix}@text{east}@@@text{north}@end{pmatrix}$. The first displacement is $${v(...A1)}$ and the third is $${v(...B1)}$. The total displacement from the start to the end is $${v(...Z)}$.`,{A1,B1,Z},
 p("Find the east component of the second displacement.",1,I(C[0]),R`The east components add: $${Z[0]}-${scalar(A1[0])}-${scalar(B1[0])}=${C[0]}$.`),
 p("Find the north component of the second displacement.",1,I(C[1]),R`Subtract the known north components from the total: $${Z[1]}-${scalar(A1[1])}-${scalar(B1[1])}=${C[1]}$.`),
 p("Find the magnitude of the second displacement, in metres.",2,I(5*m),R`Use both components of the second displacement: $@sqrt{${scalar(C[0])}^{2}+${scalar(C[1])}^{2}}=${5*m}$ m.`));
});

add("line-one-coordinate-inconsistent","test-membership-after-one-coordinate","equation",2,"3.11","point-on-line parametric-form","Check whether a point lies on a line",({rng:r})=>{
 const a=r.int(2,6)*r.sign(),b=r.int(2,7)*r.sign(),c=r.int(2,8)*r.sign(),u=r.int(1,10),w=r.int(1,11),h=r.int(1,13),t=r.int(2,5)*r.sign(),d=r.bool()?0:r.int(2,8)*r.sign();
 const P=[u+t*a,w+t*b,h+t*c+d], actual=h+t*c;
 return q(R`Consider the line $@mathbf{r}=${v(u,w,h)}+t${v(a,b,c)}$, $t@in@mathbb{R}$. A student claims that the point $P${point3(P)}$ lies on this line, but checks only the first coordinate.`,{a,b,c,u,w,h,P},
 p("Find the value of $t$ that gives the first coordinate of $P$.",1,I(t),
  R`Solve $${u}+${scalar(a)}t=${P[0]}$, so $t=${t}$.`),
 p("Find the $z$-coordinate of the point on the line with this value of $t$.",1,I(actual),
  R`Evaluate the third component: $${h}+${scalar(c)}(@,${scalar(t)}@,)=${actual}$.`),
 p("Does $P$ lie on the line?",1,((o,i)=>A.pick(o[i],[o[1-i],o[2],o[3]]))([{text:"Yes, one value of $t$ gives all three coordinates",value:"on"},{text:"No, the third coordinate does not match",value:"off"},{text:"Yes, matching the first coordinate is enough",value:"first",why:"All three coordinates must match for the same value of $t$."},{text:"No, because $P$ is a point in three dimensions",value:"never",why:"The line is also in three dimensions. Every value of $t$ gives a point on it."}],d?1:0),
  d?R`The first coordinate gives $t=${t}$. The third coordinate is then $${actual}$, not $${P[2]}$.`:
  R`At $t=${t}$ the second coordinate is $${w}+${scalar(b)}(@,${scalar(t)}@,)=${P[1]}$ and the third is $${actual}$. All three match.`));
});

add("line-nonzero-parameter-anchor","reconstruct-origin-of-parameter","equation",2,"3.11","line-equation parametric-form","Find a vector in the equation of a line",({rng:r})=>{
 const h=r.int(2,5),d=[r.int(2,6)*r.sign(),r.int(1,5)*r.sign(),r.int(2,7)*r.sign()],b=[r.int(1,12),r.int(2,19),r.int(3,18)],P=b.map((v,i)=>v+h*d[i]);
 return q(R`A line has equation $@mathbf r=@mathbf p+t${v(...d)}$. The point on the line with $t=${h}$ is $P${point3(P)}$.`,{h,d,P},
 ...b.map((z,i)=>p("Find the "+["first","second","third"][i]+" component of $@mathbf p$.".replace("@","\\"),1,I(z),
   R`Subtract $${h}$ times the direction vector from the position vector of $P$. For component $${i+1}$ this gives $${P[i]}-${h}(@,${scalar(d[i])}@,)=${z}$.`)));
});

add("velocity-direction-reversed","distinguish-reversal-from-speed-change","equation",1,"3.12","speed-direction","Find the speed when a velocity is reversed",({rng:r})=>{
 const m=r.int(2,11),i=r.int(0,1),speed=5*m,vel=i?[4*m,-3*m]:[-3*m,-4*m];
 return q(R`A vehicle has velocity $${v(...vel)}$ metres per second. Its new velocity is the negative of this vector.`,{vel},
 p("Find the new speed of the vehicle, in metres per second.",2,I(speed),R`Negating both components does not change the magnitude. It is $@sqrt{${(3*m)**2}+${(4*m)**2}}=${speed}$ metres per second.`));
});

add("velocity-change-remaining-time","split-travel-at-one-velocity-change","table",2,"3.12","position-at-time interpret-path","Find a position when the velocity changes",({rng:r})=>{
 const initial=[r.int(3,32),r.int(4,22)],cut=r.int(3,9),q0=r.int(2,8),end=cut+q0;
 const A1=[r.int(2,8),r.int(1,6)*r.sign()],B1=[r.int(2,7)*-1,r.int(2,9)];
 const W=initial.map((v,i)=>v+cut*A1[i]+q0*B1[i]);
 const Q=q(R`A robot moves on a horizontal floor. Its position is given by coordinates in metres. At $t=0$ seconds the robot is at $${pair(...initial)}$. The table shows its velocity. Consider its motion from $t=0$ to $t=${end}$ seconds.`,{initial,cut,end,A1,B1},
 p("Find the length of time for which the robot moves with the second velocity, in seconds.",1,I(q0),R`This is $${end}-${cut}=${q0}$ seconds, not $${end}$ seconds.`),
 ...W.map((z,i)=>p("Find the $"+["x","y"][i]+"$-coordinate of the robot at the end of this time.",1,I(z),
   R`Add the displacement for each velocity: $${initial[i]}+${cut}(@,${scalar(A1[i])}@,)+${q0}(@,${scalar(B1[i])}@,)=${z}$.`)));
 return {...Q,table:{head:["Time (s)","Velocity (m/s)"],rows:[[T(R`0@le t<${cut}`),T(v(...A1))],[T(R`t@ge${cut}`),T(v(...B1))]]}};
});

add("velocity-from-odometer-pings","derive-average-vector-then-recover-earlier-position","words",2,"3.12","position-at-time speed-direction","Find a constant velocity from two positions",({rng:r})=>{
 const t=r.int(2,6),k=r.int(2,8),m=r.int(1,4),start=[r.int(15,45),r.int(23,50)],u=[3*m*r.sign(),4*m*r.sign()];
 const P=start.map((v,i)=>v+t*u[i]),Q=start.map((v,i)=>v+(t+k)*u[i]);
 return q(R`A trolley moves with constant velocity from $t=0$. Its position is given by coordinates in metres. At $t=${t}$ seconds the trolley is at $P${pair(...P)}$, and at $t=${t+k}$ seconds it is at $Q${pair(...Q)}$.`,{t,k,P,Q},
 p("Find the $x$-component of its velocity, in metres per second.",1,I(u[0]),R`The change in the $x$-coordinate divided by the time taken is $@dfrac{${Q[0]}-${scalar(P[0])}}{${k}}=${u[0]}$ m/s.`),
 p("Find its speed, in metres per second.",2,I(5*m),R`The $y$-component is $@dfrac{${Q[1]}-${scalar(P[1])}}{${k}}=${u[1]}$ m/s; take the magnitude of $${v(...u)}$ to obtain $${5*m}$ m/s.`),
 p("Find its $x$-coordinate at $t=0$.",1,I(start[0]),R`Go back $${t}$ seconds: $${P[0]}-${t}(@,${scalar(u[0])}@,)=${start[0]}$ m.`));
});

add("weighted-degree-is-not-weight","distinguish-incidence-from-cost","table",1,"3.14","classify-graph vertex-degree","Find the degree of a vertex in a weighted graph",({rng:r})=>{
 const n=r.int(4,7),names="ABCDEFG".slice(0,n).split(""),target=r.int(1,n-2);
 const list=names.slice(1).map((x,i)=>[names[i]+x,r.int(2,17)]);
 if(r.bool()){const other=r.pick(names.map((_,i)=>i).filter(i=>Math.abs(i-target)>1));list.push([[names[target],names[other]].sort().join(""),r.int(2,17)]);}
 const label=names[target],count=list.filter(([a])=>a.includes(label)).length;
 const item=q(R`The table lists every edge of a graph that represents roads between towns. The weight of each edge is the length of the road, in kilometres.`,{list,label},
 p(R`Find the degree of vertex ${label}.`,1,I(count),R`Count the edges incident to ${label}: ${list.filter(([a])=>a.includes(label)).map(([a])=>a).join(", ")}. The degree is $${count}$; the distances are not added.`));
 return {...item,table:{head:["Edge","Distance (km)"],rows:list.map(([a,d])=>[a,T(d)])}};
});

add("audit-one-unlogged-edge","recover-endpoints-from-degree-deficits","words",2,"3.14","model-as-graph vertex-degree","Find a missing edge from the degrees of the vertices",({rng:r})=>{
 const n=r.int(5,8),names="ABCDEFGH".slice(0,n).split("");
 const missing=r.pick(names.slice(2)),base=names.slice(1).map((x,i)=>names[i]+x);
 const options=[];for(let i=1;i<n-2;i++)for(let j=i+2;j<n;j++)options.push(names[i]+names[j]);
 const e=r.pick(options),tag="A"+missing,list=[...base,e],num=list.length+1;
 const degree=names.map(x=>list.filter(k=>k.includes(x)).length+Number(tag.includes(x)));
 return q(R`A simple graph has vertices ${names.join(", ")}. The degrees of these vertices, in this order, are $${degree.join(",@, ")}$. A list of the edges of the graph is ${list.join(", ")}. Exactly one edge is missing from this list.`,{names,list,degree},
 p("Find the number of edges of the graph.",1,I(num),R`The sum of the degrees is $${degree.reduce((a,b)=>a+b)}$. Each edge is counted at both of its ends, so divide by $2$, giving $${num}$.`),
 p("Which edge is missing?",2,A.pick({text:tag,value:tag},["A"+names[1],...names.slice(2).map(x=>"A"+x),...options].filter(x=>x!==tag).slice(-3).map(x=>({text:x,value:x,why:list.includes(x)?"This edge is already in the list.":"Compare the degrees of both of its vertices with the edges in the list."}))),
  R`For each vertex, count the edges in the list and compare with the given degree. Only A and ${missing} have one edge too few, so the missing edge joins these two vertices.`));
});

add("reverse-and-relabel-adjacency","read-a-transposed-entry-in-new-order","equation",2,"3.15","read-adjacency-matrix write-adjacency-matrix","Write an adjacency matrix after reversing the edges",({rng:r})=>{
 const w=r.int(1,5),a=r.int(2,7),b=r.int(1,6),c=r.int(1,8),d=r.int(1,8),e=r.int(2,7);
 const matrix=[[0,w,a],[b,0,c],[d,e,0]];
 return q(R`The adjacency matrix of a directed graph with vertices A, B and C, in this order, is $M=${mat(matrix)}$. The entry in row $i$ and column $j$ is the number of edges from vertex $i$ to vertex $j$. The direction of every edge is then reversed. The adjacency matrix of the new graph is $N$, with the vertices in the order C, A, B.`,{matrix},
 p("Write down the number of edges from A to C in the original graph.",1,I(a),R`Read row A and column C in the original matrix: $M_{1,3}=${a}$.`),
 p("Find the entry in row $2$ and column $3$ of $N$.",1,I(b),R`In $N$, row $2$ is A and column $3$ is B. Edges from A to B in the new graph were edges from B to A in the original graph, so the entry is $${b}$.`),
 p("Find the sum of the entries in the first row of $N$.",2,I(a+c),R`The edges from C in the new graph were the edges to C in the original graph. Add the entries in column C of $M$: $${a}+${c}+0=${a+c}$.`));
});

add("walk-random-choice-from-parallel-arrows","normalize-local-outdegree-before-combining-routes","equation",2,"3.15","graph-transition-matrix random-walk-probability","Find probabilities for a random walk on a directed graph",({rng:r})=>{
 const a=r.int(1,3),b=r.int(1,3),c=r.int(1,4),d=r.int(1,4),e=r.int(1,4);
 const M=[[0,a,b,0],[0,0,0,c],[e,0,0,d],[1,0,0,0]],n=a*(d+e)+b*d,den=(a+b)*(d+e);
 return q(R`The adjacency matrix of a directed graph with vertices A, B, C and D, in this order, is $${mat(M)}$. The entry in row $i$ and column $j$ is the number of edges from vertex $i$ to vertex $j$. A counter starts at A. At each move, it travels along one of the edges that leave its vertex, and each of these edges is equally likely.`,{M},
 p("Find the probability that the first move is to C. Give an exact answer.",1,A.frac(b,a+b),
  R`There are $${a+b}$ edges from A, and $${b}$ of them go to C. The probability is $${F.frac(b,a+b)}$.`),
 p("Find the probability that the counter is at D after exactly two moves. Give an exact answer.",3,A.frac(n,den),
  R`Through B the probability is $${F.frac(a,a+b)}@cdot 1$. Through C it is $${F.frac(b,a+b)}@cdot${F.frac(d,d+e)}$. Add these probabilities to obtain $${F.frac(n,den)}$.`));
});
})(typeof window==="undefined"?globalThis:window);
