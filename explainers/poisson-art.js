(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!type.startsWith('stats-poisson-'))return null;
   const scene=type.slice(14),blue='#356c84',purple='#6f5495',brown='#995c19',muted='#706968',inks=[],shows=[];
   image.setAttribute('viewBox','0 0 220 119');
   function ink(d,c,t,len){
     const n=svg('path',{d,class:'exp-scale-axis'});n.style.stroke=c;image.append(n);inks.push([t,len,trace([n])]);
   }
   function show(el,t){image.append(el);shows.push([el,t]);}
   function label(x,y,s,c,t){const n=svg('text',{x,y});n.style.fill=c;n.textContent=s;show(n,t);}
   if(scene==='tail'){
     ink('M12 91H209',muted,1,3);
     for(let k=0;k<10;k++){
       const h=window.CT42Math.pmf(4,k)*310,x=19+20*k,c=k<3?brown:blue;
       show(svg('rect',{x,y:91-h,width:13,height:h,fill:c,'fill-opacity':.72,'data-poisson-count':k}),4+k*1.1);
       label(x+6,108,String(k),muted,5+k*1.1);
     }
     ink('M18 19H68',brown,15,2);label(44,14,'Subtract',brown,17);
   }else{
     ink('M16 66H204',muted,1,3);
     [16,78,140,202].forEach((x,i)=>{
       ink('M'+x+' 57V75',blue,3+i*1.1,2);
       label(x,91,String(i*10),muted,6+i*1.1);
     });
     if(scene==='arrivals'){
       [23,45,73,91,93,106,119,135].forEach((x,i)=>show(svg('circle',{cx:x,cy:50-((i%3)*7),r:3.1,fill:i<3?blue:purple,'data-poisson-arrival':''}),9+i*1.4));
     }else{
       [47,109,171].forEach((x,i)=>label(x,47,'3.2',blue,9+i*2.4));
       ink('M19 30V23H199V30',purple,14,2);
       label(110,16,'9.6',purple,16);
     }
   }
   return seconds=>{
     const t=reduced()?100:seconds;
     inks.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     shows.forEach(([n,a])=>n.setAttribute('opacity',String(clamp(t-a))));
   };
 }
 window.ExplainerPoissonArt=Object.freeze({draw});
})();
