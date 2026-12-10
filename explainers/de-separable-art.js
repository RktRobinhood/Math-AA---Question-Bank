(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['de-growth-family','de-initial-branch'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const paint=[],blue='#36778f',green='#39795f',copper='#945424',axis='#728294';
  const node=(type,attrs)=>{const n=svg(type,attrs);image.append(n);return n;};
  const ink=(path,color,start,duration)=>{
   const n=node('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.8;
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const plot=(lo,hi,fx)=>path(Array.from({length:75},(_,i)=>fx(lo+(hi-lo)*i/74)));
  const text=(x,y,label,color,start)=>{
   const n=node('text',{x,y,'text-anchor':'middle'});n.textContent=label;n.style.fill=color;n.style.fontSize='12px';
   paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const point=(x,y,color,start)=>{
   const n=node('circle',{cx:x,cy:y,r:3.3,fill:color});
   paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  if(kind==='de-growth-family'){
   const X=t=>42+14*t,Y=p=>108-.083*p;
   ink('M42 110V10M42 108H261M258 104L262 108L258 112',axis,0,4);
   [[280,axis,4],[600,blue,7],[480,green,10]].forEach(([p,c,s])=>ink(plot(0,14,t=>[X(t),Y(p*Math.exp(.035*t))]),c,s,8));
   point(X(0),Y(480),green,18);text(22,Y(480)+4,'480',green,19);
   text(256,123,'t',axis,5);text(30,15,'P',axis,5);
  }else{
   const X=x=>140+49*x,Y=y=>94-12*y;
   ink('M20 94H260M140 123V8',axis,0,4);
   for(const x of [-1,1]){
    for(let i=12;i<114;i+=8)ink('M'+X(x)+' '+i+'v4',copper,4,4);
    text(X(x),125,x<0?'−1':'1',copper,8);
   }
   const f=x=>1/(1-x*x);
   ink(plot(-2.2,-1.23,x=>[X(x),Y(f(x))]),axis,7,5);
   ink(plot(1.23,2.2,x=>[X(x),Y(f(x))]),axis,7,5);
   ink(plot(-.92,.92,x=>[X(x),Y(f(x))]),green,11,8);
   point(X(0),Y(1),blue,19);text(163,78,'(0, 1)',blue,20);
   text(263,91,'x',axis,7);
  }
  return t=>paint.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerDEArt=Object.freeze({draw});
})();
