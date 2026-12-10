(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['hook','symmetric','try','pause','reveal'].some(key=>type==='stats-density-'+key))return null;
  const linear=['try','pause','reveal'].some(key=>type.endsWith(key)),compact=type.endsWith('pause');
  image.setAttribute('viewBox',compact?'0 12 220 98':'0 0 220 124');
  const muted='#706968',blue='#356c84',purple='#6f5495',accent='#995c19',max=linear?2:3;
  const point=v=>[24+v/max*168,95-(linear?v/2:2/9*v*(3-v))*75];
  const points=(a,b)=>Array.from({length:51},(_,i)=>point(a+(b-a)*i/50).join(' ')).join('L');
  const fades=[],strokes=[];
  const path=(d,c,a,t,id)=>{
   const n=svg('path',{d,class:'exp-scale-axis','data-density-ink':id});n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
  };
  const show=(n,a)=>{n.setAttribute('opacity','0');image.append(n);fades.push([a,n]);};
  const text=(x,y,s,color,t)=>{
   const n=svg('text',{x,y});n.style.fill=color;n.textContent=s;show(n,t);
  };
  const shade=(a,b,c,t,id)=>{
   const d='M'+point(a)[0]+' 95L'+points(a,b)+'L'+point(b)[0]+' 95Z';
   show(svg('path',{d,fill:c,'fill-opacity':.25,'data-density-area':id}),t);
  };
  path('M17 95L204 95M24 96L24 15',muted,1,3,'axes');
  path('M'+points(0,max),blue,2,7,'density');
  text(24,compact?106:108,'0',muted,5);text(192,compact?106:108,String(max),muted,6);
  if(linear)text(92,30,'f(y) = y/2',blue,9);
  if(type.endsWith('hook')){shade(.95,1.9,blue,12,'interval');text(100,77,'Area',blue,15);}
  if(type.endsWith('symmetric')||type.endsWith('reveal')){
   const m=linear?Math.sqrt(2):1.5,[x,y]=point(m);
   shade(0,m,blue,10,'left-half');shade(m,max,purple,14,'right-half');
   path('M'+x+' '+y+'L'+x+' 95',accent,16,3,'median');
   text(x,108,linear?'√2':'1.5',accent,19);
  }
  return seconds=>{
   const t=reduced()||compact?100:seconds;
   strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerDensityArt=Object.freeze({draw});
})();
