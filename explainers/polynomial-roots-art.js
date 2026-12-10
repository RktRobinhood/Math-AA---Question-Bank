/* Each cubic pair appears on the line joining just its two roots. */
(()=>{
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='poly-pairs'&&type!=='poly-remainder')return null;
  image.setAttribute('viewBox','0 0 220 124');
  const el=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(d,col)=>{const p=el('path',{d,class:'exp-scale-axis',fill:'none'});p.style.stroke=col;return p;};
  const text=(x,y,s)=>{const p=el('text',{x,y,fill:'currentColor','text-anchor':'middle','font-size':'13'});p.textContent=s;return p;};
  const f=(t,s,d)=>reduced()?1:clamp((t-s)/d),blue='#356c84',amber='#a55c19';
  if(type==='poly-remainder'){
   const arrow=trace([ink('M54 55H160',blue),ink('M153 48L160 55L153 62',blue)]);
   const source=text(35,59,'x = a'),dest=text(184,59,'P(a)'),zero=text(107,83,'x − a = 0');
   return t=>{arrow.draw(f(t,4,8));for(const [e,s] of [[source,3],[dest,10],[zero,14]])e.setAttribute('opacity',String(f(t,s,3)));};
  }
  const lines=trace([ink('M45 32h130',amber),ink('M175 32l-65 70',blue),ink('M110 102L45 32',blue)]);
  const labels=[text(41,23,'α'),text(180,23,'β'),text(110,119,'γ'),text(110,25,'αβ'),text(158,76,'βγ'),text(62,76,'γα')];
  return t=>{lines.draw(f(t,4,17));labels.forEach((v,i)=>v.setAttribute('opacity',String(f(t,i<3?2:10+3*(i-3),4))));};
 }
 window.ExplainerPolynomialRootsArt=Object.freeze({draw});
})();
