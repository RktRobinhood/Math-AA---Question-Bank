(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['osc-c28-spring','osc-c28-sink','osc-c28-drift'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 150');
  const steel='#728294',teal='#167080',copper='#974624',items=[],path=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const n=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(pts,c,start,span)=>{
   const a=n('path',{d:path(pts),class:'exp-scale-axis'});a.style.stroke=c;a.style.strokeWidth=1.65;
   const p=trace([a]);items.push(t=>p.draw(clamp((t-start)/span)));
  };
  if(kind==='osc-c28-spring'){
   ink([[36,39],[36,109]],steel,0,2);ink([[25,108],[254,108]],steel,0,2);
   const coil=n('path',{class:'exp-scale-axis'});coil.style.stroke=steel;
   const block=n('rect',{width:26,height:24,y:83,rx:4,fill:teal});
   const arrow=n('path',{class:'exp-scale-axis'});arrow.style.stroke=copper;arrow.style.strokeWidth=2;
   items.push(t=>{
    const a=2*Math.PI*clamp((t-2)/23),x=158+40*Math.cos(a),v=-31*Math.sin(a),tip=x+13+v,sgn=Math.sign(v);
    block.setAttribute('x',x);
    coil.setAttribute('d',path([[36,95],...Array.from({length:15},(_,i)=>[45+(x-51)*i/14,95+(i%2?-8:8)]),[x,95]]));
    arrow.setAttribute('d',Math.abs(v)<1?'':path([[x+13,64],[tip,64]])+path([[tip-5*sgn,60],[tip,64],[tip-5*sgn,68]]));
   });
  } else {
   const O=[140,72],sx=kind==='osc-c28-drift'?38:43,sy=kind==='osc-c28-drift'?19:35,to=([x,y])=>[O[0]+sx*x,O[1]-sy*y];
   ink([[42,72],[245,72]],steel,0,2);ink([[140,14],[140,132]],steel,0,2);
   if(kind==='osc-c28-sink'){
    const f=t=>[3*Math.exp(-t)-Math.exp(-3*t),-3*Math.exp(-t)+3*Math.exp(-3*t)];
    ink(Array.from({length:81},(_,i)=>to(f(i/20))),teal,3,14);
    for(const [x,y,t] of [[2,0,4],[0,0,15]]){
     const [cx,cy]=to([x,y]);const a=n('circle',{cx,cy,r:3,fill:t===4?copper:teal});
     items.push(s=>a.setAttribute('opacity',clamp(s-t)));
    }
   } else {
    ink(Array.from({length:101},(_,i)=>to([Math.cos(i*Math.PI/50),-2*Math.sin(i*Math.PI/50)])),teal,2,7);
    const points=[[1,0]];for(let i=0;i<31;i++){const [x,v]=points[i];points.push([x+.1*v,v-.4*x]);}
    ink(points.map(to),copper,8,15);
    const dot=n('circle',{r:3,fill:copper});
    items.push(t=>{const [cx,cy]=to(points[Math.floor((points.length-1)*clamp((t-8)/15))]);dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);dot.setAttribute('opacity',clamp(t-8));});
    for(const [x,label,c] of [[65,'Exact',teal],[217,'Euler',copper]]){
     const a=n('text',{x,y:145,'text-anchor':'middle'});a.style.fill=c;a.style.fontSize='12px';a.textContent=label;
     items.push(t=>a.setAttribute('opacity',clamp(t-8)));
    }
   }
  }
  return t=>items.forEach(f=>f(reduced()?100:t));
 }
 window.ExplainerOscillatorStateC28=Object.freeze({draw});
})();
