(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['kinematics-ellipse-c26','kinematics-tangent-c26','kinematics-down-c26'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 150');
  const teal='#167080',copper='#974624',axis='#728294',items=[];
  const n=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(d,c,start,duration)=>{
   const a=n('path',{d,class:'exp-scale-axis'});a.style.stroke=c;a.style.strokeWidth=1.6;
   const p=trace([a]);items.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const arrow=(c,label)=>{
   const a=n('path',{class:'exp-scale-axis'});a.style.stroke=c;a.style.strokeWidth=2;
   const text=n('text',{'text-anchor':'middle'});text.style.fill=c;text.style.fontSize='12px';text.textContent=label;
   return (x,y,dx,dy,f)=>{
    const ex=x+f*dx,ey=y+f*dy,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
    a.setAttribute('d',path([[x,y],[ex,ey]])+(f>.93?path([[ex-6*ux-3*uy,ey-6*uy+3*ux],[ex,ey],[ex-6*ux+3*uy,ey-6*uy-3*ux]]):''));
    text.setAttribute('x',ex+10*ux);text.setAttribute('y',ey+10*uy+3);
    text.setAttribute('opacity',f>.93?1:0);
   };
  };
  const X=140,Y=76;
  ink('M35 76H245M140 14V138',axis,0,2);
  if(kind==='kinematics-down-c26'){
   const k=9,pt=x=>[140+k*(x*x-9),76-k*(2*x-x*x+3)];
   ink(path(Array.from({length:61},(_,i)=>pt(1.7+2*i/60))),axis,1,7);
   n('circle',{cx:X,cy:Y,r:3.3,fill:teal});
   const speed=arrow(copper,'v');
   items.push(t=>speed(X,Y,54,36,clamp((t-8)/4)));
  } else {
   const k=19,pt=t=>[X+4*k*Math.cos(t),Y-2*k*Math.sin(t)];
   ink(path(Array.from({length:111},(_,i)=>pt(2*Math.PI*i/110))),axis,1,7);
   const dot=n('circle',{cx:X,cy:Y,r:3.3,fill:teal}),pos=arrow(teal,'r'),vel=arrow(copper,'v');
   items.push(t=>{
    const f=clamp((t-9)/15),s=kind==='kinematics-tangent-c26'?Math.PI/4:Math.PI/4+2*Math.PI*f;
    const [x,y]=pt(s),dx=-4*Math.sin(s),dy=-2*Math.cos(s),scale=9;
    dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('opacity',clamp(t-6));
    pos(X,Y,x-X,y-Y,clamp((t-6)/3));vel(x,y,dx*scale,dy*scale,clamp((t-9)/3));
   });
  }
  return t=>items.forEach(f=>f(reduced()?100:t));
 }
 window.ExplainerTwoDimensionalMotionArt=Object.freeze({draw});
})();
