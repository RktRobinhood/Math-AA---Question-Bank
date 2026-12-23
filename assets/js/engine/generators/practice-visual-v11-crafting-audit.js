/* V11: one illustrated inventory, from translating a recipe to auditing a report. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const type="t1-v11-crafting-scoreboard-audit", core={type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["1.16"],skills:["AHL1.16.set-up-system","AHL1.16.row-reduction","AHL1.16.solve-unique"],
    format:"value",representation:"graph",situationKey:"crafting-scoreboard-audit"};
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x));
  const symbol=["circle","square","diamond"];
  const stem="In a crafting game, each circle is worth $a$ points, each square is worth $b$ points and each diamond is worth $c$ points. Each row of the diagram shows the pieces used to make one item and the total number of points.";
  function figure(rows,totals){
    const shapes=[], alt=[];
    const squares=(x,y,n)=>({type:"polygon",points:[[x-n,y-n],[x+n,y-n],[x+n,y+n],[x-n,y+n]],fill:true});
    const diamond=(x,y,n)=>({type:"polygon",points:[[x-n,y],[x,y-n],[x+n,y],[x,y+n]],fill:true});
    rows.forEach((v,i)=>{
      const y=-3*i;
      shapes.push({type:"text",at:[-3.05,y],text:"Row "+(i+1)});
      v.forEach((n,j)=>{
        const x=3*j;
        shapes.push(j===0?{type:"circle",centre:[x,y],radius:.19,fill:true}:j===1?squares(x,y,.19):diamond(x,y,.25));
        shapes.push({type:"text",at:[x+1.00,y],text:"× "+n});
      });
      shapes.push({type:"text",at:[10.0,y],text:totals[i]===null?"? pts":totals[i]+" pts"});
      alt.push("Row "+(i+1)+": "+v.map((n,j)=>n+" "+symbol[j]+(n===1?"":" pieces")).join(", ")+"; "+(totals[i]===null?"points to be checked":totals[i]+" points"));
    });
    return {shapes,alt:alt.join(". ")+"."};
  }
  function setup(rng){
    const a=rng.int(2,9), b=rng.int(4,9), c=rng.int(2,7), f=rng.int(2,4), k=rng.int(4,6), d=k-2;
    const rows=[[1,1,1],[f,1,1],[1,2,k]];
    const totals=[a+b+c,f*a+b+c,a+2*b+k*c], short=totals[0]-a;
    return {a,b,c,f,k,d,rows,totals,short,params:{rows,totals},eliminate:"Row $2$ minus row $1$ gives "+M((f-1===1?"":f-1)+"a="+(totals[1]-totals[0]))+", so "+M("a="+a)+". Row $1$ now gives "+M("b+c="+short)+".",
      reduced:r=>"In row $3$, subtract $a$ and then subtract $2(b+c)$ to give "+M(d+"c="+(r-a-2*short))+"."};
  }
  register({...core,unknown:"read-a-scoring-equation",title:"Crafting game: read an equation from the diagram",levels:[1],calculator:false,format:"mcq",
    build({rng}){const s=setup(rng),k=s.k,r=s.totals[2];
      const options=[M("a+2b+"+k+"c="+r),M("a+"+k+"b+2c="+r),M("2a+b+"+k+"c="+r),M("a+2b+"+(k+1)+"c="+r)];
      return {stem,graph:figure(s.rows,s.totals),params:s.params,parts:[
        P("Which equation represents row $3$?",2,ans.choice(rng,{text:options[0],value:options[0]},options.slice(1).map(text=>({text,value:text}))),
          "Row $3$ has one circle, two squares and "+N(k)+" diamonds. Their points add to "+N(r)+".")
      ]};}});
  register({...core,unknown:"eliminate-from-two-score-reports",title:"Crafting game: use two rows",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {stem,graph:figure(s.rows.slice(0,2),s.totals.slice(0,2)),params:s.params,parts:[
      P("Find the value of $a$.",2,ans.int(s.a),"Rows $1$ and $2$ have the same numbers of squares and diamonds. Subtract the totals to find the value of the extra circles.",s.eliminate),
      P("Find the value of $b+c$.",2,ans.int(s.short),"Subtract the value of $a$ from the total for row $1$.")
    ]};}});
  register({...core,unknown:"solve-the-three-score-reports",title:"Crafting game: find all three values",levels:[3],calculator:false,
    build({rng}){const s=setup(rng);return {stem,graph:figure(s.rows,s.totals),params:s.params,parts:[
      P("Find the value of $a$.",2,ans.int(s.a),s.eliminate),
      P("Find the value of $c$.",2,ans.int(s.c),s.reduced(s.totals[2]),"Divide by "+N(s.d)+"."),
      P("Find the value of $b$.",2,ans.int(s.b),"Subtract "+N(s.c)+" from "+N(s.short)+".")
    ]};}});
  register({...core,niceOk:true,unknown:"audit-a-reported-total",title:"Crafting game: check a total",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),mode=rng.int(0,2),r=s.totals[2]+[0,1,-s.d*(s.c+1)][mode];
      const reasons=["All three values are non-negative whole numbers.","The value of $c$ is not a whole number.","The value of $c$ is negative."];
      return {stem:stem+" By the rules of the game, each piece is worth a non-negative whole number of points. The total for row $3$ may not be correct.",graph:figure(s.rows,[...s.totals.slice(0,2),r]),params:{...s.params,r},parts:[
        P("Use the three totals shown to find the value of $c$. Give an exact answer.",4,ans.frac(r-s.a-2*s.short,s.d),s.eliminate,s.reduced(r),"Solve for $c$."),
        P("Which statement is true for the values of $a$, $b$ and $c$ given by the three totals?",2,ans.choice(rng,{text:reasons[mode],value:mode},reasons.flatMap((text,i)=>i===mode?[]:[{text,value:i}])),
          reasons[mode]+" A solution of the three equations does not always satisfy the rules of the game.")
      ]};}});
  register({...core,unknown:"compare-possible-scoreboard-corrections",title:"Crafting game: which totals are possible?",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),mode=rng.int(0,3),[lo,hi]=[[s.c-1,s.c+1],[s.c,s.c+1],[s.c+2,s.c+3],[s.c+1,s.c+1]][mode];
      const r=s.totals[2], options=[r-s.d,r,r+1,r+s.d], valid=options.filter(t=>{
        const c=(t-s.a-2*s.short)/s.d;
        return Number.isInteger(c)&&c>=lo&&c<=hi&&c<=s.short;
      });
      const range=lo===hi?"exactly "+N(lo)+" points":"between "+N(lo)+" and "+N(hi)+" points, inclusive";
      return {stem:stem+" The totals for rows $1$ and $2$ are correct. Each piece is worth a non-negative whole number of points, and each diamond is worth "+range+". The total for row $3$ is missing. The totals suggested for it are "+options.map(N).join(", ")+".",graph:figure(s.rows,[...s.totals.slice(0,2),null]),params:{...s.params,lo,hi,options},parts:[
        P("Find the number of suggested totals for row $3$ that can be correct.",6,ans.int(valid.length),s.eliminate,
          "For each suggested total, subtract "+N(s.a+2*s.short)+" and divide by "+N(s.d)+". Keep only whole-number values of $c$ that are in the given range and make $b$ non-negative.",
          valid.length?"Possible totals: "+valid.map(N).join(", ")+".":"None of the suggested totals satisfies all the conditions."),
        P("Find the greatest possible value of $b$. Enter $0$ if no suggested total can be correct.",2,ans.int(valid.length?s.short-(Math.min(...valid)-s.a-2*s.short)/s.d:0),valid.length?"Since "+M("b+c="+s.short)+", the greatest value of $b$ comes from the smallest possible value of $c$.":"No suggested total can be correct, so enter "+N(0)+".")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
