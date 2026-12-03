/* Visible operation order and the reverse path. Letters are pen geometry. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='composition-order'&&type!=='composition-undo')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const glyph={f:['M2 14l3-12q1-3 5-2','M0 5h9'],g:['M9 3Q4-2 2 4q-3 8 3 7l4-3','M9 1L7 16Q5 21 0 18']};
   const cell=(x,y,n)=>{
     const g=svg('g',{transform:'translate('+x+' '+y+')'});image.append(g);
     const box=svg('path',{d:'M0 0h36v29H0Z',class:'exp-orbit-loop'});g.append(box);
     const marks=glyph[n].map(d=>svg('path',{d,transform:'translate(13 7)',class:'exp-scale-axis'}));g.append(...marks);
     return [box,...marks];
   };
   const right=(x,y,l)=>[add('M'+x+' '+y+'H'+(x+l)),add('M'+(x+l-4)+' '+(y-3)+'L'+(x+l)+' '+y+'L'+(x+l-4)+' '+(y+3))];
   const left=(x,y,l)=>[add('M'+x+' '+y+'H'+(x-l),'exp-orbit-loop'),add('M'+(x-l+4)+' '+(y-3)+'L'+(x-l)+' '+y+'L'+(x-l+4)+' '+(y+3),'exp-orbit-loop')];
   if(type==='composition-order'){
     cue(2,7,[...right(26,35,28),...cell(55,20,'g'),...right(92,35,24),...cell(118,20,'f'),...right(155,35,31)]);
     cue(10,11,[...right(26,76,28),...cell(55,61,'f'),...right(92,76,24),...cell(118,61,'g'),...right(155,76,31)]);
   }else{
     cue(2,10,[...right(28,38,47),...cell(76,23,'f'),...right(113,38,72)]);
     cue(13,10,[...left(185,65,73),...cell(76,51,'f'),...left(75,65,46)]);
     cue(23,4,[add('M99 58H103','exp-orbit-loop'),add('M105 56l2-1v6','exp-orbit-loop')]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerCompositionArt=Object.freeze({draw});
})();
