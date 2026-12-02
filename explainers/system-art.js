/* Hand-drawn polynomial axes, one continuous curve, then the three intercept marks. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='cubic-three-roots')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const X=x=>20+49*x, Y=y=>52-8*y;
   const axes=trace([add('M16 52H216m-4-3l4 3-4 3M20 97V7m-3 4l3-4 3 4')]);
   const path=Array.from({length:71},(_,i)=>{
     const x=.25+i*.05,y=(x-1)*(x-2)*(x-3);
     return (i===0?'M':'L')+X(x).toFixed(2)+' '+Y(y).toFixed(2);
   }).join('');
   const curve=trace([add(path,'exp-scale-axis')]);
   const rings=[1,2,3].map(x=>{
     const cx=X(x),cy=Y(0);
     return trace([add('M'+(cx+4)+' '+cy+'a4 4 0 1 1-8 0a4 4 0 1 1 8 0','exp-orbit-loop')]);
   });
   const cues=[[2,4,axes],[6,9,curve],...rings.map((ink,i)=>[16+3*i,2,ink])];
   return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerSystemArt=Object.freeze({draw});
})();
