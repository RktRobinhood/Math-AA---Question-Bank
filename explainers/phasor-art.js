/* Draw same-frequency traces and their exact real/imaginary vector counterparts. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['phasor-waves','phasor-triangle','phasor-resultant','phasor-attempt-junction','phasor-second-quadrant'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const ox=108,oy=63,U=9;
   const toScreen=([a,b])=>[ox+a*U,oy-b*U];
   const p=(a)=>toScreen(a).join(' ');
   const strokes=(shaft,head,cls)=>[add(shaft,cls),add(head,cls)];
   const arrow=(start,end,cls)=>{
     const [a,b]=toScreen(start),[c,d]=toScreen(end),L=Math.hypot(c-a,d-b),u=(c-a)/L,v=(d-b)/L;
     return strokes('M'+a+' '+b+'L'+c+' '+d,'M'+(c-5*u+3*v)+' '+(d-5*v-3*u)+'L'+c+' '+d+'l'+(-5*u-3*v)+' '+(-5*v+3*u),cls);
   };
   const strong=path=>{path.style.strokeWidth='2.2';return path;};
   if(type==='phasor-waves'){
     cue(1,3,[add('M23 53h114','exp-orbit-loop')]);
     const wave=(a,b)=>'M'+Array.from({length:64},(_,i)=>{
       const t=i*Math.PI/21,y=53-(a*Math.cos(t)-b*Math.sin(t))*4.2;
       return (25+i*1.72).toFixed(2)+' '+y.toFixed(2);
     }).join('L');
     cue(4,5,[add(wave(3,4))]);cue(9,5,[add(wave(2,-1),'exp-orbit-loop')]);
     cue(14,7,[...strokes('M148 53h61','M204 50l5 3-5 3','exp-orbit-loop'),add('M162 85V16','exp-orbit-loop'),
       ...[...strokes('M162 53l24-32','M180 23l6-2 0 7'),...strokes('M162 53l16 8','M175 55l3 6-6 1')].map(strong)]);
   }else{
     cue(1,6,[...strokes('M37 63H184','M179 60l5 3-5 3','exp-orbit-loop'),...strokes('M108 90V8','M105 13l3-5 3 5','exp-orbit-loop')]);
     if(type==='phasor-triangle'){
       cue(7,7,arrow([0,0],[4,3]));
       cue(14,9,[add('M'+p([0,0])+'L'+p([4,0])+'L'+p([4,3]),'exp-orbit-loop')]);
     }else{
       const isExample=type==='phasor-resultant';
       const a=isExample?[3,4]:[1,2],b=isExample?[2,-1]:[-4,1],c=[a[0]+b[0],a[1]+b[1]];
       cue(7,5,arrow([0,0],a));cue(12,4,arrow([0,0],b,'exp-orbit-loop'));
       if(type!=='phasor-attempt-junction'){
         cue(17,7,[add('M'+p(a)+'L'+p(c)+'L'+p(b),'exp-orbit-loop')]);
         cue(24,7,arrow([0,0],c).map(strong));
       }
     }
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerPhasorArt=Object.freeze({draw});
})();
