/* The inverse-square radius doubles; the bill has exactly one value at the join. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['variation-hook','variation-shapes','variation-lamp','variation-bill'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const circ=(x,y,r,cls)=>add('M'+(x+r)+' '+y+'a'+r+' '+r+' 0 1 1 '+(-2*r)+' 0a'+r+' '+r+' 0 1 1 '+(2*r)+' 0',cls);
   const dot=(x,y)=>{const a=circ(x,y,2.7);a.style.fill='#3d6c7d';return a;};
   const cost=g=>g<=5?20:20+4*(g-5);
   const bill=(small)=>{
     const x=g=>(small?130:41)+g*(small?5.4:13.6),y=v=>89-v*(small?1.52:1.75);
     const path=(a,b)=>add('M'+x(a)+' '+y(cost(a))+'L'+x(b)+' '+y(cost(b)));
     return {base:add('M'+x(0)+' 14V89H'+x(10),'exp-orbit-loop'),flat:path(0,5),rising:path(5,10),
        dots:()=>[dot(x(0),y(20)),dot(x(5),y(20)),dot(x(8.5),y(34))]};
   };
   if(type==='variation-hook'){
     const b=bill(true);
     cue(2,7,[circ(57,47,5),add('M54 55h6m-5 4h4','exp-orbit-loop'),circ(57,47,14,'exp-orbit-loop')]);
     cue(10,4,[circ(57,47,29,'exp-orbit-loop')]);cue(14,7,[b.base,b.flat,b.rising]);
   }else if(type==='variation-lamp'){
     cue(3,6,[dot(102,51)]);
     cue(10,7,[circ(102,51,13)]);
     cue(17,9,[circ(102,51,26,'exp-orbit-loop')]);
     cue(26,2,[add('M102 51H128','exp-orbit-loop')]);
   }else if(type==='variation-bill'){
     const b=bill(false);
     cue(2,5,[b.base]);cue(7,8,[b.flat]);cue(16,9,[b.rising]);cue(25,7,b.dots());
   }else{
     cue(2,7,[add('M22 80h48M25 86V20','exp-orbit-loop'),add('M25 80L64 32')]);
     cue(9,8,[add('M81 80h54M84 86V20','exp-orbit-loop'),add('M89 25Q96 64 132 72')]);
     cue(18,10,[add('M147 80h56M151 86V20','exp-orbit-loop'),add('M151 64h23l27-32')]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerVariationArt=Object.freeze({draw});
})();
