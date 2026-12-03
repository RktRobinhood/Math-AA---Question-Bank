(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19';
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-binomial-quiz','stats-binomial-positions','stats-binomial-train','stats-binomial-try','stats-binomial-pause','stats-binomial-tail','stats-binomial-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   const strokes=[],fades=[],train=[];let exactLabel;
   const show=(n,at)=>{n.setAttribute('opacity','0');image.append(n);fades.push([at,n]);return n;};
   const path=(d,c,a,t,id)=>{
     const n=svg('path',{d,class:'exp-scale-axis','data-binomial-ink':id});n.style.stroke=c;image.append(n);strokes.push([a,t,trace([n])]);
   };
   const line=(q,r,c,a,t,id)=>path('M'+q.join(' ')+'L'+r.join(' '),c,a,t,id);
   const name=([x,y],v,c,a,id)=>{
     const n=svg('text',{x,y,'data-binomial-label':id});n.style.fill=c;n.textContent=v;
     return show(n,a);
   };
   if(type==='stats-binomial-positions'){
     [[0,2],[0,3],[1,3]].forEach((list,j)=>{
       for(let i=0;i<4;i++){
         const correct=list.includes(i),x=54+36*i,y=27+j*34,at=2+j*4+i*.52;
         path('M'+(x-10)+' '+(y-10)+'h20v20h-20Z',correct?blue:muted,at,1.8,'choice-'+j+'-'+i);
         name([x,y+4],correct?'S':'F',correct?blue:muted,at+.9,'letter-'+j+'-'+i);
       }
     });
   }else{
     const isTrain=type==='stats-binomial-train',n=isTrain?12:10,p=isTrain?.15:.25;
     const dist=Array.from({length:n+1},(_,i)=>window.BinomialTest.mass(n,p,i,i)),max=Math.max(...dist);
     const x=i=>23+i*176/n;
     line([15,91],[211,91],muted,2,2.4,'score-axis');
     for(const [i,y] of dist.entries()){
       const top=91-Math.max(.25,y/max*70),X=x(i),a=4+.65*i;
       const c=isTrain?muted:type==='stats-binomial-tail'||type==='stats-binomial-summary'?(i?blue:muted):i===0?accent:purple;
       const bar=show(svg('rect',{x:X-5,y:top,width:10,height:91-top,fill:c,'data-binomial-bar':i,'data-binomial-mass':y}),a);
       if(isTrain)train.push([i,bar]);
       if(i%2===0||i===n)name([X,108],String(i),muted,a+.5,'score-'+i);
     }
     if(isTrain){
       exactLabel=name([44,12],'Exactly 2',accent,16,'exact');
       name([158,12],'3 or more',blue,33,'tail');
     }else{
       name([116,122],'Number correct',blue,12,'axis-title');
     }
   }
   return seconds=>{
     const t=reduced()||type.endsWith('pause')||type.endsWith('summary')?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
     if(exactLabel&&t>=32)exactLabel.setAttribute('opacity','0');
     train.forEach(([i,node])=>node.setAttribute('fill',t>=32?(i>=3?blue:muted):t>=15&&i===2?accent:muted));
   };
 }
 window.ExplainerBinomialProbabilityArt=Object.freeze({draw});
})();
