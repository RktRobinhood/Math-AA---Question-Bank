/* Pre-DP coordinates share one scale in both axes; every marked point comes from its coordinates. */
(() => {
 'use strict';
 const types=new Set(['prior-p3-quadrants','prior-p3-axis-lines','prior-p3-worked-segment',
  'prior-p3-worked-midpoint','prior-p3-try-segment','prior-p3-try-hold','prior-p3-reveal-segment',
  'prior-p3-intersection-hook','prior-p3-graph-slope','prior-p3-graph-intercepts','prior-p3-try-crossing']);
 const blue='#317891',orange='#a85421',slate='#827d75',green='#52785a';
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  const graph=type.includes('graph')||type.includes('crossing')||type.includes('intersection');
  const stretch=type.includes('segment')&&type.includes('try')||type.endsWith('try-hold')||type.endsWith('reveal-segment');
  const minX=graph?-1:-5,maxX=graph?6:5,minY=stretch?-5:graph?-1:-3,maxY=stretch?3:graph?8:3;
  const scale=stretch?12:graph?10:13;
  const tx=x=>86+scale*(x-(minX+maxX)/2),ty=y=>61-scale*(y-(minY+maxY)/2);
  const xy=([x,y])=>[tx(x),ty(y)];
  image.setAttribute('viewBox','0 0 172 122');
  const q=[];
  function ink(d,colour,attrs={}){
   const el=svg('path',{d,fill:'none',class:'exp-scale-axis',...attrs});el.style.stroke=colour;image.append(el);return el;
  }
  const path=(...p)=>'M'+p.map(v=>xy(v).join(' ')).join('L');
  const line=(a,b,c,attrs)=>ink(path(a,b),c,attrs);
  const stroke=(at,len,paths)=>q.push([at,len,trace(paths)]);
  const fade=(at,len,n)=>q.push([at,len,{draw:r=>n.setAttribute('opacity',String(r))}]);
  function letter(t,d,text,anchor,offset,colour){
   const [x,y]=xy(anchor).map((v,i)=>v+offset[i]),host=svg('g',{}),pens=[];image.append(host);
   [...text].forEach((ch,i)=>{
    const g=svg('g',{});host.append(g);const pen=window.ExplainerPenStrokes?.mount(g,ch);
    if(!pen)return;
    const glyph=g.firstChild;glyph.removeAttribute('class');
    for(const [k,v] of Object.entries({x:x+i*6,y,width:6,height:10}))glyph.setAttribute(k,String(v));
    glyph.style.width='6px';glyph.style.height='10px';
    for(const p of glyph.querySelectorAll('path')){p.style.fill='none';p.style.stroke=colour;p.style.strokeWidth='1.75';p.style.strokeLinecap='round';}
    pens.push(pen);
   });
   q.push([t,d,{draw:r=>pens.forEach((p,i)=>p.draw(clamp(r*pens.length-i)))}]);
  }
  function point(t,p,c,label,off=[4,-9]){
   const [cx,cy]=xy(p);const mark=svg('circle',{fill:c,r:2.35,cx,cy,opacity:0,'data-prior-point':String(p)});image.append(mark);
   fade(t,1,mark);if(label)letter(t,1.9,label,p,off,c);
  }
  function dashed(a,b,c,attrs={}){
   const d=b.map((x,i)=>x-a[i]),n=Math.max(2,Math.ceil(Math.hypot(...d)*2));
   const at=f=>a.map((x,i)=>x+d[i]*f/n);
   return ink(Array.from({length:n},(_,i)=>path(at(i),at(i+.45))).join(''),c,attrs);
  }
  function graphLine(at,d,m,b,c){
   const xs=[minX,maxX];if(m)xs.push((minY-b)/m,(maxY-b)/m);
   const p=xs.filter(x=>x>=minX&&x<=maxX&&m*x+b>=minY-1e-8&&m*x+b<=maxY+1e-8).sort((a,b)=>a-b);
   stroke(at,d,[line([p[0],m*p[0]+b],[p.at(-1),m*p.at(-1)+b],c,{'data-prior-line':`${m},${b}`})]);
  }
  const grid=[];
  for(let x=minX;x<=maxX;x++)if(x)grid.push(line([x,minY],[x,maxY],slate,{opacity:.19}));
  for(let y=minY;y<=maxY;y++)if(y)grid.push(line([minX,y],[maxX,y],slate,{opacity:.19}));
  stroke(0,2,grid);
  stroke(0,2,[line([minX-.32,0],[maxX+.42,0],slate),line([0,minY-.23],[0,maxY+.35],slate)]);
  letter(0,2,'x',[maxX,0],[5,4],slate);letter(0,2,'y',[0,maxY],[5,-7],slate);
  if(type==='prior-p3-quadrants'){
   [[2,2],[-2,2],[-2,-2],[2,-2]].forEach((p,i)=>{
    const [x,y]=p,t=3+3.7*i,c=i%2?orange:blue;
    stroke(t,1.2,[dashed([0,0],[x,0],c)]);stroke(t+1,1.1,[dashed([x,0],p,c)]);
    point(t+1.6,p,c,'('+String(p)+')',x<0?[-36,y>0?-11:3]:[5,y>0?-11:3]);
   });
  }else if(type==='prior-p3-axis-lines'){
   stroke(3,5,[line([minX,2],[maxX,2],blue,{'data-prior-horizontal':'2'})]);
   stroke(10,5,[line([-1,minY],[-1,maxY],orange,{'data-prior-vertical':'-1'})]);
   point(5,[2,2],blue);point(12,[-1,-1],orange);
  }else if(!graph){
   const [a,b]=stretch?[[-2,3],[4,-5]]:[[-3,-1],[1,2]];
   const m=a.map((x,i)=>(x+b[i])/2),corner=[b[0],a[1]];
   const mid=type.endsWith('midpoint'),worked=type.endsWith('worked-segment'),reveal=type.endsWith('reveal-segment');
   const onlyPrompt=type.endsWith('try-segment')||type.endsWith('try-hold');
   stroke(mid?1:4,worked?5:3,[line(a,b,blue,{'data-prior-segment':JSON.stringify([a,b])})]);
   if(worked||reveal){
    stroke(5,5,[dashed(a,corner,orange,{'data-prior-run':String(b[0]-a[0])})]);
    stroke(9,5,[dashed(corner,b,orange,{'data-prior-rise':String(b[1]-a[1])})]);
    const v=b[1]>a[1]?.34:-.34;
    stroke(11,3,[ink(path([corner[0]-.34,corner[1]],[corner[0]-.34,corner[1]+v],[corner[0],corner[1]+v]),orange)]);
    if(worked){letter(8,3,'4',a.map((x,i)=>(x+corner[i])/2),[-3,5],orange);
      letter(11,3,'3',corner.map((x,i)=>(x+b[i])/2),[5,-5],orange);}
   }
   if(mid||reveal){
    const t=mid?6:19,delta=b.map((v,i)=>(v-a[i])/Math.hypot(b[0]-a[0],b[1]-a[1])*.3);
    const tick=p=>{const [x,y]=p;return line([x-delta[1],y+delta[0]],[x+delta[1],y-delta[0]],green);};
    stroke(t+2,3,[tick(a.map((x,i)=>(x+m[i])/2)),tick(b.map((x,i)=>(x+m[i])/2))]);
    point(t,m,green,'M',[5,-9]);
   }
   point(1,a,blue,stretch?'C':'A',stretch?[5,-10]:[-9,2]);
   point(3,b,blue,stretch?'D':'B',stretch?[5,-10]:[5,-9]);
   if(onlyPrompt&&type.endsWith('hold'))return ()=>q.forEach(([, ,pen])=>pen.draw(1));
  }else{
   if(type==='prior-p3-intersection-hook'){
    graphLine(2,5,1,1,blue);graphLine(7,6,-2,7,orange);point(14,[2,3],green,'(2,3)',[4,3]);
   }else if(type==='prior-p3-graph-slope'){
    point(3,[0,1],blue,'(0,1)',[-34,2]);point(11,[1,2],blue,'(1,2)',[5,-11]);
    stroke(7,3,[dashed([0,1],[1,1],orange)]);stroke(10,3,[dashed([1,1],[1,2],orange)]);
    graphLine(15,7,1,1,blue);
   }else if(type==='prior-p3-graph-intercepts'){
    graphLine(0,2,1,1,blue);
    point(7,[0,7],orange,'(0,7)',[5,-11]);point(16,[3.5,0],orange,'(3.5,0)',[5,3]);
    graphLine(19,5,-2,7,orange);point(25,[2,3],green);
   }else{
    graphLine(2,6,2,-3,blue);graphLine(8,6,-3,12,orange);point(16,[3,3],green,'(3,3)',[5,4]);
   }
  }
  return sec=>q.forEach(([at,d,pen])=>pen.draw(reduced()?1:clamp((sec-at)/d)));
 }
 window.ExplainerPriorP3Art=Object.freeze({draw});
})();
