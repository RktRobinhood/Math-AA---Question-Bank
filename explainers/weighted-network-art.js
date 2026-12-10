/* True edges, weights, and algorithm order drive both diagrams and ink timing. */
(() => {
 'use strict';
 const types=new Set(['weighted-network-tree-hook','weighted-network-tree-try','weighted-network-tree-reveal','weighted-network-cover-hook','weighted-network-cover-parity','weighted-network-cover-distances','weighted-network-cover-reveal','weighted-network-hook','weighted-network-compare','weighted-network-postman-try','weighted-network-postman-reveal','weighted-network-recap']);
 const blue='#356c84',amber='#a55c19',purple='#6f5495',muted='#706968';
 const mst={AB:2,AC:4,BC:1,BD:5,CD:3},postman={AB:13,BC:12,CD:15,AD:13,BD:11};
 const path=(...p)=>'M'+p.map(a=>a.join(' ')).join('L');
 function draw(type,image,{svg,trace,clamp,reduced}){
  if(!types.has(type))return null;
  image.setAttribute('viewBox','0 0 220 124');
  const clips=[],actions=[];
  const shape=(d,c,id,w=1.5)=>{
   const p=svg('path',{d,class:'exp-scale-axis',fill:'none','data-weighted-ink':id});p.style.stroke=c;p.style.strokeWidth=String(w);image.append(p);return p;
  };
  const write=(a,len,node)=>clips.push([a,len,trace([node])]);
  const label=(at,value,[x,y],paint,id)=>{
   const n=svg('text',{x,y,opacity:0});n.textContent=value;n.style.fill=paint;
   if(id)n.setAttribute('data-weighted-label',id);image.append(n);
   actions.push(t=>n.setAttribute('opacity',String(clamp(t-at))));
  };
  const vertex=(at,labelText,[x,y],paint)=>{
   const n=svg('circle',{cx:x,cy:y,r:3.3,fill:paint,opacity:0});image.append(n);
   actions.push(t=>n.setAttribute('opacity',String(clamp(t-at))));
   label(at,labelText,[x,y+(y>75?13:-9)],paint);
  };
  const diagram=(p,weights,at,offsets,id='')=>{
   for(const [i,[edge,weight]] of Object.entries(weights).entries()){
    const [a,b]=edge.split('').map(k=>p[k]),[dx,dy]=offsets[edge]??[0,-5];
    const e=shape(path(a,b),'#70696881',id+edge);
    e.setAttribute('data-weight',String(weight));write(at+i*.75,1.3,e);
    label(at+i*.75+1.3,String(weight),[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy],muted,id+edge);
   }
   for(const [name,xy] of Object.entries(p))vertex(at,name,xy,muted);
  };
  const traceEdges=(p,sequence,c,at,dur,id)=>{
   sequence.forEach((edge,i)=>{
    const n=shape(path(...edge.split('').map(k=>p[k])),c,id+edge,2.7);
    n.setAttribute('data-selection-order',String(i+1));
    write(at+i*dur,dur*.84,n);
   });
  };
  if(type.startsWith('weighted-network-cover-')){
   const graph={"vertices":{"A":[20,90],"B":[107,17],"C":[196,90],"D":[107,56],"E":[107,90]},"roads":[["A","B",1,55,47],["A","E",1,62,103],["E","C",2,151,103],["A","D",4,57,67],["B","C",5,160,47],["B","D",2,98,38],["C","D",8,156,67]],"tour":["A","B","D","A","E","C","B","D","C","E","A"],"odd":["A","B","C","D"],"repeat":["AE","CE","BD"]};
   const {vertices,roads,tour,odd,repeat}=graph;
   const byKey=new Map(roads.map(e=>[e.slice(0,2).sort().join(''),e[2]]));
   const phase=type.slice('weighted-network-cover-'.length), reveal=phase==='reveal',parity=phase==='parity';
   roads.forEach(([a,b,w,lx,ly],i)=>{
    const segment=shape(path(vertices[a],vertices[b]),'#706968',a+b);
    segment.setAttribute('data-road',a+b);segment.setAttribute('data-weight',String(w));
    write(.5+i*.8,1.3,segment);
    label(1.7+i*.8,String(w),[lx,ly],muted,a+b);
   });
   for(const [name,[x,y]] of Object.entries(vertices)){
    const c=parity&&odd.includes(name)?purple:muted;
    const n=svg('circle',{cx:x,cy:y,r:3.3,fill:c,'data-road-vertex':name});image.append(n);
    label(1,name,[x+(name==='D'?11:0),y+(name==='D'?5:y>75?23:-8)],c);
    if(parity)label(8,name==='E'?'2':'3',[x+(name==='C'?-12:12),y+(name==='D'?-8:y>75?10:4)],c,'degree-'+name);
   }
   function directed(walk,id,color,start,interval){
    walk.slice(1).forEach((b,i)=>{
     const a=walk[i], key=[a,b].sort().join('');
     if(!byKey.has(key))throw Error('Missing road '+key);
     const n=shape(path(vertices[a],vertices[b]),color,id+key,3);
     n.setAttribute('data-road-sequence',String(i+1));
     if(reveal)actions.push(t=>n.setAttribute('opacity',String(t>=start+i*interval&&t<start+(i+1)*interval?1:0)));
     write(start+i*interval,interval*.8,n);
    });
   }
   if(phase==='distances'){
    directed(['C','E','A','B','D'],'shortest-',blue,13,2.4);
   }
   if(reveal){
    for(const key of repeat){
     const [a,b]=key.split('').map(v=>vertices[v]), x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
     const n=shape('M'+a.join(' ')+'Q'+(x+(key==='BD'?16:0))+' '+(y+(key==='BD'?0:13))+' '+b.join(' '),purple,'repeat-'+key,2.4);
     n.setAttribute('data-repeated-road',key);n.setAttribute('stroke-dasharray','3 2');
     actions.push(t=>n.setAttribute('opacity',String(clamp(t-6))));
    }
    directed(tour,'tour-',blue,8,1.4);
    label(22,'23 + 5 = 28 km',[111,119],blue,'tour-total');
   }
  }else if(type.startsWith('weighted-network-tree-')){
   const p={A:[27,61],B:[108,28],C:[108,96],D:[192,61]};
   const isOriginal=type==='weighted-network-tree-hook';
   const offsets={AB:[-8,-4],AC:[-8,11],BC:[7,1],BD:[7,-5],CD:[7,11]};
   diagram(p,isOriginal?mst:{...mst,CD:6},.5,offsets,'tree-');
   if(type==='weighted-network-tree-reveal'){
    traceEdges(p,['BC','AB'],blue,5,3,'tree-chosen-');
    const [x,y]=[(p.A[0]+p.C[0])/2,(p.A[1]+p.C[1])/2];
    write(11,2,shape(path([x-4,y-4],[x+4,y+4])+path([x+4,y-4],[x-4,y+4]),purple,'tree-rejected-AC',2));
    traceEdges(p,['BD'],blue,15,4,'tree-chosen-');
   }
  }else if(type==='weighted-network-compare'||type==='weighted-network-hook'||type==='weighted-network-recap'){
   const intro=type==='weighted-network-hook',recap=type==='weighted-network-recap',fast=recap?.46:1;
   const mini=(x)=>({A:[x+8,43],B:[x+37,73],C:[x+76,43],D:[x+84,96]});
   const left=mini(11),right=mini(116),offset={AB:[-8,3],AC:[0,-6],BC:[7,3],BD:[0,12],CD:[9,-1]};
   diagram(left,mst,.25,offset,'left-');diagram(right,mst,1,offset,'right-');
   label(2,intro||recap?'Connect':'Kruskal',[61,17],blue);
   label(3,intro||recap?'Cover':'Prim from A',[165,17],amber);
   traceEdges(left,['BC','AB','CD'],blue,7*fast,4.2*fast,'Kruskal-');
   if(intro||recap)traceEdges(right,['AB','BC','CB','BD','DC','CA'],amber,8*fast,2.4*fast,'Road-');
   else{
    traceEdges(right,['AB','BC','CD'],amber,16*fast,3.8*fast,'Prim-');
    const [x,y]=[(left.A[0]+left.C[0])/2,(left.A[1]+left.C[1])/2];
    write(19*fast,2*fast,shape(path([x-3,y-3],[x+3,y+3])+path([x+3,y-3],[x-3,y+3]),purple,'cycle-AC',2));
   }
  }else{
   const p={A:[51,33],B:[167,33],C:[167,90],D:[51,90]},offset={AB:[0,-6],BC:[13,0],CD:[0,12],AD:[-13,0],BD:[-8,-10]};
   diagram(p,postman,1,offset,'postman-');
   if(type==='weighted-network-postman-reveal'){
    const [a,b]=[p.B,p.D],p2=[[a[0]-3,a[1]+4],[b[0]+3,b[1]+4]];
    write(10,9,shape('M'+p2[0].join(' ')+'Q111 86 '+p2[1].join(' '),purple,'duplicate-BD',2.4));
    label(19,'+11',[131,81],purple,'duplicate-cost');
    label(21,'4',[181,34],purple,'degree-B');
    label(21,'4',[36,91],purple,'degree-D');
   }
  }
  return seconds=>{
   const t=reduced()?100:seconds;
   for(const [a,len,clip] of clips)clip.draw(clamp((t-a)/len));
   actions.forEach(action=>action(t));
  };
 }
 window.ExplainerWeightedNetworkArt=Object.freeze({draw});
})();
