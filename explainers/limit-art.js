(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['limit-three-quotients','limit-growth'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const paint=[],blue='#36778f',green='#39795f',copper='#945424',axis='#728294';
  const d=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const ink=(path,color,start,duration)=>{
   const n=svg('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.8;image.append(n);
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const label=(x,y,s,color,start,size=16)=>{
   const n=svg('text',{x,y,'text-anchor':'middle'});n.style.fill=color;n.style.fontSize=size+'px';n.textContent=s;
   image.append(n);paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  if(kind==='limit-three-quotients'){
   [47,140,233].forEach((x,i)=>{
    const start=1.5+2*i;
    ink('M'+(x-22)+' 44H'+(x+22),blue,start,2);
    label(x,33,['x','x²','2x'][i],blue,start+2,18);
    label(x,64,'x',blue,start+3,18);
    ink('M'+x+' 73V88M'+(x-4)+' 84L'+x+' 88L'+(x+4)+' 84',copper,9+3*i,2);
    label(x,113,['1','0','2'][i],green,13+3*i,21);
   });
  }else{
   const X=x=>17+x*42,Y=y=>103-y*16;
   ink('M26 103H262M257 99L262 103L257 107M59 114V10',axis,0,4);
   const plot=f=>d(Array.from({length:51},(_,i)=>{const x=1+4.55*i/50;return [X(x),Y(f(x))];}));
   ink(plot(x=>x),green,4,5);ink(plot(Math.log),blue,7.5,6);
   label(215,20,'y = x',green,11,13);label(220,88,'y = ln x',blue,14,13);
   [2,3,4,5].forEach((x,i)=>ink(d([[X(x),Y(Math.log(x))],[X(x),Y(x)]]),copper,11+i*1.35,1.8));
  }
  return t=>paint.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerLimitArt=Object.freeze({draw});
})();
