/* A changing balance and two exact, comparable payment splits. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='loan-tank'&&type!=='payment-split')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const cues=[], cue=(at,len,paths)=>cues.push([at,len,trace(paths)]);
   if(type==='loan-tank'){
     cue(2,5,[add('M45 32V83H174V32'),add('M52 56H167','exp-orbit-loop')]);
     cue(7,4,[add('M76 17v25m-3-4l3 4 3-4','exp-orbit-loop'),add('M93 17v19m-3-4l3 4 3-4','exp-orbit-loop')]);
     cue(12,5,[add('M127 71h18q9 0 12-10l13-28m-7 4l7-4 1 7'),add('M53 68H164','exp-orbit-loop')]);
   } else {
     const pay=1347.355794634304, before=[875,179707.25960063958*.042/12];
     before.forEach((v,i)=>{
       const y=25+38*i,x=23,w=171,split=w*v/pay;
       cue(4+10*i,5,[add('M'+x+' '+y+'h'+w+'v20H'+x+'Z')]);
       const marks=[add('M'+(x+split)+' '+y+'v20')];
       for(let j=6;j<split;j+=6)marks.push(add('M'+(x+j)+' '+(y+3)+'v14','exp-orbit-loop'));
       cue(9+10*i,4,marks);
     });
   }
   return sec=>cues.forEach(([at,len,d])=>d.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerLoanArt=Object.freeze({draw});
})();
