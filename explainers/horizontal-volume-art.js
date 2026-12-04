(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['hvolume-c29-washer','hvolume-c29-disk'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 150');
  const steel='#728294',teal='#167080',copper='#974624',items=[],washer=kind==='hvolume-c29-washer';
  const X=140,Y=u=>125-89*u,R=u=>washer?72:72*Math.sqrt(u),r=u=>washer?72*(1+4*u*u)/5:0;
  const contour=(rad,s)=>Array.from({length:51},(_,i)=>[X+s*rad(i/50),Y(i/50)]);
  const path=p=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const n=(tag,attrs)=>{const a=svg(tag,attrs);image.append(a);return a;};
  const ink=(pts,c,start,span)=>{
   const a=n('path',{d:path(pts),class:'exp-scale-axis'});a.style.stroke=c;a.style.strokeWidth=1.6;
   const p=trace([a]);items.push(t=>p.draw(clamp((t-start)/span)));
  };
  ink([[X,137],[X,16],[X-4,21],[X,16],[X+4,21]],steel,0,3);
  ink(contour(R,1),teal,1,7);ink(contour(R,-1),teal,12,7);
  if(washer){ink(contour(r,1),copper,3,7);ink(contour(r,-1),copper,13,7);}
  const yLabel=n('text',{x:X+11,y:21});yLabel.textContent='y';yLabel.style.fill=steel;yLabel.style.fontSize='12px';
  const ell=n('path',{fill:teal,'fill-rule':'evenodd',stroke:teal,'stroke-width':'1.4'}),ray=n('path',{stroke:copper,'stroke-width':'2.2'});
  const p=(u,r,a)=>[X+r*Math.cos(a),Y(u)+r*.26*Math.sin(a)];
  items.push(t=>{
   const u=.23+.46*clamp((t-5)/10),angle=2*Math.PI*clamp((t-11)/9);
   const arc=rad=>path(Array.from({length:61},(_,i)=>p(u,rad,angle*i/60)));
   ray.setAttribute('d',path([p(u,r(u),angle),p(u,R(u),angle)]));ray.setAttribute('opacity',clamp(t-5));
   ell.setAttribute('d',arc(R(u))+'Z'+(washer?arc(r(u))+'Z':''));
   ell.setAttribute('fill-opacity',.24*clamp(t-11));ell.setAttribute('opacity',clamp(t-11));
  });
  return t=>items.forEach(f=>f(reduced()?100:t));
 }
 window.ExplainerHorizontalVolumeC29=Object.freeze({draw});
})();
