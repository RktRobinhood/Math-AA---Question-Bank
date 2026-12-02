/* A ruler with the exact half-open band and two nested, related rectangles. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='rounding-ruler'&&type!=='nested-bounds')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const cue=[];
   if(type==='rounding-ruler'){
     const x0=35,x1=185;
     const ticks=[];
     for(let i=0;i<=10;i++){const x=x0+(x1-x0)*i/10;ticks.push(add('M'+x+' 62v'+(i%5===0?16:9),'exp-orbit-loop'));}
     cue.push([1,4,trace([add('M23 62H197'),...ticks])]);
     cue.push([5,5,trace([add('M35 55H185')])]);
     const left=svg('circle',{cx:35,cy:55,r:3,class:'exp-orbit-core'});
     const right=svg('circle',{cx:185,cy:55,r:4,class:'exp-orbit-loop',style:'fill:var(--exp-paper, #f8f2e5)'});
     const marker=svg('circle',{cx:35,cy:55,r:2.7,class:'exp-orbit-electron'});
     image.append(left,right,marker);
     return sec=>{
       for(const [at,len,d] of cue)d.draw(reduced()?1:clamp((sec-at)/len));
       for(const mark of [left,right,marker])mark.style.visibility=reduced()||sec>=10?'visible':'hidden';
       const f=reduced()?.5:clamp((sec-10)/9);
       marker.setAttribute('cx',String(37+146*f));
     };
   }
   const outer=trace([add('M37 18H181V82H37Z','exp-orbit-loop')]);
   const inner=trace([add('M37 18H166V72H37Z')]);
   const extra=trace([add('M167 19v51m-4-4l4 4 4-4M39 74h128m-4-4l4 4-4 4','exp-orbit-loop')]);
   cue.push([2,7,outer],[11,8,inner],[20,5,extra]);
   return sec=>cue.forEach(([at,len,d])=>d.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerBoundsArt=Object.freeze({draw});
})();
