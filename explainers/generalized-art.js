/* Coefficients stop for the positive integer power. Open endpoints for validity. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='finite-infinite-coefficients'&&type!=='binomial-validity-interval')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const circle=(x,y,r,cls)=>add('M'+(x+r)+' '+y+'a'+r+' '+r+' 0 1 1 '+(-2*r)+' 0a'+r+' '+r+' 0 1 1 '+(2*r)+' 0',cls);
   const curs=[];
   const queue=(start,duration,paths)=>curs.push([start,duration,trace(paths)]);
   if(type==='finite-infinite-coefficients'){
     queue(1,3,[add('M24 39H196M24 77H196','exp-orbit-loop')]);
     queue(4,6,[1,3,3,1].map((v,i)=>add('M'+(42+i*28)+' 39v'+(-v*8))));
     queue(11,7,[1,-.5,.375,-.3125].map((v,i)=>add('M'+(42+i*28)+' 77v'+(-v*18))));
     queue(18,3,[circle(152,77,.7),circle(163,77,.7),circle(174,77,.7)]);
   }else{
     queue(11,4,[add('M24 55h172m-4-3l4 3-4 3M28 52l-4 3 4 3','exp-orbit-loop')]);
     const active=add('M65 55H155');active.style.strokeWidth='2.6';
     queue(15,4,[active]);
     const left=circle(62,55,3.8,'exp-scale-axis'),right=circle(158,55,3.8,'exp-scale-axis');
     for(const cap of [left,right])cap.style.fill='var(--exp-paper, #f8f2e5)';
     queue(19,5,[left,right,add('M110 52v6','exp-orbit-loop')]);
   }
   return sec=>curs.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerGeneralizedArt=Object.freeze({draw});
})();
