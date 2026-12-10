(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('stats-critical-'))return null;
  const scene=type.slice(15),nullColor='#356c84',altColor='#6f5495',cutColor='#995c19',axisColor='#706968';
  const base=88, x=k=>18+18*k, baseline=svg('path',{d:'M11 88H209',class:'exp-scale-axis'});
  baseline.style.stroke=axisColor;image.setAttribute('viewBox','0 0 220 119');image.append(baseline);
  const steps=[],shown=[],ink=(node,duration,t)=>{image.append(node);steps.push([t,duration,trace([node])]);};
  const fade=(node,t)=>{image.append(node);shown.push([node,t]);};
  const label=(x,y,value,color,t)=>{
   const node=svg('text',{x,y});node.style.fill=color;node.textContent=value;fade(node,t);
  };
  steps.push([0,2.4,trace([baseline])]);
  const distributions=scene==='overlay'?[[.2,nullColor],[.5,altColor]]:[[scene==='null'?.2:.5,scene==='null'?nullColor:altColor]];
  const barW=distributions.length===2?6.5:12;
  distributions.forEach(([p,color],i)=>{
   for(let k=0;k<=10;k++){
    const height=window.BinomialTest.mass(10,p,k,k)*196;
    const target=scene==='null'?k>=5:scene==='alt'?k<5:false;
    fade(svg('rect',{x:x(k)+(distributions.length===2?(i===0?-7:0):-6),y:base-height,width:barW,height,fill:target?cutColor:color,'fill-opacity':target?.85:.58,
      'data-critical-count':k,'data-critical-model':p,'data-critical-tail':String(target)}),3+Math.min(k,9)*.8+i*3);
   }
  });
  [0,2,4,5,7,10].forEach(k=>label(x(k),104,String(k),axisColor,3+k*.8));
  const cut=(x(4)+x(5))/2;
  const line=svg('path',{d:'M'+cut+' 86V20',class:'exp-scale-axis','data-critical-boundary':'4.5'});
  line.style.stroke=cutColor;ink(line,2.1,14);
  if(scene==='alt')label(52,14,'Do not reject',cutColor,19);
  else label(174,14,'Reject',cutColor,19);
  if(scene==='overlay'){label(35,14,'p = 0.2',nullColor,11);label(100,14,'p = 0.5',altColor,13);}
  else label(scene==='alt'?169:36,14,scene==='null'?'p = 0.2':'p = 0.5',distributions[0][1],9);
  return t=>{
   const seconds=reduced()?100:t;
   steps.forEach(([a,d,p])=>p.draw(clamp((seconds-a)/d)));
   shown.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(seconds-a))));
  };
 }
 window.ExplainerCriticalRegionArt=Object.freeze({draw});
})();
