(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['related-ripples','related-rate-curve'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const paint=[],blue='#36778f',green='#39795f',copper='#945424',axis='#728294';
  const node=(tag,a)=>{const n=svg(tag,a);image.append(n);return n;};
  const ink=(path,color,start,duration)=>{
   const n=node('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.8;
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const circle=(cx,cy,r)=>path(Array.from({length:101},(_,i)=>[cx+r*Math.cos(i*Math.PI/50),cy-r*Math.sin(i*Math.PI/50)]));
  const label=(x,y,s,color,start,size=13)=>{
   const n=node('text',{x,y,'text-anchor':'middle'});n.style.fill=color;n.style.fontSize=size+'px';n.textContent=s;
   paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  if(kind==='related-ripples'){
   const dy=58;
   for(const [x,r,start] of [[76,19,0],[199,38,2]]){
    const c=node('circle',{cx:x,cy:dy,r,fill:'none',stroke:green,'stroke-width':0});
    paint.push(t=>{const width=8*clamp((t-start-7)/7);c.setAttribute('r',r+width/2);c.setAttribute('stroke-width',width);c.setAttribute('opacity',.54*clamp(t-start-7));});
    ink(circle(x,dy,r),blue,start,6);
    ink('M'+x+' '+dy+'h'+r,copper,start+6,3);
    const edge=node('circle',{cx:x,cy:dy,r,fill:'none',stroke:green,'stroke-width':1.4});
    paint.push(t=>{edge.setAttribute('r',r+8*clamp((t-start-7)/7));edge.setAttribute('opacity',clamp(t-start-7));});
    label(x,119,r===19?'r = 1 m':'r = 2 m',blue,start+15);
   }
  }else{
   const X=r=>18+25*r,Y=rate=>97-185*rate;
   ink('M58 97H259M253 93L259 97L253 101M68 100V14M64 20L68 14L72 20',axis,0,4);
   const points=Array.from({length:95},(_,i)=>{const x=2+i*7/94;return [X(x),Y(4.5/(Math.PI*x*x))];});
   ink(path(points),green,4,8);
   label(84,13,'cm/s',axis,3,11);label(247,118,'r (cm)',axis,6,11);
   const d=node('circle',{cx:X(3),cy:Y(4.5/(9*Math.PI)),r:3,fill:copper});
   paint.push(t=>{const x=3+3*clamp((t-15)/7);d.setAttribute('cx',X(x));d.setAttribute('cy',Y(4.5/(Math.PI*x*x)));d.setAttribute('opacity',clamp(t-12));});
   for(const x of [3,6]){ink('M'+X(x)+' 97v4',axis,8,2);label(X(x),116,String(x),axis,10,11);}
  }
  return t=>paint.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerRelatedRatesArt=Object.freeze({draw});
})();
