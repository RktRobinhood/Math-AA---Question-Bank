/* V2-16. Read two projections to compare routes with the same displacement. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t3-v2-bead-delivery", V=["AI-AHL3.10.displacement-vector","AI-AHL3.10.magnitude","AI-AHL3.10.vector-arithmetic"];
 const D="SL3.1.distance-3d";
 const C={type:K,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["3.10"],skills:V,representation:"graph",format:"value",situationKey:"paired-bead-route-projections",calculator:false};
 const intro="The left drawing shows each bead’s horizontal coordinate and height as "+M("(x,z)")+". The right drawing shows "+M("(y,z)")+". Match the same letter in the two drawings to recover its three coordinates. Read the labels rather than measuring the drawing.";
 const example=" For example, on another board, left "+M("(2,7)")+" and right "+M("(4,7)")+" give "+M("(x,y,z)=(2,4,7)")+".";
 const introPath=" Each route follows straight segments and visits its beads in the order listed. All distances are in centimetres.";
 const names=["A","B"];
 const vec=a=>M("\\begin{pmatrix}"+a.join("\\\\")+"\\end{pmatrix}");
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),mag=a=>Math.hypot(...a),sq=a=>a.reduce((s,x)=>s+x*x,0);
 const routeLength=(points,path)=>path.slice(1).reduce((sum,k,i)=>sum+mag(sub(points[k],points[path[i]])),0);
 function setup(r){
   const p=r.int(2,7),q=r.int(2,7),h=r.int(4,13), base=[r.int(0,2),r.int(0,2),r.int(0,2)];
   const point=(x,y,z)=>[x+base[0],y+base[1],z+base[2]];
   const pts={O:point(0,0,0),P:point(p,q,0),Q:point(p,q,h),R:point(0,0,h),S:point(2*p,0,h),T:point(2*p,2*q,h)};
   const routes=[["O","P","Q","T"],["O","R","S","T"]];
   if(r.pick([true,false]))routes.reverse();
   return {pts,routes};
 }
/* V2-16. Diagram prototype: two aligned orthographic readings of each waypoint. */
function projections(points){
 const shapes=[], words=[];
 const ordered=Object.entries(points);
 const zmin=Math.min(...ordered.map(([,p])=>p[2])), zspan=Math.max(1,Math.max(...ordered.map(([,p])=>p[2]))-zmin);
 for(const axis of [0,1]){
  const offset=axis*16, axisName=axis===0?"x":"y";
  const xmin=Math.min(...ordered.map(([,p])=>p[axis])), xspan=Math.max(1,Math.max(...ordered.map(([,p])=>p[axis]))-xmin);
  shapes.push({type:"line",from:[offset,-1.2],to:[offset+11,-1.2]},
   {type:"line",from:[offset,-1.2],to:[offset,11.3]});
  const grouped=new Map();
  for(const [name,value] of ordered){
   const x=value[axis],z=value[2],key=x+","+z;
   const group=grouped.get(key)??{x,z,names:[]};
   group.names.push(name);grouped.set(key,group);
  }
  for(const {x,z,names} of grouped.values())shapes.push({type:"point",at:[offset+10*(x-xmin)/xspan,10*(z-zmin)/zspan],
   label:names.join("/")+" ("+x+", "+z+")"});
  words.push(axisName+"–height view: "+[...grouped.values()].map(({x,z,names})=>names.join(" and ")+" at ("+x+", "+z+")").join("; "));
 }
 return {shapes,alt:words.join(". ")+"."};
}

 const get=(s,keys)=>({params:s,graph:projections(Object.fromEntries(keys.map(k=>[k,s.pts[k]])))});
 const pathText=s=>s.routes.map((a,i)=>"Route "+names[i]+": "+a.join(" → ")+".").join(" ");
 register({...C,unknown:"read-a-projected-coordinate",title:"Bead Delivery: read a coordinate from two views",levels:[1],build({rng:r}){
  const s=setup(r),j=r.int(0,2),k=r.pick(["P","Q","T"]), sym=["x","y","z"][j];
  return {...get({...s,j,k},["O","P","Q","T"]),stem:intro+example,parts:[
    P("Read the "+M(sym)+"-coordinate of "+k+".",1,ans.int(s.pts[k][j]),j===2?"Height is the second coordinate in both drawings.":"Locate "+k+" in the "+(j===0?"left":"right")+" drawing and read the first coordinate in its label.")
  ]};
 }});
 register({...C,unknown:"recover-directed-component",title:"Bead Delivery: find the signed components of a move",levels:[2],build({rng:r}){
  const s=setup(r), k=r.pick(["P","Q","T"]), l=r.pick(["O","P","Q","T"].filter(x=>x!==k)),j=r.int(0,2),z=(j+1)%3,syms=["x","y","z"],v=sub(s.pts[l],s.pts[k]);
  return {...get({...s,k,l,j,z},["O","P","Q","T"]),stem:intro,parts:[
    P("Find the signed "+M(syms[j])+"-component of the displacement from "+k+" to "+l+".",2,ans.int(v[j]),"Subtract the start coordinate from the finish coordinate."),
    P("Find the signed "+M(syms[z])+"-component of the same displacement.",2,ans.int(v[z]),"Subtract in the same order. A negative component is possible.")
  ]};
 }});
 register({...C,syllabus:["3.10","3.1"],skills:[...V,D],unknown:"compare-move-length-and-component",title:"Bead Delivery: compare displacements",levels:[3],build({rng:r}){
  const s=setup(r),k=r.pick(["P","Q","R","S"]),l=r.pick(["P","Q","R","S"].filter(x=>x!==k)), j=r.int(0,2), v=sub(s.pts[l],s.pts[k]),sym=["x","y","z"][j];
  return {...get({...s,k,l,j},[k,l,"T"]),stem:intro,parts:[
   P("Find the signed "+M(sym)+"-component of the displacement from "+k+" to "+l+".",2,ans.int(v[j]),"Match the labels, then subtract the start coordinate from the end coordinate."),
   P("Find the square of the length of this displacement.",3,ans.int(sq(v)),"The full displacement is "+vec(v)+". Add the squares of its three components; do not take a square root here.")
  ]};
 }});
 register({...C,syllabus:["3.10","3.1"],skills:[...V,D],calculator:true,unknown:"separate-spool-from-displacement",title:"Bead Delivery: compare route length and displacement",levels:[4],build({rng:r}){
  const s=setup(r), i=s.routes.findIndex(x=>x.includes("P")),len=routeLength(s.pts,s.routes[i]),short=mag(sub(s.pts.T,s.pts.O));
  return {...get({...s,i},Object.keys(s.pts)),stem:intro+introPath+" "+pathText(s),parts:[
    P("Find the length of Route "+names[i]+". Give three significant figures.",4,ans.sf(len,3),
      "Reconstruct each bead’s position from the two views. Add the lengths of the three individual segments."),
    P("Find how much longer Route "+names[i]+" is than the straight distance from O to T. Give three significant figures.",3,ans.sf(len-short,3),
      "The direct displacement is "+vec(sub(s.pts.T,s.pts.O))+". Subtract its magnitude from the route length before rounding.")
  ]};
 }});
 register({...C,syllabus:["3.10","3.1"],skills:[...V,D],calculator:true,unknown:"choose-route-under-constraints",title:"Bead Delivery: choose a route with two constraints",levels:[5],build({rng:r}){
  const s=setup(r),lens=s.routes.map(path=>routeLength(s.pts,path)),winner=lens[0]<lens[1]?0:1, j=r.int(0,2), sym=["x","y","z"][j],dis=sub(s.pts.T,s.pts.O);
  const c=[{text:"Route A",value:0},{text:"Route B",value:1},{text:"Neither route",value:2}];
  if(r.pick([true,false])){
   const cap=Math.floor((lens[0]+lens[1])/2);
   return {...get({...s,mode:"budget",cap,j},Object.keys(s.pts)),stem:intro+introPath+" "+pathText(s)+" A route must use no more than "+F(cap)+" centimetres of thread.",parts:[
    P("Find the "+M(sym)+"-component of the end-to-end displacement, which is the same for both routes.",2,ans.int(dis[j]),"Subtract the coordinate of O from the corresponding coordinate of T."),
    P("Find the difference in length between the two routes. Give three significant figures.",4,ans.sf(Math.abs(lens[0]-lens[1]),3),"Add the three segment lengths for each route, then subtract the shorter total from the longer one."),
    P("Which route meets the thread limit?",2,ans.choice(r,c[winner],c.filter(x=>x.value!==winner)),"Compare each full route length with the limit. The equal end-to-end displacements do not imply equal route lengths.")
   ]};
  }
  const cap=Math.ceil(lens[winner]),limit=(s.pts.Q[0]+s.pts.T[0])/2, bottom=s.pts.Q[2];
  return {...get({...s,mode:"restricted",cap,limit,bottom,j},Object.keys(s.pts)),stem:intro+introPath+" "+pathText(s)+" A new rule forbids any intermediate bead at height "+F(bottom)+" with horizontal coordinates satisfying both "+M("0<x<"+fmt.num(limit))+" and "+M("y="+s.pts.Q[1])+". The thread stock is "+F(cap)+" centimetres.",parts:[
    P("Which bead is forbidden?",2,ans.choice(r,{text:"Q",value:0},[{text:"P",value:1},{text:"R",value:2},{text:"S",value:3}]),
      "Q is the only intermediate bead at the stated height that matches both horizontal conditions."),
    P("Find the length of the route that avoids that bead. Give three significant figures.",4,ans.sf(lens[1-winner],3),"Discard the route through Q. Add the lengths of the three segments on the other route."),
    P("What is the least whole number of additional centimetres of thread needed to use that route?",2,ans.int(Math.ceil(lens[1-winner]-cap)),"Subtract the current stock from the length of the permitted route, then round up if needed.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
