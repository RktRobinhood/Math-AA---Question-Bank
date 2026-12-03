/* Pre-DP P5 diagrams. All drawings support timeline scrubbing and reduced motion. */
(() => {
 'use strict';
 const blue='#286782',plum='#6b448d',green='#27664a',ink='#554c48',amber='#a9561d',faint='#958b82';
 const prefix='prior-p5-';
 const variants=new Set(['venn-work','venn-shade','venn-try','venn-pause','venn-answer','grid',
  'tree-work','tree-complement','tree-try','tree-pause','tree-answer','bars-stem','bars-answer','scatter']);
 function draw(type,image,{svg,trace,clamp,reduced}){
   if(!type?.startsWith(prefix)||!variants.has(type.slice(prefix.length)))return null;
   const mode=type.slice(prefix.length),animations=[];
   image.setAttribute('viewBox','0 0 220 132');
   const fade=(node,at,duration=1.5,until=Infinity)=>{
     node.setAttribute('opacity','0');
     image.append(node);
     animations.push(t=>node.setAttribute('opacity',String(clamp((t-at)/duration)*clamp((until-t)/1.4))));
     return node;
   };
   const path=(d,c,at,duration=2,width=1.25)=>{
     const n=svg('path',{d,class:'exp-scale-axis'});
     n.style.stroke=c;n.style.strokeWidth=width;image.append(n);
     const pen=trace([n]);
     animations.push(t=>pen.draw(clamp((t-at)/duration)));
     return n;
   };
   const label=(x,y,value,color,at,size=10,until=Infinity)=>{
     const n=svg('text',{x,y});n.style.fill=color;n.style.fontSize=size+'px';n.textContent=value;
     return fade(n,at,1.3,until);
   };
   const tint=(d,color,at,until=Infinity)=>{
     return fade(svg('path',{d,fill:color,'fill-opacity':'.18','fill-rule':'evenodd'}),at,1.4,until);
   };
   const fraction=(x,y,n,d,color,at)=>{
     label(x,y-2,n,color,at,8.5);
     path('M'+(x-5)+' '+y+'h10',color,at,1,1);
     label(x,y+9,d,color,at,8.5);
   };
   const circle=(x,y,r)=>'M'+(x+r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0a'+r+' '+r+' 0 1 0 '+(2*r)+' 0z';
   function venn(){
     const cx=106,cy=64,r=39,dx=25,left=cx-dx,right=cx+dx;
     const dy=Math.sqrt(r*r-dx*dx),top=cy-dy,bottom=cy+dy;
     const exterior='M15 12H205V120H15Z';
     const union='M'+cx+' '+top+'A39 39 0 1 1 '+cx+' '+bottom+'A39 39 0 1 1 '+cx+' '+top+'Z';
     if(mode==='venn-shade'){
       tint(union,blue,11,22);
       tint(exterior+circle(left,cy,r),amber,22);
     }
     if(mode==='venn-answer')tint(exterior+union,amber,21);
     path(exterior,ink,0,3);
     path(circle(left,cy,r),blue,2,4);path(circle(right,cy,r),plum,4,4);
     label(26,24,'U',ink,3);label(70,49,'A',blue,6,12);label(141,49,'B',plum,7,12);
     if(mode==='venn-try'||mode==='venn-pause')return;
     const small=mode==='venn-answer';
     label(cx,70,small?'8, 10':'6, 12',green,8.5,11);
     if(mode==='venn-work')return;
     if(small){
       label(72,70,'2, 4, 6',blue,12,8.5);
       label(141,70,'7, 9',plum,16,9);
       label(170,111,'1, 3, 5',amber,22,10);
       label(65,111,'Neither',amber,23,10);
     }else{
       label(70,66,'2, 4',blue,11,9);
       label(70,79,'8, 10',blue,11.8,9);
       label(140,70,'3,9',plum,13,9.5);
       label(163,111,'1,5,7,11',ink,15,9);
       label(76,111,'Union',blue,13,9,22);
       label(73,111,'Not in A',amber,23,10);
     }
   }
   function grid(){
     label(117,12,'Second spin',blue,1,10);
     for(let i=0;i<3;i++){
       label(66+50*i,26,''+(i+1),blue,2+i*.45,10);
       label(29,52+28*i,''+(i+1),blue,2+i*.45,10);
     }
     const row=label(12,75,'First spin',ink,3,9);
     row.setAttribute('transform','rotate(-90 12 75)');
     for(let row=1;row<=3;row++){
       for(let col=1;col<=3;col++){
         const x=41+50*(col-1),y=33+28*(row-1),at=5+(row-1)*3.1+(col-1)*.92;
         const box='M'+x+' '+y+'h50v28h-50Z';
         if(row+col===4)tint(box,amber,15+(row-1)*2.1);
         path(box,faint,at,1.2,.7);
         label(x+25,y+18,'('+row+','+col+')',row+col===4?amber:ink,at+1,10);
       }
     }
   }
   function tree(){
     label(74,10,'First spin',ink,.5,9);label(157,10,'Second spin',ink,1,9);
     const nodes={R:[103,41],B:[103,91]};
     const branches=[
       {code:'RR',y:23,n:1},{code:'RB',y:58,n:2},{code:'BR',y:77,n:1},{code:'BB',y:112,n:2}
     ];
     const chosen=mode==='tree-work'?['RR','RB','BR']:mode==='tree-complement'?['BB']:mode==='tree-answer'?['RB','BR']:[];
     const review=mode==='tree-try'||mode==='tree-pause';
     for(const [i,colour] of ['R','B'].entries()){
       const [,y]=nodes[colour],c=colour==='R'?amber:blue,at=1+3*i;
       path('M17 66L94 '+y,c,at,2.4);
       label(103,y+3,colour,c,at+1.5,10);
       fraction(52,y+(i===0?-8:13),i+1,3,c,at+1);
     }
     for(const [i,{code,y,n}] of branches.entries()){
       const [,nodeY]=nodes[code[0]], c=code[1]==='R'?amber:blue, selected=chosen.includes(code);
       const line='M111 '+nodeY+'L184 '+y;
       const at=review?5+i*1.6:9+i*3;
       path(line,c,at,2.1);
       const [labelX,labelY]=[[146,18],[145,58],[169,72],[146,118]][i];
       fraction(labelX,labelY,n,3,c,at+1.3);
       if(selected)fade(svg('rect',{x:187,y:y-9,width:25,height:17,rx:4,fill:green,'fill-opacity':'.18'}),at+3.1);
       label(199,y+3,code,selected?green:ink,at+1.7,10);
     }
   }
   function bars(isAnswer=false){
     const x0=24,y0=104,right=isAnswer?207:119,max=3, unit=20;
     const values=isAnswer?[6,9,12]:[5,7,9,12,14],frequency=isAnswer?[2,3,1]:[3,1,1,2,1];
     const spacing=(right-x0)/values.length,bw=isAnswer?27:12;
     label(42,19,'Frequency',ink,1,9);
     path('M'+x0+' 32V'+y0+'H'+right,ink,1,4,1.35);
     for(let j=0;j<=max;j++){
       const y=y0-j*unit;
       path('M'+(x0-3)+' '+y+'h3',ink,3+j*1.4,1,1);
       label(x0-10,y+3,''+j,ink,4+j*1.4,8.5);
     }
     values.forEach((value,i)=>{
       const x=x0+(i+.5)*spacing,y=y0-frequency[i]*unit,at=10+i*2.7;
       fade(svg('rect',{x:x-bw/2,y,width:bw,height:y0-y,fill:blue,'fill-opacity':'.28','data-frequency':frequency[i]}),at,1.6);
       path('M'+(x-bw/2)+' '+y0+'V'+y+'h'+bw+'V'+y0,blue,at,2,1.45);
       label(x,115,String(value),blue,at+1.4,8);
     });
     label((right+x0)/2,128,'Wait (min)',ink,13,9);
     if(isAnswer)return;
     label(173,28,'Stem and leaf',plum,23,10);
     path('M149 38V96',ink,24,2,1.1);path('M132 55H207',ink,25,2,1.1);
     label(138,50,'Stem',ink,26,8);label(176,50,'Leaves',ink,26,8);
     label(141,70,'0',plum,27);label(176,70,'5 5 5 7 9',plum,29);
     label(141,89,'1',plum,31);label(166,89,'2 2 4',plum,33);
     label(173,111,'1 | 2 = 12 min',ink,36,9);
   }
   function scatter(){
     const cases=[
       ['Positive',[[1,2],[2,3],[3,3],[4,5],[5,5]],blue],
       ['Negative',[[1,5],[2,4],[3,4],[4,2],[5,2]],plum],
       ['No clear trend',[[1,3],[2,5],[3,1],[4,5],[5,3]],green]
     ];
     label(12,56,'Wait (min)',ink,1,9).setAttribute('transform','rotate(-90 12 56)');
     label(54,128,'Queue size',ink,2,9);
     cases.forEach(([heading,values,c],i)=>{
       const x0=24+i*66,y0=98,stepX=8.6,stepY=11,at=2+i*11;
       path('M'+x0+' 27V'+y0+'h53',ink,at,3,1.1);
       values.forEach(([x,y],j)=>{
         const cx=x0+x*stepX,cy=y0-y*stepY;
         fade(svg('circle',{cx,cy,r:2.4,fill:c,'data-point':x+','+y}),at+3+j*.85,.8);
       });
       if(i===0){
         path('M'+x0+' 65h17.2V98',faint,7,2,.75).setAttribute('stroke-dasharray','2 2');
         label(x0-6,68,'3',ink,8,7.5);label(x0+17.2,107,'2',ink,8,7.5);
       }
       label(x0+26,115,heading,c,at+7,8.4);
     });
   }
   if(mode.startsWith('venn-'))venn();
   else if(mode==='grid')grid();
   else if(mode.startsWith('tree-'))tree();
   else if(mode==='scatter')scatter();
   else bars(mode==='bars-answer');
   const complete={ 'venn-shade':31,'venn-answer':27,grid:26,'tree-work':31,'tree-complement':25,
     'tree-answer':26,'tree-try':13,'tree-pause':13,'bars-stem':40,'bars-answer':30,scatter:37 };
   return seconds=>{
     const t=reduced()||mode.endsWith('-pause')?(complete[mode]??18):seconds;
     animations.forEach(step=>step(t));
   };
 }
 window.ExplainerPriorP5Art=Object.freeze({draw});
})();
