/* A changing edge allows the learner to distinguish optimality from uniqueness. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+n+"$";
  E.register({
    type:"t3-ai-graph-algorithms",unknown:"mst-tie-and-switch",representation:"table",format:"value",
    home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],levels:[3],calculator:false,syllabus:["3.16"],
    skills:["AI-AHL3.16.kruskal"],title:"Change the cost of a link in a minimum spanning tree",
    build({rng}){
      const L=rng.shuffle(["A","B","C","D"]);
      const [a,b,c,d]=L;
      const edges=[[a,b],[b,c],[c,d],[a,d],[a,c],[b,d]];
      const x=rng.int(2,7),y=x+rng.int(1,4),z=y+rng.int(3,6);
      const change=rng.int(1,2),high=z+change,low=z-change;
      const w=[x,y,z,high,high+rng.int(2,5),high+rng.int(6,9)];
      const label=j=>edges[j].slice().sort().join("–");
      const why=ans.choice(rng,{value:"one-different",text:"The two trees have two links in common, but a different link connects the remaining station."},[
        {value:"both-links",text:"A minimum spanning tree must include both of the links with equal cost.",why:"After one of these links connects the remaining station, the other would make a cycle."},
        {value:"same-order",text:"Changing the order of the links gives two different trees even if the links are the same.",why:"Two trees are different only if they contain different sets of links."},
        {value:"all-four",text:"A spanning tree can use all four of the cheapest links, so no choice between links is needed.",why:"Those four links form a cycle, so they cannot all be in a spanning tree."}
      ]);
      return {params:{edges,w,high,low},stem:"The table shows the cost, in thousands of dollars, of building each possible link between four stations. The links that are built must form a spanning tree. Only the cost of link "+label(3)+" may change.",
        table:{head:["Link","Cost"],rows:rng.shuffle([0,1,2,3,4,5]).map(j=>[label(j),N(w[j])])},
        parts:[
          P("Find the total cost of the minimum spanning tree for the costs in the table, in thousands of dollars.",1,ans.int(x+y+z),
            "Kruskal's algorithm first adds "+label(0)+" and "+label(1)+". Then "+label(2)+" is the cheapest link connecting "+d+". The total is "+N(x+y+z)+"."),
          P("Find the greatest cost of link "+label(3)+", in thousands of dollars, for which it belongs to at least one minimum spanning tree.",2,ans.int(z),
            "The two cheapest links connect "+a+", "+b+" and "+c+". Link "+label(3)+" can connect "+d+" instead of "+label(2)+". The totals are equal when link "+label(3)+" costs "+N(z)+".",
            "At any greater cost, "+label(2)+" is cheaper. The other two links cost more than both of these."),
          P("Find the number of different minimum spanning trees when link "+label(3)+" has this cost.",1,ans.int(2),
            "Both trees contain the two cheapest links. To connect the last station, choose "+label(2)+" or "+label(3)+", but not both."),
          P("Which statement explains why these trees are different?",1,why,
            "The cost is the same, but the choice of the last link changes the set of edges."),
          P("The cost of link "+label(3)+" is now "+N(low)+" thousand dollars. Find the total cost of the minimum spanning tree, in thousands of dollars.",1,ans.int(x+y+low),
            "The cheaper "+label(3)+" now connects the last station. The new total is "+N(x+y+low)+".")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
