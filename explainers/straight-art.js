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
     // Derive the run, rise and moving point from the same two endpoints.
     // Each timed pen path has one continuous stroke, so a later vertex cannot ink itself early.
     const ramp=(start,a,b)=>{
       const [x,y]=a,[u,v]=b;
       const slope=add('M'+x+' '+y+'L'+u+' '+v);
       slope.setAttribute('data-ramp','slope');
       const legs=add('M'+x+' '+y+'H'+u+'V'+v,'exp-orbit-loop');
       legs.setAttribute('data-ramp','legs');
       cue(start,3,[slope]);
       cue(start+3,4,[legs]);
       const marker=svg('circle',{r:'2.8',fill:'#a9540a',opacity:'0','data-ramp':'marker'});image.append(marker);
       queue.push([start+3,4,{draw:f=>{
         marker.setAttribute('cx',String(x+(u-x)*f));marker.setAttribute('cy',String(y+(v-y)*f));
         marker.setAttribute('opacity',f>0&&f<1?'1':'0');
       }}]);
     };
     ramp(2,[31,85],[65,17]);
     ramp(11,[124,34],[180,76]);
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
