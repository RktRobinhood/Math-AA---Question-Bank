/* Hand-drawn polynomial axes, one continuous curve, then the three intercept marks. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   const limited=type==='cubic-limited-window', labeled=type==='cubic-expanded-window';
   if(type!=='cubic-three-roots'&&!limited&&!labeled)return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const X=limited?(x=>25+170*(x-.5)):(x=>20+49*x), Y=limited?(y=>36-28*y):(y=>52-8*y);
   const zero=Y(0);
   const axes=trace([add(limited?'M25 36H195M25 33v6M195 33v6':'M16 52H216m-4-3l4 3-4 3M20 97V7m-3 4l3-4 3 4')]);
   const path=Array.from({length:71},(_,i)=>{
     const x=limited?.5+i/70:.25+i*.05,y=(x-1)*(x-2)*(x-3);
     return (i===0?'M':'L')+X(x).toFixed(2)+' '+Y(y).toFixed(2);
   }).join('');
   const curve=trace([add(path,'exp-scale-axis')]);
   const roots=limited?[1]:[1,2,3];
   const rings=roots.map(x=>{
     const cx=X(x),cy=Y(0);
     return trace([add('M'+(cx+4)+' '+cy+'a4 4 0 1 1-8 0a4 4 0 1 1 8 0','exp-orbit-loop')]);
   });
   const cues=[[2,4,axes],[6,9,curve],...rings.map((ink,i)=>[16+3*i,2,ink])];
   const labels=(limited?[.5,1,1.5]:labeled?roots:[]).map(x=>{
     const root=roots.includes(x), t=svg('text',{x:X(x),y:zero-10,'text-anchor':'middle',fill:'currentColor','font-size':'11','data-cubic-tick':x});
     t.textContent=String(x);image.append(t);return [t,root?16+3*roots.indexOf(x):4];
   });
   return sec=>{
     cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
     for(const [t,at] of labels)t.setAttribute('opacity',String(reduced()?1:clamp(sec-at)));
   };
 }
 window.ExplainerSystemArt=Object.freeze({draw});
})();
