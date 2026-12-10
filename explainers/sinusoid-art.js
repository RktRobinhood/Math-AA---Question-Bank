/* A rotating passenger and sample points on the corresponding height curve. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['sinusoid-wheel','sinusoid-anchors','sinusoid-wheel-wave','sinusoid-tide-wave'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const wheel=type==='sinusoid-wheel'||type==='sinusoid-wheel-wave',tide=type==='sinusoid-tide-wave';
   const maxT=tide?20:12, minH=0, maxH=wheel?34:10;
   const X=t=> (wheel?92:39)+t*(wheel?114:147)/maxT, Y=h=>90-74*(h-minH)/(maxH-minH);
   const p=(t,h)=>X(t).toFixed(2)+' '+Y(h).toFixed(2);
   const model=t=>wheel?17-15*Math.cos(Math.PI*t/6):5+3*Math.cos(Math.PI*t/5);
   const dot=(x,y)=>add('M'+(X(x)+2.5)+' '+Y(y)+'a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0');
   const axes=[add('M'+p(0,0)+'L'+p(maxT,0),'exp-orbit-loop'),add('M'+p(0,0)+'L'+p(0,maxH),'exp-orbit-loop')];
   const wave=add('M'+Array.from({length:73},(_,i)=>{const t=maxT*i/72;return p(t,model(t));}).join('L'));
   if(wheel){
     const x=52,y=53,r=74*15/maxH;
     const wheelInk=trace([add('M'+(x+r)+' '+y+'a'+r+' '+r+' 0 1 1 '+(-2*r)+' 0a'+r+' '+r+' 0 1 1 '+(2*r)+' 0'),
       add('M52 53L40 89h24Z','exp-orbit-loop')]);
     const rider=svg('circle',{r:3,class:'exp-orbit-electron'}),shadow=svg('circle',{r:2.5,class:'exp-orbit-core'});
     image.append(rider,shadow);
     const turn=type==='sinusoid-wheel'?21:32;
     cue(2,5,axes);cue(8,turn-8,[wave]);
     return sec=>{
       const skip=reduced(),f=skip?1:clamp((sec-8)/(turn-8)),time=12*f,theta=2*Math.PI*f;
       wheelInk.draw(skip?1:clamp((sec-1)/7));
       queue.forEach(([at,len,ink])=>ink.draw(skip?1:clamp((sec-at)/len)));
       rider.setAttribute('cx',String(x+r*Math.sin(theta)));
       rider.setAttribute('cy',String(y+r*Math.cos(theta)));
       shadow.setAttribute('cx',String(X(time)));shadow.setAttribute('cy',String(Y(model(time))));
       rider.style.visibility=shadow.style.visibility=skip||sec>=8?'visible':'hidden';
     };
   }
   cue(2,5,axes);cue(7,11,[wave]);
   cue(18,7,[add('M'+p(0,5)+'L'+p(maxT,5),'exp-orbit-loop')]);
   if(tide)cue(25,10,[dot(0,8),dot(5,2),dot(10,8),dot(15,2),dot(20,8)]);
   else cue(25,7,[dot(0,8),dot(5,2),dot(10,8)]);
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerSinusoidArt=Object.freeze({draw});
})();
