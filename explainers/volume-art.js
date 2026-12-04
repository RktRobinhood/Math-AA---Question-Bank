(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['volume-disk','volume-washer'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const paint=[],blue='#36778f',green='#39795f',copper='#945424',axis='#728294';
  const node=(type,attrs)=>{const n=svg(type,attrs);image.append(n);return n;};
  const ink=(path,color,start,duration)=>{
   const n=node('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.8;
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const text=(x,y,label,color,start)=>{
   const n=node('text',{x,y,'text-anchor':'middle'});n.textContent=label;n.style.fill=color;n.style.fontSize='12px';
   paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const washer=kind==='volume-washer',X=u=>38+194*u,y=63;
  const radius=u=>washer?23+21*u:44*Math.sqrt(u),inner=u=>washer?12+5*u:0;
  const sample=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n));
  const edge=(sign,radiusFn=radius)=>path(sample(0,1,55,u=>[X(u),y+sign*radiusFn(u)]));
  const project=(u,r,a)=>[X(u)+r*.3*Math.sin(a),y-r*Math.cos(a)];
  const ellipse=(u,r,a)=>path(sample(0,a,55,j=>project(u,r,j)));
  const fill=node('path',{d:edge(-1)+path(sample(1,0,55,u=>[X(u),y-inner(u)])).replace(/^M/,'L')+'Z',fill:blue});
  paint.push(t=>fill.setAttribute('opacity',.15*clamp((t-4)/3)*(1-.74*clamp((t-12)/4))));
  ink('M25 63H266M261 59L266 63L261 67',axis,0,4);
  ink(edge(-1),blue,2,6);ink(edge(1),blue,14,6);
  if(washer){
   ink(edge(-1,inner),copper,4,5);ink(edge(1,inner),copper,15,5);
   ink(ellipse(1,inner(1),Math.PI*2),copper,19,4);
  }
  ink(ellipse(1,radius(1),Math.PI*2),blue,17,5);
  const slice=node('path',{fill:green,'fill-rule':'evenodd',stroke:green,'stroke-width':1});
  const ray=node('path',{fill:'none',stroke:copper,'stroke-width':2});
  paint.push(t=>{
   const u=.4+.23*clamp((t-17)/7),full=Math.PI*2*clamp((t-8)/9);
   const p=project(u,radius(u),full),q=project(u,inner(u),full);
   ray.setAttribute('d',path([q,p]));ray.setAttribute('opacity',clamp(t-6));
   slice.setAttribute('d',ellipse(u,radius(u),full)+'Z'+(washer?ellipse(u,inner(u),full)+'Z':''));
   slice.setAttribute('opacity',.28*clamp(t-8));
  });
  text(268,58,'x',axis,5);
  return t=>paint.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerVolumeArt=Object.freeze({draw});
})();
