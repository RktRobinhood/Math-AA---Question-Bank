/* V10: complete a network under exact local degree rules and total connection costs. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t3-v10-rail-network-repair",core={type,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["3.14"],
    skills:["AI-AHL3.14.model-as-graph","AI-AHL3.14.vertex-degree","AI-AHL3.14.classify-graph"],representation:"graph",format:"value",situationKey:"rail-network-repair"};
  const letters=["A","B","C","D","E","F","G","H","I"];
  const roads2=[[0,1],[1,2],[3,4],[4,5]], roads3=[...roads2,[6,7],[7,8]];
  const edges2=[[0,3],[0,5],[2,3],[2,5]];
  const edges3=[...edges2,[0,6],[0,8],[2,6],[2,8],[3,6],[3,8],[5,6],[5,8]];
  const name=([i,j])=>letters[i]+" to "+letters[j];
  const key=(a,b)=>a<b?a+":"+b:b+":"+a;
  function figure(n){
    const loc=Array.from({length:3*n},(_,i)=>[4*(i%3),-2.7*Math.floor(i/3)]);
    const roads=n===2?roads2:roads3;
    const shapes=roads.map(([a,b])=>({type:"line",from:loc[a],to:loc[b]}));
    for(let i=0;i<loc.length;i++){const [x,y]=loc[i];
      shapes.push({type:"circle",centre:[x,y],radius:.12,fill:true});
      shapes.push({type:"text",at:[x,y+.55],text:letters[i]});
    }
    return {shapes,alt:"Current network. Existing connections: "+roads.map(name).join("; ")+". The separate rows are not connected."};
  }
  function setup(rng){
    const costs=edges3.map(()=>rng.int(2,17)), e=rng.int(0,3),v=rng.int(0,5),allowance=rng.int(3,8);
    const map=new Map(edges3.map(([a,b],i)=>[key(a,b),costs[i]]));
    const repair2=[[edges2[0],edges2[3]],[edges2[1],edges2[2]]];
    const value=(roads)=>roads.reduce((acc,[a,b])=>acc+map.get(key(a,b)),0);
    const repair3=[];
    for(const a of [0,2])for(const b of [3,5])for(const c of [6,8])
      repair3.push([[a,b],[2-a,14-c],[8-b,c]]);
    const all=repair3.map(value);
    const stem="The diagram shows the junctions and links of a railway network. Trains can use each link in both directions. A new link must join junctions in two different rows. New links can cross each other without forming a junction.";
    const rule=" The repaired network must be connected and have exactly two links at every junction.";
    const table=(n)=>({head:["New link","Cost"],rows:(n===2?edges2:edges3).map((ed,i)=>[name(ed),N(costs[i])])});
    return {costs,e,v,allowance,repair2,repair3,value,all,stem,rule,table,params:{costs,e,v,allowance}};
  }
  register({...core,unknown:"count-the-existing-links-at-a-junction",title:"Rail repair: find a junction degree",levels:[1],calculator:false,
    build({rng}){const s=setup(rng),rows=rng.int(2,3);if(rows===3)s.v=rng.int(0,8);
      const n=roads3.filter(ed=>ed.includes(s.v)).length;
      return {graph:figure(rows),params:{...s.params,v:s.v,rows},stem:s.stem,parts:[
        P("Find the degree of junction "+letters[s.v]+".",2,ans.int(n),"Count the links that meet at this junction.")
      ]};}});
  const joinByEnds=[
    [[1,4]],
    [[0,4],[2,4],[1,3],[1,5]],
    edges2
  ];
  register({...core,unknown:"join-two-rows-with-one-link",title:"Rail repair: join two separate rows",levels:[2],calculator:false,
    build({rng}){const s=setup(rng),ed=rng.pick(rng.pick(joinByEnds)), endpoint=([0,2,3,5].includes(ed[0])?1:0)+([0,2,3,5].includes(ed[1])?1:0), remaining=4-endpoint;
      return {graph:figure(2),params:{...s.params,joined:ed},stem:s.stem+" A new link is built from "+name(ed)+".",parts:[
        P("After the new link is built, find the number of junctions that have degree one.",2,ans.int(remaining),
          "Before the new link, the four ends have degree one. The two middle junctions already have degree two.",
          N(endpoint)+" of the new link's endpoints were among the four ends. They no longer have degree one.",
          M("4-"+endpoint+"="+remaining)+" junctions still have degree one."),
        P("After the new link is built, find the number of junctions that can be reached from A, including A itself.",2,ans.int(6),
          "The new link connects the two rows. Starting in either row, you can now reach all the junctions.")
      ]};}});
  register({...core,unknown:"enumerate-two-row-repairs",title:"Rail repair: enumerate ways to satisfy the degree rule",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),condition=rng.int(0,2),initial=condition===0?null:rng.pick(edges2);
      const uses=(pair,edge)=>pair.some(e=>e===edge);
      const first=initial?s.repair2.filter(pair=>!uses(pair,initial)):s.repair2;
      const second=rng.pick(edges2.filter(edge=>edge!==initial&&(!initial||first.some(pair=>uses(pair,edge))===(condition===2))));
      const after=first.filter(pair=>!uses(pair,second));
      const matchText=pair=>pair.map(name).join(" and ");
      return {graph:figure(2),params:{...s.params,closedFirst:initial,closedSecond:second},stem:s.stem+s.rule+(initial?" A new link from "+name(initial)+" cannot be built.":""),parts:[
        P("Find the number of different sets of new links that repair the network.",3,ans.int(first.length),
          "The middle junctions already have degree two. Each endpoint needs one additional link.",
          "If every new link can be built, the two possible sets are "+s.repair2.map(matchText).join("; or ")+".",
          initial?"One set uses the link that cannot be built, so only "+matchText(first[0])+" is left.":"Both sets are possible."),
        P("A new link from "+name(second)+(initial?" also":"")+" cannot be built. Find the number of sets of new links that can still repair the network.",2,ans.int(after.length),
          after.length?"The set "+matchText(after[0])+" can still be built.":"The only remaining set uses this link, so the network cannot be repaired.")
      ]};}});
  register({...core,niceOk:true,unknown:"compare-the-cost-of-two-repairs",title:"Rail repair: choose between the two matching patterns",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),a=s.value(s.repair2[0]),b=s.value(s.repair2[1]);return {
      graph:figure(2),table:s.table(2),params:s.params,stem:s.stem+s.rule+" The table shows the only new links that can be built and their costs.",parts:[
        P("If the link from A to D must be used, find the total cost of the new links.",3,ans.int(a),
          "Using A to D leaves C and F as the two endpoints still needing a link."),
        P("Find the smallest total cost if the link from A to D does not have to be used.",3,ans.int(Math.min(a,b)),
          "Compare the first repair with the alternative that links A to F and C to D. Their costs are "+N(a)+" and "+N(b)+".")
      ]};}});
  register({...core,unknown:"repair-three-rows-under-a-budget",title:"Rail repair: repair three rows within a budget",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),least=Math.min(...s.all),budget=least+s.allowance;
      return {graph:figure(3),table:s.table(3),params:s.params,stem:s.stem+s.rule+" The table shows the only new links that can be built and their costs. The budget is "+N(budget)+".",parts:[
        P("Ignoring the cost, find the number of different sets of new links that repair the network.",3,ans.int(s.all.length),
          "Each separated row has exactly two ends needing a link. To make one connected network, each row must link once to each of the other two rows.",
          "For each row there are two ways to decide which end links to which neighbour. Multiply these independent choices."),
        P("Find the minimum cost of repairing the network.",3,ans.int(least),
          "Use the endpoint choices to list all valid sets, adding the three costs for each. The costs, in increasing order, are "+s.all.slice().sort((x,y)=>x-y).map(N).join(", ")+".",
          "Take the smallest valid total, not simply the three cheapest individual links."),
        P("Find the greatest amount of the budget that can be left after the network is repaired.",2,ans.int(s.allowance),
          "Subtract the minimum cost from the budget.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
