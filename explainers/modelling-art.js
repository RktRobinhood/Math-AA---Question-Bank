/* Draw the actual mathematical behaviour; avoid decoration at the points students read. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['model-coffee-hook','model-shape-samples','model-coffee-cooling','model-temperature-target','model-growth-target'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const canvas=(l,r,t,b,maxX,minY,maxY)=>{
     const X=x=>l+x*(r-l)/maxX,Y=y=>b-(y-minY)*(b-t)/(maxY-minY);
     const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
     const line=(x,y,u,v,cls)=>add('M'+p(x,y)+'L'+p(u,v),cls);
     const curve=(f,until=maxX,cls)=>add('M'+Array.from({length:51},(_,i)=>{const x=until*i/50;return p(x,f(x));}).join('L'),cls);
     const dot=(x,y)=>add('M'+(X(x)+2.5)+' '+Y(y)+'a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0');
     return {line,curve,dot,axis:()=>[line(0,minY,maxX,minY,'exp-orbit-loop'),line(0,minY,0,maxY,'exp-orbit-loop')]};
   };
   const T=t=>68*Math.exp(-.08*t)+22,P=t=>800*2**(t/6);
   const temperatureCross=Math.log(7/17)/(-.08),populationCross=6*Math.log(2.5)/Math.log(2);
   if(type==='model-coffee-hook'){
     const a=canvas(83,198,16,85,26,0,95);
     cue(2,5,[add('M25 47h38l-4 23H32l-7-23m37 4c18-4 15 15-1 16M28 75h39')]);
     cue(7,4,[add('M34 41c-7-7 11-11 5-18M48 40c-5-7 10-12 5-19','exp-orbit-loop')]);
     cue(8,5,[...a.axis(),a.line(0,22,26,22,'exp-orbit-loop')]);
     cue(13,4,[a.line(0,90,25,5,'exp-orbit-loop')]);
     cue(17,4,[a.curve(T)]);
   }else if(type==='model-shape-samples'){
     const plots=[
      [canvas(19,63,22,84,2,0,4),x=>.45+1.5*x],
      [canvas(71,115,22,84,2,0,4),x=>.4+2.2*(x-1)**2],
      [canvas(123,167,22,84,2,0,4),x=>2+2.7*((x-1)**3-.64*(x-1))],
      [canvas(175,213,22,84,2,0,4),x=>.55*Math.exp(.9*x)]];
     plots.forEach(([a,f],i)=>cue(2+i*6,6,[...a.axis(),a.curve(f)]));
   }else if(type==='model-growth-target'){
     const a=canvas(39,184,10,89,12,0,3500);
     cue(2,5,a.axis());cue(7,9,[a.curve(P)]);cue(16,6,[a.line(0,2000,12,2000,'exp-orbit-loop')]);
     cue(23,7,[a.line(populationCross,0,populationCross,2000,'exp-orbit-loop'),a.dot(populationCross,2000)]);
   }else{
     const a=canvas(39,184,10,89,40,20,95);
     cue(2,5,a.axis());cue(7,10,[a.curve(T)]);
     cue(17,6,[a.line(0,22,40,22,'exp-orbit-loop')]);
     if(type==='model-temperature-target'){
       cue(23,4,[a.line(0,50,40,50,'exp-orbit-loop')]);cue(27,4,[a.dot(temperatureCross,50)]);
     }else cue(24,6,[a.dot(0,90)]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerModellingArt=Object.freeze({draw});
})();
