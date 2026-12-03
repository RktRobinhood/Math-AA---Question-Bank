/* A graph and its true equal-scale coordinate reflection; a shifted log with its domain edge. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='inverse-exponential-pair'&&type!=='shifted-log-graph')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const pair=type==='inverse-exponential-pair',X=x=>pair?82+9*x:42+17*x,Y=y=>pair?65-9*y:62-12*y;
   const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
   const dot=(x,y)=>add('M'+(X(x)+2.5)+' '+Y(y)+'a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0');
   const curve=(a,b,f,flip=false,cls)=>{
     const pts=Array.from({length:57},(_,i)=>{const t=a+(b-a)*i/56,Y=f(t);return flip?p(Y,t):p(t,Y);});
     return add('M'+pts.join('L'),cls);
   };
   const dashed=(start,step,count,pos)=>{
     return add(Array.from({length:count},(_,i)=>{const t=start+i*step;return 'M'+pos(t)+'L'+pos(t+.56*step);}).join(''),'exp-orbit-loop');
   };
   if(pair){
     cue(1,4,[add('M41 65h130M82 97V9','exp-orbit-loop')]);
     cue(5,6,[curve(-3.3,2.52,x=>2**x)]);
     cue(11,4,[dashed(-3.4,.51,18,t=>p(t,t))]);
     cue(15,6,[curve(-3.3,2.52,x=>2**x,true,'exp-orbit-loop'),dot(1,2),dot(2,1)]);
   }else{
     cue(2,5,[add('M42 62h144M42 98V9','exp-orbit-loop')]);
     cue(7,7,[dashed(-3.0,.48,15,t=>p(3,t))]);
     cue(14,12,[curve(3.028,8,x=>Math.log(2*x-6))]);
     cue(27,5,[dot(3.5,0)]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerLogGraphArt=Object.freeze({draw});
})();
