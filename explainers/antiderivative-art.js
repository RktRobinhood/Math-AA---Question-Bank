(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-integral-'))return null;
  const scene=type.slice(14),blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  const sample=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  const drawPath=(xs,X,Y)=>xs.map((x,i)=>(i?'L':'M')+X(x)+' '+Y(x)).join(' ');
  let move=()=>{};
  if(scene==='tank'){
   const water=svg('rect',{x:25,y:84,width:57,height:15,fill:blue,'fill-opacity':.38,'data-integral-water':''});
   image.append(water);stroke('M24 49V100H83V49',axis,1,7);stroke('M31 27H55V42',blue,3,7);
   const X=t=>115+22*t,Y=t=>94-14*t,r=t=>t*(4-t);
   stroke('M114 94H209M115 95V28',axis,2,7);
   label(121,23,'r (L/min)',axis,6);label(172,113,'t (min)',axis,7);
   for(const at of [0,2,4])label(X(at)-3,105,String(at),axis,8);
   const fill=svg('path',{fill:blue,'fill-opacity':.24,'data-integral-fill':''});image.append(fill);
   stroke(drawPath(sample(0,4,50),X,t=>Y(r(t))),blue,7,5);
   const cursor=svg('circle',{r:2.5,fill:purple,'data-integral-rate-point':''});show(cursor,8);
   move=s=>{
    const f=clamp((s-8)/15),t=4*f,dy=28*(6*t*t-t*t*t)/32;
    water.setAttribute('y',84-dy);water.setAttribute('height',15+dy);
    fill.setAttribute('d',drawPath(sample(0,t,32),X,v=>Y(r(v)))+'L'+X(t)+' 94Z');
    cursor.setAttribute('cx',X(t));cursor.setAttribute('cy',Y(r(t)));
   };
  }else if(scene==='family'){
   const X=t=>30+t*41,Y=v=>103-v*3.4,V=(t,c)=>2*t*t-t*t*t/3+c;
   stroke('M30 103H209M30 103V19',axis,0,4);
   label(8,21,'V (L)',axis,4);label(174,118,'t (min)',axis,4);
   for(const [i,c] of [4,8,12].entries()){
    const p=stroke(drawPath(sample(0,4,48),X,t=>Y(V(t,c))),axis,2+i*4,7);
    p.style.strokeOpacity='.52';
   }
   stroke(drawPath(sample(0,4,48),X,t=>Y(V(t,8))),blue,18,8).dataset.integralFamily='selected';
   show(svg('circle',{cx:X(3),cy:Y(17),r:3,fill:purple,'data-integral-point':'3,17'}),22);
   label(X(3)+4,Y(17)-9,'(3, 17)',purple,23);
  }else{
   const solved=scene==='area',X=x=>28+x*42,Y=y=>93-y*15,f=x=>4*x-x*x;
   const shade=svg('path',{d:drawPath(sample(0,4,50),X,x=>Y(f(x)))+'Z',fill:blue,'fill-opacity':.24,'data-integral-region':''});
   show(shade,solved?10:4);
   stroke('M16 93H208M28 94V19',axis,0,3);
   label(31,18,'r (L/min)',axis,4);label(152,112,'t (min)',axis,7);stroke(drawPath(sample(0,4,50),X,x=>Y(f(x))),blue,1,7);
   for(const x of [0,4]){
    show(svg('circle',{cx:X(x),cy:Y(0),r:2.6,fill:brown}),5);
    label(X(x),104,String(x),axis,7);
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
   move(t);
  };
 }
 window.ExplainerAntiderivativeArt=Object.freeze({draw});
})();
