(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-standard-hook','stats-standard-pair','stats-standard-try','stats-standard-pause','stats-standard-reveal','stats-normal-area','stats-normal-scale','stats-normal-forward','stats-normal-try','stats-normal-pause','stats-normal-reveal','stats-normal-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   const strokes=[],fades=[];
   const x=z=>110+28.6*z,y=z=>96-65*Math.exp(-z*z/2),xy=z=>[x(z),y(z)];
   const points=(a,b)=>Array.from({length:51},(_,i)=>xy(a+(b-a)*i/50).join(' ')).join('L');
   const show=(n,at)=>{n.setAttribute('opacity','0');image.append(n);fades.push([at,n]);return n;};
   const path=(d,c,a,t,id)=>{
     const n=svg('path',{d,class:'exp-scale-axis','data-normal-ink':id});n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
   };
   const line=(q,r,c,a,t,id)=>path('M'+q.join(' ')+'L'+r.join(' '),c,a,t,id);
   const name=([x,y],v,c,a,id)=>{
     const n=svg('text',{x,y,'data-normal-label':id});n.style.fill=c;n.textContent=v;
     return show(n,a);
   };
   const shade=(a,b,c,t,id)=>{
     const d='M'+x(a)+' 96L'+points(a,b)+'L'+x(b)+' 96Z';
     return show(svg('path',{d,fill:c,'fill-opacity':.28,'data-normal-area':id,'data-z-low':a,'data-z-high':b}),t);
   };
   if(type==='stats-standard-hook'){
     const row=(base,z,t,label)=>{
       const top=q=>base-31*Math.exp(-q*q/2);
       line([18,base],[202,base],muted,t,1.8,label+'-axis');
       path('M'+Array.from({length:47},(_,i)=>{const q=-3.2+i*6.4/46;return x(q)+' '+top(q);}).join('L'),blue,t+1,3,label+'-bell');
       line([x(z),top(z)],[x(z),base],accent,t+4,2,label+'-score');
       name([x(z),base+13],'70',accent,t+6,label+'-score');
       if(z)name([110,base+13],'60',muted,t+6,label+'-mean');
       name([37,base-10],label,muted,t+2,label);
     };
     row(46,0,1,'Test A');row(105,1,8,'Test B');
   }else{
    line([12,96],[208,96],muted,1,3,'axis');
    path('M'+points(-3.4,3.4),blue,2,7,'bell');
   }
   if(type==='stats-standard-hook'){
     // The two scores were drawn against separately centred scales above.
   }else if(type==='stats-standard-pair'){
     const a=window.NspireInverseNormal.quantile(.2),b=window.NspireInverseNormal.quantile(.9);
     shade(-3.4,a,blue,10,'bakery-left');shade(b,3.4,accent,20,'bakery-right');
     line(xy(a),[x(a),96],blue,11,3,'bakery-lower');
     line(xy(b),[x(b),96],accent,21,3,'bakery-upper');
     name([x(a),112],'120',blue,14,'bakery-lower');
     name([x(b),112],'162',accent,24,'bakery-upper');
     name([54,85],'20%',blue,15,'bakery-left');
     name([174,85],'10%',accent,25,'bakery-right');
   }else if(type.startsWith('stats-standard-')){
     const z=window.NspireInverseNormal.quantile(.8),reveal=type==='stats-standard-reveal';
     shade(z,3.4,accent,9,'standard-right');
     if(reveal)shade(-3.4,z,blue,15,'standard-left');
     line(xy(z),[x(z),96],accent,10,3,'standard-bound');
     name([174,76],'20%',accent,13,'standard-right');
     name([110,112],reveal?'0':'50',muted,12,'standard-centre');
     name([x(z)+9,112],reveal?'z':'60',accent,13,'standard-bound');
     if(reveal)name([79,76],'80%',blue,17,'standard-left');
   }else if(type==='stats-normal-scale'){
     const marker=(z,v,c,at)=>{
       line(xy(z),[x(z),96],c,at,4,'marker-'+z);
       name([x(z),112],v,c,at+3,'label-'+z);
     };
     marker(0,'μ',purple,9);marker(-1,'μ − σ',muted,16);marker(1,'μ + σ',muted,16);
   }else if(type==='stats-normal-area'||type==='stats-normal-forward'){
     const a=-1,b=4/3;
     shade(a,b,blue,10,'interval');
     line(xy(a),[x(a),96],accent,11,3,'left-bound');
     line(xy(b),[x(b),96],accent,13,3,'right-bound');
     if(type==='stats-normal-forward'){
       name([x(a),112],'85',accent,14,'left');
       name([110,112],'100',muted,15,'mean');
       name([x(b),112],'120',accent,16,'right');
     }else name([112,79],'Area',blue,14,'area');
   }else{
     const z=window.NspireInverseNormal.cutoff({area:.95,mean:0,sd:1});
     line(xy(z),[x(z),96],accent,10,3,'cutoff');
     shade(z,3.4,accent,10,'right-tail');
     name([182,76],'5%',accent,14,'tail');
     if(type==='stats-normal-reveal'||type.endsWith('summary')){
       shade(-3.4,z,blue,17,'left-area');
       name([106,76],'95%',blue,21,'left');
       name([x(z),112],'124.7',accent,25,'boundary');
     }else name([x(z),112],'k',accent,13,'unknown');
   }
   return seconds=>{
     const t=reduced()||type.endsWith('pause')||type.endsWith('summary')?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
   };
 }
 window.ExplainerNormalProbabilityArt=Object.freeze({draw});
})();
