/* Draw Pascal rows 0 through 4 with actual digit strokes. */
(() => {
 'use strict';
 const pen={
  1:'M1 3l3-3v11m-3 0h6',2:'M0 3q4-6 7-1q1 3-7 9h8',3:'M0 1q8-2 7 3q0 2-4 2q6-1 5 4q-3 3-8 1',
  4:'M6 0L0 7h8M6 2v10',6:'M7 1C3-3 0 2 0 7c0 6 8 7 8 2c0-4-5-4-8-1'
 };
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='pascal-rows')return null;
   image.setAttribute('viewBox','0 0 220 122');
   const rows=[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]].map((row,i)=>{
      const paths=row.map((n,j)=>{
        const x=108-15*i+30*j,y=8+22*i;
        const p=svg('path',{d:pen[n],transform:'translate('+x+' '+y+')',class:i===4?'exp-scale-axis':'exp-orbit-loop'});
        image.append(p);return p;
      });
      return trace(paths);
   });
   return sec=>rows.forEach((g,i)=>g.draw(reduced()?1:clamp((sec-(4+i*4))/3)));
 }
 window.ExplainerBinomialArt=Object.freeze({draw});
})();
