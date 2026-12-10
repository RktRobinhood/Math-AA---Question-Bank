/* A changing edge allows the learner to distinguish optimality from uniqueness. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+n+"$";
  E.register({
    type:"t3-ai-graph-algorithms",unknown:"mst-tie-and-switch",representation:"table",format:"value",
    home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],levels:[3],calculator:false,syllabus:["3.16"],
    skills:["AI-AHL3.16.kruskal"],title:"When a changing link creates two minimum spanning trees",
    build({rng}){
      const L=rng.shuffle(["A","B","C","D"]);
      const [a,b,c,d]=L;
      const edges=[[a,b],[b,c],[c,d],[a,d],[a,c],[b,d]];
      const x=rng.int(2,7),y=x+rng.int(1,4),z=y+rng.int(3,6);
      const change=rng.int(1,2),high=z+change,low=z-change;
      const w=[x,y,z,high,high+rng.int(2,5),high+rng.int(6,9)];
      const label=j=>edges[j].slice().sort().join("–");
      const why=ans.choice(rng,{value:"one-different",text:"The two trees share their first two links and differ in the link that connects the remaining station."},[
        {value:"both-links",text:"A minimum spanning tree must include both tied links.",why:"After one tied link connects the remaining station, the other would make a cycle."},
        {value:"same-order",text:"Changing the order of the links gives two different trees even if the links are the same.",why:"Two trees are different only if they contain different sets of links."},
        {value:"all-four",text:"A spanning tree can use all four links around the outside to avoid choosing between the tied links.",why:"Those four links form a cycle, so they cannot all be in a spanning tree."}
      ]);
      return {params:{edges,w,high,low},stem:"A network connects four stations. The table lists every possible link and its cost in whole units. A connection plan must span all stations with no cycles. Only the cost of link "+label(3)+" might change.",
        table:{head:["Link","Cost"],rows:rng.shuffle([0,1,2,3,4,5]).map(j=>[label(j),N(w[j])])},
        parts:[
          P("Find the total cost of the minimum spanning tree using the original costs.",1,ans.int(x+y+z),
            "Kruskal's algorithm first adds "+label(0)+" and "+label(1)+". Then "+label(2)+" is the cheapest link connecting "+d+". The total is "+N(x+y+z)+"."),
          P("What is the largest cost at which link "+label(3)+" belongs to at least one minimum spanning tree?",2,ans.int(z),
            "The two cheapest fixed links connect "+a+", "+b+" and "+c+". Link "+label(3)+" can connect "+d+" instead of "+label(2)+". Both yield the same total at "+N(z)+".",
            "Any higher price makes "+label(2)+" cheaper. The two remaining links cost more than either at this boundary."),
          P("At that cost, how many different minimum spanning trees are there?",1,ans.int(2),
            "The two cheapest links are fixed. To connect the last station, choose "+label(2)+" or "+label(3)+", but not both."),
          P("Which statement explains why these trees are different?",1,why,
            "The cost is the same, but the choice of the last link changes the set of edges."),
          P("Find the new minimum total cost if link "+label(3)+" costs "+N(low)+".",1,ans.int(x+y+low),
            "The cheaper "+label(3)+" now connects the last station. The new total is "+N(x+y+low)+".")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
