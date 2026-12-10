/* V2-03: finite rail contacts under a vertical lift, including endpoint and tangency distinctions. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t2-v2-raised-gate",sk=["SL2.10.number-of-solutions","SL2.10.solve-analytic","SL2.10.context-apply","SL2.6.vertex"];
  const core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.10","2.6"],skills:sk,representation:"graph",format:"value",situationKey:"finite-gate-rail",calculator:false};
  const intro="The curved arch is fixed. The solid rail can be raised without changing its slope. A contact counts only on the part of the rail between the marked ends.";
  const orient=" Worked example, on a different board: if a rail runs from "+M("x=3")+" to "+M("x=7")+", a meeting of the extended lines at "+M("x=8")+" does not count.";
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
    return {x:[s.L-1,s.R+1],y:[0,Math.ceil(hi/5)*5],xStep:1,yStep:5,xLabel:"Track x",yLabel:"Height",points,
      functions:[{fn:fn(s.b+s.K-s.c*s.c,s.m+2*s.c,-1)},{fn:fn(s.b+h,s.m),domain:[s.L,s.R]}],
      alt:"A concave down arch and straight rail, from x="+s.L+" to x="+s.R+". The diagram shows a possible rail position, not all positions."};
  }
  const railText=(s,h=0)=>M("y="+(s.m===1?"":s.m)+"x+"+(s.b+h));
  const gap=(s)=>M("h="+s.K+"-(x-"+s.c+")^2");
  const pair=(s,d)=>[s.c-d,s.c+d];
  const explain=s=>["At contact, the raised rail height equals the arch height. Cancelling the unraised rail equation gives "+gap(s)+".",
      "That difference has a maximum of "+F(s.K)+" at "+M("x="+s.c)+". At the left end its value is "+F(s.hMin)+".",
      "The right end lies farther from the maximum. Its smaller value does not restrict when two distinct contacts are possible."];
  function model(s){
    return " At a track coordinate "+M("x")+", the unraised rail height is "+railText(s)+". The arch is "+F(s.K)+" minus "+M("(x-"+s.c+")^2")+" units from that unraised height (positive means above it). A lift of "+M("h")+" adds "+M("h")+" to the rail height. The marked rail extends from "+F(s.L)+" to "+F(s.R)+".";
  }
  const options=(r,lo,hi,open)=>{
    const ops=[
     {id:0,text:M(lo+"\\le h<"+hi)},{id:1,text:M(lo+"<h<"+hi)},
     {id:2,text:M(lo+"\\le h\\le "+hi)},{id:3,text:M("h<"+lo)}
    ].map(a=>({value:a.id,text:a.text}));
    const k=open?1:0;return ans.choice(r,ops[k],ops.filter(x=>x.value!==k));
  };
  register({...core,unknown:"read-marked-rail-end",levels:[1],title:"Raised gate: read the end of the rail",
    build({rng:r}){const s=setup(r);return {graph:chart(s),params:s,stem:intro+orient+" Use the labels in the diagram.",parts:[
      P("Read the track coordinate of the "+s.which+" end of the solid rail.",1,ans.int(s.which==="left"?s.L:s.R),"Read the horizontal coordinate of the named endpoint.")
    ]};}});
  register({...core,unknown:"check-a-contact-candidate",levels:[2],title:"Raised gate: check a candidate contact",
    build({rng:r}){const s=setup(r),d=r.pick([s.left,s.right]),x=s.c+d,h=s.K-d*d;return {graph:chart(s,0),params:{...s,d,x,h},stem:intro+orient+model(s)+" The operator wants contact at "+M("x="+x)+".",parts:[
      P("Find the lift needed to make contact at this coordinate.",3,ans.int(h),"Substitute the coordinate in the arch minus the unraised rail height. That difference is the required lift.")
    ]};}});
  register({...core,unknown:"filter-contacts-by-rail-ends",levels:[3],title:"Raised gate: filter contacts to the real rail",
    build({rng:r}){const s=setup(r),[u,v]=pair(s,s.right);return {graph:chart(s,0),params:s,stem:intro+orient+model(s)+" The lift is "+F(s.h0)+". Both marked ends count.",parts:[
      P("Find the smaller coordinate where the extended rail and the arch meet.",3,ans.int(u),...explain(s),"This lift gives two positions a distance of "+F(s.right)+" from the maximum."),
      P("Find the coordinate where the contact actually counts.",3,ans.int(v),"The left mathematical solution lies outside the marked rail. The right solution is the included right endpoint.")
    ]};}});
  register({...core,unknown:"lift-to-an-edge-contact",levels:[4],title:"Raised gate: recover the lift from one contact",
    build({rng:r}){const s=setup(r),x=s.c+s.left;return {graph:chart(s,0),params:s,stem:intro+orient+model(s)+" The left marked endpoint is allowed and must touch the arch.",parts:[
      P("Find the necessary lift.",3,ans.int(s.hMin),...explain(s),"Evaluate the height difference at the left endpoint."),
      P("Find the other track coordinate where the rail touches the arch at that lift.",3,ans.int(x),"The two contacts are symmetric about "+M("x="+s.c)+". The right contact remains between the marked ends.")
    ]};}});
  register({...core,unknown:"classify-two-distinct-contacts",levels:[5],title:"Raised gate: classify all lifts giving two contacts",
    build({rng:r}){const s=setup(r);return {graph:chart(s,0),params:s,stem:intro+orient+model(s)+(s.leftOpen?" A guard covers the left endpoint, so a contact right at that endpoint does not count. The right endpoint still counts.":" Contacts exactly at the marked ends count."),
      parts:[
        P("Find the lift at which the two mathematical solutions merge.",3,ans.int(s.K),...explain(s),"There is just one tangency at the maximum."),
        P("Find the lift at which the left mathematical solution reaches the marked left endpoint.",3,ans.int(s.hMin),"Substitute the left endpoint into "+gap(s)+"."),
        P("Which range of lifts gives two distinct valid contacts?",3,options(r,s.hMin,s.K,s.leftOpen),...explain(s),
          "The lower boundary is "+(s.leftOpen?"excluded because the guard covers that endpoint.":"included because the contact at that endpoint counts.")+" The maximum is excluded because the two solutions coincide.")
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
        stem:"The solid line shows the edge of a four-panel screen. The dashed rail can slide up and down but stays horizontal and spans the whole screen. A contact is a point where the rail meets the edge. A vertex shared by two panels counts as one point. All chosen rail heights must be whole numbers.",
        parts:[
          P("What is the smallest height giving four distinct contacts?",2,ans.int(k+1),"Four separate crossings occur above the inner low point and below the lower of the two peaks. At the inner low point the middle two crossings coincide."),
          P("At the drawn height "+F(example)+", find the horizontal coordinate of the first contact from the left.",2,ans.frac(a*example,k+p),"The left panel rises "+F(k+p)+" units over "+F(a)+" horizontal units. Use this same ratio to reach the given height."),
          P("At the same height, find the horizontal coordinate of the last contact.",2,ans.frac(j*(q+3)+d*(k+q-example),q+3),"The right panel falls "+F(q+3)+" units over "+F(d)+" horizontal units. Start from the second peak and find how far right the panel reaches the given height."),
          P("What is the greatest height giving four distinct contacts when the first and last contacts must be at least "+M(fmt.frac(n,den))+" units apart?",3,ans.int(target),
            "As the rail rises, the first contact moves right and the last moves left. Their separation decreases.",
            "Set the difference of the outer crossing coordinates equal to the required separation, then check the whole-number height is strictly between the inner low point and the lower peak.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
