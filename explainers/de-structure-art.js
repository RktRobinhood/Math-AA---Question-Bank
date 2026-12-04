(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(kind!=='de-route')return null;
  image.setAttribute('viewBox','0 0 280 90');
  const blue='#36778f',green='#39795f',draws=[];
  const path=(d,c,start,duration)=>{
   const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;n.style.strokeWidth=2;image.append(n);
   const p=trace([n]);draws.push(t=>p.draw(clamp((t-start)/duration)));
  };
  path('M123 13Q140 1 158 13M123 13Q140 26 158 13','#728294',1,4);
  path('M140 25Q140 40 95 44Q56 47 52 68',blue,7,5);
  path('M48 61L52 69L59 63',blue,12,2);
  path('M140 25Q140 40 185 44Q224 47 228 68',green,15,5);
  path('M221 63L228 69L232 61',green,20,2);
  return t=>draws.forEach(f=>f(reduced()?100:t));
 }
 window.ExplainerStructureArt=Object.freeze({draw});
})();
