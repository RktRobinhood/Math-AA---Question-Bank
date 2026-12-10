/* Original Practice Challenge W2-08 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num}=fmt;
  const M=x=>"$"+x+"$", N=x=>M(num(x));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  const pairs=[[[0,1],2],[[0,2],1],[[1,2],0]];
  const labels=["A","B","C"], letters=["x","y","z"];
  function cuboid() {
    const V={P:[0,0],B:[8,0],C:[10.8,1.8],D:[2.8,1.8],E:[0,5.4],F:[8,5.4],Q:[10.8,7.2],H:[2.8,7.2],R:[8,3.24]};
    const line=(from,to,extra={})=>({type:"line",from,to,...extra});
    const edge=(ab,extra={})=>line(V[ab[0]],V[ab[1]],extra);
    const pt=(at,label,dir)=>({type:"point",at,label,dir});
    const text=(at,value)=>({type:"text",at,text:value});
    // One schematic example: joining the x-wide and y-wide faces. No sample dimensions are supplied.
    const left=[0.6,-7.2], lowerSeam=[6.6,-7.2], right=[10.6,-7.2];
    const tl=[0.6,-2.8], upperSeam=[6.6,-2.8], tr=[10.6,-2.8];
    const seam=[6.6,-4.56];
    return {alt:"Two views of one surface route. On the cuboid, the cable goes from P to Q across two adjoining faces. Unfolding the faces makes one rectangle, of width x plus y and height z. The cable is its diagonal; the dashed line is the fold between the faces.",shapes:[
      text([5.4,8.5],"On the cuboid"),
      edge("PB",{label:"x"}),edge("BC",{label:"y"}),edge("PE",{label:"z"}),
      ...["BF","EF","CQ","FQ","QH","EH"].map(ab=>edge(ab)),
      ...["PD","DC","DH"].map(ab=>edge(ab,{dashed:true})),
      edge("PR",{arrow:"mid"}),edge("RQ",{arrow:"mid"}),pt(V.P,"P",[-1,0]),pt(V.Q,"Q",[1,0]),
      text([5.4,-1.55],"Faces laid flat"),
      line(left,lowerSeam,{label:"x",side:-1}),line(lowerSeam,right,{label:"y",side:-1}),
      line(left,tl,{label:"z"}),line(tl,tr),line(tr,right),
      line(lowerSeam,upperSeam,{dashed:true}),line(left,seam,{arrow:"mid"}),line(seam,tr,{arrow:"mid"}),
      pt(left,"P",[-1,1]),pt(tr,"Q",[1,1])
    ]};
  }
  E.register({
    home:"aa-sl",notFor:["ai-sl","ai-hl"],calculator:false,
    type:"t3-cuboid-surface-route",unknown:"compare-three-unfolded-strips-and-explain-ties",
    representation:"table",format:"value",levels:[5],syllabus:["3.1"],
    skills:["SL3.1.distance-3d"],title:"Choose the shortest of three routes on a cuboid",
    build({rng}){
      const x=rng.int(2,7),y=x+rng.int(1,5),z=y+rng.int(1,6);
      const mode=rng.pick(["different","different","two","cube"]);
      const dims=rng.shuffle(mode==="cube"?[x,x,x]:mode==="two"?[x,y,y]:[x,y,z]);
      const plans=rng.shuffle(pairs);
      const val=plans.map(([[i,j],k])=>(dims[i]+dims[j])**2+dims[k]**2);
      const base=dims.reduce((s,n)=>s+n*n,0), best=Math.min(...val);
      const mask=val.map((v,i)=>v===best?labels[i]:"").join("");
      const label=(v)=>v.length===1?"Only "+v+".":v.length===2?v[0]+" and "+v[1]+" tie.":"All three tie.";
      const equalOpts=["A","B","C","AB","AC","BC","ABC"].map(v=>O(v,label(v),"Compare all three squared lengths. Include every plan that attains the smallest value."));
      const plausible=equalOpts.filter(c=>c.value!==mask);
      const rules=[
        O("small","Join the two smallest dimensions.","The common squared terms cancel; compare the products of the joined dimensions."),
        O("large","Join the two largest dimensions.","That makes the additional product larger, not smaller."),
        O("extremes","Join the smallest and largest dimensions.","The middle dimension is no larger than the largest, so pairing it with the smallest cannot make the product larger."),
      ];
      return {
        graph:cuboid(),params:{dims,plans,mode},
        stem:"A cable connects opposite vertices "+M("P")+" and "+M("Q")+" of a cuboid. Its edge lengths "+M("x,y,z")+" in centimetres are "+dims.map(N).join(", ")+", respectively. The cable stays on the surface. The table gives three plans, each using two faces that share an edge. In the example, the faces of widths $x$ and $y$ are laid flat side by side. In the flat view, the dashed line is the edge where the two faces meet. The cable becomes the diagonal from $P$ to $Q$. Use the table to do the same for each plan.",
        table:{head:["Plan","Widths joined","Height of strip"],rows:plans.map(([[i,j],k],row)=>[labels[row],M(letters[i]+"\\text{ and }"+letters[j]),M(letters[k])])},
        parts:[
          ...plans.map(([[i,j],k],row)=>P("Find the square of the cable length for plan "+labels[row]+".",1,ans.int(val[row]),[
            "After unfolding, the rectangular strip has width "+N(dims[i]+dims[j])+" and height "+N(dims[k])+".",
            "By Pythagoras, the square of its diagonal is "+M("("+dims[i]+"+"+dims[j]+")^2+"+dims[k]+"^2="+num(val[row]))+"."])),
          P("Which plan or plans are shortest?",2,ans.choice(rng,equalOpts.find(c=>c.value===mask),rng.shuffle(plausible),4),[
            "All lengths are positive, so compare their squares directly. The smallest square is "+N(best)+".",
            label(mask)]),
          P("A student calculates "+M("\\sqrt{"+num(base)+"}")+" centimetres instead. What has the student measured?",2,
            ans.choice(rng,O("inside","The straight distance through the cuboid.","The straight line between opposite vertices passes through the cuboid’s interior."),
             [O("face","A diagonal of a single face.","A face diagonal uses only two edge dimensions."),O("tie","One of the shortest permitted surface routes.","Unfolding introduces a positive cross term that the straight-line calculation leaves out.")],3),[
               "This uses "+M("x^2+y^2+z^2")+" for the space diagonal. The cable must stay on the surface."]),
          P("If all three edge lengths differ, which widths should be joined to make the shortest of these routes?",2,
            ans.choice(rng,rules[0],rules.slice(1),3),[
              "Adding two widths before squaring gives an extra product term: "+M("(x+y)^2+z^2=x^2+y^2+z^2+2xy")+".",
              "The other plans have the same sum of squares plus twice the corresponding product. Positive dimensions give the smallest product when the two smallest are paired. Equal upper dimensions can produce a tie; a cube gives three."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
