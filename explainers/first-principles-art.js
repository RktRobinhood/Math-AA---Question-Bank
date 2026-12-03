(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(type!=='derivative-secant-limit'&&type!=='derivative-corner')return null;
  image.setAttribute('viewBox','0 0 280 140');
  const paint=[],blue='#36778f',green='#39795f',chord='#945424',axis='#728294';
  const poly=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const traced=(d,color,start,duration)=>{
   const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.9;image.append(n);
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=(color,d='')=>{const n=svg('path',{d,fill:'none'});n.style.stroke=color;n.style.strokeWidth=1.6;image.append(n);return n;};
  const text=(x,y,s,color)=>{
   const n=svg('text',{x,y,'text-anchor':'middle'});n.style.fill=color;n.style.fontSize='12px';n.textContent=s;image.append(n);return n;
  };
  const point=(color,x,y)=>{const n=svg('circle',{cx:x,cy:y,r:3,fill:color});image.append(n);return n;};
  const alpha=(node,a)=>node.setAttribute('opacity',clamp(a));
  traced('M21 110H258M253 106L258 110L253 114',axis,0,3.8);
  const xAxis=type==='derivative-corner'?139:35;
  traced('M'+xAxis+' 117V10M'+(xAxis-4)+' 15L'+xAxis+' 10L'+(xAxis+4)+' 15',axis,.6,3.5);
  if(type==='derivative-corner'){
   traced('M61 35L139 110L217 35',blue,3.3,6);
   const vertex=point(blue,139,110),left=text(76,80,'−1',chord),right=text(203,80,'+1',green);
   paint.push(t=>{alpha(vertex,t-7);alpha(left,t-12);alpha(right,t-18);});
  }else{
   const F=x=>103-.00128*(x-26)**2, a=104, f=F(a);
   traced(poly(Array.from({length:46},(_,i)=>{const x=28+226*i/45;return [x,F(x)];})),blue,3,5);
   const A=point(blue,a,f),B=point(chord,a+105,F(a+105)),S=path(chord),T=path(green),distance=path(axis);
   const label=text(154,133,'h',chord),fade=text(218,57,'tangent',green);
   const tangentSlope=-.00256*(a-26);
   const line=(m,n)=>poly([[52,f+(52-a)*m],[n,f+(n-a)*m]]);
   T.setAttribute('d',line(tangentSlope,252));
   paint.push(t=>{
    alpha(A,t-7);
    const v=clamp((t-11)/12),h=10+94*(1-v)**1.35,b=a+h,yb=F(b);
    const m=(yb-f)/h;
    S.setAttribute('d',line(m,240));B.setAttribute('cx',b);B.setAttribute('cy',yb);
    distance.setAttribute('d','M'+a+' 118H'+b+'M'+a+' 114v8M'+b+' 114v8');label.setAttribute('x',(a+b)/2);
    alpha(B,t-8);alpha(S,Math.min(t-8,25-t));alpha(distance,t-9);alpha(label,t-9);
    alpha(T,t-22);alpha(fade,t-23);
   });
  }
  return t=>paint.forEach(fn=>fn(reduced()?24:t));
 }
 window.ExplainerFirstPrinciplesArt=Object.freeze({draw});
})();
