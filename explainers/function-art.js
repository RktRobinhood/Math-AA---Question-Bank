/* A one-output machine, line tests, and exact coordinate reflections. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['function-machine','function-line-tests','function-radical','function-radical-inverse','function-square-attempt','function-square-reveal'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   let earlierTest;
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   if(type==='function-machine'){
     cue(2,7,[add('M69 32h53v38H69Z M87 44h16v13H87Z M103 50h20l8-5','exp-orbit-loop')]);
     cue(10,4,[add('M35 51h34m-5-3 5 3-5 3'),add('M122 51h39m-5-3 5 3-5 3')]);
     cue(15,4,[add('M160 75h14m0 0 12-10m-12 10 12 10','exp-orbit-loop')]);
     cue(19,2,[add('M182 70l12 10m0-10-12 10')]);
   }else{
     const X=x=>85+x*6,Y=y=>83-y*6, p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
     const line=(x,y,u,v,cls)=>add('M'+p(x,y)+'L'+p(u,v),cls);
     const dot=(x,y)=>{
       const d=add('M'+(X(x)+2.5)+' '+Y(y)+'a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0');
       d.style.strokeWidth='2.2';return d;
     };
     const curve=(a,b,f,flip=false,cls)=>{
       const pts=Array.from({length:49},(_,i)=>{const t=a+(b-a)*i/48,y=f(t);return flip?p(y,t):p(t,y);});
       return add('M'+pts.join('L'),cls);
     };
     const diag=()=>add(Array.from({length:17},(_,i)=>{const x=-1+.8*i;return 'M'+p(x,x)+'L'+p(x+.45,x+.45);}).join(''),'exp-orbit-loop');
     cue(2,5,[add('M49 83h135m-5-3 5 3-5 3M85 98V8m-3 5 3-5 3 5','exp-orbit-loop')]);
     if(type==='function-line-tests'){
       cue(7,9,[curve(-3.3,3.3,x=>x*x)]);
       const vertical=[line(2,0,2,9,'exp-orbit-loop'),dot(2,4)];
       earlierTest=svg('g');earlierTest.append(...vertical);image.append(earlierTest);
       cue(17,7,vertical);
       cue(25,10,[line(-4,9,4,9),dot(-3,9),dot(3,9)]);
     }else if(type.startsWith('function-radical')){
       const f=x=>1+Math.sqrt(2*x-6);
       cue(7,9,[curve(3,10,f),dot(3,1)]);
       if(type==='function-radical-inverse'){
         cue(16,6,[diag()]);cue(22,7,[curve(3,10,f,true,'exp-orbit-loop'),dot(1,3)]);
       }else cue(17,9,[line(3,0,3,1,'exp-orbit-loop'),line(0,1,3,1,'exp-orbit-loop')]);
     }else{
       cue(7,8,[curve(0,3.3,x=>x*x)]);cue(15,4,[diag()]);
       if(type==='function-square-reveal'){
         cue(19,8,[curve(0,3.3,x=>x*x,true,'exp-orbit-loop'),dot(3,9),dot(9,3)]);
         cue(27,6,[curve(-3.3,0,x=>x*x,false,'exp-orbit-loop'),line(-4,9,3,9),dot(-3,9)]);
       }
     }
   }
   return sec=>{
     const skip=reduced();
     queue.forEach(([at,len,ink])=>ink.draw(skip?1:clamp((sec-at)/len)));
     if(earlierTest)earlierTest.style.opacity=skip?0:1-clamp((sec-25)/2);
   };
 }
 window.ExplainerFunctionArt=Object.freeze({draw});
})();
