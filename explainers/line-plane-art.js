/* Each plane patch, normal, and shared line is constructed in 3-D before projection. */
(() => {
 'use strict';
 const types=new Set(['line-plane-pencil','line-plane-pencil-quick','line-plane-cases','line-plane-two-planes','line-plane-point-normal','line-plane-angle-shadow','line-plane-angle-component','plane-angle-hinge','plane-angle-normals','plane-angle-worked','plane-angle-orthogonal','plane-seam-hook','plane-seam-point','plane-seam-direction','three-planes-hook','three-planes-point','three-planes-line','three-planes-miss','repeat-planes-hook','repeat-planes-seam','repeat-planes-offset']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const scale=(a,k)=>a.map(n=>n*k),add=(a,b)=>a.map((n,i)=>n+b[i]);
 const unit=a=>scale(a,1/Math.hypot(...a));
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const coords=p=>p.map(x=>+x.toFixed(5)).join(' ');
 const path=(...p)=>'M'+p.map(coords).join('L');
 const at=([cx,cy],s)=> ([x,y,z])=>[cx+s*(x+.53*y),cy+s*(.13*x-.34*y-.89*z)];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],actions=[];
  const shape=(d,color,id,w)=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none','data-plane-part':id});
   p.style.stroke=color;if(w)p.style.strokeWidth=String(w);image.append(p);return p;
  };
  const write=(a,len,node)=>clips.push([a,len,trace([node])]);
  const point=(t,p,color,id,r=3.3)=>{
   const node=svg('circle',{cx:p[0],cy:p[1],r,fill:color,opacity:0,'data-plane-point':id});image.append(node);
   actions.push(s=>node.setAttribute('opacity',String(clamp(s-t))));
  };
  const text=(t,label,[x,y],color)=>{
   const node=svg('text',{x,y,opacity:0});node.textContent=label;node.style.fill=color;image.append(node);
   actions.push(s=>node.setAttribute('opacity',String(clamp(s-t))));
  };
  const plane=(p,u,v,c,t,len,id)=>{
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>p(add(scale(u,a),scale(v,b))));
   const d=path(...pts)+'Z', fill=svg('path',{d,fill:c,opacity:0});
   image.append(fill);actions.push(s=>fill.setAttribute('opacity',String(.14*clamp((s-t-1)/2))));
   write(t,len,shape(d,c,id));return pts;
  };
  const arrow=(p,a,b,c,t,len,id)=>{
   const s=p(a),end=p(b),dx=end[0]-s[0],dy=end[1]-s[1],l=Math.hypot(dx,dy),x=dx/l,y=dy/l;
   const tip=k=>[end[0]-7*x-4*k*y,end[1]-7*y+4*k*x];
   write(t,len,shape(path(s,end),c,id,2));
   write(t+len,.65,shape(path(tip(1),end,tip(-1)),c,id+'-head',2));
  };
  const O=[0,0,0];
  if(type.startsWith('repeat-planes-')){
   // Offsets from B=(0,-1,3), which is on P and on R=x+z=3.
   // D lies in both planes; transversal U lies in P and V lies in R.
   const D=[1,1,-1],U=[0,1,1],V=[0,1,0],teal='#287969';
   const hook=type.endsWith('hook'),offset=type.endsWith('offset');
   const p=offset?([x,y,z])=>[113+20*(x+.42*y),76+20*(.22*x+.26*y+.42*z)]:
    at([110,62],20);
   const edge=scale(D,2),wide=scale(U,offset?.7:.93);
   plane(p,edge,wide,blue,.45,3.8,'repeat-plane-pq');
   if(offset){
    // Translation T=(0,-3,-2) adds 1 to 2x-y+z. Both edge vectors stay unchanged.
    const T=[0,-3,-2],q=v=>p(add(T,v));
    plane(q,edge,wide,amber,5.25,4.2,'repeat-plane-r-parallel');
    text(3.9,'P = Q',p([-2.8,0,0]),blue);
    text(9.25,'R',q([2.35,2.1,-.8]),amber);
   }else if(hook){
    // The tags stay visually distinct while their boundary is literally shared.
    const anchor=p(scale(U,.72));
    text(4.1,'P',[anchor[0]-21,anchor[1]+13],blue);
    text(6.7,'Q',[anchor[0]+14,anchor[1]+13],amber);
    write(7.5,2.2,shape(path([anchor[0]-9,anchor[1]+9],[anchor[0]+9,anchor[1]+9]),purple,'repeat-equality-bar',1.7));
   }else{
    plane(p,edge,scale(V,1.53),amber,4.65,4.1,'repeat-plane-r-crossing');
    write(9.05,4,shape(path(p(scale(edge,-1)),p(edge)),purple,'repeat-common-seam',2.5));
    point(13.45,p(O),teal,'repeat-seam-witness',3);
    text(14,'P = Q',[47,55],blue);
    text(14.55,'R',[159,86],amber);
   }
  }else if(type.startsWith('three-planes-')){
   // All vectors are actual offsets from (-1,2,5); keep G25's projection.
   const D=[3,1,-5],U=[-11,8,-5],V=[4,13,5],N=[3,1,2],teal='#287969';
   const p=([x,y,z])=>[110+10*(x+.4*y),62+9.3*(-.2*x+.35*y+.45*z)];
   const miss=type.endsWith('miss'),common=type.endsWith('line'),hook=type.endsWith('hook');
   // FAL-2019: start each part on the narrated word that names it (G26 only uses these types).
   const T={hook:{a:.3,al:1.2,b:1.6,bl:1.2,seam:2.4,sl:1.2,c:3.5,cl:1.8},
    point:{a:.2,al:1,b:.6,bl:1,c:1.3,cl:1.8,seam:4.3,sl:1.5,pt:10.4,label:10.6},
    line:{a:.2,al:1,b:.6,bl:1,c:1.1,cl:2,seam:10.9,sl:1.2,common:13.7,cml:1.5},
    miss:{a:.2,al:1,b:.6,bl:1,c:2.3,cl:2,seam:3.5,sl:1.5}}[type.slice(13)];
   plane(p,scale(D,1.35),scale(U,.27),blue,T.a,T.al,'three-plane-a');
   plane(p,scale(D,1.35),scale(V,.27),amber,T.b,T.bl,'three-plane-b');
   if(common||miss){
    // Plane normal N: N·D=N·(-1,3,0)=0. A half-normal shift adds 7 to N·r.
    const C=miss?scale(N,.5):O;
    plane(o=>p(add(C,o)),scale(D,1.25),[-1.65,4.95,0],teal,T.c,T.cl,'three-plane-c');
   }else{
    // At P+D the y-coordinate is 3. Both patch directions fix y.
    plane(o=>p(add(D,o)),[4,0,0],[0,0,3.8],teal,T.c,T.cl,'three-plane-c');
   }
   const A=p(scale(D,-1.35)),B=p(scale(D,1.35));
   write(T.seam,T.sl,shape(path(A,B),purple,'three-seam',2.2));
   if(common)write(T.common,T.cml,shape(path(A,B),teal,'three-common-line',3.1));
   else if(!miss&&!hook){
    const P=p(D);
    point(T.pt,P,teal,'three-common-point',3.5);
    text(T.label,'P',[P[0]+7,P[1]-8],teal);
   }
  }else if(type.startsWith('plane-seam-')){
   // Offsets from P in the two actual worked planes, projected together.
   const D=[3,1,-5],U=[-11,8,-5],V=[4,13,5];
   const p=([x,y,z])=>[110+10*(x+.4*y),62+9.3*(-.2*x+.35*y+.45*z)];
   // FAL-2019: start each part on the narrated word that names it (G25 only uses these types).
   const T={hook:{a:.8,al:1.4,b:1.6,bl:1.4,seam:2.9,sl:1.5},
    point:{a:4.8,al:2,b:8.5,bl:2,seam:12.7,sl:1.5,pt:14.2,label:14.5},
    direction:{a:.9,al:1.5,b:1.7,bl:1.5,seam:7.3,sl:2.5,pt:13,label:13.2,arrow:14.2}}[type.slice(11)];
   plane(p,scale(D,1.35),scale(U,.27),blue,T.a,T.al,'seam-plane-a');
   plane(p,scale(D,1.35),scale(V,.27),amber,T.b,T.bl,'seam-plane-b');
   write(T.seam,T.sl,shape(path(p(scale(D,-1.35)),p(scale(D,1.35))),purple,'seam-line',2.2));
   if(type!=='plane-seam-hook'){
    point(T.pt,p(O),purple,'seam-point',2.9);
    text(T.label,'P',[p(O)[0]-13,p(O)[1]-10],purple);
   }
   if(type==='plane-seam-direction')arrow(p,O,scale(D,.85),purple,T.arrow,1.25,'seam-direction');
  }else if(type==='line-plane-angle-shadow'||type==='line-plane-angle-component'){
   const component=type.endsWith('component');
   // FAL-2018: start each part on the narrated word that names it.
   const T=component?{table:4.4,shadow:6.4,line:1.2,comp:9.2,right:15,arc:18.9,theta:19.3,len:17.9,perp:10}
    :{table:1.6,shadow:5.6,line:.6,comp:7.8,right:9.6,arc:10.6,theta:11.6};
   // The angle lives in the vertical xz section of the plane, shown undistorted.
   const p=([x,y,z])=>[85+35*x+16*y,88-14*y-35*z];
   const ground=[1.9,0,0],tip=[1.9,0,1.18],A=p(O),B=p(ground),C=p(tip);
   plane(([x,y,z])=>p([x+.5,y,z]),[1.92,0,0],[0,1.22,0],blue,T.table,2.4,'tabletop');
   arrow(p,O,ground,blue,T.shadow,2,'shadow');
   arrow(p,O,tip,amber,T.line,2,'line-direction');
   write(T.comp,1.8,shape(path(C,B),purple,'normal-component',1.8));
   write(T.right,.95,shape(path([B[0]-7,B[1]],[B[0]-7,B[1]-7],[B[0],B[1]-7]),purple,'right-angle',1.2));
   const radius=26,theta=Math.atan2(A[1]-C[1],C[0]-A[0]);
   const arc=Array.from({length:13},(_,i)=>[A[0]+radius*Math.cos(theta*i/12),A[1]-radius*Math.sin(theta*i/12)]);
   write(T.arc,1.45,shape(path(...arc),amber,'angle-arc',1.8));
   text(T.theta,'θ',[A[0]+39,A[1]-9],amber);
   if(component){
    text(T.len,'‖d‖',[113,59],amber);
    text(T.perp,'⊥',[166,67],purple);
   }
  }else if(type.startsWith('plane-angle-')){
   // An undistorted section perpendicular to the hinge. Both traces meet at S.
   const S=[108,73], p=([x,y])=>[S[0]+x,S[1]-y], d=Math.SQRT1_2;
   const hook=type.endsWith('hinge'), right=type.endsWith('orthogonal'), worked=type.endsWith('worked');
   const a=right?[d,-d]:[1,0], b=worked?[d,-d]:[d,d];
   const na=right?[d,d]:[0,1], nb=worked?[d,d]:[-d,d];
   // FAL-2018: start each part on the narrated word that names it.
   const T={hinge:{ta:1,tal:3,tb:4,tbl:3,pt:4.5,base:6.2,lid:5.8,arc:9.9,theta:10.9},
    normals:{ta:.3,tal:1.2,tb:.6,tbl:1.2,pt:.8,na:1.2,nb:2.2,sa:5.2,sb:5.6,arc:6.5,theta:7.6},
    worked:{ta:1,tal:1.8,tb:2.9,tbl:1.8,pt:4.5,na:12.5,nb:15.1,sa:14.6,sb:17.2,arc:17.4,theta:17.9},
    orthogonal:{ta:1,tal:2,tb:3.6,tbl:2,pt:4,box:11.4,deg:13.8}}[type.slice(12)];
   const end=(v,k)=>p(v.map(x=>x*k));
   const stroke=(v,lo,hi,c,t,len,id,w)=>write(t,len,shape(path(end(v,lo),end(v,hi)),c,id,w));
   stroke(a,hook?0:-65,right?62:76,blue,T.ta,T.tal,'plane-angle-trace-a',hook?4:2.4);
   stroke(b,hook?0:right?-39:-51,hook?68:right?45:53,amber,T.tb,T.tbl,'plane-angle-trace-b',hook?4:2.4);
   point(T.pt,S,muted,'plane-angle-hinge-point',hook?4:2.4);
   if(hook){
    write(T.base,2,shape(path(p([4,-4]),p([75,-4]),p([87,-1])),blue,'plane-angle-keyboard-base',1.8));
    stroke(b,5,62,purple,T.lid,2,'plane-angle-lid-inner',1.2);
   }
   if(!hook&&!right){
    const norm=(vec,t,c,id,label,dx,dy)=>{
     const E=end(vec,47),P=end(vec,40),off=[-vec[1]*3,-vec[0]*3];
     write(t,2,shape(path(S,E),c,id,2));
     write(t+2,.65,shape(path([P[0]+off[0],P[1]+off[1]],E,[P[0]-off[0],P[1]-off[1]]),c,id+'-head',1.8));
     text(t+2.7,label,[E[0]+dx,E[1]+dy],c);
    };
    norm(na,T.na,blue,'plane-angle-normal-a','n₁',-10,-4);
    norm(nb,T.nb,amber,'plane-angle-normal-b','n₂',worked?11:-10,-5);
    const square=(u,v,t,c,id)=>{const a=scale(u,7),b=scale(v,7);write(t,.75,shape(path(p(a),p(add(a,b)),p(b)),c,id,1));};
    square(a,na,T.sa,blue,'plane-angle-square-a');
    square(worked?scale(b,-1):b,nb,T.sb,amber,'plane-angle-square-b');
   }
   if(right){
    const A=scale(a,13),B=scale(b,13);
    write(T.box,2,shape(path(p(A),p(add(A,B)),p(B)),purple,'plane-angle-orthogonal-box',2));
    text(T.deg,'90°',[148,77],purple);
   }else{
    const arcStart=hook?0:worked?Math.PI/4:Math.PI/2;
    const arcEnd=arcStart+Math.PI/4;
    const radius=hook?26:24;
    const points=Array.from({length:15},(_,i)=>{const t=arcStart+(arcEnd-arcStart)*i/14;return p([radius*Math.cos(t),radius*Math.sin(t)]);});
    write(T.arc,1.5,shape(path(...points),purple,'plane-angle-arc',1.8));
    const middle=(arcStart+arcEnd)/2;
    text(T.theta,'θ',p([(radius+11)*Math.cos(middle),(radius+9)*Math.sin(middle)]),purple);
   }
  }else if(type==='line-plane-cases'){
   for(const [i,t,x,dy] of [[0,18,40,0],[1,25,110,1],[2,32,180,2]]){
    const p=at([x,64],13);
    plane(p,[1.6,0,0],[0,1.05,0],blue,t,2.4,'case-plane-'+i);
    const y=0,d=dy===0?[.8,y,2]:[2,y,0],offset=dy===1?[0,0,1.32]:O;
    write(t+2.6,2,shape(path(p(add(offset,scale(d,-1))),p(add(offset,d))),amber,'case-line-'+i,2));
    if(i===0)point(t+5,p(O),purple,'unique-intersection',3);
    text(t+5.3,['One point','Disjoint','In plane'][i],[x,108],muted);
   }
  }else if(type==='line-plane-two-planes'){
   const n1=[3,-1,2],n2=[0,1,1],shared=unit(cross(n1,n2)),p=at([104,65],31);
   plane(p,scale(shared,1.88),scale(unit(cross(n1,shared)),1.28),blue,19,5,'plane-1');
   plane(p,scale(shared,1.88),scale(unit(cross(n2,shared)),1.22),amber,25,5,'plane-2');
   write(30.5,4,shape(path(p(scale(shared,-1.88)),p(scale(shared,1.88))),purple,'shared-line',2.4));
  }else{
   const example=type==='line-plane-point-normal',quick=type.endsWith('quick'),f=quick?.53:1;
   const n=example?[4,-3,5]:[0,0,1],p=at([110,70],31);
   const u=unit(cross([0,1,0],n)),v=unit(cross(n,u));
   plane(p,scale(u,2),scale(v,1.15),blue,1,7*f,'main-plane');
   point(8*f,p(O),purple,example?'P':'a');
   arrow(p,O,scale(unit(n),1.75),purple,9*f,5*f,'normal');
   const [x,y]=p(scale(unit(n),1.75));text(15*f,'n',[x+10,y-2],purple);
   if(!example&&!quick){
    const d=[1.37,.1,1.08];
    write(15.4,4.6,shape(path(p(scale(d,-.8)),p(d)),amber,'piercing-line',1.8));
    point(20,p(O),amber,'piercing-point');
   }else if(example){text(15,'P',[p(O)[0]-10,p(O)[1]+13],purple);}
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [a,len,clip] of clips)clip.draw(clamp((t-a)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerLinePlaneArt=Object.freeze({draw});
})();
