/* Draw each region and branch before revealing its label. */
(() => {
 'use strict';
 const blue='#356c84',purple='#6f5495',muted='#706968',accent='#a55c19',red='#a34154';
 const marbleOutcomes=[
   {id:'RR',count:4,from:'R',to:'R',y:17},{id:'RB',count:3,from:'R',to:'B',y:44},
   {id:'BR',count:5,from:'B',to:'R',y:78},{id:'BB',count:2,from:'B',to:'B',y:106}
 ];
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!['stats-event-preview','stats-event-overlap','stats-event-regions','stats-event-tree-start','stats-event-tree-pause','stats-event-tree-full','stats-event-summary'].includes(type))return null;
   image.setAttribute('viewBox','0 0 220 124');
   let parent=image;
   const strokes=[],fades=[];
   const fade=(n,a)=>{n.setAttribute('opacity','0');parent.append(n);fades.push([a,n]);};
   const path=(d,c,a,t,id)=>{
     const n=svg('path',{d,class:'exp-scale-axis','data-event-ink':id});n.style.stroke=c;parent.append(n);strokes.push([a,t,trace([n])]);
   };
   const line=(q,r,c,a,t,id)=>path('M'+q.join(' ')+'L'+r.join(' '),c,a,t,id);
   const name=([x,y],v,c,a,id='',size=0)=>{
     const n=svg('text',{x,y,'data-event-label':id});
     n.style.fill=c;if(size)n.style.fontSize=size+'px';n.textContent=v;fade(n,a);return n;
   };
   const circle=(x,y,r,c,a,t,id)=>path('M'+(x+r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0a'+r+' '+r+' 0 1 0 '+(2*r)+' 0',c,a,t,id);
   const venn=(regions=false,compact=false)=>{
     const r=37,y=62,left=86,right=134,x=110,d=Math.sqrt(r*r-24*24);
     path('M17 14H203V112H17Z',muted,1,3,'universe');
     circle(left,y,r,blue,4,5,'A');circle(right,y,r,purple,6,5,'B');
     fade(svg('path',{d:'M'+x+' '+(y-d)+'A37 37 0 0 1 '+x+' '+(y+d)+'A37 37 0 0 1 '+x+' '+(y-d),fill:accent,'fill-opacity':.26,'data-event-region':'both'}),11);
     if(!compact){
       name([left-9,43],'A',blue,10,'event-a');name([right+9,43],'B',purple,12,'event-b');
       if(regions){
         name([110,67],'0.2',accent,16,'both');name([68,67],'0.3',blue,22,'a-only');
         name([152,67],'0.2',purple,27,'b-only');name([183,103],'0.3',muted,32,'neither');
       }else name([110,67],'Both',accent,14,'both');
     }
   };
   const fraction=(x,y,n,d,color,a,id)=>{
     name([x,y-3],String(n),color,a,id+'-n',9);name([x,y+9],String(d),color,a,id+'-d',9);
     line([x-6,y],[x+6,y],color,a,1,id+'-bar');
   };
   const tree=(full=false,compact=false)=>{
     const origin=[18,63],ends={R:[103,32],B:[103,93]},colors={R:red,B:blue};
     for(const [j,l] of ['R','B'].entries()){
       const endpoint=ends[l],c=colors[l],start=2+3*j;
       line(origin,endpoint,c,start,3,'first-'+l);
       if(!compact){
         name([105,endpoint[1]+4],l,c,start+3,'first-'+l);
         fraction(61,l==='R'?32:93,l==='R'?5:3,8,c,start+4,'first-'+l);
       }
     }
     marbleOutcomes.forEach(({id,count,from,to,y},i)=>{
       const c=colors[to], endpoint=ends[from],a=(full?10+5*i:9+1.6*i);
       line([114,endpoint[1]],[197,y],full?c:muted,a,2.4,id);
       if(!compact&&full){
         name([208,y+3],to,c,a+2.4,'end-'+id);
         const fractionY=[12,51,70,111][i];
         fraction(158,fractionY,count,7,c,a+2.5,id);
       }
     });
   };
   if(type==='stats-event-preview'||type==='stats-event-summary'){
     const lhs=svg('g',{transform:'translate(2 28) scale(.48)'}),rhs=svg('g',{transform:'translate(111 28) scale(.46)'});
     image.append(lhs,rhs);parent=lhs;venn(false,true);parent=rhs;tree(false,true);parent=image;
     name([52,109],'Venn',blue,12,'venn');name([162,109],'Tree',purple,14,'tree');
   }else if(type==='stats-event-overlap'||type==='stats-event-regions')venn(type==='stats-event-regions');
   else tree(type==='stats-event-tree-full');
   return seconds=>{
     const t=reduced()||type==='stats-event-tree-pause'||type==='stats-event-summary'?100:seconds;
     strokes.forEach(([a,d,p])=>p.draw(clamp((t-a)/d)));
     fades.forEach(([a,n])=>n.setAttribute('opacity',String(clamp(t-a))));
   };
 }
 window.ExplainerEventSetsArt=Object.freeze({draw});
})();
