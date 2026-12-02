/* Hand-inked cells pair one row with one column, leaving a single output cell. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='matrix-row-column')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const cue=[];
   const queue=(start,duration,paths)=>cue.push([start,duration,trace(paths)]);
   const grid=(x,y,n,m)=>add('M'+x+' '+y+'h'+(20*n)+'v'+(20*m)+'h'+(-20*n)+'Z'+
     Array.from({length:n-1},(_,i)=>'M'+(x+20*(i+1))+' '+y+'v'+(20*m)).join('')+
     Array.from({length:m-1},(_,i)=>'M'+x+' '+(y+20*(i+1))+'h'+(20*n)).join(''),'exp-orbit-loop');
   const main=(d)=>{const a=add(d);a.style.strokeWidth='2.2';return a;};
   queue(2,6,[grid(24,28,2,2),grid(91,28,1,2),grid(161,28,1,2)]);
   queue(9,5,[main('M24 28h40v20H24Z'),main('M91 28h20v40H91Z')]);
   queue(15,6,[add('M122 39h28m-4-4 4 4-4 4','exp-orbit-loop'),main('M161 28h20v20h-20Z')]);
   return sec=>cue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerMatrixArt=Object.freeze({draw});
})();
