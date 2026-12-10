/* True pen traces: axes, reflection, clockwise argument, and a full turn. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['complex-plane','complex-conjugate','complex-dividing','complex-below','complex-full-turn'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const cues=[];
   const queue=(start,duration,paths)=>cues.push([start,duration,trace(paths)]);
   const arrow=(shaft,head,cls)=>[add(shaft,cls),add(head,cls)];
   const ox=102,oy=52;
   const vector=(dx,dy,cls)=>{
     const x=ox+dx,y=oy+dy,L=Math.hypot(dx,dy),u=dx/L,v=dy/L;
     return arrow('M'+ox+' '+oy+'L'+x+' '+y,'M'+(x-6*u+3*v)+' '+(y-6*v-3*u)+'L'+x+' '+y+'l'+(-6*u-3*v)+' '+(-6*v+3*u),cls);
   };
   queue(1,5,arrow('M36 52h143','M174 49l5 3-5 3','exp-orbit-loop'));
   queue(6,5,arrow('M102 97V7','M99 12l3-5 3 5','exp-orbit-loop'));
   if(type==='complex-plane'){
     queue(11,7,[...vector(0,-29),...vector(40,0)]);
   } else if(type==='complex-conjugate'||type==='complex-dividing'){
     const [dx,dy]=type==='complex-dividing'?[48,24]:[46,31];
     queue(11,6,vector(dx,-dy));
     queue(18,6,vector(dx,dy));
     queue(25,3,[add('M'+(ox+dx)+' '+(oy-dy)+'v'+2*dy,'exp-orbit-loop')]);
   } else if(type==='complex-below'){
     queue(11,8,vector(22,22*Math.sqrt(3)));
     queue(21,6,arrow('M121 52a19 19 0 0 1-9.5 16.454','M109.5 63.454l2 5 5 .4'));
   } else {
     queue(11,14,arrow('M128 52a26 26 0 1 1-52 0a26 26 0 1 1 52 0','M124 48l4 4 4-4','exp-orbit-loop'));
     queue(26,8,vector(60,0));
   }
   return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerComplexArt=Object.freeze({draw});
})();
