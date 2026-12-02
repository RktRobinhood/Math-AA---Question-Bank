/* Same three people: distinct roles, or just a group. No decorative labels. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['seat-or-group','orders-one-group','committee-five'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const cues=[];
   const queue=(start,duration,paths)=>cues.push([start,duration,trace(paths)]);
   const glyph=(x,y,n)=>{
     if(n===0)return add('M'+(x+3)+' '+y+'a3 3 0 1 1-6 0a3 3 0 1 1 6 0');
     if(n===1)return add('M'+(x-3)+' '+(y-3)+'h6v6h-6Z');
     return add('M'+x+' '+(y-4)+'l4 7h-8Z');
   };
   const tokens=(xs,y,order)=>order.map((n,i)=>glyph(xs[i],y,n));
   const chair=(x,y)=>add('M'+(x-9)+' '+(y-5)+'v12h17v-6m-15 6v5m13-5v5','exp-orbit-loop');
   if(type==='seat-or-group'){
     queue(2,5,[34,62,90].map(x=>chair(x,50)));
     queue(7,4,tokens([34,62,90],46,[0,1,2]));
     queue(11,5,[add('M177 33a19 19 0 1 1-38 0a19 19 0 1 1 38 0','exp-orbit-loop')]);
     queue(16,5,[glyph(158,12,0),glyph(134,49,1),glyph(182,49,2)]);
   }else if(type==='orders-one-group'){
     const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
     for(const [i,row] of permutations.entries())queue(2+3*i,2.7,tokens([41,56,71],17+14*i,row));
     queue(20,7,[add('M78 14h10q5 0 5 5v65q0 5-5 5H78m21-37h28m-5-4 5 4-5 4','exp-orbit-loop')]);
     queue(27,4,[add('M141 40h45v25h-45z','exp-orbit-loop')]);
     queue(31,3,tokens([150,163,177],52,[0,1,2]));
   }else{
     queue(2,5,[34,64,94,124,154].map(x=>chair(x,68)));
     queue(8,3,Array.from({length:6},(_,i)=>glyph(40+12*i,28,1)));
     queue(11,4,Array.from({length:5},(_,i)=>glyph(128+12*i,28,0)));
   }
   return sec=>cues.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerCountingArt=Object.freeze({draw});
})();
