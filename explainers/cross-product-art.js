/* Plane edges and the normal share the coordinates of the worked examples. */
(() => {
 'use strict';
 const types=new Set(['cross-parallelogram','cross-worked','cross-check','cross-recap']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
 const scale=(a,k)=>a.map(n=>n*k);
 const add=(a,b)=>a.map((n,i)=>n+b[i]);
 const unit=a=>scale(a,1/Math.hypot(...a));
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const coords=p=>p.map(x=>+x.toFixed(5)).join(' ');
 const path=(...p)=>'M'+p.map(coords).join('L');
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 132');
  const parallel=type==='cross-parallelogram',check=type==='cross-check',recap=type==='cross-recap';
  const u=parallel?[3,0,1]:check?[1,2,0]:[2,-1,3];
  const v=parallel?[1,2,1]:check?[0,1,3]:[1,-3,1];
  const n=cross(u,v),nAxis=unit(n),horizontal=unit(u),inPlane=unit(add(v,scale(horizontal,-dot(v,horizontal))));
  const cameraUp=add(scale(inPlane,.54),scale(nAxis,Math.sqrt(1-.54**2)));
  const mag=78/Math.hypot(...u), origin=[42,100], rotate=-.17;
  const project=a=>{
   const dx=mag*dot(a,horizontal), dy=-mag*dot(a,cameraUp);
   return [origin[0]+dx*Math.cos(rotate)-dy*Math.sin(rotate),origin[1]+dx*Math.sin(rotate)+dy*Math.cos(rotate)];
  };
  const b=project(u),c=project(v),d=project(add(u,v)),tip=project(scale(nAxis,62/mag));
  const paced=recap?.52:1, strokes=[],actions=[];
  const shape=(d,color,id)=>{
   const node=svg('path',{d,class:'exp-scale-axis',fill:'none','data-cross-part':id});
   node.style.stroke=color;image.append(node);return node;
  };
  const pen=(at,len,node)=>strokes.push([at*paced,len*paced,trace([node])]);
  const arrow=(a,b,color,at,len,id)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),x=dx/l,y=dy/l;
   const end=s=>[b[0]-7*x-s*4*y,b[1]-7*y+s*4*x];
   pen(at,len,shape(path(a,b),color,id));
   pen(at+len,.7,shape(path(end(1),b,end(-1)),color,id+'-head'));
  };
  const label=(at,text,x,y,color)=>{
   const node=svg('text',{x,y,opacity:0});node.textContent=text;node.style.fill=color;image.append(node);
   actions.push(t=>node.setAttribute('opacity',String(clamp(t-at*paced))));
  };
  const region=parallel?[origin,b,d,c]:[origin,b,c];
  const fill=svg('path',{d:path(...region)+'Z',fill:blue,opacity:0,'data-cross-part':'area'});
  image.append(fill);actions.push(t=>fill.setAttribute('opacity',String(.14*clamp((t-11*paced)/3))));
  arrow(origin,b,blue,1,4,'u');arrow(origin,c,amber,5.8,4,'v');
  if(parallel){pen(10,4,shape(path(b,d,c),muted,'far-edges'))}
  else {pen(10,3,shape(path(b,c),muted,'third-edge'))}
  arrow(origin,tip,purple,14,5,'normal');
  label(10,parallel||check?'u':'B',b[0]+10,b[1]+6,blue);
  label(10,parallel||check?'v':'C',c[0]+3,c[1]-8,amber);
  if(!parallel&&!check)label(10,'A',origin[0]-7,origin[1]+14,muted);
  label(20,'n',tip[0]-1,tip[1]-9,purple);
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [at,len,stroke] of strokes)stroke.draw(clamp((t-at)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerCrossProductArt=Object.freeze({draw});
})();
