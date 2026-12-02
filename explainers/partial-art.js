/* Two separate fraction bars become one common denominator; run the move backwards. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='split-fraction-bars')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const atom=(x,y)=>add('M'+(x-10)+' '+(y-3)+'h20v6h-20Z');
   const left=trace([atom(46,27),add('M25 42h42'),atom(46,55)]);
   const right=trace([atom(117,27),add('M96 42h42'),atom(117,55)]);
   const transfer=trace([add('M67 66l12 15m-4-1 4 1 1-4M97 66L85 81m0-4v4l4-1','exp-orbit-loop')]);
   const joined=trace([add('M74 77h20m-10-3v6M61 86h46'),atom(74,94),atom(97,94)]);
   image.querySelectorAll('path').forEach(path=>path.setAttribute('transform','translate(28 0)'));
   const cues=[[2,4,left],[6,4,right],[10,4,transfer],[14,4,joined]];
   return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerPartialArt=Object.freeze({draw});
})();
