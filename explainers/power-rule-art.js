(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='calc-power-drop')return null;
  const blue='#356c84',purple='#6f5495',brown='#995c19';
  image.setAttribute('viewBox','0 0 220 119');
  const label=(x,y,s,size,color)=>{
   const n=svg('text',{x,y});n.style.fill=color;n.style.fontSize=size+'px';n.textContent=s;image.append(n);return n;
  };
  const x=label(85,77,'x',36,blue),hop=label(106,54,'4',18,brown),power=label(106,54,'3',18,purple);
  const old=label(106,54,'4',18,purple),rule=label(154,32,'4 − 1',15,purple);
  const guide=svg('path',{d:'M108 45Q75 8 59 59',class:'exp-scale-axis'});guide.style.stroke=brown;
  image.insertBefore(guide,x);const pen=trace([guide]);hop.dataset.powerMultiplier='4';power.dataset.powerRemaining='3';
  const fade=(n,p)=>n.setAttribute('opacity',String(clamp(p)));
  return seconds=>{
   const t=reduced()?100:seconds,u=clamp((t-8)/5),p=guide.getPointAtLength(guide.getTotalLength()*u);
   pen.draw(clamp((t-6)/5));
   fade(guide,clamp(t-6)*(1-clamp(t-17)));
   fade(x,t-2);fade(old,clamp(t-4)*(1-clamp(t-14)));
   hop.setAttribute('x',String(p.x+(61-p.x)*clamp(t-13)));hop.setAttribute('y',String(p.y+(77-p.y)*clamp(t-13)));
   hop.style.fontSize=(18+18*u)+'px';fade(hop,t-8);
   fade(rule,clamp(t-14)*(1-clamp(t-20)));fade(power,t-16);
  };
 }
 window.ExplainerPowerRuleArt=Object.freeze({draw});
})();
