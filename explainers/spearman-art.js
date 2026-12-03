(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['hook','curve','worked','tied'].some(n=>type==='stats-ranks-'+n))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const strokes=[],fades=[];
  const path=(p,q,c,at,d,id)=>{
   const n=svg('path',{d:'M'+p.join(' ')+'L'+q.join(' '),class:'exp-scale-axis','data-rank-ink':id});
   n.style.stroke=c;image.append(n);strokes.push([at,d,trace([n])]);
  };
  const show=(n,at)=>{image.append(n);fades.push([at,n]);return n;};
  const text=(x,y,label,c,at)=>{
   const n=svg('text',{x,y,opacity:0});n.textContent=label;n.style.fill=c;show(n,at);
  };
  const connect=(a,b,[left,right],t,id,titles)=>{
   const last=Math.max(...a,...b), pos=r=>38+(r-1)*65/(last-1);
   const cx=[left,right];
   titles.forEach((v,i)=>text(cx[i],22,v,muted,t));
   [a,b].forEach((list,col)=>[...new Set(list)].sort((u,v)=>u-v).forEach(rank=>text(cx[col],pos(rank)+3,String(rank),muted,t+2)));
   a.forEach((rank,i)=>{
    const coupled=b[i],c=rank===coupled?blue:(id==='tied'?purple:accent);
    path([left+12,pos(rank)],[right-12,pos(coupled)],c,t+4+1.6*i,2,id+'-'+(i+1));
   });
  };
  if(type==='stats-ranks-hook'){
   connect([1,2,3,4,5],[1,2,3,4,5],[15,77],1,'agreement',['A','B']);
   connect([1,2,3,4,5],[3,5,1,4,2],[141,205],7,'mixed',['A','C']);
  }else if(type==='stats-ranks-worked'){
   connect([1,2,3,4,5],[2,1,3,5,4],[46,174],4,'worked',['x rank','y rank']);
  }else if(type==='stats-ranks-tied'){
   connect([1,2.5,2.5,4],[4,3,2,1],[46,174],4,'tied',['x rank','y rank']);
  }else{
   const points=[[26,96],[62,91],[98,80],[133,62],[169,39],[204,13]];
   path([20,104],[208,104],muted,1,3,'x-axis');path([20,104],[20,12],muted,1,3,'y-axis');
   points.forEach(([cx,cy],i)=>show(svg('circle',{cx,cy,r:3.1,fill:blue,opacity:0,'data-rank-point':String(i+1)}),4+1.3*i));
   path(points[0],points.at(-1),muted,11,5,'linear-comparison');
   for(let i=1;i<points.length;i++)path(points[i-1],points[i],blue,12+1.35*i,2,'monotonic-'+i);
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerSpearmanArt=Object.freeze({draw});
})();
