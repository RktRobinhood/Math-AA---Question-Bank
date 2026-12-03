/* Each dot is one member of the relevant population; changing the denominator keeps the overlap. */
(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-condition-shrink','stats-condition-compare','stats-condition-ratio','stats-condition-survey','stats-condition-survey-pause','stats-condition-survey-solve','stats-condition-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   const strokes=[],fades=[],outside=[];
   const path=(d,c,a,t,id)=>{
     const n=svg('path',{d,class:'exp-scale-axis','data-conditioned-ink':id});
     n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
   };
   const show=(n,at)=>{n.setAttribute('opacity','0');image.append(n);fades.push([at,n]);return n;};
   const name=([x,y],v,c,a,id)=>{
     const n=svg('text',{x,y,'data-conditioned-label':id});n.style.fill=c;n.textContent=v;
     return show(n,a);
   };
   const circle=(x,y,r,c,a)=>path('M'+(x+r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0a'+r+' '+r+' 0 1 0 '+(2*r)+' 0',c,a,5,'circle-'+x);
   const boxed=(x,y,w,h,c,a,id)=>path('M'+x+' '+y+'h'+w+'v'+h+'h'+(-w)+'Z',c,a,3,id);
   const diagram=type==='stats-condition-shrink'||type==='stats-condition-summary';
   if(type==='stats-condition-compare'){
     circle(37,53,21,blue,3);circle(66,53,21,purple,5);
     const mx=51.5,dy=Math.sqrt(21*21-14.5*14.5);
     show(svg('path',{d:'M'+mx+' '+(53-dy)+'A21 21 0 0 1 '+mx+' '+(53+dy)+'A21 21 0 0 1 '+mx+' '+(53-dy),fill:accent,'fill-opacity':.4}),10);
     name([51,98],'Overlap',accent,11,'compare-overlap');
     circle(140,53,19,blue,17);circle(190,53,19,purple,19);
     name([166,98],'No overlap',muted,24,'compare-exclusive');
   }else if(diagram){
     boxed(18,10,184,99,muted,1,'universe');
     circle(87,58,35,blue,3);circle(133,58,35,purple,5);
     const x=110,d=Math.sqrt(35*35-23*23);
     show(svg('path',{d:'M'+x+' '+(58-d)+'A35 35 0 0 1 '+x+' '+(58+d)+'A35 35 0 0 1 '+x+' '+(58-d),fill:accent,'fill-opacity':.4,'data-conditioned-region':'overlap'}),9);
     const a=name([65,61],'A',blue,7,'a');name([148,61],'B',purple,9,'b');
     if(type==='stats-condition-shrink'){
       const fill=svg('circle',{cx:133,cy:58,r:35,fill:purple,'fill-opacity':.11});
       image.prepend(fill);fill.setAttribute('opacity','0');fades.push([11,fill]);
       outside.push(a);name([139,114],'Now choose from B',purple,14,'given');
     }else{
       name([110,61],'Both',accent,10,'both');
       name([110,118],'Independence can include overlap',muted,18,'note');
     }
   }else{
     const survey=type.startsWith('stats-condition-survey'),solved=!survey||type.endsWith('solve');
     const c=survey?5:4,rows=10;
     const subs=[];
     for(let row=0;row<rows;row++)for(let col=0;col<10;col++){
       const inside=col<c,marked=row<(survey?4:5),x=52+col*13,y=16+row*9;
       const n=svg('circle',{cx:x,cy:y,r:2.6,fill:solved&&marked?accent:inside?purple:blue,'data-population-in':inside?'true':'false','data-population-marked':solved&&marked?'true':'false'});
       show(n,2+(row+col)*.24);
       if(!inside)subs.push(n);
     }
     boxed(45,9,13*c,89,purple,8,'given-group');
     name([44+c*6.5,114],survey?'Sport group':'Group B',purple,11,'base-label');
     if(solved){
       outside.push(...subs);
       name([168,114],survey?'20 of 50':'20 of 40',accent,17,'ratio');
     }
   }
   return seconds=>{
     const t=reduced()||type.endsWith('pause')||type.endsWith('summary')?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     const fadeOutside=type==='stats-condition-shrink'||type==='stats-condition-ratio'||type.endsWith('solve');
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a)*(fadeOutside&&outside.includes(n)?1-.8*clamp((t-11)/4):1))));
     if(type==='stats-condition-shrink'){
       const u=image.querySelector('[data-conditioned-ink=universe]');
       const a=image.querySelector('[data-conditioned-ink=circle-87]');
       if(u)u.style.opacity=String(1-.8*clamp((t-11)/4));
       if(a)a.style.opacity=String(1-.8*clamp((t-11)/4));
     }
   };
 }
 window.ExplainerConditionalArt=Object.freeze({draw});
})();
