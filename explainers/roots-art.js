/* One ring and exactly the rays given by the root arguments. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['rotate-to-target','cube-root-rays','cube-root-triangle','blank-unit-circle','fourth-root-square'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const cx=110,cy=52,r=32;
   const point=(theta,radius=r)=>[+(cx+radius*Math.cos(theta)).toFixed(2),+(cy-radius*Math.sin(theta)).toFixed(2)];
   const coord=([x,y])=>x+' '+y;
   const ring=add('M142 52a32 32 0 1 1-64 0a32 32 0 1 1 64 0','exp-orbit-loop');
   const base=add('M52 52h116M110 7v90','exp-orbit-loop');
   const pi=Math.PI;
   const cube=[-pi/6,pi/2,7*pi/6], fourth=[0,pi/2,pi,3*pi/2];
   const ray=theta=>add('M110 52L'+coord(point(theta)));
   const dot=theta=>{
     const [x,y]=point(theta);
     return add('M'+(x+2.8)+' '+y+'a2.8 2.8 0 1 1-5.6 0a2.8 2.8 0 1 1 5.6 0');
   };
   const polygon=angles=>add('M'+angles.map(x=>coord(point(x))).join('L')+'Z','exp-orbit-loop');
   cue(1,5,[base]);cue(6,7,[ring]);
   if(type==='rotate-to-target'){
     const arrow=add('M110 52v40m-4-5l4 5 4-5');
     cue(13,5,[arrow]);
   } else if(type==='cube-root-rays'){
     cube.forEach((theta,i)=>cue(14+6*i,5,[ray(theta),dot(theta)]));
   } else if(type==='cube-root-triangle'){
     cue(13,10,cube.map(dot));cue(23,6,[polygon(cube)]);
   } else if(type==='fourth-root-square'){
     cue(13,9,fourth.map(dot));cue(22,7,[polygon(fourth)]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerRootsArt=Object.freeze({draw});
})();
