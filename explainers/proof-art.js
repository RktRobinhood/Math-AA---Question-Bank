/* Draw a chain, then let its dominoes fall; draw the dead end without extra labels. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='proof-dominoes'&&type!=='proof-dead-end')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   if(type==='proof-dominoes'){
     const floor=trace([add('M27 79h170','exp-orbit-loop')]);
     const tiles=Array.from({length:6},(_,i)=>{
       const x=42+i*24,node=add('M'+x+' 78V49h9v29Z');
       return {x,node,ink:trace([node])};
     });
     return sec=>{
       const skip=reduced();
       floor.draw(skip?1:clamp((sec-1)/3));
       tiles.forEach(({x,node,ink},i)=>{
         ink.draw(skip?1:clamp((sec-3-1.08*i)/1.07));
         const fraction=skip?1:clamp((sec-10.4-1.62*i)/2.5);
         node.setAttribute('transform','rotate('+(65*fraction*fraction)+' '+(x+9)+' 78)');
       });
     };
   }
   const first=trace([add('M35 32h45m-5-4 5 4-5 4'),add('M35 70h45m-5-4 5 4-5 4')]);
   const branches=trace([add('M84 32c28 0 19 19 47 19M84 70c28 0 19-19 47-19')]);
   const closed=trace([add('M141 51h20m-5-4 5 4-5 4'),add('M174 43l16 16m0-16-16 16','exp-orbit-loop')]);
   const cues=[[4,12,first],[17,11,branches],[29,10,closed]];
   return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerProofArt=Object.freeze({draw});
})();
