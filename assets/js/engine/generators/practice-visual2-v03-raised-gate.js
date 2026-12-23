/* V2-03: finite rail contacts under a vertical lift, including endpoint and tangency distinctions. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t2-v2-raised-gate",sk=["SL2.10.number-of-solutions","SL2.10.solve-analytic","SL2.10.context-apply","SL2.6.vertex"];
  const core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.10","2.6"],skills:sk,representation:"graph",format:"value",situationKey:"finite-gate-rail",calculator:false};
  const intro="The diagram shows a fixed curved arch and a straight rail. The ends of the rail are marked. The rail can be raised vertically without changing its gradient.";
  const ends=s=>" The rail goes from "+M("x="+s.L)+" to "+M("x="+s.R)+", including both ends.";
  function setup(r){
    const c=r.int(4,8),K=r.pick([12,16,20,25,27]), left=r.int(1,2),right=left+1,leftOpen=r.pick([true,false]),m=r.int(1,2),b=r.int(2,5);
    const L=c-left,R=c+right,h0=K-right**2,hMin=K-left**2, which=r.pick(["left","right"]);
    return {c,K,left,right,L,R,h0,hMin,m,b,leftOpen,which};
  }
  const fn=(...coeffs)=>({type:"poly",coeffs});
  function chart(s,h=0,mode="label"){
    const rail=x=>s.b+h+s.m*x;
    const points=mode==="label"?[{x:s.L,y:rail(s.L),label:"A"},{x:s.R,y:rail(s.R),label:"B"}]:[];
    const hi=rail(s.R)+s.K+4;
    return {x:[s.L-1,s.R+1],y:[0,Math.ceil(hi/5)*5],xStep:1,yStep:5,xLabel:"x",yLabel:"Height",points,
      functions:[{fn:fn(s.b+s.K-s.c*s.c,s.m+2*s.c,-1)},{fn:fn(s.b+h,s.m),domain:[s.L,s.R]}],
      alt:"A concave down arch and straight rail, from x="+s.L+" to x="+s.R+". The diagram shows a possible rail position, not all positions."};
  }
  const railText=(s,h=0)=>M("y="+(s.m===1?"":s.m)+"x+"+(s.b+h));
  const gap=(s)=>M("h="+s.K+"-(x-"+s.c+")^2");
  const pair=(s,d)=>[s.c-d,s.c+d];
  const explain=s=>["Where the rail meets the arch, their heights are equal. This gives "+gap(s)+".",
      "This expression has a maximum of "+F(s.K)+" at "+M("x="+s.c)+". At the left end its value is "+F(s.hMin)+".",
      "The right end lies farther from the maximum. The value there is smaller, so it does not change when there are two points of contact."];
  function model(s){
    return ends(s)+" Before it is raised, the rail has equation "+railText(s)+". The height of the arch above this position of the rail is "+M(s.K+"-(x-"+s.c+")^2")+"; a negative value means that the arch is below the rail. The rail is then raised by "+M("h")+" units.";
  }
  const options=(r,lo,hi,open)=>{
    const ops=[
     {id:0,text:M(lo+"\\le h<"+hi)},{id:1,text:M(lo+"<h<"+hi)},
     {id:2,text:M(lo+"\\le h\\le "+hi)},{id:3,text:M("h<"+lo)}
    ].map(a=>({value:a.id,text:a.text}));
    const k=open?1:0;return ans.choice(r,ops[k],ops.filter(x=>x.value!==k));
  };
  register({...core,unknown:"read-marked-rail-end",levels:[1],title:"Raised gate: read the end of the rail",
    build({rng:r}){const s=setup(r);return {graph:chart(s),params:s,stem:intro,parts:[
      P("Write down the "+M("x")+"-coordinate of the "+s.which+" end of the rail.",1,ans.int(s.which==="left"?s.L:s.R),"Read the horizontal coordinate of the marked point at this end.")
    ]};}});
  register({...core,unknown:"check-a-contact-candidate",levels:[2],title:"Raised gate: check a candidate contact",
    build({rng:r}){const s=setup(r),d=r.pick([s.left,s.right]),x=s.c+d,h=s.K-d*d;return {graph:chart(s,0),params:{...s,d,x,h},stem:intro+model(s),parts:[
      P("Find the value of "+M("h")+" for which the rail meets the arch at "+M("x="+x)+".",3,ans.int(h),"Substitute "+M("x="+x)+" into the expression for the height of the arch above the rail. The rail must be raised by this amount.")
    ]};}});
  register({...core,unknown:"filter-contacts-by-rail-ends",levels:[3],title:"Raised gate: filter contacts to the real rail",
    build({rng:r}){const s=setup(r),[u,v]=pair(s,s.right);return {graph:chart(s,0),params:s,stem:intro+model(s)+" In this question "+M("h="+s.h0)+".",parts:[
      P("The raised rail is extended to a full straight line. This line meets the arch at two points. Find the smaller of their "+M("x")+"-coordinates.",3,ans.int(u),...explain(s),"For this value of "+M("h")+" there are two solutions, each at a distance of "+F(s.right)+" from "+M("x="+s.c)+"."),
      P("Find the "+M("x")+"-coordinate of the point where the rail itself, without the extension, meets the arch.",3,ans.int(v),"The smaller solution is not between the ends of the rail. The larger solution is the right end of the rail.")
    ]};}});
  register({...core,unknown:"lift-to-an-edge-contact",levels:[4],title:"Raised gate: recover the lift from one contact",
    build({rng:r}){const s=setup(r),x=s.c+s.left;return {graph:chart(s,0),params:s,stem:intro+model(s)+" The left end of the raised rail is on the arch.",parts:[
      P("Find the value of "+M("h")+".",3,ans.int(s.hMin),...explain(s),"Use the value at the left end."),
      P("Find the "+M("x")+"-coordinate of the other point where the raised rail meets the arch.",3,ans.int(x),"The two points are symmetric about "+M("x="+s.c)+". The second point is also between the ends of the rail.")
    ]};}});
  register({...core,unknown:"classify-two-distinct-contacts",levels:[5],title:"Raised gate: classify all lifts giving two contacts",
    build({rng:r}){const s=setup(r);return {graph:chart(s,0),params:s,stem:intro+model(s)+(s.leftOpen?" A cover on the left end of the rail stops this end from touching the arch, so a point of contact at the left end is not counted. A point of contact at the right end is counted.":" Points of contact at the ends of the rail are counted."),
      parts:[
        P("The raised rail is extended to a full straight line. Find the value of "+M("h")+" for which this line meets the arch at exactly one point.",3,ans.int(s.K),...explain(s),"There is only one solution at the maximum, where the line is a tangent to the arch."),
        P("Find the value of "+M("h")+" for which this line meets the arch at the left end of the rail.",3,ans.int(s.hMin),"Substitute the "+M("x")+"-coordinate of the left end into "+gap(s)+"."),
        P("For which values of "+M("h")+" are two different points of contact counted on the rail?",3,options(r,s.hMin,s.K,s.leftOpen),...explain(s),
          "The lower boundary is "+(s.leftOpen?"not included because of the cover on the left end.":"included because a point of contact at the left end is counted.")+" The maximum is not included because there is then only one point of contact.")
      ]};}});
  // Strict 2.10 extension: count distinct crossings, then bound a span.
  register({...core,syllabus:["2.10"],skills:["SL2.10.number-of-solutions","SL2.10.solve-analytic"],
    situationKey:"four-panel-gate-rail",unknown:"four-contacts-with-required-span",levels:[5],
    title:"Raised gate: fit four contacts with a minimum span",
    build({rng:r}){
      const k=r.int(4,8),p=r.int(8,11),q=r.int(5,7),a=r.int(2,4),b=r.int(2,3),c=r.int(2,3),d=r.int(2,4);
      const target=k+r.int(2,3),example=target-1,j=a+b+c;
      const xs=[0,a,a+b,j,j+d],ys=[0,k+p,k,k+q,k-3];
      const den=(k+p)*(q+3);
      const n=j*den+d*(k+q-target)*(k+p)-a*target*(q+3);
      const shapes=xs.slice(0,-1).map((x,i)=>({type:"line",from:[x,ys[i]],to:[xs[i+1],ys[i+1]]}));
      shapes.push({type:"line",from:[0,example],to:[j+d,example],dashed:true});
      xs.forEach((x,i)=>shapes.push({type:"point",at:[x,ys[i]],label:"("+x+", "+ys[i]+")",dir:i===0?[0,-1]:i===2?[0,-1]:[0,1]}));
      const alt="From left to right, the solid straight segments join "+xs.map((x,i)=>"("+x+", "+ys[i]+")").join(", ")+". The dashed rail is shown at height "+example+".";
      return {params:{xs,ys,k,p,q,a,b,c,d,example,n,den},graph:{shapes,alt},
        stem:"The solid line in the diagram is made of four straight line segments. It shows the top edge of a screen. The dashed line is a rail, which stays horizontal and goes across the whole screen. The height of the rail can be changed, but it must be an integer. A point of contact is a point where the rail meets the edge of the screen.",
        parts:[
          P("Find the smallest height of the rail for which there are four different points of contact.",2,ans.int(k+1),"There are four points of contact when the rail is above the lowest point between the two peaks and below the lower peak. At the height of that lowest point, two of the four points become one."),
          P("The rail is at the height "+F(example)+", as shown in the diagram. Find the "+M("x")+"-coordinate of the first point of contact from the left.",2,ans.frac(a*example,k+p),"The first line segment rises "+F(k+p)+" units over "+F(a)+" horizontal units. Use this same ratio to reach the given height."),
          P("At the same height, find the "+M("x")+"-coordinate of the last point of contact.",2,ans.frac(j*(q+3)+d*(k+q-example),q+3),"The last line segment falls "+F(q+3)+" units over "+F(d)+" horizontal units. Start from the second peak and find how far to the right the segment reaches the given height."),
          P("There must be four different points of contact, and the first and last points must be at least "+M(fmt.frac(n,den))+" units apart. Find the greatest possible height of the rail.",3,ans.int(target),
            "As the rail rises, the first point of contact moves right and the last moves left. The distance between them decreases.",
            "Set the difference between the "+M("x")+"-coordinates of these two points equal to the required distance. Then check that the height is between the lowest point in the middle and the lower peak.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
