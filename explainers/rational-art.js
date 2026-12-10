/* True reciprocal branches, dashed asymptotes, and an open removable hole. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['rational-reciprocal','rational-hole','rational-worked','rational-reveal'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const reciprocal=type==='rational-reciprocal',hole=type==='rational-hole',worked=type==='rational-worked';
   const x0=reciprocal?-5:worked?-6:-3,x1=reciprocal?5:worked?6:9;
   const y0=reciprocal?-4:worked?-12:-20,y1=reciprocal?4:worked?12:14;
   const X=x=>36+154*(x-x0)/(x1-x0),Y=y=>89-74*(y-y0)/(y1-y0);
   const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
   const dash=(x,y,u,v)=>{
     const seg=Array.from({length:16},(_,i)=>{
       const a=i/16,b=a+.036;
       return 'M'+p(x+(u-x)*a,y+(v-y)*a)+'L'+p(x+(u-x)*b,y+(v-y)*b);
     }).join('');
     return add(seg,'exp-orbit-loop');
   };
   const dot=(x,y,open=false)=>{
     const v=add('M'+(X(x)+3)+' '+Y(y)+'a3 3 0 1 1-6 0a3 3 0 1 1 6 0');
     v.style.fill=open?'var(--exp-paper, #f8f2e5)':'#3d6c7d';return v;
   };
   const branch=(l,r,f)=>{
     const pts=Array.from({length:101},(_,i)=>{
       const x=l+(r-l)*i/100,y=f(x);return y0<=y&&y<=y1?p(x,y):null;
     }).filter(Boolean);
     return add('M'+pts.join('L'));
   };
   if(hole){
     cue(2,5,[add('M'+p(x0,0)+'L'+p(x1,0),'exp-orbit-loop'),add('M'+p(0,y0)+'L'+p(0,y1),'exp-orbit-loop')]);
     cue(7,12,[branch(x0,.8,()=>1),branch(1.2,x1,()=>1)]);
     cue(19,7,[dot(1,1,true)]);
   }else{
     const pole=reciprocal?0:worked?-1:3,limit=reciprocal?0:worked?2:-4;
     const f=x=>limit+(reciprocal?1:-8)/(x-pole);
     if(!reciprocal)cue(1,5,[add('M'+p(x0,0)+'L'+p(x1,0),'exp-orbit-loop'),add('M'+p(0,y0)+'L'+p(0,y1),'exp-orbit-loop')]);
     cue(reciprocal?1:6,7,[dash(pole,y0,pole,y1),dash(x0,limit,x1,limit)]);
     cue(reciprocal?8:14,reciprocal?6:10,[branch(x0,pole-.01,f)]);
     cue(reciprocal?14:24,reciprocal?7:9,[branch(pole+.01,x1,f)]);
     if(worked)cue(33,8,[dot(3,0),dot(0,-6)]);
     else if(!reciprocal)cue(29,4,[dot(1,0)]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerRationalArt=Object.freeze({draw});
})();
