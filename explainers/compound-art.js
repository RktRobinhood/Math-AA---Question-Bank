/* Time-addressable board drawings for the compound-interest lesson. */
(() => {
 'use strict';
 const shorten=x=>Math.round(x*100)/100;
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['compound-contrast','growth-threshold','unmarked-decay','decay-threshold'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 107');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const groups=[];
   const cue=(at,length,paths)=>groups.push([at,length,trace(paths)]);
   if(type==='compound-contrast'){
     const coins=[];
     for(const [x,count] of [[22,1],[52,2],[82,3]]){
       for(let j=0;j<count;j++){
         const y=70-j*9;
         coins.push(add('M'+(x-10)+' '+y+'q10 8 20 0m-20 0v5q10 8 20 0v-5'));
       }
     }
     cue(2,7,coins);
     const cars=[];
     for(const [x,s] of [[138,1],[185,.66]]){
       const g=svg('g',{transform:'translate('+x+' 64) scale('+s+')'});image.append(g);
       for(const d of ['M-19 6h-3v-8l5-4 6-10h18l7 10 5 4v8h-4m-19 0h8M-10-14l-4 8H10','M-10 6a4 4 0 1 0-8 0 4 4 0 1 0 8 0M14 6a4 4 0 1 0-8 0 4 4 0 1 0 8 0']){
         const p=svg('path',{d,class:'exp-scale-axis'});g.append(p);cars.push(p);
       }
     }
     cue(9,7,cars);
   } else {
     const growth=type==='growth-threshold',withTarget=type!=='unmarked-decay';
     const maxT=growth?12:10, yMin=growth?4500:0, yMax=growth?8200:30000;
     const val=growth?t=>5000*1.003**(12*t):t=>28000*.86**t;
     const target=growth?7000:10000;
     const cross=growth?Math.log(1.4)/(12*Math.log(1.003)):Math.log(10000/28000)/Math.log(.86);
     const xx=t=>shorten(28+163*t/maxT), yy=v=>shorten(89-71*(v-yMin)/(yMax-yMin));
     cue(3,4,[add('M28 15V89H193'),add('M25 19l3-4 3 4m158 67l4 3-4 3')]);
     const points=Array.from({length:37},(_,i)=>{const t=maxT*i/36;return xx(t)+' '+yy(val(t));});
     cue(8,10,[add('M'+points.join('L'))]);
     if(withTarget){
       const y=yy(target),x=xx(cross);
       cue(18,5,[add('M28 '+y+'H191','exp-orbit-loop')]);
       cue(25,3,[add('M'+x+' '+y+'V89','exp-orbit-loop'),add('M'+(x-3)+' '+(y-3)+'l6 6m-6 0l6-6')]);
     }
   }
   return seconds=>groups.forEach(([at,duration,ink])=>ink.draw(reduced()?1:clamp((seconds-at)/duration)));
 }
 window.ExplainerCompoundArt=Object.freeze({draw});
})();
