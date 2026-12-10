(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('calc-normal-'))return null;
  const wheel=type==='calc-normal-wheel',blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  if(wheel){
   stroke('M38 96H183',blue,0,5).dataset.tangentLine='horizontal';
   stroke('M110 96a32 32 0 1 1 0-64a32 32 0 1 1 0 64Z',axis,2,9);
   stroke('M110 96V64',purple,12,5).dataset.normalLine='vertical';
   stroke('M110 87h9v9',axis,19,3).dataset.normalMarker='right-angle';
   [64,96].forEach((cy,i)=>show(svg('circle',{cx:110,cy,r:3,fill:i?blue:purple}),11+i*2));
   label(172,109,'Tangent',blue,20);label(139,67,'Normal',purple,22);
  }else{
   const a=2,b=1,m=8,n=-1/m,scale=14,X=x=>111+(x-a)*scale,Y=y=>60-(y-b)*scale;
   const f=x=>x**3-4*x+1;
   const line=(k,l,r)=>'M'+X(l)+' '+Y(b+k*(l-a))+'L'+X(r)+' '+Y(b+k*(r-a));
   const points=Array.from({length:81},(_,i)=>a-2.8+i*.046).filter(x=>Y(f(x))>8&&Y(f(x))<112);
   stroke(points.map((x,i)=>(i?'L':'M')+X(x)+' '+Y(f(x))).join(' '),axis,1,7);
   show(svg('circle',{cx:X(a),cy:Y(b),r:3,fill:axis}),8);
   stroke(line(m,a-.435,a+.435),blue,8,7).dataset.tangentLine='8';
   stroke(line(n,a-5.3,a+5.3),purple,15,7).dataset.normalLine='-0.125';
   const unit=(x,y)=>{const l=Math.hypot(x,y);return [x/l,y/l]};
   const t=unit(1,-m),v=unit(1,-n),p=(u,w)=>[X(a)+10*(u*t[0]+w*v[0]),Y(b)+10*(u*t[1]+w*v[1])].join(' ');
   stroke('M'+p(1,0)+'L'+p(1,1)+'L'+p(0,1),brown,23,4).dataset.normalMarker='right-angle';
   label(135,17,'Tangent',blue,25);label(182,82,'Normal',purple,26);
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
  };
 }
 window.ExplainerNormalLinesArt=Object.freeze({draw});
})();
