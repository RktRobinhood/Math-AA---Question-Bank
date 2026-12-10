/* Plane patches are drawn in an oblique projection, with the shared locus marked last. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['three-plane-cases','three-plane-line','three-plane-none'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 104');
   const add=(d,cls='exp-scale-axis')=>{const p=svg('path',{d,class:cls});image.append(p);return p;};
   const queue=[];
   const cue=(start,duration,paths)=>queue.push([start,duration,trace(paths)]);
   const patch=(cx,cy,u,v,cls)=>{
     const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>(cx+a*u[0]+b*v[0])+' '+(cy+a*u[1]+b*v[1]));
     return add('M'+pts.join('L')+'Z',cls);
   };
   const locus=(d)=>{
     const path=add(d);path.style.strokeWidth='2.1';return path;
   };
   const hor=(x,y,n=1)=>patch(x,y,[17*n,0],[8*n,-9*n],'exp-orbit-loop');
   const vert=(x,y,n=1)=>patch(x,y,[17*n,0],[0,17*n]);
   const third=(x,y,n=1)=>patch(x,y,[8*n,-9*n],[0,17*n],'exp-orbit-loop');
   const dot=(x,y)=>locus('M'+(x+2.7)+' '+y+'a2.7 2.7 0 1 1-5.4 0a2.7 2.7 0 1 1 5.4 0');
   if(type==='three-plane-cases'){
     cue(2,5,[hor(42,52),vert(42,52),third(42,52)]);cue(7,1,[dot(42,52)]);
     cue(8,5,[hor(110,52),vert(110,52)]);cue(13,1,[locus('M90 52h40')]);
     cue(14,7,[hor(178,44),hor(178,64)]);
   }else if(type==='three-plane-line'){
     cue(4,8,[hor(110,52,1.5)]);cue(14,9,[vert(110,52,1.5)]);
     cue(25,6,[locus('M80 52h60')]);
   }else{
     cue(4,10,[hor(110,41,1.6)]);cue(15,9,[hor(110,65,1.6)]);
   }
   return sec=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((sec-at)/len)));
 }
 window.ExplainerPlanesArt=Object.freeze({draw});
})();
