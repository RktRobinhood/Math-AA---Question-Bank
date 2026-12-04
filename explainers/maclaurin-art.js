(() => {
 'use strict';
 function draw(kind,image,{svg,trace,clamp,reduced}){
  if(kind==='maclaurin-de-initial'){
   image.setAttribute('viewBox','0 0 280 120');
   const add=(name,attrs)=>{const n=svg(name,attrs);image.append(n);return n;};
   const ink=(path,color)=>{const n=add('path',{d:path,class:'exp-scale-axis'});n.style.stroke=color;n.style.strokeWidth=1.8;return trace([n]);};
   const axes=ink('M28 103H250M140 107V14','#687b8c');
   const tangent=ink('M77 67L203 35','#235c86');
   const dot=add('circle',{cx:140,cy:51,r:4,fill:'#963c20'});
   const label=add('text',{x:147,y:67,'text-anchor':'start'});label.textContent='(0, 1)';label.style.fontSize='12px';
   return time=>{const t=reduced()?100:time;axes.draw(clamp(t/4));dot.setAttribute('opacity',clamp(t-4));label.setAttribute('opacity',clamp(t-5));tangent.draw(clamp((t-7)/7));};
  }
  if(!['maclaurin-exp','maclaurin-sin'].includes(kind))return null;
  image.setAttribute('viewBox','0 0 280 120');
  const sin=kind==='maclaurin-sin',xmin=sin?-1.65:-1.6,xmax=-xmin,ymin=sin?-2.25:-.8,ymax=sin?-ymin:5.2;
  const X=x=>25+220*(x-xmin)/(xmax-xmin),Y=y=>102-84*(y-ymin)/(ymax-ymin);
  const items=[],curve='#235c86',poly='#963c20',gray='#687b8c';
  const add=(type,attrs,parent=image)=>{const n=svg(type,attrs);parent.append(n);return n;};
  const clip=add('svg',{x:25,y:18,width:220,height:84,viewBox:'25 18 220 84',overflow:'hidden'});
  const fmt=(x,y)=>X(x).toFixed(2)+' '+Y(y).toFixed(2);
  const ink=(path,color,start,duration,parent=image,dash='')=>{
   const n=add('path',{d:typeof path==='function'?path(0):path,class:'exp-scale-axis'},parent);n.style.stroke=color;n.style.strokeWidth=1.8;
   if(dash){
    n.style.strokeDasharray=dash;
    items.push(t=>n.setAttribute('d',path(clamp((t-start)/duration))));
   }else{
    const p=trace([n]);items.push(t=>p.draw(clamp((t-start)/duration)));
   }
  };
  const path=(f,fraction=1)=>Array.from({length:1+Math.ceil(fraction*110)},(_,i)=>{const x=xmin+(xmax-xmin)*i/110;return (i?'L':'M')+fmt(x,f(x));}).join('');
  const text=(x,y,v,c,start)=>{
   const n=add('text',{x,y,'text-anchor':'start'});n.textContent=v;n.style.fill=c;n.style.fontSize='12px';
   items.push(t=>n.setAttribute('opacity',clamp(t-start)));
  };
  ink('M25 '+Y(0)+'H245M'+X(0)+' 105V16',gray,0,3);
  ink(path(sin?x=>Math.sin(2*x):Math.exp),curve,1,7,clip);
  if(sin) {
   ink(f=>path(x=>2*x-4*x**3/3+4*x**5/15,f),poly,8,7,clip,'4 3');
   text(53,114,'sin(2x)',curve,4);text(177,114,'degree 5',poly,13);
  } else {
   ink(path(()=>1),'#738859',3,4,clip);
   ink(path(x=>1+x),'#657e9c',8,6,clip);
   ink(f=>path(x=>1+x+x*x/2,f),poly,15,7,clip,'4 3');
   text(53,114,'eˣ',curve,4);text(170,114,'degree 2',poly,19);
  }
  text(X(0)+2,Y(0)+12,'0',gray,2);
  return t=>items.forEach(fn=>fn(reduced()?100:t));
 }
 window.ExplainerMaclaurinArt=Object.freeze({draw});
})();
