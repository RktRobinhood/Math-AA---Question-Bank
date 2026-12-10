/* A genuine rising parabola and interval endpoints drawn open or filled as required. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['discriminant-shift','discriminant-types','discriminant-open-strip','discriminant-closed-strip'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const path=(a,b,f,X,Y)=>'M'+Array.from({length:51},(_,i)=>{const x=a+(b-a)*i/50;return X(x).toFixed(2)+' '+Y(f(x)).toFixed(2);}).join('L');
   if(type==='discriminant-shift'){
     const X=x=>110+24*x,Y=y=>62-17*y;
     const axis=trace([add('M43 62h134m-4-3 4 3-4 3','exp-orbit-loop')]);
     const curve=add(path(-1.6,1.6,x=>x*x-1,X,Y)), drawing=trace([curve]);
     const dots=Array.from({length:2},()=>{const p=svg('circle',{cy:62,r:'2.7',class:'exp-orbit-core'});image.append(p);return p;});
     return sec=>{
       const skip=reduced(),f=skip?1:clamp((sec-11)/10),shift=2*f;
       axis.draw(skip?1:clamp((sec-1)/5));drawing.draw(skip?1:clamp((sec-6)/5));
       curve.setAttribute('transform','translate(0 '+(-17*shift)+')');
       dots.forEach((p,i)=>{
         p.setAttribute('cx',String(X((i===0?-1:1)*Math.sqrt(Math.max(0,1-shift)))));
         p.style.visibility=!skip&&sec>=11&&shift<=1?'visible':'hidden';
       });
     };
   }
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   if(type==='discriminant-types'){
     for(const [i,c] of [-.7,0,.7].entries()){
       const at=2+8*i,m=43+67*i,X=x=>m+13*x,Y=y=>64-18*y;
       cue(at,3,[add('M'+(m-29)+' 64h58','exp-orbit-loop')]);
       cue(at+3,7,[add(path(-1.47,1.47,x=>x*x+c,X,Y))]);
     }
   }else{
     const open=type==='discriminant-open-strip',X=x=>open?38+x*14.4:63+x*35;
     const Y=y=>open?54-2*y:52-3.5*y;
     const left=open?1:-.5,right=open?9:3,exp=open?x=>(x-1)*(x-9):x=>(2*x+1)*(x-3);
     const strong=d=>{const p=add(d);p.style.strokeWidth='2.2';return p;};
     cue(2,7,[add('M25 '+Y(0)+'H195','exp-orbit-loop'),add(path(open?0:-.9,open?10:3.5,exp,X,Y))]);
     cue(10,9,[add('M25 92h170m-5-3 5 3-5 3M30 89l-5 3 5 3','exp-orbit-loop')]);
     cue(20,7,open?[strong('M'+(X(left)+3)+' 92H'+(X(right)-3))]:
       [strong('M31 92H'+X(left)),strong('M'+X(right)+' 92H191')]);
     const endpoint=x=>{
       const p=add('M'+(X(x)+3)+' 92a3 3 0 1 1-6 0a3 3 0 1 1 6 0');
       p.style.fill=open?'var(--exp-paper, #f8f2e5)':'#3d6c7d';return p;
     };
     cue(27,6,[endpoint(left),endpoint(right)]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerDiscriminantArt=Object.freeze({draw});
})();
