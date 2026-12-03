(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(!['implicit-circle','implicit-tangent','implicit-sphere'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 128');
  const paint=[],blue='#36778f',green='#39795f',copper='#945424',axis='#728294';
  const node=(tag,a)=>{const n=svg(tag,a);image.append(n);return n;};
  const ink=(path,color,start,duration)=>{
   const n=node('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.8;
   const p=trace([n]);paint.push(t=>p.draw(clamp((t-start)/duration)));
  };
  const path=ps=>ps.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
  const label=(x,y,s,color,start,size=13)=>{
   const n=node('text',{x,y,'text-anchor':'middle'});n.style.fill=color;n.style.fontSize=size+'px';n.textContent=s;
   paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const dot=(x,y,color,start)=>{
   const n=node('circle',{cx:x,cy:y,r:3.3,fill:color});paint.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  const ellipse=(x,y,rx,ry)=>path(Array.from({length:101},(_,i)=>[x+rx*Math.cos(i*Math.PI/50),y-ry*Math.sin(i*Math.PI/50)]));
  if(kind==='implicit-sphere'){
   const cx=139,cy=65;
   ink(ellipse(cx,cy,34,34),blue,0,5);
   ink(ellipse(cx,cy,34,12),axis,5,4);
   const shell=node('circle',{cx,cy,r:34,fill:'none',stroke:green,'stroke-width':2});
   const radius=node('line',{x1:cx,y1:cy,x2:cx+34,y2:cy,stroke:copper,'stroke-width':2});
   paint.push(t=>{const r=34+15*clamp((t-9)/8);shell.setAttribute('r',r);shell.setAttribute('opacity',clamp((t-9)/2));radius.setAttribute('x2',cx+r);radius.setAttribute('opacity',clamp(t-7));});
   dot(cx,cy,copper,7);label(161,60,'r',copper,10,16);
  }else{
   const cx=140,cy=64,scale=10;
   const point=(x,y)=>[cx+x*scale,cy-y*scale];
   const drawMath=(ps,color,start,duration)=>ink(path(ps.map(p=>point(...p))),color,start,duration);
   ink('M62 64H221M140 123V6',axis,0,3);
   ink(ellipse(cx,cy,50,50),blue,3,7);
   if(kind==='implicit-circle'){
    drawMath([[3,-4],[3,4]],axis,10,3);
    dot(...point(3,4),green,12);dot(...point(3,-4),copper,15);
    label(203,24,'(3, 4)',green,14);
    label(205,109,'(3, −4)',copper,17);
   }else{
    drawMath([[0,0],[3,4]],copper,11,5);
    dot(...point(3,4),green,15);label(174,15,'(3, 4)',green,16,12);
    drawMath([[.5,5.875],[7,1]],green,17,7);
    drawMath([[2.6,4.3],[2.3,3.9],[2.7,3.6]],copper,24,3);
   }
  }
  return t=>paint.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerImplicitArt=Object.freeze({draw});
})();
