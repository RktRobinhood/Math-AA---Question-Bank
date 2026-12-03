(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='calc-rule-structure')return null;
   image.setAttribute('viewBox','0 0 220 102');
   const blue='#356c84',ochre='#995c19',purple='#6f5495',items=[];
   const text=(x,y,s,c,at,size=12)=>{
     const n=svg('text',{x,y,'text-anchor':'middle'});n.textContent=s;n.style.fill=c;n.style.fontSize=size+'px';image.append(n);
     items.push(t=>n.setAttribute('opacity',clamp(t-at)));
   };
   const path=(d,c,at,width=1.6)=>{
     const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;n.style.strokeWidth=String(width);image.append(n);
     const ink=trace([n]);items.push(t=>ink.draw(clamp((t-at)/3)));
   };
   path('M7 67V24Q7 19 12 19H60Q65 19 65 24V67Q65 72 60 72H12Q7 72 7 67Z',blue,3);
   path('M16 54V35H54V54Z',purple,6);
   text(35,47,'g(x)',purple,6);
   text(56,65,'f',blue,7);
   text(36,94,'Chain',blue,8);
   path('M80 52V32H99V52Z M119 52V32H138V52Z',purple,9);
   text(89,46,'u',purple,10);
   text(129,46,'v',purple,11);
   text(109,46,'×',ochre,13,16);
   text(109,94,'Product',ochre,14);
   text(183,31,'u',purple,16,15);
   text(183,63,'v',purple,17,15);
   path('M157 44H209',blue,18,2.4);
   text(183,94,'Quotient',blue,22);
   return seconds=>items.forEach(render=>render(reduced()?100:seconds));
 }
 window.ExplainerRuleStructure=Object.freeze({draw});
})();
