(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['observed','expected','tail','try','pause','try-tail'].some(s=>type==='stats-chi-'+s))return null;
  image.setAttribute('viewBox',type.endsWith('pause')?'0 12 220 98':'0 0 220 124');
  const strokes=[],fades=[];
  const path=(d,c,at,duration,id)=>{
   const n=svg('path',{d,class:'exp-scale-axis','data-chi-ink':id});
   n.style.stroke=c;image.append(n);strokes.push([at,duration,trace([n])]);
  };
  const show=(n,at)=>{image.append(n);fades.push([at,n]);return n;};
  const text=(x,y,label,c,at,id)=>{
   const n=svg('text',{x,y,opacity:0,'data-chi-label':id});n.style.fill=c;n.textContent=label;show(n,at);
  };
  const worked=[[27,12,11],[13,22,15]], exercise=[[25,15,10],[15,20,15]];
  if(type.endsWith('tail')){
   const result=window.CT47.calculate(type==='stats-chi-tail'?worked:exercise);
   const p=(s)=>[19+13.8*s,96-69*Math.exp(-s/2)];
   const segment=(a,b)=>Array.from({length:51},(_,i)=>p(a+(b-a)*i/50).join(' ')).join('L');
   path('M17 96L209 96',muted,1,3,'axis');
   path('M'+segment(0,13.4),blue,2,9,'null-density');
   const [x,y]=p(result.stat);
   const area='M'+x+' 96L'+segment(result.stat,13.4)+'L'+p(13.4)[0]+' 96Z';
   show(svg('path',{d:area,fill:accent,'fill-opacity':.30,opacity:0,'data-chi-area':'right-tail','data-p':result.p}),13);
   path('M'+x+' '+y+'L'+x+' 96',accent,12,4,'observed-chi');
   text(x,112,result.stat.toFixed(2),accent,17,'cutoff');
   text(181,78,'p ≈ '+Number(result.p.toPrecision(3)),accent,20,'p');
  }else{
   const method=type==='stats-chi-expected';
   const prompting=['stats-chi-try','stats-chi-pause'].includes(type);
   const result=window.CT47.calculate(prompting?exercise:worked);
   const data=method?result.expected:result.observed;
   const cols=data[0].map((x,i)=>x+data[1][i]), rows=data.map(r=>r.reduce((s,n)=>s+n,0));
   const x=[27,73,112,151,192], ys=[25,49,73,101];
   const header=['Site','Bus','Bike','Walk','Total'];
   const entries=[['A',...data[0],rows[0]],['B',...data[1],rows[1]],['Total',...cols,rows[0]+rows[1]]];
   if(method)show(svg('rect',{x:55,y:32,width:38,height:24,rx:4,fill:blue,'fill-opacity':.17,opacity:0,'data-chi-area':'expected-cell'}),11);
   path('M14 32L207 32',muted,1,2,'header-rule');
   path('M14 83L207 83',muted,2,2,'total-rule');
   path('M168 15L168 108',muted,2,3,'total-column');
   header.forEach((v,i)=>text(x[i],ys[0],v,muted,4,'head-'+i));
   entries.forEach((row,i)=>row.forEach((v,j)=>text(x[j],ys[i+1],String(v),i===2||j===4?purple:blue,7+2.4*i,'cell-'+i+'-'+j)));
  }
  return seconds=>{
   const t=reduced()||type.endsWith('pause')?100:seconds;
   strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerChiSquareArt=Object.freeze({draw});
})();
