(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!['stats-t-dots','stats-t-tails','stats-t-one-tail'].includes(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const muted='#706968',blue='#356c84',purple='#6f5495',accent='#995c19',fades=[],strokes=[];
  const path=(d,c,a,t,id)=>{
   const n=svg('path',{d,class:'exp-scale-axis','data-t-test':id});n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
  };
  const fadesIn=(n,a)=>{n.setAttribute('opacity','0');image.append(n);fades.push([a,n]);};
  const text=(x,y,s,color,t)=>{
   const n=svg('text',{x,y});n.style.fill=color;n.textContent=s;fadesIn(n,t);
  };
  if(type==='stats-t-dots'){
   const xs=x=>43+(x-60)*7.5;
   path('M39 105L201 105',muted,1,3,'shared-time-axis');
   [60,65,70,75,80].forEach(x=>text(xs(x),119,String(x),muted,3));
   text(18,44,'A',blue,3);text(18,75,'B',purple,3);
   [[65,71,72,73,79],[62,62,65,68,68]].forEach((list,j)=>{
    const seen={};const y=44+32*j,c=j?purple:blue;
    list.forEach((v,i)=>{const n=seen[v]||0;seen[v]=n+1;fadesIn(svg('circle',{cx:xs(v),cy:y-7*n,r:3.1,fill:c,'data-t-observation':v}),5+1.4*i+j);});
    const mean=list.reduce((s,n)=>s+n,0)/list.length,x=xs(mean);
    path('M'+x+' '+(y+5)+'L'+x+' '+(y+16),accent,13+j,2,'mean-'+j);
    text(x,y+24,String(mean),accent,16+j);
   });
  }else{
   const df=6.55,x=t=>112+t*22.5,y=t=>95-65*Math.pow(1+t*t/df,-(df+1)/2);
   const points=(a,b)=>Array.from({length:51},(_,i)=>{const t=a+(b-a)*i/50;return x(t)+' '+y(t);}).join('L');
   path('M13 95L210 95',muted,1,3,'tail-axis');
   path('M'+points(-4.3,4.3),blue,2,7,'t-density');
   const shade=(a,b,t,id)=>fadesIn(svg('path',{d:'M'+x(a)+' 95L'+points(a,b)+'L'+x(b)+' 95Z',fill:accent,'fill-opacity':.36,'data-t-tail':id}),t);
   shade(-4.3,-1.7,10,'left');text(112,111,'0',muted,9);
   if(type==='stats-t-tails'){shade(1.7,4.3,18,'right');text(168,72,'Both tails',accent,23);}
   else text(53,72,'Left tail',accent,14);
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerTTestArt=Object.freeze({draw});
})();
