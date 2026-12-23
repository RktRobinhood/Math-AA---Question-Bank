/* Original Practice Wave 4: optional links and Euler circuits (ledger #319). */
(function(root){
"use strict";
const E=root.QBEngine,{ans:A}=E;
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const O=(value,text,why)=>({value,text,why});
const pick=(r,os,key)=>A.choice(r,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
const F=n=>A.frac(n,1).display;
const edge=(a,b)=>a<b?a+b:b+a;
const route=vs=>vs.join(" \u2192 ");
E.register({
 type:"t3-cw4-euler-optional-links",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["3.16"],skills:["AI-AHL3.16.eulerian"],
 unknown:"choose-a-parity-repair-and-certify-the-route",representation:"table",format:"value",levels:[5],calculator:true,
 title:"Choose the cheapest links for an Euler circuit",
 build({rng:r}){
  const nodes=r.shuffle("ABCDEF".split("")),[a,b,c,d,e,f]=nodes;
  const base=[[a,b],[b,c],[c,d],[d,e],[e,f],[f,a],[a,c],[d,f]].map(x=>edge(...x));
  const optional=[[a,d],[d,b],[b,f],[f,c],[c,e],[e,a]].map(x=>edge(...x));
  const short=[0,3], long=[1,2,4,5], variableShort=r.pick([true,false]);
  const variablePlan=variableShort?short:long, fixedPlan=variableShort?long:short;
  const variable=r.pick(variablePlan), start=r.pick(nodes);
  const weights=optional.map((_,i)=>i===variable?null:variablePlan.includes(i)?r.int(2,5):r.int(7,11));
  const running=variablePlan.filter(i=>i!==variable).reduce((s,i)=>s+weights[i],0), fixed=fixedPlan.reduce((s,i)=>s+weights[i],0);
  if(fixed<=running+1) weights[fixedPlan[0]]+=running-fixed+r.int(2,5);
  const fixedCost=fixedPlan.reduce((s,i)=>s+weights[i],0), boundary=fixedCost-running;
  const routeCost=r.pick([Math.max(1,boundary-r.int(1,3)),boundary+r.int(1,5)]), routePlan=routeCost<boundary?variablePlan:fixedPlan;
  const edges=base.concat(routePlan.map(i=>optional[i]));
  const seen=new Set(), stack=[start], reversed=[];
  while(stack.length){
   const at=stack.at(-1), next=edges.find(x=>x.includes(at)&&!seen.has(x));
   if(next){seen.add(next);stack.push(next[0]===at?next[1]:next[0]);}else reversed.push(stack.pop());
  }
  const good=reversed.reverse(), early=good.slice(0,-2).concat(start), replay=[good[0],good[1],good[0],...good.slice(3)];
  const wrongStart=good.slice(1,-1).concat(start,good[1]);
  const setString=ids=>ids.map(i=>optional[i]).sort().join(", ");
  const optionsStr=(x,y)=>"Paths "+setString(x)+" or paths "+setString(y);
  const order=r.shuffle([0,1,2,3,4,5]), odd=[a,c,d,f].sort().join(", "), even=[b,e].sort().join(", ");
  const pos=[[0,2],[2,1],[2,-1],[0,-2],[-2,-1],[-2,1]];
  const graph={alt:"Open paths: "+base.join(", ")+". Extra paths are listed separately.",
    shapes:[...base.map(x=>({type:"line",from:pos[nodes.indexOf(x[0])],to:pos[nodes.indexOf(x[1])]})),...pos.map((at,i)=>({type:"point",at,label:nodes[i]}))]};
  const rv=routeCost;
  return {params:{nodes,base,optional,short,long,variable,weights,start,routeCost,boundary},graph,
   stem:"The diagram shows the paths that are open in a park. An inspector must start and finish at "+start+" and walk along every open path exactly once. None of these paths can be closed. The table shows extra paths that could be opened and the cost, in euros, of opening each one, where $x>0$.",
   table:{head:["Extra path","Opening cost"],rows:order.map(i=>[optional[i],i===variable?"$x$":F(weights[i])])},
   parts:[
    P("Which vertices of the graph of open paths have odd degree?",2,pick(r,[
      O("odd",odd,"Each listed vertex meets three open paths."),
      O("even",even,"These vertices meet two open paths, so their degrees are even."),
      O("all",nodes.slice().sort().join(", "),"The outer loop contributes two paths per vertex; the extra paths do not touch every vertex.")
    ],"odd"),odd+" have degree three. A closed inspection would have to enter and leave each visited vertex, so every degree would be even."),
    P("Opening certain sets of extra paths would make the inspection possible. Which option lists all of these sets?",5,pick(r,[
      O("both",optionsStr(short,long),"Check that each originally odd vertex gains one path."),
      O("mixed",optionsStr([0,1],[2,3,4,5]),"This leaves the degrees of some vertices odd."),
      O("wrong-pair",optionsStr([0,4],[1,2,3,5]),"Check the number of new paths at each originally odd vertex.")
    ],"both"),"The extra paths form the cycle "+route([a,d,b,f,c,e,a])+". Each originally odd vertex needs exactly one of its two extra paths; the other two vertices need both or neither.",
    "If "+optional[0]+" opens, the degree conditions force exactly these paths: "+setString(short)+". If it does not, they force exactly these paths: "+setString(long)+". The original loop keeps both resulting graphs connected."),
    P("Find the value of $x$ for which the two sets of paths in part (b) cost the same.",3,A.int(boundary),
     "The set of paths "+setString(variablePlan)+" costs $x+"+running+"$ euros. The set of paths "+setString(fixedPlan)+" costs "+F(fixedCost)+" euros.",
     "The costs agree at $x="+boundary+"$; the set with the unknown cost is cheaper below this value and the other set is cheaper above it."),
    P("Now let $x="+rv+"$. The cheaper of these two sets of paths is opened. Which is a possible route for the inspection?",3,pick(r,[
      O("valid",route(good),"Each consecutive pair is an open path and each open path is used once."),
      O("short",route(early),"This route is too short to inspect every open path exactly once."),
      O("replay",route(replay),"The first path is used in both directions. An undirected path still counts only once."),
      O("wrong-start",route(wrongStart),"This route starts at a different vertex from the one specified.")
    ],"valid"),"The cheaper set is "+setString(routePlan)+". One valid route is "+route(good)+".",
    "The paths used, in order, are "+good.slice(1).map((v,i)=>edge(good[i],v)).join(", ")+". This lists every open path once.")
   ]};
 }
});
})(typeof window==="undefined"?globalThis:window);
