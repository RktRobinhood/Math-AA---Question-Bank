/* Original AI HL Practice model inspired by a Mars colony resource game. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m;
  const F=(n,d=1)=>M(fmt.frac(n,d)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const col=(a,b)=>"\\begin{pmatrix}"+a+"\\\\"+b+"\\end{pmatrix}";
  const mat=(a,b,c,d)=>"\\begin{pmatrix}"+a+"&"+c+"\\\\"+b+"&"+d+"\\end{pmatrix}";
  const specs=[
    ["spending-totals",2,"Mars colony: project resource totals",["AI-AHL1.14.multiply"]],
    ["whole-project-plan",4,"Mars colony: solve the resource matrix",["AI-AHL1.14.determinant","AI-AHL1.14.solve-with-inverse","AI-AHL1.14.matrix-form"]],
    ["budget-repair",5,"Mars colony: repair the resource budget",["AI-AHL1.14.determinant","AI-AHL1.14.solve-with-inverse","AI-AHL1.14.matrix-form"]]
  ];
  const det=(a,b,c,d)=>a*d-b*c;
  function spending(a,b,c,d,E,R){
    const out=[];
    for(let j=0;j*d<=R;j++){
      const i=(R-j*d)/b;
      if(Number.isInteger(i))out.push({i,j,energy:a*i+c*j});
    }
    return out.sort((i,j)=>i.energy-j.energy);
  }
  function fixture(rng, level) {
    const wanted=rng.bool();
    for(let tries=0;tries<2000;tries++){
      const a=rng.int(2,7),b=rng.int(1,5),c=rng.int(1,6),d=rng.int(1,6),lift=rng.int(1,4);
      const x=rng.int(2,8),y=rng.int(2,8),R=b*x+d*y;
      if(!det(a,b,c,d)||(level===5&&!det(a,b,c+lift,d)))continue;
      let E=a*x+c*y;
      if(level===4&&!wanted){
        // Move along a real solution direction while keeping the material budget fixed.
        const j=rng.pick([2,3,4,5,6]);
        if(d%j===0 && b%j===0)continue;
        if(det(a,b,c,d)%j!==0 || y<=b/j)continue;
        E+=det(a,b,c,d)/j;
      }
      if(level===5){
        const list=spending(a,b,c+lift,d,E,R);
        if(list.length>9 || !list.some(z=>z.energy>=E) || list.some(z=>z.energy===E)!==wanted)continue;
      }
      return {a,b,c,d,lift,x,y,E,R};
    }
    // Safe deterministic fallbacks, only for the theoretically exhausted retry budget.
    if(level===5&&wanted)return {a:4,b:1,c:1,d:2,lift:1,x:4,y:6,E:22,R:16};
    if(level===5)return {a:3,b:2,c:1,d:4,lift:1,x:5,y:2,E:17,R:18};
    if(level===4&&!wanted)return {a:3,b:1,c:1,d:3,lift:2,x:3,y:3,E:16,R:12};
    return {a:3,b:2,c:1,d:4,lift:1,x:5,y:2,E:17,R:18};
  }
  function plan(a,b,c,d,E,R){
    const D=det(a,b,c,d), X=d*E-c*R, Y=a*R-b*E;
    return {D,X:D<0?-X:X,Y:D<0?-Y:Y,Q:Math.abs(D),
      lines:[
        "Use project counts "+M("x")+" (heaters) and "+M("y")+" (greenhouses): "+M(mat(a,b,c,d)+col("x","y")+"="+col(E,R))+".",
        "Multiply both sides by the inverse: "+M(col("x","y")+"="+fmt.frac(1,D)+mat(d,-b,-c,a)+col(E,R))+".",
        "This gives "+M("x="+fmt.frac(X,D)+",\\quad y="+fmt.frac(Y,D))+"."
      ]};
  }
  for(const [unknown,level,title,skills] of specs)register({
    type:"t1-games-2017-mars-budget",home:"ai-hl",syllabus:["1.14"],skills,unknown,title,representation:"table",
    // Whole-project feasibility deliberately mixes exact integer and noninteger solutions.
    levels:[level],calculator:true,niceOk:level===4,format:"value",
    build({rng}){
      const f=fixture(rng,level),{a,b,c,d,lift,x,y,E,R}=f;
      const table={head:["Cost","Heater","Greenhouse"],rows:[["Energy",M(a),M(c)],["Material",M(b),M(d)]]};
      const mult=(a,x,c,y)=>M(a+"\\times"+x+"+"+c+"\\times"+y+"="+(a*x+c*y));
      let stem="A Mars colony game allows two projects: build a heater or build a greenhouse. The table shows how many units of each resource one project uses.";
      let parts;
      if(level===2){
        stem+=" The colony plans to build "+M(x)+" heaters and "+M(y)+" greenhouses.";
        parts=[
          P("How many energy units will these projects use?",2,ans.int(E),"Multiply the energy row by the column of project counts: "+mult(a,x,c,y)+"."),
          P("How many material units will these projects use?",2,ans.int(R),"Multiply the materials row by the same column: "+mult(b,x,d,y)+".")];
      }
      if(level>=4){
        stem+=" The mission rule requires spending exactly "+M(E)+" energy and "+M(R)+" material units. Each project must be built whole, but you may build zero of either type.";
        const p=plan(a,b,c,d,E,R);
        const possible=(p.X%p.Q===0&&p.Y%p.Q===0);
        parts=[
          P("What is the determinant of the original resource matrix if energy is the first row and heaters are the first column?",1,ans.int(p.D),
            "Use the difference of the diagonal products: "+M(a+"\\times"+d+"-"+c+"\\times"+b+"="+p.D)+"."),
          P("Using the original costs, find the heater count that spends both amounts exactly. For this part, allow fractions.",2,ans.frac(p.X,p.Q),...p.lines),
          P("Find the corresponding greenhouse count.",2,ans.frac(p.Y,p.Q),...p.lines)
        ];
        if(level===4){
          const options=[
            "Yes: both counts in the unique solution are whole numbers.",
            "No: at least one count in the unique solution is not a whole number.",
            "No: the equations have no real solution."
          ].map((text,value)=>({text,value}));
          const outcome=possible?0:1;
          parts.push(P("Can the mission be completed under the whole-project rule?",1,ans.choice(rng,options[outcome],options.filter((_,i)=>i!==outcome)),
            "A non-zero determinant means the real solution is unique.",
            "Here the counts are "+F(p.X,p.Q)+" and "+F(p.Y,p.Q)+"; "+(possible?"both are whole.":"at least one is not whole.")));
        }else{
          const cc=c+lift,list=spending(a,b,cc,d,E,R),best=list.find(z=>z.energy>=E);
          const alt=plan(a,b,cc,d,E,R);
          stem+=" A rule change increases the energy cost of each greenhouse to "+M(cc)+". Nothing else in the table changes. A grant can increase the energy budget by a whole number of units, all of which must also be spent.";
          parts.push(
            P("Under the new rule, solve the matrix equation with no grant. What is the greenhouse count before applying the non-negative whole-number rule?",2,ans.frac(alt.Y,alt.Q),...alt.lines),
            P("Find the smallest grant that makes an exact whole-project plan possible. Enter zero if no grant is needed.",3,ans.int(best.energy-E),
              "Keep the materials equation unchanged: "+M(fmt.expr([[b,"x"],[d,"y"]])+"="+R)+". Try each integer "+M("y")+" from zero to "+M(Math.floor(R/d))+" and keep only non-negative whole-number "+M("x")+" values.",
              "The resulting energy totals, including any below budget, are "+fmt.list(list.map(z=>M(z.energy)))+". The first at or above "+M(E)+" is "+M(best.energy)+".",
              "The required grant is "+M(best.energy+"-"+E+"="+(best.energy-E))+"."),
            P("How many greenhouses does the plan with that smallest grant build?",1,ans.int(best.j),
              "The least valid energy total occurs for "+M("x="+best.i+",\\quad y="+best.j)+". This plan uses "+M(R)+" materials and "+M(best.energy)+" energy.")
          );
        }
      }
      return {stem,table,parts,params:f};
    }
  });
})(typeof window==="undefined"?globalThis:window);
