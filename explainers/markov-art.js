(() => {
 'use strict';
 // Preserve the actual CT24 model before shared CT23 registers its own CTMatrix.
 const M=window.CTMatrix;
 if(M?.KIND!==24)return;
 window.ExplainerMarkovModel=M;
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith('stats-markov-'))return null;
  const blue='#356c84',purple='#6f5495',brown='#995c19',axis='#706968',inks=[],shows=[],tokens=[];
  image.setAttribute('viewBox','0 0 220 119');
  function stroke(d,c,t,len){const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);return n;}
  function show(n,t){image.append(n);shows.push([n,t]);}
  function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
  if(type==='stats-markov-flow'){
   const cup=x=>'M'+(x-10)+' 42h20l-3 15h-14z M'+(x+10)+' 44q13-2 7 8h-8';
   stroke(cup(40),blue,1,5);stroke(cup(180),purple,2,5);
   label(40,76,'Coffee',blue,7);label(180,76,'Tea',purple,7);
   const upper=stroke('M63 44Q110 18 153 38',blue,6,5);
   stroke('M144 38h9l-5-7',blue,11,2);
   const lower=stroke('M156 58Q110 84 66 64',purple,8,5);
   stroke('M75 64h-9l5 7',purple,13,2);
   for(const [path,c,a] of [[upper,blue,13],[lower,purple,16],[upper,blue,19]]){
    const dot=svg('circle',{r:3.2,fill:c,'data-markov-token':''});image.append(dot);tokens.push([dot,path,a]);
   }
  }else{
   const plotY=v=>95-v*76,x=k=>29+18*k;
   stroke('M29 14V95H211',axis,1,5);
   label(15,20,'100%',axis,6);label(17,97,'0%',axis,6);
   [0,2,4,6,8,10].forEach(k=>label(x(k),108,String(k),axis,7));
   label(195,117,'Week',axis,8);
   const target=stroke('M29 '+plotY(.6)+'H209',brown,25,5);
   target.setAttribute('stroke-dasharray','2 3');
   label(15,plotY(.6)+2,'60%',brown,30);
   for(const [initial,c] of [[1,blue],[0,purple]]){
    const points=Array.from({length:11},(_,n)=>[x(n),plotY(M.predict(M.worked.transition,[initial,1-initial],n)[0])]);
    stroke(points.map(([x0,y0],i)=>(i?'L':'M')+x0+' '+y0).join(' '),c,9,21);
    points.forEach(([cx,cy],i)=>show(svg('circle',{cx,cy,r:2.4,fill:c,'data-markov-week':i,'data-markov-start':initial}),9+2.1*i));
   }
  }
  return time=>{
   const t=reduced()?100:time;
   inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
   shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
   tokens.forEach(([dot,path,a])=>{
    const f=clamp((t-a)/4),v=path.getPointAtLength(path.getTotalLength()*f);
    dot.setAttribute('cx',v.x);dot.setAttribute('cy',v.y);dot.setAttribute('opacity',t>=a&&t<a+4?'1':'0');
   });
  };
 }
 window.ExplainerMarkovArt=Object.freeze({draw});
})();
