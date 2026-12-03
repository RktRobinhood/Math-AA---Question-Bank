/* Pre-DP linear inequalities: draw the endpoint, then the correct open ray. */
(()=>{
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='prior-p2-numberline-open'&&type!=='prior-p2-numberline-included')return null;
  const open=type==='prior-p2-numberline-open',L=32,R=188,Y=51,C=110;
  image.setAttribute('viewBox','0 0 220 104');
  const node=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(d,col)=>{const path=node('path',{d,class:'exp-scale-axis',fill:'none'});if(col)path.style.stroke=col;return path;};
  const cue=(t,d,paths)=>[t,d,trace(paths)];
  const axis=cue(1,8,[ink(`M${L} ${Y}H${R}`),ink(`M${L+6} ${Y-4}L${L} ${Y}l6 4`),ink(`M${R-6} ${Y-4}L${R} ${Y}l-6 4`),...[-2,-1,0,1,2].map(j=>ink(`M${C+j*23} ${Y-4}v8`))]);
  const end=ink(`M${C+4} ${Y}a4 4 0 1 1-8 0a4 4 0 1 1 8 0`,'#a55c19');
  end.style.fill=open?'var(--exp-paper, #f8f2e5)':'#a55c19';end.dataset.endpoint=open?'open':'closed';
  const x=open?L+2:R-2;
  const ray=ink(`M${open?C-4:C} ${Y}H${x}`,'#a55c19');ray.dataset.direction=open?'left':'right';
  ray.style.strokeWidth='3';
  const head=ink(`M${x+(open?7:-7)} ${Y-4}L${x} ${Y}L${x+(open?7:-7)} ${Y+4}`,'#a55c19');
  image.append(end);
  const boundary=node('text',{x:C,y:77,'text-anchor':'middle',fill:'currentColor','font-size':'16'});boundary.textContent=open?'4':'2';
  const pen=[axis,cue(11,10,[ray,head]),cue(21,2,[end])];
  return t=>{
   const reducedMotion=reduced();
   pen.forEach(([at,d,s])=>s.draw(reducedMotion?1:clamp((t-at)/d)));
   boundary.setAttribute('opacity',String(reducedMotion?1:clamp((t-21)/2)));
  };
 }
 window.ExplainerPriorP2Art=Object.freeze({draw});
})();
