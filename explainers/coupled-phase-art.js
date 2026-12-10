(() => {
 'use strict';
 function drawEuler(image,{svg,trace,clamp,reduced}){
  image.setAttribute('viewBox','0 0 280 150');
  const steel='#728294',teal='#167080',copper='#974624',items=[];
  const point=([x,y])=>[39+(x-.95)*700,124-y*200];
  const add=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(pts,c,start,span)=>{
   const d=pts.map((p,i)=>(i?'L':'M')+point(p).map(n=>n.toFixed(2)).join(' ')).join('');
   const a=add('path',{d,class:'exp-scale-axis'});a.style.stroke=c;a.style.strokeWidth=1.6;
   const stroke=trace([a]);items.push(t=>stroke.draw(clamp((t-start)/span)));
  };
  const show=(a,start)=>items.push(t=>a.setAttribute('opacity',clamp(t-start)));
  const label=(x,y,s,color,start)=>{const a=add('text',{x,y,fill:color,'font-size':11,'font-weight':650});a.textContent=s;show(a,start);};
  const dot=(p,c,t)=>{const [cx,cy]=point(p);show(add('circle',{cx,cy,r:3.1,fill:c}),t);};
  ink([[.95,0],[1.23,0]],steel,0,2);ink([[.95,-.035],[.95,.49]],steel,0,2);
  label(239,128,'x',steel,1);label(36,20,'y',steel,1);
  for(const x of [1,1.1,1.2]){
   const [px]=point([x,0]);ink([[x,0],[x,-.018]],steel,1,1);
   label(px-7,141,String(x),steel,2);
  }
  for(const y of [.2,.4]){
   const [,py]=point([.95,y]);ink([[.945,y],[.95,y]],steel,1,1);
   label(14,py+4,String(y),steel,2);
  }
  const exact=t=>[Math.exp(t)*Math.cos(2*t),Math.exp(t)*Math.sin(2*t)];
  ink(Array.from({length:51},(_,i)=>exact(i*.004)),teal,3,7);
  label(87,25,'Exact path',teal,8);
  const a=[1,0],b=[1.1,.2],c=[1.17,.44];
  dot(a,copper,4);ink([a,b],copper,9,4);dot(b,copper,13);
  ink([b,c],copper,24,4);dot(c,copper,28);
  label(180,72,'Euler steps',copper,26);
  return t=>items.forEach(f=>f(reduced()?100:t));
 }
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(kind==='coupled-c27-euler')return drawEuler(image,{svg,trace,clamp,reduced});
  if(!['coupled-c27-opener','coupled-c27-spiral','coupled-c27-saddle'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 150');
  const O=[140,75],scale=21,steel='#728294',teal='#167080',copper='#974624',items=[];
  const to=([x,y])=>[O[0]+scale*x,O[1]-scale*y];
  const n=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const line=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const ink=(pts,c,start,span)=>{
   const a=n('path',{d:line(pts.map(to)),class:'exp-scale-axis'});a.style.stroke=c;a.style.strokeWidth=1.6;
   const p=trace([a]);items.push(t=>p.draw(clamp((t-start)/span)));
  };
  const pointer=(a,b,c,start)=>{
   const [x,y]=to(a),[ex,ey]=to(b),L=Math.hypot(ex-x,ey-y),ux=(ex-x)/L,uy=(ey-y)/L;
   const p=n('path',{d:line([[x,y],[ex,ey]])+line([[ex-5*ux-2.7*uy,ey-5*uy+2.7*ux],[ex,ey],[ex-5*ux+2.7*uy,ey-5*uy-2.7*ux]]),class:'exp-scale-axis'});
   p.style.stroke=c;p.style.strokeWidth=1.45;items.push(t=>p.setAttribute('opacity',clamp(t-start)));
  };
  const dot=(point,c,start)=>{
   const [cx,cy]=to(point);const a=n('circle',{cx,cy,r:3,fill:c});
   items.push(t=>a.setAttribute('opacity',clamp(t-start)));return a;
  };
  ink([[-4.7,0],[4.7,0]],steel,0,2);ink([[0,-3.15],[0,3.15]],steel,0,2);dot([0,0],steel,2);
  if(kind==='coupled-c27-saddle'){
   pointer([2.5,0],[1.55,0],teal,3);pointer([-2.5,0],[-1.55,0],teal,3);
   pointer([0,1.7],[0,2.7],copper,4);pointer([0,-1.7],[0,-2.7],copper,4);
   for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
    const f=t=>[sx*2*Math.exp(-2*t),sy*Math.exp(t)];
    ink(Array.from({length:61},(_,i)=>f(-.37+1.4*i/60)),teal,5,12);
    pointer(f(.49),f(.66),teal,16);
   }
   dot([2,1],copper,16);
  } else {
   const count=kind==='coupled-c27-opener'?3:1;
   for(let j=0;j<count;j++){
    const angle=j*2*Math.PI/count,f=t=>[Math.exp(t)*Math.cos(2*t+angle),Math.exp(t)*Math.sin(2*t+angle)];
    ink(Array.from({length:91},(_,i)=>f(-2.2+3.3*i/90)),teal,3+j*2,15);
    const moving=dot(f(-2.2),copper,4+j*2);
    items.push(t=>{const [cx,cy]=to(f(-2.2+3.3*clamp((t-4-j*2)/15)));moving.setAttribute('cx',cx);moving.setAttribute('cy',cy);});
   }
   pointer([1,0],[1.31,.62],copper,19);
  }
  return t=>items.forEach(f=>f(reduced()?100:t));
 }
 window.ExplainerCoupledPhaseC27=Object.freeze({draw});
})();
