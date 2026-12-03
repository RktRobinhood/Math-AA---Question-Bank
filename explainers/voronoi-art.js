/* Voronoi edges are clipped equidistance lines, never complete pairwise bisectors. */
(() => {
 'use strict';
 const types=new Set(['voronoi-hook','voronoi-concept','voronoi-worked','voronoi-blank','voronoi-reveal','voronoi-recap']);
 const points=[[0,0],[6,0],[0,8]], names=['A','B','C'], colours=['#357c9c','#b36a31','#5c8261'];
 const orange='#bd691e',quiet='#8f8276',outline='#557984',dim=1e-8;
 const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const scale=(a,k)=>a.map(x=>x*k), dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 const mean=(a,b)=>scale(add(a,b),.5), sq=a=>dot(a,a), d2=(a,b)=>sq(sub(a,b));
 const polygon=b=>[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]];
 const constraint=(a,b)=>[scale(sub(b,a),2),sq(b)-sq(a)];
 const box=b=>[[[-1,0],-b[0]],[[1,0],b[1]],[[0,-1],-b[2]],[[0,1],b[3]]];
 function clip(poly,[n,c]){
  return poly.flatMap((p,i)=>{
   const q=poly[(i+1)%poly.length],a=dot(n,p)-c,b=dot(n,q)-c;
   return [...(a<=dim?[p]:[]),...(a*b<0?[add(p,scale(sub(q,p),a/(a-b)))]:[])];
  });
 }
 function bisector(a,b,limits){
  const m=mean(a,b),d=sub(b,a),v=[-d[1],d[0]];
  let left=-Infinity,right=Infinity;
  for(const [n,c] of limits){
   const f=dot(n,v),g=c-dot(n,m);
   if(Math.abs(f)<dim){if(g < -dim)return null;continue;}
   if(f>0)right=Math.min(right,g/f);else left=Math.max(left,g/f);
  }
  return right-left>dim?[add(m,scale(v,left)),add(m,scale(v,right))]:null;
 }
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  const worked=type==='voronoi-worked',hook=type==='voronoi-hook',concept=type==='voronoi-concept';
  const blank=type==='voronoi-blank',reveal=type==='voronoi-reveal',recap=type==='voronoi-recap';
  const sites=worked?[[1,2],[5,10]]:points;
  const bounds=worked?[-5,11,-.8,11.8]:[-6,12,-2,10];
  const limits=box(bounds),corners=polygon(bounds), unit=8.5, centre=mean(corners[0],corners[2]);
  const xy=([x,y])=>[110+(x-centre[0])*unit,62-(y-centre[1])*unit];
  const path=(p,closed=false)=>'M'+p.map(v=>xy(v).map(x=>x.toFixed(3)).join(' ')).join('L')+(closed?'Z':'');
  image.setAttribute('viewBox','27 3 166 118');
  const q=[];
  function ink(d,colour,attrs={}){
   const p=svg('path',{d,fill:'none',class:'exp-scale-axis',...attrs});p.style.stroke=colour;image.append(p);return p;
  }
  const cue=(at,len,paths)=>q.push([at,len,trace(paths)]);
  const fade=(at,len,nodes,amount=1)=>q.push([at,len,{draw:r=>nodes.forEach(n=>n.setAttribute('opacity',String(amount*r)))}]);
  const line=(p,r,colour,attrs={})=>ink(path([p,r]),colour,attrs);
  const dashed=(p,r,colour,attrs={})=>{
   const d=sub(r,p),num=Math.max(2,Math.round(Math.sqrt(sq(d))*1.5));
   return ink(Array.from({length:num},(_,i)=>path([add(p,scale(d,i/num)),add(p,scale(d,(i+.47)/num))])).join(''),colour,attrs);
  };
  const circle=(p,r,colour,attrs={})=>{
   const [x,y]=xy(p);r*=unit;
   return ink(`M${x+r} ${y}a${r} ${r} 0 1 1${-2*r} 0a${r} ${r} 0 1 1 ${2*r} 0`,colour,attrs);
  };
  const dotAt=(p,colour,attrs={})=>{
   const [cx,cy]=xy(p),n=svg('circle',{cx,cy,r:2.6,fill:colour,...attrs});image.append(n);return n;
  };
  const label=(at,len,t,p,{off=[0,0],colour=quiet}={})=>{
   const [x,y]=add(xy(p),off);
   const host=svg('g',{});image.append(host);const pens=[];
   [...t].forEach((ch,i)=>{
    const g=svg('g',{});host.append(g);const w=window.ExplainerPenStrokes?.mount(g,ch);
    if(!w)return;
    const letter=g.firstChild;letter.removeAttribute('class');
    for(const [k,v] of Object.entries({x:x+6*i,y,width:6,height:10}))letter.setAttribute(k,String(v));
    letter.style.width='6px';letter.style.height='10px';
    for(const el of letter.querySelectorAll('path')){el.style.fill='none';el.style.stroke=colour;el.style.strokeWidth='1.8';el.style.strokeLinecap='round';}
    pens.push(w);
   });
   q.push([at,len,{draw:z=>pens.forEach((w,i)=>w.draw(clamp(z*pens.length-i)))}]);
  };
  if(!blank){
   const cells=sites.map((a,i)=>{
    const p=sites.reduce((p,b,j)=>i===j?p:clip(p,constraint(a,b)),corners);
    const n=svg('path',{d:path(p,true),fill:colours[i],opacity:0,'data-voronoi-cell':names[i]});image.append(n);return n;
   });
   fade(hook?8:concept?14:worked?22:reveal?14:0,3,cells,.11);
  }
  const edge=(i,j,at,len)=>{
   const a=sites[i],b=sites[j];
   const edge=bisector(a,b,limits.concat(sites.flatMap((c,k)=>k===i||k===j?[]:[constraint(a,c)])));
   if(edge)cue(at,len,[line(...edge,outline,{'data-voronoi-edge':names[i]+names[j],
    'data-endpoints':JSON.stringify(edge)})]);
  };
  cue(0,blank?1:3,[ink(path(corners,true),quiet,{opacity:.43})]);
  if(worked||blank||reveal){
   const axisAt=blank?0:1;
   cue(axisAt,2,[line([bounds[0],0],[bounds[1],0],quiet,{opacity:.33}),
    line([0,bounds[2]],[0,bounds[3]],quiet,{opacity:.33})]);
  }
  if(hook){edge(0,1,7,5);edge(0,2,8,5);edge(1,2,9,5);}
  if(concept){
   cue(3,5,[line(sites[0],sites[1],quiet,{opacity:.65})]);
   const m=mean(sites[0],sites[1]);
   cue(7,4,[dashed(...bisector(sites[0],sites[1],limits),quiet,{opacity:.55}),
    ink(path([add(m,[.55,0]),add(m,[.55,.55]),add(m,[0,.55])]),orange)]);
   fade(6,1,[dotAt(m,orange,{r:1.75,'data-midpoint':'3,0'})]);
   edge(0,1,14,4);edge(0,2,16,4);edge(1,2,18,5);
   fade(22,2,[dotAt([3,4],orange,{'data-voronoi-vertex':'3,4'})]);
   cue(23,7,[circle([3,4],5,orange,{'data-empty-circle':'5'})]);
   const intersections=[[3,-2],[-6,4],[11,10]];
   fade(31,2,intersections.map(p=>dotAt(p,outline,{r:1.75,'data-boundary-candidate':String(p)})));
   fade(34,2,corners.map(p=>dotAt(p,quiet,{r:1.45,'data-corner-candidate':String(p)})));
  }
  if(worked){
   const [a,b]=sites,m=mean(a,b),p=[2,8];
   cue(2,5,[line(a,b,quiet,{opacity:.68})]);fade(6,1,[dotAt(m,orange,{r:1.9,'data-midpoint':'3,6'})]);
   label(6,2,'M',m,{off:[4,3],colour:orange});
   const along=scale(sub(b,a),.08),perp=scale([-along[1],along[0]],-1);
   cue(14,3,[ink(path([add(m,along),add(add(m,along),perp),add(m,perp)]),orange)]);
   edge(0,1,19,7);
   fade(27,2,[dotAt(p,orange,{'data-hiker':'2,8'})]);label(27,3,'P(2,8)',p,{off:[-38,-13],colour:orange});
   cue(31,6,[dashed(p,a,colours[0],{'data-squared-distance':String(d2(p,a))}),
    dashed(p,b,colours[1],{'data-squared-distance':String(d2(p,b))})]);
   cue(39,4,[circle(b,.55,orange,{'data-nearest':'B'})]);
  }
  if(reveal){
   const v=[3,4];
   cue(3,5,[dashed(...bisector(points[0],points[1],limits),quiet,{'data-construction-bisector':'x=3',opacity:.45})]);
   cue(8,5,[dashed(...bisector(points[0],points[2],limits),quiet,{'data-construction-bisector':'y=4',opacity:.45})]);
   fade(12,2,[dotAt(v,orange,{'data-voronoi-vertex':'3,4'})]);
   label(13,3,'V(3,4)',v,{off:[5,-16],colour:orange});
   edge(0,1,14,5);edge(0,2,15,5);edge(1,2,17,5);
   cue(18,6,[line(v,points[0],orange,{'data-radius-to':'A'})]);
   cue(24,7,[line(v,points[1],orange,{'data-radius-to':'B'}),line(v,points[2],orange,{'data-radius-to':'C'})]);
   cue(29,7,[circle(v,5,orange,{'data-empty-circle':'5'})]);
   const d=[1,4];
   fade(37,3,[dotAt(d,'#a04f49',{'data-added-site':'1,4'})]);
   label(37,3,'D',d,{off:[-8,-14],colour:'#a04f49'});
   cue(38,4,[line(v,d,'#a04f49',{'data-closer-site-distance':String(Math.sqrt(d2(v,d)))})]);
  }
  if(recap){
   const v=[3,4];
   edge(0,1,1,4);edge(0,2,1,4);edge(1,2,1,4);
   fade(4,2,[dotAt(v,orange,{'data-voronoi-vertex':'3,4'})]);cue(5,7,[circle(v,5,orange,{'data-empty-circle':'5'})]);
  }
  sites.forEach((s,i)=>{
   const when=blank?0:worked?1:hook?i:0;
   fade(when,1,[dotAt(s,colours[i],{'data-voronoi-site':names[i],'data-coordinates':String(s)})]);
   const name=blank||worked?names[i]+'('+String(s)+')':names[i];
   label(when,blank?1:3,name,s,{off:i===2?[5,-10]:[5,3],colour:colours[i]});
  });
  if(hook){
   const tracer=dotAt([0,2],orange,{r:3.3,'data-moving-house':'true'}),connector=line([0,2],points[0],orange);
   const marker=dotAt(points[0],orange,{r:5,fill:'none',stroke:orange,'stroke-width':'1.4'});
   const motion=[[0,2],[3,2],[5,2],[6,4],[6,6.25],[5,8]];
   q.push([7,15,{draw:z=>{
    const f=z*(motion.length-1),index=Math.min(motion.length-2,Math.floor(f));
    const at=add(motion[index],scale(sub(motion[index+1],motion[index]),f-index));
    const distances=points.map(a=>d2(a,at)),min=Math.min(...distances),closest=distances.indexOf(min);
    const [x,y]=xy(at),[cx,cy]=xy(points[closest]);const alpha=String(clamp(z*16));
    for(const [key,val] of Object.entries({cx:x,cy:y,opacity:alpha,'data-nearest-site':names[closest]}))tracer.setAttribute(key,val);
    for(const [key,val] of Object.entries({cx,cy,opacity:alpha}))marker.setAttribute(key,val);
    connector.setAttribute('d',path([at,points[closest]]));connector.setAttribute('opacity',alpha);
   }}]);
  }
  return t=>q.forEach(([at,len,pen])=>pen.draw(reduced()||blank&&t>=1?1:clamp((t-at)/len)));
 }
 window.ExplainerVoronoiArt=Object.freeze({draw});
})();
