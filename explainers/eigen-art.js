/* The worked matrix moves (1,0) off its line and stretches (1,1) by five. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='matrix-eigen-directions')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const v=(cx,cy,x,y,style)=>{
     let X=8*x,Y=-8*y;
     const L=Math.hypot(X,Y),u=X/L,w=Y/L;
     return add('M'+cx+' '+cy+'l'+X+' '+Y+'m'+(-4*u+2.5*w)+' '+(-4*w-2.5*u)+'l'+(4*u-2.5*w)+' '+(4*w+2.5*u)+'l'+(-4*u-2.5*w)+' '+(-4*w+2.5*u),style);
   };
   const queue=[[2,5,trace([add('M26 69h72M42 79V17M119 69h72M135 79V17','exp-orbit-loop')])],
      [7,5,trace([v(42,69,1,0),v(135,69,1,1)])],
      [12,4,trace([v(42,69,4,2)])],[16,5,trace([v(135,69,5,5)])]];
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerEigenArt=Object.freeze({draw});
})();
