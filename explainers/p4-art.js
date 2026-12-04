/* Pre-DP P4. Trace diagrams from the same measurements used on the board. */
(() => {
 'use strict';
 const blue='#345e85', ink='#30555f', gold='#9b4e17', muted='#576975';
 const prefix='prior-p4-';
 const rad=d=>d*Math.PI/180;
 const n=v=>Number(v.toFixed(3));
 const polar=(p,r,a)=>[p[0]+r*Math.cos(a),p[1]-r*Math.sin(a)];
 const plus=(p,q)=>[p[0]+q[0],p[1]+q[1]];
 const sub=(p,q)=>[p[0]-q[0],p[1]-q[1]];
 const midpoint=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
 const point=p=>p.map(n).join(' ');
 const path=(...pts)=>'M'+pts.map(point).join('L');
 const direction=(o,p)=>Math.atan2(o[1]-p[1],p[0]-o[0]);
 const views=new Set(['crossing','parallel','pentagon','semicircle','circle-worked','circle-try','circle-solve',
   'trapezoid-try','trapezoid-solve','rail-try','rail-solve','cut-pentagon','cut-worked','cut-try','cut-solve','congruent','similar','shadows','scale','crate-try','crate-solve','dimensions','polygons','disk','prism','cylinder','unit-cubes',
   'tank-try','tank-solve','pythagoras','side-names','numerator','denominator','inverse','trig-try','trig-solve']);
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!type.startsWith(prefix))return null;
  const raw=type.slice(prefix.length), still=raw.endsWith('-pause'), name=raw.replace(/-pause$/,'-try');
  if(!views.has(name))return null;
  const cues=[];
  image.setAttribute('viewBox','0 0 220 124');
  image.setAttribute('data-p4-diagram',name);
  function stroke(d,start=0,len=5,color=ink,attrs={}){
   const el=svg('path',{d,class:'exp-scale-axis',fill:'none','stroke-linecap':'round','stroke-linejoin':'round',...attrs});
   el.style.stroke=color;image.append(el);const pen=trace([el]);
   cues.push([start,len,f=>pen.draw(f)]);return el;
  }
  const line=(p,q,start,len,color,attrs)=>stroke(path(p,q),start,len,color,attrs);
  const closed=(ps,start,len,color,attrs)=>stroke(path(...ps)+'Z',start,len,color,attrs);
  const arc=(o,r,start,delta,at=6,color=gold,attrs={})=>{
   const a=polar(o,r,start),b=polar(o,r,start+delta);
   return stroke('M'+point(a)+'A'+r+' '+r+' 0 '+(Math.abs(delta)>Math.PI?'1':'0')+' '+(delta<0?'1':'0')+' '+point(b),at,3,color,attrs);
  };
  const arcAt=(p,o,q,r,at=6,color=gold)=>{
   const a=direction(o,p),b=direction(o,q),d=(b-a+3*Math.PI)%(2*Math.PI)-Math.PI;
   return arc(o,r,a,d,at,color,{'data-angle-degrees':n(Math.abs(d)*180/Math.PI)});
  };
  const circle=(o,r,start=0,color=ink)=>stroke('M'+point([o[0]+r,o[1]])+'a'+r+' '+r+' 0 1 1 '+(-2*r)+' 0a'+r+' '+r+' 0 1 1 '+(2*r)+' 0',start,5,color);
  const ellipse=(o,rx,ry,start=0)=>stroke('M'+point([o[0]+rx,o[1]])+'a'+rx+' '+ry+' 0 1 1 '+(-2*rx)+' 0a'+rx+' '+ry+' 0 1 1 '+(2*rx)+' 0',start,5,ink);
  const dot=(p,at=5)=>{const a=svg('circle',{cx:p[0],cy:p[1],r:2,fill:ink,opacity:0});image.append(a);cues.push([at,1,f=>a.setAttribute('opacity',f)]);};
  function label(msg,p,start=5,color=blue,size=11,anchor='middle'){
   const [x,y]=p, el=svg('text',{x,y,opacity:0});
   el.textContent=msg;Object.assign(el.style,{fill:color,fontSize:size+'px',textAnchor:anchor,paintOrder:'stroke',stroke:'#f7f1e6',strokeWidth:'2.3px',strokeLinejoin:'round'});
   image.append(el);cues.push([start,2,f=>el.setAttribute('opacity',f)]);return el;
  }
  function shade(ps,at,color=blue){
   const el=svg('path',{d:path(...ps)+'Z',fill:color,opacity:0});image.prepend(el);
   cues.push([at,2,f=>el.setAttribute('opacity',.15*f)]);
  }
  function square(p,o,q,start=7,r=7){
   const a=polar(o,r,direction(o,p)),b=polar(o,r,direction(o,q));
   return stroke(path(a,sub(plus(a,b),o),b),start,3,gold,{'data-right-angle':'90'});
  }
  function tick(p,q,start,count){
   const c=midpoint(p,q),a=direction(p,q);
   for(let i=0;i<count;i++){
    const m=polar(c,(i-(count-1)/2)*4,a);
    line(polar(m,4,a+Math.PI/2),polar(m,4,a-Math.PI/2),start,2,gold);
   }
  }
  function cuboid(a,w,h,d,at=0,vals=[]){
   const b=plus(a,[w,0]),c=plus(b,[0,-h]),e=plus(a,[0,-h]), v=[d,-d*.61];
   closed([a,b,c,e],at,4,ink);stroke(path(e,plus(e,v),plus(c,v),c,plus(c,v),plus(b,v),b),at+3,4,ink);
   if(vals[0])label(vals[0],plus(midpoint(a,b),[0,14]),at+6,blue,10);
   if(vals[1])label(vals[1],plus(midpoint(b,c),[7,-1]),at+8,blue,10,'start');
   if(vals[2])label(vals[2],plus(midpoint(e,plus(e,v)),[-8,-4]),at+8,blue,10);
   return [a,b,c,e];
  }
  function cylinder(o,r,h,at=0){
   const b=plus(o,[0,h]),ry=r*.24;
   ellipse(o,r,ry,at);
   line([o[0]-r,o[1]],[b[0]-r,b[1]],at+2,4);
   line([o[0]+r,o[1]],[b[0]+r,b[1]],at+2,4);
   stroke('M'+point([b[0]+r,b[1]])+'a'+r+' '+ry+' 0 0 1 '+(-2*r)+' 0',at+4,4);
   stroke('M'+point([b[0]-r,b[1]])+'a'+r+' '+ry+' 0 0 1 '+(2*r)+' 0',at+4,4,muted,{'stroke-dasharray':'3 3'});
   return b;
  }
  function right(a,base,theta,vals={},opts={}){
   const b=[a[0]+base,a[1]],c=[b[0],a[1]-base*Math.tan(rad(theta))];
   closed([a,b,c],0,6);
   square(a,b,c,5);
   if(opts.angle!==false)arcAt(b,a,c,23,6);
   if(vals.theta)label(vals.theta,plus(a,[35,-8]),8,gold,11);
   const positions=[[midpoint(a,b),[0,12]],[midpoint(b,c),[7,4]],[midpoint(c,a),[0,-9]]];
   [vals.adj,vals.opp,vals.hyp].forEach((value,i)=>{
    if(!value)return;
    const [p,d]=positions[i];
    label(value,plus(p,d),8+i,blue,i===1?10:11,i===1?'start':'middle');
   });
   if(opts.tint)line(b,c,10,3,gold);
   return [a,b,c];
  }
  if(name==='crossing'){
   const o=[107,61],theta=rad(73),a=polar(o,82,0),b=polar(o,51,theta),c=polar(o,82,Math.PI),d=polar(o,51,theta+Math.PI);
   line(c,a,0,4);line(d,b,3,4);arc(o,24,0,theta,6);arc(o,24,theta,Math.PI-theta,7,blue);arc(o,24,Math.PI,theta,9);
   label('73°',polar(o,45,theta/2),8,gold);label('107°',polar(o,47,(theta+Math.PI)/2),10);label('73°',polar(o,43,Math.PI+theta/2),12,gold);
  }else if(name==='parallel'){
   const y1=36,y2=88, o=[90,y2],a=[o[0]+(y2-y1)/Math.tan(rad(62)),y1],
    x=(y)=>o[0]+(y2-y)/Math.tan(rad(62));
   line([22,y1],[197,y1],0,4);line([22,y2],[197,y2],2,4);
   [y1,y2].forEach((y,i)=>stroke(path([170,y-4],[177,y],[170,y+4]),4+i,2,blue));
   line([x(111),111],[x(12),12],4,4);
   arc(a,15,0,rad(62),7);arc(o,16,0,rad(62),8);arc(a,15,Math.PI,rad(62),9,blue);
   label('62°',plus(a,[35,-8]),8,gold);label('62°',plus(o,[34,-8]),10,gold);label('62°',plus(a,[-32,15]),10);
   arc(a,23,Math.PI+rad(62),rad(118),11,muted);label('118°',plus(a,[18,33]),12,muted);
  }else if(name.startsWith('rail-')){
   const y1=44,y2=92,lower=[88,y2],angle=rad(68);
   const x=y=>lower[0]+(y2-y)/Math.tan(angle),upper=[x(y1),y1];
   [y1,y2].forEach((y,i)=>{
    line([23,y],[196,y],i*2,4);
    stroke(path([164,y-4],[171,y],[164,y+4]),4+i,2,blue);
   });
   line([x(112),112],[x(17),17],4,4);
   arc(lower,16,0,angle,7,gold,{'data-angle-degrees':68});
   arc(upper,21,Math.PI+angle,Math.PI-angle,9,blue,{'data-angle-degrees':112});
   label('68\u00b0',plus(lower,[34,-9]),9,gold);
   label(name==='rail-solve'?'112\u00b0':'x',plus(upper,[22,32]),12,blue);
  }else if(name.startsWith('cut-')){
   const symmetric=name==='cut-try'||name==='cut-solve',a=symmetric?45:35;
   const ps=[[56,17],[156-30*Math.tan(rad(a)),17],[156,47],[156,107],[56,107]], [p,q,r,s,t]=ps;
   closed(ps,0,6);
   if(name==='cut-pentagon'){
    [p,q,r].forEach((v,i)=>shade([t,v,ps[i+1]],6+i*2,i===1?gold:blue));
    line(t,q,5,4,blue);line(t,r,8,4,blue);
   }else{
    square(t,p,q,6);square(r,s,t,7);square(s,t,p,8);
    arcAt(p,q,r,12,8);arcAt(q,r,s,12,9,blue);
    label(symmetric?'135\u00b0':'125\u00b0',plus(q,[-2,27]),10,gold);
    label(name==='cut-solve'?'135\u00b0':'x',plus(r,[-20,10]),12,blue);
   }

  }else if(name.startsWith('trapezoid-')){
   const a=[60,80],b=[160,80],c=[130,40],d=[90,40],foot=[90,80];
   closed([a,b,c,d],0,6);
   line(d,foot,6,4,gold,{'stroke-dasharray':'3 2'});
   square(d,foot,b,8,7);
   label('10 cm',[110,96],8);
   label('4 cm',[110,32],8);
   label('5 cm',[65,57],10);
   label('5 cm',[158,57],10);
   label('4 cm',[108,63],12,gold);
  }else if(name==='pentagon'){
   const o=[111,64], ps=Array.from({length:5},(_,i)=>polar(o,48,rad(90-i*72)));
   closed(ps,0,6);
   [1,2,3].forEach((j,i)=>{shade([ps[0],ps[j],ps[j+1]],6+i*2,i===1?gold:blue);const q=[(ps[0][0]+ps[j][0]+ps[j+1][0])/3,(ps[0][1]+ps[j][1]+ps[j+1][1])/3];label(String(i+1),plus(q,[0,4]),9+i,blue);});
   line(ps[0],ps[2],5,4,blue);line(ps[0],ps[3],8,4,blue);
  }else if(name==='semicircle'){
   const o=[103,64], r=40,a=[o[0]-r,o[1]],b=[o[0]+r,o[1]],c=polar(o,r,rad(114));
   circle(o,r);line(a,b,3,5,blue);dot(o,6);
   closed([a,b,c],5,5);square(a,c,b,8);line([b[0],18],[b[0],112],9,4,gold);
   square(o,b,[b[0],20],11);
   label('A',plus(a,[-10,2]),7);label('B',plus(b,[12,3]),7);label('C',plus(c,[-8,-5]),9);label('O',plus(o,[0,14]),7);
   label('tangent',[171,105],13,gold,10);
  }else if(name.startsWith('circle-')){
   const o=[107,64], r=40, alpha=name==='circle-worked'?96:74,theta=rad(alpha),a=polar(o,r,rad(-52)-theta/2),b=polar(o,r,rad(-52)+theta/2),c=polar(o,r,rad(127));
   circle(o,r);dot(o,4);
   line(c,a,4,4,blue);line(c,b,5,4,blue);line(o,a,7,3);line(o,b,7,4);
   arc(o,r,rad(-52)-theta/2,theta,10);
   arcAt(a,o,b,13,9,gold);arcAt(a,c,b,11,8,blue);
   label('A',plus(a,[-9,9]),6);label('B',plus(b,[12,4]),7);label('C',plus(c,[-8,-5]),7);label('O',plus(o,[-10,5]),6);
   label(name==='circle-worked'?'96°':name==='circle-solve'?'74°':'?',[130,88],12,gold);
   label(name==='circle-worked'?'48°':'37°',plus(c,[11,24]),10,blue);
  }else if(name==='congruent'||name==='similar'){
   const left=[[18,92],[76,92],[39,53]], r=name==='similar'?1.5:1;
   const origin=name==='similar'?[116,92]:[194,92];
   const rightPts=left.map(p=>[origin[0]+(name==='similar'?1:-1)*r*(p[0]-left[0][0]),origin[1]+r*(p[1]-left[0][1])]);
   closed(left,0,5);closed(rightPts,4,5,blue);
   if(name==='congruent'){
    for(let i=0;i<3;i++){tick(left[i],left[(i+1)%3],7+i,i+1);tick(rightPts[i],rightPts[(i+1)%3],8+i,i+1);}
    label('same size',[108,22],12,blue);
   } else{
    for(const ps of [left,rightPts]){arcAt(ps[1],ps[0],ps[2],11,7);arcAt(ps[0],ps[1],ps[2],12,9,blue);}
    left.forEach((p,i)=>label('ABC'[i],plus(p,[-1,i===2?-6:14]),10));rightPts.forEach((p,i)=>label('DEF'[i],plus(p,[-1,i===2?-6:14]),11));
   }
  }else if(name==='shadows'){
   const small=[[23,97],[36.5,97],[36.5,80.8]], big=[[104,97],[167,97],[167,21.4]];
   line([12,97],[205,97],0,4,muted);
   for(const [i,[a,b,c]] of [small,big].entries()){
    line(b,c,3+i,4);line(a,c,5+i,4,gold);square(a,b,c,8,6);
   }
   label('1.5 m',[30,112],9,blue,9);label('1.8 m',[41,78],10,blue,9,'start');
   label('7 m',[135,112],10);label('H',[180,59],12);
  }else if(name==='scale'||name.startsWith('crate-')){
   if(name==='scale'){
    const a=cuboid([18,94],41,30.75,24,0,['4','3','4']);
    const b=cuboid([117,94],61.5,46.125,36,3,['6','4.5','6']);
    const top=(q,d)=>[q[3],plus(q[3],[d,-d*.61]),plus(q[2],[d,-d*.61]),q[2]];
    shade(top(a,24),7,blue);shade(top(b,36),9,blue);label('× 1.5',[100,39],12,gold);
   }else{
    const a=cuboid([17,91],33.6,16.8,12,0,['4 cm']);
    const b=cuboid([95,91],84,42,30,3,['10 cm']);
    shade(a,6,blue);shade(b,8,blue);label('8 cm²',[35,87],10,blue,9);
    label(name==='crate-solve'?'50 cm²':'? cm²',[145,75],11);
   }
  }else if(name==='dimensions'){
   const s=[[18,88],[66,88],[66,39],[18,39]];closed(s,0,5);closed(s,4,4,gold);
   const d=[[89,88],[132,88],[132,39],[89,39]];closed(d,4,4);shade(d,6);
   cuboid([159,87],29,36,15,6);
   label('length',[42,105],8);label('area',[111,105],9);label('volume',[177,105],13);
  }else if(name==='polygons'){
   const shapes=[[[11,87],[64,87],[43,37]],[[82,87],[133,87],[150,37],[99,37]],[[156,87],[213,87],[201,37],[168,37]]];
   const xs=[43,108,181];
   for(const [i,ps] of shapes.entries()){
    closed(ps,i*2,4);shade(ps,8+i,blue);const bottom=[xs[i],87],top=[xs[i],37];
    line(top,bottom,6+i,4,gold);square(top,bottom,[xs[i]+14,87],9+i,5);
    label('h',plus(top,[8,26]),10+i,gold,10);label(i===2?'a':'b',[xs[i],102],11+i,blue);
   }
   label('b',[181,28],12,blue);
  }else if(name==='disk'){
   const o=[109,62];circle(o,42);line(o,[151,62],6,5,gold);dot(o,8);
   label('3 cm',[131,53],10,gold);arc(o,42,rad(14),rad(300),9,blue);
  }else if(name==='prism'){
   const a=[36,95],b=[84,95],c=[36,59],d=[81,-29];
   const qs=[a,b,c].map(p=>plus(p,d));
   closed(qs,1,6);closed([a,b,c],0,6,blue);
   [a,b,c].forEach((p,i)=>line(p,qs[i],4+i,4,muted));
   shade([a,b,c],7);square(b,a,c,8);
   label('3',[26,79],10);label('4',[61,111],10);label('5',[69,74],10);label('8',[131,93],11);
  }else if(name==='cylinder'){
   const o=[54,42],r=28,h=52;cylinder(o,r,h);
   const ps=[[104,96],[204,96],[204,44],[104,44]];
   closed(ps,7,6,blue);shade(ps,10);
   label('2πr',[154,111],11);label('h',[211,73],11,gold);label('h',[87,72],9,gold);
   line(o,[o[0]+r,o[1]],6,4,gold);label('r',[69,35],10,gold);
  }else if(name==='unit-cubes'){
   cuboid([30,96],46,46,22,0,['10 cm']);
   const s=cuboid([126,96],46,46,22,4,['1 m']);
   shade(s,8,blue);label('1 litre',[52,28],10,blue);label('m² vs m³',[152,23],12,blue);
  }else if(name.startsWith('tank-')){
   const o=[100,34],r=39,h=60;cylinder(o,r,h);
   line(o,[o[0]+r,o[1]],6,4,gold);dot(o,7);
   label('7 cm',[119,27],9,gold);label('10 cm',[153,67],10,blue,10,'start');
   if(name==='tank-solve'){label('490π cm³',[54,61],12,blue,10,'end');label('238π cm²',[119,117],13);}
  }else if(name==='pythagoras'){
   right([39,103],108,Math.atan2(5,12)*180/Math.PI,{adj:'a',opp:'5',hyp:'13'},{angle:false});
  }else if(name==='side-names'){
   right([29,101],130,32,{adj:'adjacent',opp:'opp.',hyp:'hypotenuse',theta:'θ'},{tint:true});
  }else if(name==='numerator'){
   right([31,98],119,35,{adj:'',opp:'x',hyp:'10',theta:'35°'});
  }else if(name==='denominator'){
   right([31,98],126,32,{adj:'',opp:'7',hyp:'x',theta:'32°'});
  }else if(name==='inverse'){
   right([32,100],139,Math.atan2(8,15)*180/Math.PI,{adj:'15',opp:'8',hyp:'',theta:'θ'});
  }else{
   const solved=name==='trig-solve';
   right([26,99],135,25,{adj:solved?'12.9 m':'A',opp:'6.0 m',hyp:solved?'14.2 m':'H',theta:'25°'});
  }
  return seconds=>cues.forEach(([at,len,paint])=>paint(still||reduced()?1:clamp((seconds-at)/len)));
 }
 window.ExplainerPriorP4Art=Object.freeze({draw});
})();
