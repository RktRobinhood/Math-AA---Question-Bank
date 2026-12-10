(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['hook','worked','three','pause','reveal'].some(key=>type==='stats-bayes-'+key))return null;
  const muted='#706968',blue='#356c84',purple='#6f5495',accent='#995c19';
  const compact=type.endsWith('pause');
  image.setAttribute('viewBox',compact?'0 0 220 107':'0 0 220 124');
  const fades=[],strokes=[];
  const path=(p,q,c,a,t,id)=>{
   const n=svg('path',{d:'M'+p.join(' ')+'L'+q.join(' '),class:'exp-scale-axis','data-bayes-path':id});
   n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
  };
  const show=(n,a)=>{n.setAttribute('opacity','0');image.append(n);fades.push([a,n]);};
  const text=(x,y,s,color,t,id)=>{
   const n=svg('text',{x,y,'data-bayes-label':id});n.style.fill=color;n.textContent=s;show(n,t);
  };
  if(type.endsWith('hook')){
   const start=25,w=170,p=w*98/494;
   show(svg('rect',{x:start,y:53,width:p,height:20,rx:2,fill:accent,'data-bayes-count':98}),5);
   show(svg('rect',{x:start+p,y:53,width:w-p,height:20,rx:2,fill:blue,'data-bayes-count':396}),10);
   text(start+p/2,44,'98',accent,9,'true-flags');
   text(start+p+(w-p)/2,44,'396',blue,14,'false-flags');
   text(110,95,'494 flagged parts',muted,17,'given-total');
  }else if(type.endsWith('worked')){
   const root=[21,62],a=[80,33],b=[80,91];
   path(root,a,accent,2,4,'faulty');path(root,b,blue,4,4,'good');
   text(20,77,'10,000',muted,7,'all');text(79,24,'100 faulty',accent,9,'faulty-count');text(78,105,'9,900 good',blue,11,'good-count');
   [[a,[153,16],accent,'98 flagged',98],[a,[153,48],muted,'2 clear',2],
    [b,[153,76],accent,'396 flagged',396],[b,[153,109],muted,'9,504 clear',9504]].forEach(([from,to,c,v,id],i)=>{
    path(from,to,c,13+4*i,4,'leaf-'+id);text(184,to[1]+4,v,c,16+4*i,'leaf-'+id);
   });
  }else{
   const root=[12,51],rev=type.endsWith('reveal');
   const nodes=[['A','50%','2%',17,'0.010'],['B','30%','5%',52,'0.015'],['C','20%','10%',87,'0.020']];
   nodes.forEach(([key,share,rate,y,joint],i)=>{
    const at=2+i*2.7,c=key==='B'?purple:blue;
    path(root,[75,y],c,at,3,'source-'+key);
    text(90,y+4,key+' '+share,c,at+3,'source-'+key);
    path([112,y],[164,y],c,at+4,2.5,'defect-'+key);
    text(139,y-5,rate,c,at+5,'rate-'+key);
    text(185,y+4,rev?joint:'D',rev&&key==='B'?accent:c,rev?15+i*2:at+6,rev?'joint-'+key:'defective-'+key);
   });
   if(rev)text(113,112,'All three: 0.045',muted,23,'given-total');
  }
  return seconds=>{
   const t=reduced()||compact?100:seconds;
   strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerBayesArt=Object.freeze({draw});
})();
