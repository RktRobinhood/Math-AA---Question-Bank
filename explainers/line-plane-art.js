/* Each plane patch, normal, and shared line is constructed in 3-D before projection. */
(() => {
 'use strict';
 const types=new Set(['line-plane-pencil','line-plane-pencil-quick','line-plane-cases','line-plane-two-planes','line-plane-point-normal','line-plane-angle-shadow','line-plane-angle-component']);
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
  if(type==='line-plane-angle-shadow'||type==='line-plane-angle-component'){
   const component=type.endsWith('component');
   // The angle lives in the vertical xz section of the plane, shown undistorted.
   const p=([x,y,z])=>[85+35*x+16*y,88-14*y-35*z];
   const ground=[1.9,0,0],tip=[1.9,0,1.18],A=p(O),B=p(ground),C=p(tip);
   plane(([x,y,z])=>p([x+.5,y,z]),[1.92,0,0],[0,1.22,0],blue,.3,2.4,'tabletop');
   arrow(p,O,ground,blue,3.15,2,'shadow');
   arrow(p,O,tip,amber,5.75,2,'line-direction');
   write(8.35,1.8,shape(path(C,B),purple,'normal-component',1.8));
   write(10.2,.95,shape(path([B[0]-7,B[1]],[B[0]-7,B[1]-7],[B[0],B[1]-7]),purple,'right-angle',1.2));
   const radius=26,theta=Math.atan2(A[1]-C[1],C[0]-A[0]);
   const arc=Array.from({length:13},(_,i)=>[A[0]+radius*Math.cos(theta*i/12),A[1]-radius*Math.sin(theta*i/12)]);
   write(11.25,1.45,shape(path(...arc),amber,'angle-arc',1.8));
   text(12.75,'θ',[A[0]+39,A[1]-9],amber);
   if(component){
    text(8.3,'‖d‖',[113,59],amber);
    text(10.4,'⊥',[166,67],purple);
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
