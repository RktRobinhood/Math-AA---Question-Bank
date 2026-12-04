/* Time-addressable pre-DP number-sense visuals. The exact coordinates carry the mathematics. */
(() => {
 'use strict';
 function draw(type,image,{svg,trace,clamp,reduced}){

   if(/^prior-p1-surd-(square|strips|reveal)$/.test(type)){
     image.setAttribute('viewBox','0 0 220 122');
     const square=type.endsWith('square'), reveal=type.endsWith('reveal');
     const p=(s,at,len)=>reduced()?1:clamp((s-at)/len), strokes=[], marks=[];
     function path(d,at,len,accent=false){
       const n=svg('path',{d,class:'exp-scale-axis',fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
       if(accent)n.style.stroke='#a75726';image.append(n);strokes.push([trace([n]),at,len]);return n;
     }
     function label(x,y,t,at){
       const n=svg('text',{x,y,class:'exp-scale-label','text-anchor':'middle'});n.textContent=t;image.append(n);marks.push([n,at]);
     }
     const rect=(x,y,w,h,at,len)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',at,len);
     if(square){
       const x=75,y=11,u=17,s=4*u;
       rect(x,y,s,s,0,4);
       for(let j=1;j<4;j++){path('M'+(x+j*u)+' '+y+'v'+s,4+j,3);path('M'+x+' '+(y+j*u)+'h'+s,4+j,3);}
       label(83.5,23,'3',7);label(109,102,'4\u221a3',14);
       path('M75 85v5h68v-5',12,4,true);
     }else{
       const u=reveal?16:21,x=29,n=reveal?7:5,m=reveal?2:3,y=[15,49],hh=15;
       [[n,y[0]],[m,y[1]]].forEach(([k,yy],r)=>{
        rect(x,yy,k*u,hh,1+r*4,4);
        for(let j=1;j<k;j++)path('M'+(x+j*u)+' '+yy+'v'+hh,5+r*3+j*.35,2);
       });
       const unit=reveal?'\u221a2':'\u221a3';
       label(175,27,String(n)+unit,8);label(175,62,String(m)+unit,12);
       path('M'+(x+m*u)+' 78v6h'+((n-m)*u)+'v-6',15,4,true);
       label(x+(m+n)*u/2,104,String(n-m)+unit,18);
     }
     return s=>{
       for(const [t,at,len] of strokes)t.draw(p(s,at,len));
       for(const [n,at] of marks)n.style.opacity=String(p(s,at,1.3));
     };
   }
   if(type!=='prior-p1-directed'&&type!=='prior-p1-sixths')return null;
   const add=(tag,attrs,content)=>{const n=svg(tag,attrs);if(content)n.textContent=content;image.append(n);return n;};
   const path=(d,extra={})=>add('path',{d,class:'exp-scale-axis',...extra});
   const label=(x,y,s,extra={})=>add('text',{x,y,...extra},s);
   const p=(s,start,duration)=>reduced()?1:clamp((s-start)/duration);
   const show=(node,f)=>{node.style.opacity=String(f);};
   if(type==='prior-p1-directed'){
     image.setAttribute('viewBox','0 0 220 107');
     const x=v=>111+17*v,y=60, left=x(-5),right=x(3),zero=x(0);
     const axis=path('M6 60H199m-5-4 5 4-5 4');
     const ticks=[];
     for(let v=-6;v<=5;v++)ticks.push(path('M'+x(v)+' 56v8'));
     const tickLabel=[[-5,'−5'],[0,'0'],[3,'3']].map(([v,s])=>label(x(v),79,s,{class:'exp-scale-label'}));
     const arc='M'+left+' 54Q'+((left+right)/2)+' -1 '+right+' 54';
     const dart=path('M'+(right-7)+' 47l7 7-9-1',{style:'stroke:#b85023;stroke-width:1.75'});
     const travel=trace([path(arc,{style:'stroke:#b85023;stroke-width:1.75'}),dart]);
     const eight=label((left+right)/2,19,'+8',{class:'exp-scale-label'});
     const start=add('circle',{cx:left,cy:y,r:3.2,class:'exp-orbit-core'});
     const mover=add('circle',{cx:left,cy:y,r:4.2,class:'exp-orbit-electron'});
     const distance=trace([path('M'+left+' 85v5H'+zero+'v-5')]);
     const five=label((left+zero)/2,104,'5',{class:'exp-scale-label'});
     const grid=trace([axis,...ticks]);
     return s=>{
       grid.draw(p(s,.7,3.8));
       for(const n of tickLabel)show(n,p(s,3.2,1.3));
       show(start,p(s,4,0.65));show(mover,p(s,4.7,.65));
       const f=p(s,5,5.8);
       travel.draw(f);show(eight,p(s,5.8,1.6));
       mover.setAttribute('cx',String(left+(right-left)*f));
       mover.setAttribute('cy',String(y));
       distance.draw(p(s,11.2,3));show(five,p(s,13,1.6));
     };
   }
   image.setAttribute('viewBox','0 0 220 99');
   const x0=60,w=23,ys=[13,53],h=25;
   const fill=['#40798d','#c56836'];
   const fills=ys.map((y,i)=>Array.from({length:i===0?3:2},(_,j)=>add('rect',{x:x0+w*j+1,y:y+1,width:w-2,height:h-2,rx:1,fill:fill[i]})));
   const grids=ys.map(y=>{
     const lines=[path('M'+x0+' '+y+'h'+(6*w)+'v'+h+'H'+x0+'Z')];
     for(let j=1;j<6;j++)lines.push(path('M'+(x0+w*j)+' '+y+'v'+h));
     return trace(lines);
   });
   const names=ys.map((y,i)=>label(27,y+18,i===0?'1/2':'1/3',{class:'exp-scale-label'}));
   return s=>{
     grids[0].draw(p(s,.4,3.3));grids[1].draw(p(s,1.8,3));
     for(const [i,row] of fills.entries()){
       show(names[i],p(s,i===0?4.6:9.5,1.2));
       for(const [j,n] of row.entries())show(n,.68*p(s,(i===0?4.6:9.5)+j*.7,1));
     }
   };
 }
 window.ExplainerPriorP1Art=Object.freeze({draw});
})();
