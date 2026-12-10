/* True pen traces with mathematical roots, turns, asymptote and intersection points. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['graph-window-reveal','graph-feature-overview','graph-parabola-features','graph-worked-intersections','graph-try-crossings','graph-solved-crossings','quadratic-same-curve','quadratic-positive-minimum'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const canvas=(left,right,top,bottom,x0,x1,y0,y1)=>{
     const X=x=>left+(x-x0)*(right-left)/(x1-x0),Y=y=>bottom-(y-y0)*(bottom-top)/(y1-y0);
     const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
     const line=(x,y,u,v,cls)=>add('M'+p(x,y)+'L'+p(u,v),cls);
     const curve=(a,b,f,cls)=>add('M'+Array.from({length:51},(_,i)=>{const t=a+(b-a)*i/50;return p(t,f(t));}).join('L'),cls);
     const dot=(x,y)=>{
       const z=add('M'+(X(x)+2.5)+' '+Y(y)+'a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0');
       z.style.strokeWidth='2';return z;
     };
     const axes=()=>[line(x0,0,x1,0,'exp-orbit-loop'),line(0,y0,0,y1,'exp-orbit-loop')];
     return {line,curve,dot,axes};
   };
   const f=x=>(x-1)*(x-3),g=x=>x-1;
   const square=x=>x*x,line=x=>2*x+1;
   if(type==='graph-window-reveal'){
     const half=canvas(24,92,18,87,0,2.1,-2,7),whole=canvas(121,195,18,87,-.5,4.5,-2,7);
     cue(2,5,[...half.axes(),half.curve(0,2.1,f)]);
     cue(8,3,[half.dot(1,0)]);
     cue(12,6,[...whole.axes(),whole.curve(-.5,4.5,f)]);
     cue(18,3,[whole.dot(1,0),whole.dot(3,0)]);
   }else if(type==='graph-feature-overview'){
     const a=canvas(26,99,15,88,-2.1,2.1,-3,3),b=canvas(120,195,15,88,-2.5,2.5,-3,3);
     cue(2,5,[...a.axes(),a.curve(-2.04,2.04,x=>x*x*x-3*x)]);
     cue(8,7,[a.dot(-1,2),a.dot(1,-2),a.dot(0,0)]);
     cue(16,6,[...b.axes(),b.curve(-2.4,-.37,x=>1+1/x),b.curve(.52,2.4,x=>1+1/x)]);
     const asym=Array.from({length:8},(_,i)=>b.line(-2.4+i*.6,1,-2.15+i*.6,1,'exp-orbit-loop'));
     cue(23,7,asym);
   }else if(type.startsWith('quadratic-')){
     const positive=type==='quadratic-positive-minimum';
     const a=canvas(38,184,9,92,-.2,6.2,positive?-1:-5,positive?23:9);
     const model=x=>(positive?2:1)*(x-3)**2+(positive?5:-4);
     cue(1,4,a.axes());cue(6,7,[a.curve(0,6,model)]);
     if(positive){
       cue(14,9,[a.line(3,-1,3,5,'exp-orbit-loop')]);cue(24,7,[a.dot(3,5)]);
     }else cue(14,4,[a.dot(0,5),a.dot(1,0),a.dot(5,0),a.dot(3,-4)]);
   }else if(type==='graph-parabola-features'||type==='graph-worked-intersections'){
     const a=canvas(36,184,9,92,-.6,4.6,-2,7.3);
     cue(2,5,a.axes());
     cue(7,11,[a.curve(-.58,4.58,f)]);
     if(type==='graph-parabola-features'){
       cue(18,8,[a.dot(1,0),a.dot(3,0)]);cue(26,10,[a.dot(0,3),a.dot(2,-1)]);
     }else{
       cue(18,7,[a.curve(-.6,4.6,g,'exp-orbit-loop')]);cue(25,6,[a.dot(1,0),a.dot(4,3)]);
     }
   }else{
     const a=canvas(40,183,12,91,-1.3,3.1,-2,10);
     cue(2,5,a.axes());
     cue(7,5,[a.curve(-1.3,3.1,square)]);
     cue(12,5,[a.curve(-1.3,3.1,line,'exp-orbit-loop')]);
     if(type==='graph-solved-crossings'){
       const roots=[1-Math.sqrt(2),1+Math.sqrt(2)];
       cue(18,11,roots.map(x=>a.dot(x,line(x))));
     }
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerGraphFeaturesArt=Object.freeze({draw});
})();
