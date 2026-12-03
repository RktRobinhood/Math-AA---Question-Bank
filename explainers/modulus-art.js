/* Function transformations and inequality regions drawn from the actual functions. */
(() => {
 'use strict';
 const types=['modulus-hook','modulus-four','modulus-four-quick','modulus-compare','modulus-axes','modulus-reciprocal'];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const queue=[];
  const blue='#356c84',amber='#a55c19';
  const add=(name,attrs)=>{const a=svg(name,attrs);image.append(a);return a;};
  const ink=(d,color)=>{const p=add('path',{d,class:'exp-scale-axis',fill:'none'});if(color)p.style.stroke=color;return p;};
  const cue=(at,len,paths)=>queue.push([at,len,trace(paths)]);
  const grid=(left,top,width,height,xl,xr,yb,yt)=>{
   const X=x=>left+width*(x-xl)/(xr-xl),Y=y=>top+height*(yt-y)/(yt-yb);
   const p=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
   const line=(x,y,a,b,color)=>ink('M'+p(x,y)+'L'+p(a,b),color);
   const axes=()=>[line(xl,0,xr,0),line(0,yb,0,yt)];
   const curve=(a,b,f,color)=>{
    const points=Array.from({length:121},(_,i)=>a+(b-a)*i/120)
     .map(x=>[x,f(x)]).filter(([,y])=>y>=yb&&y<=yt).map(([x,y])=>p(x,y));
    return ink('M'+points.join('L'),color);
   };
   const dashed=(x,y,a,b)=>ink(Array.from({length:13},(_,i)=>{
    const from=i/13,to=(i+.53)/13;
    return 'M'+p(x+(a-x)*from,y+(b-y)*from)+'L'+p(x+(a-x)*to,y+(b-y)*to);
   }).join(''),amber);
   const dot=(x,y)=>{
    const px=X(x),py=Y(y);return ink('M'+(px-2.2)+' '+py+'a2.2 2.2 0 1 1 4.4 0a2.2 2.2 0 1 1-4.4 0',amber);
   };
   return {axes,curve,dashed,dot,p};
  };
  const f=x=>x-2;
  let fills=[];
  if(type==='modulus-hook'){
   const cells=[6,78,150].map(left=>grid(left,12,65,99,-4,4,-6,6));
   cue(0,4,cells.flatMap(g=>g.axes()));
   cue(4,5,[cells[0].curve(-4,4,f,amber)]);
   cue(9,7,[cells[1].curve(-4,2,x=>Math.abs(f(x)),blue),cells[1].curve(2,4,f,amber)]);
   cue(16,7,[cells[2].curve(0,4,f,amber),cells[2].curve(-4,0,x=>f(Math.abs(x)),blue)]);
  }else if(type.startsWith('modulus-four')){
   const grids=[grid(14,3,88,52,-4,5,-4,6),grid(118,3,88,52,-4,5,-4,6),
    grid(14,69,88,50,-4,5,-3,3),grid(118,69,88,50,-3,5,-1,10)];
   cue(0,4,grids.flatMap(g=>g.axes()));
   cue(4,6,[grids[0].curve(-4,2,x=>Math.abs(f(x)),blue),grids[0].curve(2,5,f,amber)]);
   cue(10,6,[grids[1].curve(0,5,f,amber),grids[1].curve(-4,0,x=>f(Math.abs(x)),blue)]);
   cue(16,8,[grids[2].dashed(2,-3,2,3),grids[2].curve(-4,1.98,x=>1/f(x),blue),grids[2].curve(2.02,5,x=>1/f(x),blue)]);
   cue(24,7,[grids[3].curve(-3,2,x=>f(x)**2,blue),grids[3].curve(2,5,x=>f(x)**2,blue)]);
  }else if(type==='modulus-compare'){
   const g=grid(11,7,198,103,-3,8,-.4,12),a=x=>Math.abs(2*x-5),b=x=>Math.abs(x+1);
   for(const [lo,hi] of [[-3,4/3],[6,8]]){
    const xs=Array.from({length:48},(_,i)=>lo+i*(hi-lo)/47);
    fills.push(add('path',{d:'M'+xs.map(x=>g.p(x,a(x))).concat(xs.slice().reverse().map(x=>g.p(x,b(x)))).join('L')+'Z',fill:blue,'data-inequality-region':lo<0?'left':'right'}));
   }
   cue(0,4,g.axes());
   cue(4,7,[g.curve(-3,2.5,a,blue),g.curve(2.5,8,a,blue)]);
   cue(11,7,[g.curve(-3,-1,b,amber),g.curve(-1,8,b,amber)]);
   cue(18,6,[g.dot(4/3,7/3),g.dot(6,7)]);
  }else{
   const g=grid(17,10,186,101,-6,6,-1.7,1.3),r=x=>1/(x*x-4);
   cue(0,5,g.axes());
   if(type==='modulus-reciprocal'){
    cue(5,7,[g.dashed(-2,-1.7,-2,1.3),g.dashed(2,-1.7,2,1.3),g.dashed(-6,0,6,0)]);
    cue(12,18,[g.curve(-6,-2.015,r,blue),g.curve(-1.985,1.985,r,blue),g.curve(2.015,6,r,blue),g.dot(0,-.25)]);
   }
  }
  const progress=(t,start,len)=>reduced()?1:clamp((t-start)/len);
  return t=>{
   const rate=type==='modulus-four-quick'?2.6:1;
   queue.forEach(([at,len,ink])=>ink.draw(progress(t*rate,at,len)));
   fills.forEach(p=>p.setAttribute('opacity',String(.18*progress(t,18,6))));
  };
 }
 window.ExplainerModulusArt=Object.freeze({draw});
})();
