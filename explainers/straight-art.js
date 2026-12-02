/* Coordinates use equal x/y scale. The right angle is constructed from the two line vectors. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['straight-ramp','straight-midpoint','straight-perpendicular','straight-parallel'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   if(type==='straight-ramp'){
     cue(2,7,[add('M27 72h66L27 81m0-9 66-39'),add('M33 69h51v-31','exp-orbit-loop')]);
     cue(11,7,[add('M119 26l69 48h-69z'),add('M129 33h49v34','exp-orbit-loop')]);
     cue(18,3,[add('M73 80h14m-5-3 5 3-5 3M162 80h14m-5-3 5 3-5 3','exp-orbit-loop')]);
   }else{
     const X=x=>74+x*6,Y=y=>63-y*6, p=(x,y)=>X(x)+' '+Y(y);
     const line=(x,y,u,v,cls)=>add('M'+p(x,y)+'L'+p(u,v),cls);
     const dot=(x,y)=>add('M'+(X(x)+2.3)+' '+Y(y)+'a2.3 2.3 0 1 1-4.6 0a2.3 2.3 0 1 1 4.6 0');
     cue(2,5,[add('M51 63H171m-5-3 5 3-5 3M74 98V7m-3 5 3-5 3 5','exp-orbit-loop')]);
     if(type==='straight-midpoint'){
       cue(7,7,[line(2,-3,6,5),dot(2,-3),dot(6,5)]);
       cue(14,9,[add('M'+p(2,-3)+'L'+p(6,-3)+'L'+p(6,5),'exp-orbit-loop')]);
       cue(24,7,[dot(4,1)]);
     }else if(type==='straight-perpendicular'){
       cue(7,6,[line(1,-5,7,7),dot(4,1)]);
       cue(13,6,[line(-1,3.5,11,-2.5,'exp-orbit-loop')]);
       const u=[.61,1.22],v=[1.22,-.61];
       cue(19,5,[add('M'+p(4+u[0],1+u[1])+'L'+p(4+u[0]+v[0],1+u[1]+v[1])+'L'+p(4+v[0],1+v[1]))]);
     }else{
       cue(7,8,[line(2,4.5,9,9.75,'exp-orbit-loop')]);
       cue(16,8,[line(2,-5.5,9,-.25)]);
       cue(25,6,[dot(8,-1)]);
     }
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerStraightArt=Object.freeze({draw});
})();
