/* Re-project the same coordinates under rotation, stretch, and translation. */
(() => {
 'use strict';
 const types=new Set(['matrix-transform-grid','matrix-transform-grid-quick','matrix-transform-triangle','matrix-transform-point-start','matrix-transform-point-reveal']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
 const project=(x,y,s)=>([a,b])=>[x+a*s,y-b*s];
 const coords=p=>p.map(x=>+x.toFixed(5)).join(' ');
 const path=(...p)=>'M'+p.map(coords).join('L');
 const exact90=([x,y])=>[-y,x];
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],actions=[];
  const shape=(d,c,id,width)=>{
   const node=svg('path',{d,class:'exp-scale-axis',fill:'none','data-matrix-motion':id});
   node.style.stroke=c;if(width)node.style.strokeWidth=String(width);image.append(node);return node;
  };
  const write=(a,len,node)=>clips.push([a,len,trace([node])]);
  const label=(at,text,[x,y],color)=>{
   const n=svg('text',{x,y,opacity:0});n.textContent=text;n.style.fill=color;image.append(n);
   actions.push(t=>n.setAttribute('opacity',String(clamp(t-at))));
  };
  const outline=(p,c,id)=>{
   const n=shape(path(...p)+'Z',c,id,2);n.style.fill=c+'28';return n;
  };
  const move=(dot,p)=>{dot.setAttribute('cx',String(p[0]));dot.setAttribute('cy',String(p[1]));};
  const vertex=(p,c,id)=>{
   const dot=svg('circle',{fill:c,r:'4','data-matrix-point':id});image.append(dot);move(dot,p);return dot;
  };
  const grid=(p,x,y)=>{
   const [cx,cy]=p([0,0]),s=p([1,0])[0]-cx;
   const xmin=Math.max(-x,Math.ceil((8-cx)/s)),xmax=Math.min(x,Math.floor((212-cx)/s));
   const ymin=Math.max(-y,Math.ceil((cy-116)/s)),ymax=Math.min(y,Math.floor((cy-8)/s));
   for(let i=xmin;i<=xmax;i++)shape(path(p([i,ymin]),p([i,ymax])),i?'#356c8432':muted,'grid-x');
   for(let i=ymin;i<=ymax;i++)shape(path(p([xmin,i]),p([xmax,i])),i?'#356c8432':muted,'grid-y');
  };
  if(type.startsWith('matrix-transform-grid')){
   const p=project(111,62,20),quick=type.endsWith('quick'),pace=quick?.5:1;
   grid(p,4,2);
   const guides=[];
   for(let i=-2;i<=2;i++){
    guides.push([[[i,-2],[i,2]],shape('',blue+'58','moving-grid')]);
    guides.push([[[-2,i],[2,i]],shape('',blue+'58','moving-grid')]);
   }
   const arrows=[[1,0],[0,1]].map((v,i)=>[v,shape('',i?amber:blue,'basis-'+i,2.4)]);
   actions.push(t=>{
    const f=clamp((t/pace-5)/12), theta=f*Math.PI/2,to=([x,y])=>p(rot([x,y],theta));
    for(const [segment,el] of guides)el.setAttribute('d',path(...segment.map(to)));
    for(const [v,el] of arrows){
     const a=to([0,0]),b=to(v),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),x=dx/l,y=dy/l;
     el.setAttribute('d',path(a,b)+path([b[0]-6*x-3*y,b[1]-6*y+3*x],b,[b[0]-6*x+3*y,b[1]-6*y-3*x]));
    }
   });
  }else if(type==='matrix-transform-triangle'){
   const pts=[[0,0],[4,0],[0,3]],p=project(144,105,10.6);
   grid(p,10,8);
   const original=outline(pts.map(p),muted,'area-original');
   original.style.fill='none';original.style.strokeDasharray='3 3';
   const moving=outline(pts.map(p),blue,'area-image');
   actions.push(t=>{
    const f=clamp((t-8)/9),g=clamp((t-22)/10);
    const turn=f===1?exact90:v=>rot(v,f*Math.PI/2);
    const points=pts.map(turn).map(([x,y])=>[x*(1+2*g),y*(1+g)]);
    moving.setAttribute('d',path(...points.map(p))+'Z');
    moving.setAttribute('data-area',String(6*(1+2*g)*(1+g)));
   });
   label(4,'6',[170,117],muted);label(34,'36',[110,60],blue);
  }else{
   const p=project(103,78,13);
   grid(p,6,5);
   const v=[4,-1],dot=vertex(p(v),blue,'image');
   if(type.endsWith('start'))label(3,'P',p([4,-2]),blue);
   else{
    const tracePath=shape('M'+coords(p(v))+'A'+13*Math.sqrt(17)+' '+13*Math.sqrt(17)+' 0 0 0 '+coords(p([1,4])),amber,'rotate');
    write(3,10,tracePath);
    write(15,9,shape(path(p([1,4]),p([3,1])),purple,'translate',2));
    actions.push(t=>{
     const f=clamp((t-3)/10),g=clamp((t-15)/9),q=f===1?[1,4]:rot(v,f*Math.PI/2);
     move(dot,p([q[0]+2*g,q[1]-3*g]));
    });
    label(26,'(3, 1)',p([4.3,1.9]),purple);
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [at,len,clip] of clips)clip.draw(clamp((t-at)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerMatrixTransformArt=Object.freeze({draw});
})();
