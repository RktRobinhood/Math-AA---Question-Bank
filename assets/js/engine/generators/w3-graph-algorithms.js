/* Original exact-answer graph tasks for AI HL 3.16. */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A,fmt:F}=E;
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const R=(id,rep,skills,title,build)=>E.register({type:"w3-graph-"+id,unknown:"reasoning",home:"ai-hl",syllabus:["3.16"],levels:[3],format:"value",calculator:false,representation:rep,skills,title,build});
const tag=(a,b)=>[a,b].sort().join("–");
const route=a=>a.join(" → ");
R("repair-after-closure","table",["AI-AHL3.16.kruskal"],"Repair a minimum spanning tree after a link closes",({rng:r})=>{
 const nodes=r.shuffle("ABCDE".split("")), [a,b,c,d,e]=nodes;
 const edges=[[a,b],[b,c],[a,c],[c,d],[b,d],[d,e],[c,e],[b,e]];
 const gaps=[r.int(1,3),r.int(1,3),r.int(1,3)];
 const w=[r.int(2,5)];for(let j=1;j<8;j++)w.push(w[j-1]+gaps[(j-1)%3]);
 const base=[0,1,3,5],after=[1,2,3,5],edge=j=>tag(...edges[j]),distance=ids=>ids.reduce((n,j)=>n+w[j],0);
 const order=r.shuffle([...Array(8).keys()]);
 return{params:{nodes,edges,w},stem:"The table lists all available links of an undirected network joining five stations. The cost of a link is its weight.",
 table:{head:["Link","Cost"],rows:order.map(j=>[edge(j),F.m(F.num(w[j]))])},parts:[
 P("Use Kruskal’s algorithm on the original network. Which list gives the links of the minimum spanning tree in the order in which they are chosen?",2,A.pick({text:base.map(edge).join(", "),value:"tree"},[{text:[0,1,2,3].map(edge).join(", "),value:"cheapest-four",why:"The third of these links makes a cycle."},{text:[0,1,3,4].map(edge).join(", "),value:"second-cycle",why:"The last of these links makes a cycle."},{text:[0,1,3,6].map(edge).join(", "),value:"dearer",why:"A cheaper link reaches the last station."}]),
   "Add "+edge(0)+" and "+edge(1)+". Skip "+edge(2)+" because it now makes a cycle. Add "+edge(3)+", skip "+edge(4)+" for the same reason, and add "+edge(5)+"."),
 P("Find the total cost of the original minimum spanning tree.",1,A.int(distance(base)),"Add the costs of the four chosen links: "+F.m(F.num(distance(base)))+"."),
 P("Link "+edge(0)+" closes. Which link replaces it in the new minimum spanning tree?",1,A.pick({text:edge(2),value:edges[2]},[3,4,5,6].filter(j=>j!==3&&j!==5).concat(7).map(j=>({text:edge(j),value:edges[j],why:"A cheaper available link reconnects the network."}))),
  edge(2)+" is now the only available link at "+a+". The other three links of the original tree remain optimal."),
 P("Find the increase in the total cost of the minimum spanning tree.",2,A.int(distance(after)-distance(base)),
   "Using Kruskal’s algorithm again gives "+after.map(edge).join(", ")+". The new total is "+F.m(F.num(distance(after)))+". Subtract the original total to get "+F.m(F.num(distance(after)-distance(base)))+".")
 ]};
});
R("cycle-chord-route","words",["AI-AHL3.16.eulerian","AI-AHL3.16.hamiltonian"],"Compare Eulerian and Hamiltonian routes before and after removing a link",({rng:r})=>{
 const n=r.int(5,7),nodes=r.shuffle("ABCDEFG".split("").slice(0,n)),j=r.int(2,n-2),start=nodes[0];
 const kind=r.int(0,2),cycle=nodes.concat(start),extra=[[start,nodes[j]]];
 if(kind===1){
  const k=r.pick(Array.from({length:n-3},(_,i)=>i+2).filter(i=>i!==j));
  extra.push([start,nodes[k]]);
 }
 if(kind===2)extra.push([nodes[1],nodes[n-1]]);
 const endpoints=extra.flat(),odd=nodes.filter(v=>endpoints.filter(w=>v===w).length%2);
 const trail=kind===0?cycle.concat(nodes[j]):kind===1?[nodes[j],...cycle,extra[1][1]]:null;
 const remove=tag(...extra[0]),more=extra.length===2,links=extra.map(e=>tag(...e)).join(" and ");
 return{params:{nodes,extra,trail},stem:"An undirected network has the cycle "+route(cycle)+ (more?" and two extra links, ":" and one extra link, ")+links+". There are no other links.",parts:[
  P("Find the number of vertices of odd degree in the original network.",1,A.int(odd.length),
   "Each extra link adds one to the degree of its two endpoints. The vertices that end up with odd degree are "+odd.join(", ")+"."),
  P("Give an open Eulerian trail, or explain why none exists.",2,A.self(trail?route(trail):"No open Eulerian trail exists: four vertices have odd degree."),
   trail?"This route uses every link exactly once and joins the two odd-degree vertices.":"A connected graph has an open Eulerian trail only when exactly two vertices have odd degree."),
  P("Give a Hamiltonian cycle for the original network.",1,A.self(route(cycle)),
   "Use the listed cycle without the extra links. It visits every vertex exactly once before returning to the start."),
  P("Link "+remove+" is removed. Which of these exist in the new network?",2,
   ((o,i)=>A.pick(o[i],[o[1-i],o[2],o[3]]))([{text:"A Hamiltonian cycle only",value:"hamiltonian"},{text:"Both an Eulerian circuit and a Hamiltonian cycle",value:"both"},{text:"An Eulerian circuit only",value:"eulerian",why:"The listed cycle is still available and visits every vertex once."},{text:"Neither",value:"neither",why:"The listed cycle is still available and visits every vertex once."}],more?0:1),
   more?"The other extra link still gives its two endpoints odd degree, so there is no Eulerian circuit. The original cycle is still available.":"All vertices now have degree two, and the original cycle uses every link and visits every vertex.")
 ]};
});
})(typeof window!=="undefined"?window:globalThis);
