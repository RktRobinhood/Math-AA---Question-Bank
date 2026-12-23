/* AA SL exponent laws through two zoom panels, with a quadratic memory model at Challenge. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function diagram(n,b){
    const sh=[],len=8,gap=3;
    for(const [idx,d] of [n,n*b].entries()){
      const x=idx*(len+gap);
      sh.push({type:"polygon",points:[[x,0],[x+len,0],[x+len,len],[x,len]]});
      for(let j=1;j<d;j++){const v=j*len/d;
        sh.push({type:"line",from:[x+v,0],to:[x+v,len]},{type:"line",from:[x,v],to:[x+len,v]});
      }
      sh.push({type:"text",at:[x+len/2,-1.1],text:idx?"After one zoom":"Before zoom"});
    }
    return {shapes:sh,compact:true,alt:"Two square map panels with equally sized tiles within each panel. Before zoom: "+n+" tiles along each side. After one zoom: "+n*b+" tiles along each side."};
  }
  const modes=[
    ["read-the-linear-zoom-factor",1,"Compare the grids before and after a zoom"],
    ["extend-the-tile-count",2,"Use integer powers to count tiles after several zooms"],
    ["work-back-from-a-tile-count",3,"Recover the zoom level from an exact tile count"],
    ["limit-the-zoom-by-available-memory",4,"Use a logarithm to find the greatest zoom level"],
    ["count-two-sources-of-memory",5,"Solve a hidden quadratic for the greatest zoom level"]
  ];
  for(const [unknown,level,title] of modes)register({
    type:"t1-midterm-map-zoom",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:level===4?["1.5","1.7"]:level===5?["1.5","2.7"]:["1.5"],
    skills:level===4?["SL1.5.integer-exponent-laws","SL1.7.solve-with-logs"]:level===5?["SL1.5.integer-exponent-laws","SL2.7.hidden-quadratic"]:["SL1.5.integer-exponent-laws"],
    unknown,representation:"diagram",levels:[level],calculator:level>=4,format:"value",title,situationKey:"map-tile-zoom-panels",
    build({rng}){
      const n=rng.int(2,4),b=rng.pick([2,3]),j=rng.int(2,6),q=level===5?rng.int(1,3):rng.int(2,5);
      const n2=n*n,th=b*b,unit=rng.pick([1,2,4,8]),coef=n2*unit;
      const base="A digital map is divided into square tiles. The diagram shows the original map, at zoom level zero, and the map after one zoom step. Every zoom step multiplies the number of tiles along each side by the same factor.";
      let stem=base,parts;
      const along=P("Find the number by which the number of tiles along one side is multiplied in one zoom step.",1,ans.int(b),
        "There are "+F(n)+" tiles along one side initially and "+F(n*b)+" after one step.",M("\\dfrac{"+n*b+"}{"+n+"}="+b)+".");
      const size=P("Find the total number of tiles after one zoom step.",1,ans.int(n2*th),"There are "+F(n*b)+" tiles along each side, so square that count.");
      const increase=P("Find the number by which the total number of tiles is multiplied in one zoom step.",1,ans.int(th),
        "Both dimensions are multiplied by "+F(b)+", so multiply the two scale factors.");
      const count=P("Find the total number of tiles after "+F(j)+" zoom steps.",2,ans.int(n2*th**j),
        "After "+F(j)+" steps the number along each side is "+M(n+"\\times "+b+"^{"+j+"}")+". Square the side count.");
      if(level===1){
        const z=rng.int(0,3);
        parts=[along,[size,P("Write down the number of tiles in the original map.",1,ans.int(n2),"Count the tiles across and down. Multiply those whole numbers."),P("How many tiles are in one row after the zoom?",1,ans.int(n*b),"Count across one row of the right-hand panel."),P("How many more tiles are there in one row after the zoom than before?",1,ans.int(n*b-n),"Subtract the row count in the left panel from the one in the right panel.")][z]];
      }
      if(level===2)parts=[along,count];
      if(level===3){
        stem+=" At one zoom level, the map has exactly "+F(n2*th**q)+" tiles.";
        parts=[along,increase,
          P("Find this zoom level.",3,ans.int(q),
            "There are "+F(n2)+" tiles at zoom level zero. Divide the number of tiles by "+F(n2)+" to get "+F(th**q)+".",
            M(th+"^z="+fmt.num(th**q))+" has solution "+M("z="+q)+".")];
      }
      let bound=0,baseUnits=0,gap=0,U=0;
      if(level===4){
        bound=coef*th**q*rng.pick([1.25,1.5,1.75]);
        stem+=" Each tile needs "+F(unit)+(unit===1?" memory unit.":" memory units.")+" The viewer can use at most "+F(bound)+" memory units.";
        parts=[along,P("Find the memory used at zoom level zero.",1,ans.int(coef),"Multiply the original number of tiles by the memory per tile."),
          P("Treat the zoom level as a real number. Find the zoom level at which the memory used is equal to the limit, to three significant figures.",2,ans.sf(Math.log(bound/coef)/Math.log(th)),
            M(coef+"\\times "+th+"^z="+fmt.num(bound))+".",
            M("z=\\frac{\\ln("+fmt.num(bound/coef)+")}{\\ln("+th+")}")+"."),
          P("Find the greatest zoom level that can be used. Give your answer as a whole number.",1,ans.int(q),"Use the greatest integer less than or equal to the unrounded answer to part (c).")];
      }
      if(level===5){
        U=b**q+rng.int(1,b**(q+1)-b**q-1);gap=rng.pick([2,3,4,5]);baseUnits=coef*gap;bound=coef*U*(U+gap);
        stem+=" Each tile needs "+F(unit)+(unit===1?" memory unit.":" memory units.")+" The map also needs a list of its rows. The list uses "+F(baseUnits)+" memory units at zoom level zero. In each zoom step, the memory used by the list is multiplied by the same number as the number of tiles along one side. The tiles and the list together can use at most "+F(bound)+" memory units.";
        parts=[along,increase,
          P("Write down the total memory used at zoom level zero.",1,ans.int(coef+baseUnits),"Add "+F(coef)+" for the original tiles to "+F(baseUnits)+" for the original list."),
          P("Let "+M("u="+b+"^z")+" where "+M("z")+" is the zoom level. Find the value of "+M("u")+" for which the memory used is equal to the limit.",3,ans.int(U),
            "The tiles use "+M(coef+"u^2")+" memory units, and the list uses "+M(baseUnits+"u")+".",
            M("u^2+"+gap+"u-"+fmt.num(U*(U+gap))+"="+fmt.factor(U,"u")+fmt.factor(-U-gap,"u")+"=0")+".",
            "The negative root is not possible since "+M("u="+b+"^z>0")+"."),
          P("Find the greatest zoom level that can be used. Give your answer as a whole number.",2,ans.int(q),
            "For positive "+M("u")+", both memory terms increase with "+M("u")+".",
            M(fmt.num(b**q)+"<"+fmt.num(U)+"<"+fmt.num(b**(q+1)))+". The bounds are the values of "+M("u")+" at levels "+F(q)+" and "+F(q+1)+", so the greatest zoom level that can be used is "+F(q)+".")];
      }
      return {params:{n,b,j,q,unit,coef,bound,baseUnits,gap,U,variant:parts[1].prompt},graph:diagram(n,b),stem,parts};
    }
  });
})(typeof window==="undefined"?globalThis:window);
