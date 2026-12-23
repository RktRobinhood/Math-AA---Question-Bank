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
        "Write the two equations for "+M("x")+" and "+M("y")+" as one matrix equation: "+M(mat(a,b,c,d)+col("x","y")+"="+col(E,R))+".",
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
      let stem="In a game about a colony on Mars, players build heaters and greenhouses. The table shows how many units of energy and material are needed to build one of each.";
      let parts;
      if(level===2){
        stem+=" The colony plans to build "+M(x)+" heaters and "+M(y)+" greenhouses.";
        parts=[
          P("Find the total number of units of energy needed.",2,ans.int(E),"Multiply the energy row by the column of numbers built: "+mult(a,x,c,y)+"."),
          P("Find the total number of units of material needed.",2,ans.int(R),"Multiply the material row by the same column: "+mult(b,x,d,y)+".")];
      }
      if(level>=4){
        stem+=" A player must use exactly "+M(E)+" units of energy and "+M(R)+" units of material to build "+M("x")+" heaters and "+M("y")+" greenhouses, where "+M("x")+" and "+M("y")+" must be non-negative integers.";
        const p=plan(a,b,c,d,E,R);
        const possible=(p.X%p.Q===0&&p.Y%p.Q===0);
        parts=[
          P("The costs in the table form a "+M("2\\times 2")+" matrix, with energy in the first row and heaters in the first column. Find the determinant of this matrix.",1,ans.int(p.D),
            "Use the difference of the diagonal products: "+M(a+"\\times"+d+"-"+c+"\\times"+b+"="+p.D)+"."),
          P("Using the costs in the table, find the value of "+M("x")+" for which both amounts are used exactly. In this part, "+M("x")+" does not have to be an integer.",2,ans.frac(p.X,p.Q),...p.lines),
          P("Find the corresponding value of "+M("y")+". It does not have to be an integer.",2,ans.frac(p.Y,p.Q),...p.lines)
        ];
        if(level===4){
          const options=[
            "Yes: $x$ and $y$ are both integers.",
            "No: at least one of $x$ and $y$ is not an integer.",
            "No: the equations have no real solution."
          ].map((text,value)=>({text,value}));
          const outcome=possible?0:1;
          parts.push(P("Can the player use exactly these amounts of energy and material?",1,ans.choice(rng,options[outcome],options.filter((_,i)=>i!==outcome)),
            "A non-zero determinant means the real solution is unique.",
            "Here "+M("x="+fmt.frac(p.X,p.Q))+" and "+M("y="+fmt.frac(p.Y,p.Q))+"; "+(possible?"both are integers.":"at least one is not an integer.")));
        }else{
          const cc=c+lift,list=spending(a,b,cc,d,E,R),best=list.find(z=>z.energy>=E);
          const alt=plan(a,b,cc,d,E,R);
          stem+=" The rules of the game then change: each greenhouse now needs "+M(cc)+" units of energy. The other costs stay the same. The player can be given extra units of energy, a whole number, and must use all of them.";
          parts.push(
            P("Using the new cost and no extra energy, find the value of "+M("y")+" for which both amounts are used exactly. In this part, "+M("y")+" can be any real number.",2,ans.frac(alt.Y,alt.Q),...alt.lines),
            P("Using the new cost, find the smallest number of extra units of energy for which "+M("x")+" and "+M("y")+" can both be non-negative integers. Give the answer zero if no extra energy is needed.",3,ans.int(best.energy-E),
              "The equation for the material does not change: "+M(fmt.expr([[b,"x"],[d,"y"]])+"="+R)+". Try each integer "+M("y")+" from zero to "+M(Math.floor(R/d))+" and keep only non-negative whole-number "+M("x")+" values.",
              "The resulting energy totals, including any below the original amount, are "+fmt.list(list.map(z=>M(z.energy)))+". The first at or above "+M(E)+" is "+M(best.energy)+".",
              "The extra energy needed is "+M(best.energy+"-"+E+"="+(best.energy-E))+"."),
            P("Find the number of greenhouses that are built with this smallest amount of extra energy.",1,ans.int(best.j),
              "This energy total occurs for "+M("x="+best.i+",\\quad y="+best.j)+". This uses "+M(R)+" units of material and "+M(best.energy)+" units of energy.")
          );
        }
      }
      return {stem,table,parts,params:f};
    }
  });
})(typeof window==="undefined"?globalThis:window);
