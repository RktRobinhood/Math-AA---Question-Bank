/* Translate the actual original points while keeping both coordinate axes fixed. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(type!=='transform-translation'&&type!=='transform-coordinate')return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   if(type==='transform-translation'){
     const axis=trace([add('M36 62H190m-5-3 5 3-5 3M110 94V10m-3 5 3-5 3 5','exp-orbit-loop')]);
     const points=Array.from({length:61},(_,i)=>{const x=-2.7+5.4*i/60;return (110+8*x).toFixed(2)+' '+(62-6*x*x).toFixed(2);});
     const path='M'+points.join('L'),reference=trace([add(path,'exp-orbit-loop')]),shown=add(path),ink=trace([shown]);
     const guide=trace([add('M107 62H78v18m-3-4 3 4 3-4','exp-orbit-loop')]);
     const a=svg('circle',{cy:62,cx:110,r:2.5,class:'exp-orbit-core'}),b=svg('circle',{cy:62,cx:110,r:2.5,class:'exp-orbit-core'});image.append(a,b);
     return sec=>{
       const skip=reduced(),f=skip?1:clamp((sec-11)/8),slide=f<.5?2*f:1,fall=f<.5?0:2*f-1;
       axis.draw(skip?1:clamp((sec-1)/5));reference.draw(skip?1:clamp((sec-6)/5));ink.draw(skip?1:clamp((sec-6)/5));
       shown.setAttribute('transform','translate('+(-32*slide)+' '+(18*fall)+')');
       b.setAttribute('cx',String(110-32*slide));b.setAttribute('cy',String(62+18*fall));
       a.style.visibility=skip||sec>=11?'visible':'hidden';b.style.visibility=skip||sec>=11?'visible':'hidden';
       guide.draw(skip?1:clamp((sec-19)/2));
     };
   }
   const X=x=>75+x*17,Y=y=>68-y*2.7;
   const p=(x,y)=>X(x)+' '+Y(y);
   const dot=(x,y)=>add('M'+(X(x)+2.5)+' '+Y(y)+'a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0');
   const x=4/3;
   const cues=[
    [2,6,trace([add('M42 68h145m-5-3 5 3-5 3M75 98V10','exp-orbit-loop')])],
    [8,6,trace([dot(4,-6)])],
    [15,8,trace([add('M'+p(4,-6)+'L'+p(x,-6)+'m4-3-4 3 4 3','exp-orbit-loop')])],
    [23,8,trace([add('M'+p(x,-6)+'L'+p(x,17)+'m-3 4 3-4 3 4','exp-orbit-loop')])],
    [31,3,trace([dot(x,17)])]
   ];
   return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerTransformArt=Object.freeze({draw});
})();
