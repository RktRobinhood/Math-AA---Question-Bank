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
  const stem="In a crafting game, circle, square and diamond pieces have fixed point values. Each panel row shows its recipe and the total points. The values of one circle, square and diamond piece are $a$, $b$ and $c$ respectively.";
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
    return {a,b,c,f,k,d,rows,totals,short,params:{rows,totals},eliminate:"Row two minus row one gives "+M((f-1===1?"":f-1)+"a="+(totals[1]-totals[0]))+", so "+M("a="+a)+". Row one now gives "+M("b+c="+short)+".",
      reduced:r=>"Using row three, subtract $a$ and then subtract $2(b+c)$ to give "+M(d+"c="+(r-a-2*short))+"."};
  }
  register({...core,unknown:"read-a-scoring-equation",title:"Crafting audit: read the third recipe",levels:[1],calculator:false,format:"mcq",
    build({rng}){const s=setup(rng),k=s.k,r=s.totals[2];
      const options=[M("a+2b+"+k+"c="+r),M("a+"+k+"b+2c="+r),M("2a+b+"+k+"c="+r),M("a+2b+"+(k+1)+"c="+r)];
      return {stem,graph:figure(s.rows,s.totals),params:s.params,parts:[
        P("Which equation matches row three?",2,ans.choice(rng,{text:options[0],value:options[0]},options.slice(1).map(text=>({text,value:text}))),
          "Row three has one circle, two squares and "+N(k)+" diamonds. Their points add to "+N(r)+".")
      ]};}});
  register({...core,unknown:"eliminate-from-two-score-reports",title:"Crafting audit: cancel the shared pieces",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {stem,graph:figure(s.rows.slice(0,2),s.totals.slice(0,2)),params:s.params,parts:[
      P("Find the point value of one circle.",2,ans.int(s.a),"The square and diamond counts match. Subtract the totals to isolate the extra circles.",s.eliminate),
      P("Find the combined point value of one square and one diamond.",2,ans.int(s.short),"Remove the circle's points from the total for row one.")
    ]};}});
  register({...core,unknown:"solve-the-three-score-reports",title:"Crafting audit: recover all three point values",levels:[3],calculator:false,
    build({rng}){const s=setup(rng);return {stem,graph:figure(s.rows,s.totals),params:s.params,parts:[
      P("Find the point value of one circle.",2,ans.int(s.a),s.eliminate),
      P("Find the point value of one diamond.",2,ans.int(s.c),s.reduced(s.totals[2]),"Divide by "+N(s.d)+"."),
      P("Find the point value of one square.",2,ans.int(s.b),"Subtract "+N(s.c)+" from "+N(s.short)+".")
    ]};}});
  register({...core,niceOk:true,unknown:"audit-a-reported-total",title:"Crafting audit: test a reported total",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),mode=rng.int(0,2),r=s.totals[2]+[0,1,-s.d*(s.c+1)][mode];
      const reasons=["All three values are non-negative whole numbers.","The diamond value is not a whole number.","The diamond value is negative."];
      return {stem:stem+" Each piece must be worth a non-negative whole number of points. Check the displayed reports as written.",graph:figure(s.rows,[...s.totals.slice(0,2),r]),params:{...s.params,r},parts:[
        P("Solve the equations over the real numbers to find the value of $c$ implied by the three reports. Give an exact value.",4,ans.frac(r-s.a-2*s.short,s.d),s.eliminate,s.reduced(r),"Solve for $c$ before applying the game's rule."),
        P("Which conclusion follows?",2,ans.choice(rng,{text:reasons[mode],value:mode},reasons.flatMap((text,i)=>i===mode?[]:[{text,value:i}])),
          reasons[mode]+" A simultaneous solution over the real numbers does not necessarily fit the game's rule.")
      ]};}});
  register({...core,unknown:"compare-possible-scoreboard-corrections",title:"Crafting audit: compare possible repairs",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),mode=rng.int(0,3),[lo,hi]=[[s.c-1,s.c+1],[s.c,s.c+1],[s.c+2,s.c+3],[s.c+1,s.c+1]][mode];
      const r=s.totals[2], options=[r-s.d,r,r+1,r+s.d], valid=options.filter(t=>{
        const c=(t-s.a-2*s.short)/s.d;
        return Number.isInteger(c)&&c>=lo&&c<=hi&&c<=s.short;
      });
      const range=lo===hi?"exactly "+N(lo)+" points":"between "+N(lo)+" and "+N(hi)+" points, inclusive";
      return {stem:stem+" Rows one and two are correct. Every piece has a non-negative whole-number value. The diamond is worth "+range+". The only possible totals for row three are "+options.map(N).join(", ")+".",graph:figure(s.rows,[...s.totals.slice(0,2),null]),params:{...s.params,lo,hi,options},parts:[
        P("Find how many of the proposed totals for row three can be correct.",6,ans.int(valid.length),s.eliminate,
          "For each candidate subtract "+N(s.a+2*s.short)+" and divide by "+N(s.d)+". Keep only whole-number diamond values that meet the limit and leave the square value non-negative.",
          valid.length?"Valid totals: "+valid.map(N).join(", ")+".":"None of the proposed totals meets all the rules."),
        P("Find the highest possible value of one square. Give $0$ if no proposed total can be correct.",2,ans.int(valid.length?s.short-(Math.min(...valid)-s.a-2*s.short)/s.d:0),valid.length?"The square and diamond values add to "+N(s.short)+". The highest square value comes from the smallest allowed diamond value.":"No proposed total can be correct, so the requested entry is "+N(0)+".")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
