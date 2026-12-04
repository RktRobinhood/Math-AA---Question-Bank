(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['euler-field','euler-worked','euler-compare'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const paint=[],blue='#36778f',green='#39795f',copper='#945424',axis='#728294';
  const node=(type,attrs)=>{const n=svg(type,attrs);image.append(n);return n;};
  const ink=(path,color,start,duration,width=1.8)=>{
   const n=node('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=width;
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const text=(x,y,label,color,start)=>{
   const n=node('text',{x,y,'text-anchor':'middle'});n.textContent=label;n.style.fill=color;n.style.fontSize='12px';
   paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const compare=kind==='euler-compare',minY=compare?2:.72,maxY=compare?2.75:2.05,maxX=compare?.31:.62;
  const sx=196/maxX,sy=82/(maxY-minY),X=x=>42+sx*x,Y=y=>103-sy*(y-minY),point=(x,y)=>[X(x),Y(y)];
  const steps=compare?[[0,2],[.1,2.2],[.2,2.42],[.3,2.662]]:[[0,1],[.2,1.2],[.4,1.48]];
  const end=compare?.3:.52,f=compare?(x=>2*Math.exp(x)):(x=>2*Math.exp(x)-x-1);
  // Screen tangent directions account for the two different axis scales.
  if(!compare){
   for(let i=0;i<8;i++)for(let j=0;j<7;j++){
    const x=i*.076,y=.83+j*.171, slope=(x+y)*sy/sx, dx=6/Math.hypot(1,slope),dy=dx*slope;
    const [u,v]=point(x,y);
    ink(path([[u-dx,v+dy],[u+dx,v-dy]]),axis,1+i*.36+j*.12,3,1);
   }
  }
  ink('M42 110V12M42 103H255M250 100L255 103L250 106',axis,0,3,1.2);
  const sol=Array.from({length:65},(_,i)=>{const x=end*i/64;return point(x,f(x));});
  ink(path(sol),green,6,9,2);
  for(let i=1;i<steps.length;i++){
   const start=15+i*2.35;ink(path(steps.slice(i-1,i+1).map(p=>point(...p))),copper,start,2,2.2);
   const [cx,cy]=point(...steps[i]);const d=node('circle',{cx,cy,r:3,fill:copper});
   paint.push(t=>d.setAttribute('opacity',clamp(t-start-2)));
  }
  if(compare){
   ink(path([point(.3,2.662),point(.3,f(.3))]),blue,25,2,2);
   text(30,Y(2)+4,'2',axis,5);
  }
  text(258,118,'x',axis,4);
  if(kind!=='euler-field'){
   text(X(steps.at(-1)[0]),120,String(steps.at(-1)[0]),axis,16);
   text(205,16,'solution',green,14);
   text(165,87,'Euler steps',copper,21);
  }
  return t=>paint.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerEulerArt=Object.freeze({draw});
})();
