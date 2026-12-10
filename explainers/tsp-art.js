/* Each path uses the same weighted graph as the worked and try boards. */
(() => {
 'use strict';
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const square={A:[47,23],B:[171,23],C:[171,99],D:[47,99]};
 const weights={AB:2,AC:4,AD:6,BC:3,BD:5,CD:1};
 const positions={AB:[0,-6],AC:[-26,-11],AD:[-12,3],BC:[12,3],BD:[24,-11],CD:[0,14]};
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['tsp-hook','tsp-method','tsp-worked','tsp-try','tsp-reveal','tsp-recap'].includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const paint=[],labels=[];
  const path=(a,b,c,at,len,id,dash=false)=>{
   const p=svg('path',{d:'M'+a.join(' ')+'L'+b.join(' '),class:'exp-scale-axis','data-tsp-edge':id});
   p.style.stroke=c;p.style.strokeWidth=(c===muted?'1':'2.6');image.append(p);
   if(dash){p.style.strokeDasharray='3 4';labels.push([at,p]);}
   else paint.push([at,len,trace([p])]);
  };
  const label=(content,pos,c,at,id)=>{
   const n=svg('text',{x:pos[0],y:pos[1],opacity:0,'data-tsp-label':id});
   n.style.fill=c;n.style.paintOrder='stroke';n.style.stroke='#f7f1e6';n.style.strokeWidth='3px';n.textContent=content;image.append(n);labels.push([at,n]);
  };
  const vertices=(points,at)=>Object.entries(points).forEach(([name,[x,y]])=>{
   const n=svg('circle',{cx:x,cy:y,r:3.1,fill:blue,opacity:0});
   image.append(n);labels.push([at,n]);label(name,[x+(x<110?-11:11),y+(y<35?-8:10)],blue,at,name);
  });
  const edge=(p,id,c,at,dur,dash=false)=>path(p[id[0]],p[id[1]],c,at,dur,id,dash);
  if(['tsp-hook','tsp-method','tsp-worked'].includes(type)){
   const hook=type==='tsp-hook', worked=type==='tsp-worked';
   Object.entries(weights).forEach(([id,w],i)=>{
    edge(square,id,muted,1+i*.7,1.3);
    const [a,b]=id.split('').map(k=>square[k]),[dx,dy]=positions[id];
    label(String(w),[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy],muted,2.4+i*.7,id);
   });
   if(type==='tsp-method'){
    ['BC','CD'].forEach((id,i)=>edge(square,id,blue,23+i*3,2.6));
    ['AB','AC'].forEach((id,i)=>edge(square,id,purple,31+i*3,2.6));
    label('Delete A, then add two edges',[110,121],purple,37,'delete-a');
   }else{
    ['AB','BC','CD','DA'].forEach((id,i)=>edge(square,id,amber,(hook?7:13)+i*(hook?3.5:5),2.8));
    if(worked)label('12',[107,83],amber,31,'tour-total');
   }
   vertices(square,1);
  }else if(type!=='tsp-recap'){
   const p={A:[29,57],B:[99,18],C:[184,28],D:[181,95],E:[103,102]};
   ['BC','CD','DE'].forEach((id,i)=>edge(p,id,blue,2+i*1.6,1.4));
   const weights={AB:6,AC:8,AD:11,AE:14},offsets={AB:[-8,-2],AC:[14,-6],AD:[16,8],AE:[-7,10]};
   Object.entries(weights).forEach(([id,w],i)=>{
    edge(p,id,muted,7+i*2,1.7,true);
    const [a,b]=id.split('').map(k=>p[k]),[dx,dy]=offsets[id];
    label(String(w),[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy],muted,8+i*2,id);
   });
   if(type==='tsp-reveal'){
    edge(p,'AB',purple,16,3);edge(p,'AC',purple,20,3);
    label('43',[155,65],purple,26,'lower');
   }else label('MST: 29',[147,65],blue,8,'tree');
   vertices(p,1);
  }else{
   path([31,67],[189,67],blue,3,6,'interval');
   path([31,58],[31,76],purple,9,2,'lower-tick');
   path([189,58],[189,76],amber,11,2,'upper-tick');
   label('Lower',[31,92],purple,10,'lower');
   label('Upper',[189,92],amber,12,'upper');
   label('Optimum lies here',[110,55],blue,14,'optimum');
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [a,d,stroke] of paint)stroke.draw(clamp((t-a)/d));
   for(const [a,node] of labels)node.setAttribute('opacity',String(clamp(t-a)));
  };
 }
 window.ExplainerTspArt=Object.freeze({draw});
})();
