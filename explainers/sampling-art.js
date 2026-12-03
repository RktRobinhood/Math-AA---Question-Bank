/* Pedagogical marks for the original sampling examples. */
(() => {
 'use strict';
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const types=new Set(['stats-sampling-door','stats-sampling-methods','stats-sampling-fences','stats-sampling-groups','stats-sampling-draws']);
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],marks=[];
  const path=(points,c,at,duration,id)=>{
   const p=svg('path',{d:points,class:'exp-scale-axis','data-stats-ink':id});
   p.style.stroke=c;image.append(p);clips.push([at,duration,trace([p])]);
  };
  const line=(a,b,c,at,duration,id)=>path('M'+a.join(' ')+'L'+b.join(' '),c,at,duration,id);
  const title=(x,y,text,c,at,id)=>{
   const n=svg('text',{x,y,opacity:0,'data-stats-label':id});
   n.textContent=text;n.style.fill=c;image.append(n);marks.push([at,n]);
  };
  const dot=(x,y,c,at,id,r=3.1)=>{
   const n=svg('circle',{cx:x,cy:y,r,fill:c,opacity:0,'data-stats-dot':id});
   image.append(n);marks.push([at,n]);
  };
  if(type==='stats-sampling-door'){
   path('M198 29H180V107H198',blue,1,7,'door');
   const points=Array.from({length:36},(_,i)=>[21+(i%6)*29,31+Math.floor(i/6)*13]);
   points.forEach(([x,y],i)=>dot(x,y,muted,2+i*.14,'population-'+i,2.4));
   const sample=[5,11,17,23,29,35,4,10,16,22];
   sample.forEach((i,j)=>dot(...points[i],amber,10+j*.68,'selected-'+i,3.8));
   title(111,118,'First 10 at the door',amber,18,'selected-count');
  }else if(type==='stats-sampling-methods'){
   const rows=[
    ['Simple random',[1,6,9,13],5],
    ['Systematic',[2,6,10,14],11],
    ['Stratified',[0,4,8,12],18],
    ['Quota',[0,1,10,11],25],
    ['Convenience',[0,1,2,3],31]
   ];
   rows.forEach(([name,picks,at],row)=>{
    const y=15+row*18;
    title(45,y+3,name,blue,at,name);
    if(row===2)for(const edge of [141,173])line([edge,y-5],[edge,y+5],muted,at+1,1,'stratum');
    for(let i=0;i<15;i++){
     const x=89+8*i;
     const c=[blue,purple,muted][i<7?0:i<11?1:2];
     dot(x,y,c,at+.4+i*.035,'row-'+row+'-'+i,1.8);
     if(picks.includes(i))dot(x,y,amber,at+1.5+picks.indexOf(i)*.45,'draw-'+row+'-'+i,3.1);
    }
   });
   title(43,114,'Discrete',blue,42,'discrete');
   for(let i=0;i<5;i++)dot(70+i*5,110,blue,44+i*.35,'counts-'+i,1.5);
   title(139,114,'Continuous',blue,44,'continuous');
   line([172,110],[209,110],blue,45,2,'ruler');
   for(let i=0;i<7;i++)line([173+i*6,110],[173+i*6,105],blue,46+i*.2,.45,'ruler-'+i);
  }else if(type==='stats-sampling-fences'){
   const x=n=>12+3.26*n,y=77;
   line([x(0),y],[x(60),y],muted,2,5,'scale');
   for(const [n,at] of [[6,17],[54,25]]){
    line([x(n),48],[x(n),90],purple,at,2,'fence-'+n);
    title(x(n),104,String(n),purple,at+1.5,'fence-'+n);
   }
   path('M'+x(24)+' 42H'+x(36)+'V66H'+x(24)+'Z',blue,5,7,'quartile-box');
   line([x(31),42],[x(31),66],blue,9,4,'median');
   title(x(24),32,'24',blue,12,'q1');
   title(x(31),32,'31',blue,12,'q2');
   title(x(36),32,'36',blue,12,'q3');
   dot(x(5),56,amber,31,'outlier-5',3.3);dot(x(55),56,amber,34,'outlier-55',3.3);
   title(x(5),40,'5',amber,32,'outlier-5');title(x(55),40,'55',amber,35,'outlier-55');
  }else{
   const solved=type==='stats-sampling-draws';
   title(56,24,'600 juniors',blue,1,'junior-pop');
   title(164,24,'400 seniors',purple,1,'senior-pop');
   const group=(n,cx,c,id)=>{
    const picks=n===12?[1,7,10,5,11,3]:[1,6,3,7];
    const row=(i)=>[cx-21+(i%4)*14,40+Math.floor(i/4)*11];
    for(let i=0;i<n;i++)dot(...row(i),c,3+i*.25,'pool-'+id+i,2.6);
    if(solved)picks.forEach((i,j)=>dot(...row(i),amber,12+j*1.1,'draw-'+id+i,3.7));
   };
   group(12,56,blue,'junior');group(8,164,purple,'senior');
   if(solved){
    title(56,94,'30 from juniors',blue,20,'junior-draw');
    title(164,94,'20 from seniors',purple,22,'senior-draw');
    title(110,115,'Randomly from each list',amber,28,'sample-count');
   }else title(110,103,'Sample size: 50',amber,11,'sample-count');
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   clips.forEach(([at,duration,pen])=>pen.draw(clamp((t-at)/duration)));
   marks.forEach(([at,node])=>node.setAttribute('opacity',String(clamp(t-at))));
  };
 }
 window.ExplainerSamplingArt=Object.freeze({draw});
})();
