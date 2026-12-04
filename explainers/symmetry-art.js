/* True coordinate transformations, with equal units for a visible inverse reflection. */
(() => {
 'use strict';
 const types=['symmetry-half-turn','symmetry-rational','symmetry-inverse-try','symmetry-inverse-reveal','symmetry-period','symmetry-restrict'];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const stroke=(d,color)=>{const a=svg('path',{d,class:'exp-scale-axis',fill:'none'});if(color)a.style.stroke=color;image.append(a);return a;};
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const blue='#356c84',amber='#a55c19';
  const grid=(cx,cy,scale)=>{
   const p=(x,y)=>(cx+x*scale).toFixed(2)+' '+(cy-y*scale).toFixed(2);
   const l=(x,y,a,b,color)=>stroke('M'+p(x,y)+'L'+p(a,b),color);
   const axes=(xl,xr,yb,yt)=>[l(xl,0,xr,0),l(0,yb,0,yt)];
   const curve=(a,b,f,transform,color)=>{
    const points=Array.from({length:65},(_,i)=>{const x=a+(b-a)*i/64;return p(...transform(x,f(x)));});
    return stroke('M'+points.join('L'),color);
   };
   const dot=(x,y,color)=>{
    const px=cx+x*scale,py=cy-y*scale;
    return stroke('M'+(px-2.6)+' '+py+'a2.6 2.6 0 1 1 5.2 0a2.6 2.6 0 1 1-5.2 0',color);
   };
   const dashed=(a,b)=>stroke(Array.from({length:15},(_,i)=>{
    const from=a+i*(b-a)/15,to=from+.55*(b-a)/15;return 'M'+p(from,from)+'L'+p(to,to);
   }).join(''),blue);
   return {axes,curve,dot,dashed,l};
  };
  const unchanged=(x,y)=>[x,y],mirror=(x,y)=>[-x,y],turn=(x,y)=>[-x,-y],swap=(x,y)=>[y,x];
  const h=x=>x*x*x/(x*x+1);
  if(type==='symmetry-half-turn'){
   const left=grid(52,85,11),right=grid(164,62,11),square=x=>x*x/2;
   cue(0,2,[...left.axes(-3.9,3.9,-1.7,5.6),...right.axes(-3.9,3.9,-4.1,4.1)]);
   cue(2,5,[left.curve(0,3,square,unchanged,amber),right.curve(0,3.7,h,unchanged,amber)]);
   cue(7,7,[left.curve(0,3,square,mirror,blue),right.curve(0,3.7,h,turn,blue)]);
   cue(10,4,[left.l(-2,2,2,2,blue),left.dot(-2,2,blue),left.dot(2,2,amber),right.l(-2,-h(2),2,h(2),blue),right.dot(-2,-h(2),blue),right.dot(2,h(2),amber)]);
  }else if(type==='symmetry-period'){
   const g=grid(110,64,18),K=x=>Math.cos(2*x);
   cue(0,4,g.axes(-5.4,5.4,-2,2.7));
   cue(4,8,[g.curve(-Math.PI,0,K,unchanged,blue),g.curve(0,Math.PI,K,unchanged,amber)]);
   cue(14,3,[g.dot(0,1,blue),g.dot(Math.PI,1,amber)]);
   cue(17,4,[g.l(0,1.65,Math.PI,1.65,blue),g.l(0,1.45,0,1.85,blue),g.l(Math.PI,1.45,Math.PI,1.85,blue)]);
  }else if(type==='symmetry-restrict'){
   const g=grid(73,83,15),f=x=>(x-2)*(x-2)-1;
   cue(0,4,g.axes(-1.6,6,-1.7,4.7));
   cue(4,6,[g.curve(0,2,f,unchanged,blue),g.curve(2,4,f,unchanged,blue)]);
   cue(10,4,[g.dot(1,0,blue),g.dot(3,0,amber)]);
   cue(15,6,[g.curve(2,4,f,unchanged,amber),g.dot(2,-1,amber)]);
  }else if(type==='symmetry-rational'){
   const g=grid(110,62,11);
   cue(2,4,g.axes(-8.3,8.3,-4.7,4.7));
   cue(6,8,[g.curve(0,4.7,h,unchanged,amber)]);
   cue(14,8,[g.curve(0,4.7,h,turn,blue)]);
   cue(22,4,[g.l(-3,-h(3),3,h(3),blue),g.dot(3,h(3),amber),g.dot(-3,-h(3),blue)]);
  }else{
   const g=grid(81,88,11),f=x=>(x-2)*(x-2)-1;
   cue(0,4,g.axes(-2.2,7.3,-2.05,7));
   cue(4,8,[g.curve(2,4.78,f,unchanged,amber),g.dot(2,-1,amber)]);
   cue(13,4,[g.dashed(-2,7)]);
   if(type==='symmetry-inverse-reveal')cue(18,10,[g.curve(2,4.78,f,swap,blue),g.dot(-1,2,blue)]);
  }
  return t=>queue.forEach(([at,len,ink])=>ink.draw(reduced()?1:clamp((t-at)/len)));
 }
 window.ExplainerSymmetryArt=Object.freeze({draw});
})();
