/* Original merge-log audit; scoring inspiration: https://gabrielecirulli.github.io/2048/ */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function mergeExample(){
    const shapes=[];
    const tile=(x,y,n,fill=false)=>{
      const r=.42;
      shapes.push({type:"polygon",points:[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]],fill},
        {type:"text",at:[x,y],text:String(n)});
    };
    tile(0,0,4);tile(.94,0,4);tile(2.84,0,8,true);
    shapes.push({type:"text",at:[.47,.72],text:"Before"},
      {type:"text",at:[2.84,.72],text:"After"},
      {type:"line",from:[1.55,0],to:[2.24,0],arrow:true},
      {type:"text",at:[2.84,-.73],text:"Score +8"});
    return {shapes,compact:true,alt:"Example of one merge. Before: two tiles labelled 4. After: one tile labelled 8. This adds 8 points to the score."};
  }
  const modes=[
    ["recover-two-tile-counts",4,["1.5"],["SL1.5.integer-exponent-laws"]],
    ["resolve-a-merge-audit",5,["1.5","1.6"],["SL1.5.integer-exponent-laws","SL1.6.integer-proof"]]
  ];
  for(const [unknown,level,syllabus,skills] of modes)register({
    type:"t1-merge-replay",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus,skills,unknown,
    title:level===4?"Recover starting tile counts from a score":"Resolve an ambiguous merge score with a second clue",
    representation:"table",levels:[level],calculator:false,format:"value",situationKey:"merge-replay-tile-score",
    build({rng:r}){
      const k=r.int(level===4?5:6,8),T=2**k,base=T*(k-1);
      const d=r.int(level===4?2:4,level===4?T/4-2:15),S=base-4*d;
      const limit=Math.floor(d/4),c=level===5?r.int(0,limit):0,b=d-4*c,a=(T-4*b-8*c)/2,count=a+b+c,min=T/2-d,max=min+limit;
      const stem="In a tile puzzle inspired by "+F(2048)+", two equal tiles can merge into one tile with twice their value. Each merge scores the value of the new tile: two "+F(4)+" tiles become one "+F(8)+" tile and score "+F(8)+" points. A game begins with some starting tiles, which are merged until only one tile is left. Starting tiles score nothing. The table is a record of this game.";
      const table={head:["Record of the game","Value"],rows:[["Possible values of starting tiles",level===4?M("2,\\,4"):M("2,\\,4,\\,8")],["Final tile value",F(T)],["Points from merges",F(S)]]};
      const P0=P("The value of the final tile can be written as "+M("2^{k}")+". Find the value of "+M("k")+".",1,ans.int(k),
        "Doubling "+F(2)+" repeatedly gives "+M(T+"=2^{"+k+"}")+".");
      const baseline=P("Find the total number of points scored in making this final tile if all the starting tiles had value "+F(2)+".",2,ans.int(base),
        "There are "+F(k-1)+" stages, creating tiles of values from "+F(4)+" up to "+F(T)+". At each stage the new tiles together sum to "+F(T)+".");
      if(level===4)return {stem,table,graph:mergeExample(),parts:[P0,baseline,
        P("Find the number of starting tiles with value "+F(4)+".",2,ans.int(b),
          "Each starting "+F(4)+" avoids one merge worth "+F(4)+" points. Divide the difference "+M(base+"-"+S)+" by "+F(4)+"."),
        P("Find the number of starting tiles with value "+F(2)+".",1,ans.int(a),
          "The starting tile values sum to "+F(T)+". Subtract the contribution of the "+F(4)+" tiles, then divide by "+F(2)+".")],
        params:{k,T,S,d}};
      return {stem,table,graph:mergeExample(),parts:[P0,baseline,
        P("Using only the information in the table, find the least possible number of starting tiles.",3,ans.int(min),
          "A starting "+F(4)+" saves "+F(4)+" points; a starting "+F(8)+" saves "+F(16)+" points, since it avoids two "+F(4)+" merges and one "+F(8)+" merge.",
          "If "+M("b")+" and "+M("c")+" count the starting "+F(4)+" and "+F(8)+" tiles, then "+M("b+4c="+d)+". The total number of starting tiles is "+M(T/2+"-b-3c="+min+"+c")+".",
          "The smallest possible "+M("c")+" is "+F(0)+"."),
        P("Using only the information in the table, find the greatest possible number of starting tiles.",2,ans.int(max),
          "The greatest possible "+M("c")+" is "+F(limit)+" because "+M("b\\ge 0")+". Substitute it into the expression for the total."),
        P("Explain why the number of starting tiles cannot be outside the range you found.",2,
          ans.self("The number of starting tiles is "+M(min+"+c")+", where "+M("c")+" is the number of starting "+F(8)+" tiles. Since "+M("b="+d+"-4c")+" and both counts are nonnegative integers, "+M("0\\le c\\le "+limit)+". This rules out totals outside the range."),
          "Use the difference between the score in part (b) and the score in the table to find which numbers of fours and eights are possible. Then use this in the expression for the total number of tiles."),
        P("A second record shows there were exactly "+F(count)+" starting tiles. Find the number of starting tiles with value "+F(8)+".",2,ans.int(c),
          "The tile count exceeds the minimum by exactly the number of starting "+F(8)+" tiles."),
        P("Using both records, find the number of starting tiles with value "+F(4)+".",1,ans.int(b),"Use "+M("b+4c="+d)+", substituting the number of starting "+F(8)+" tiles."),
        P("Using both records, find the number of starting tiles with value "+F(2)+".",1,ans.int(a),"Subtract the contribution of the "+F(4)+" and "+F(8)+" tiles from "+F(T)+", then divide by "+F(2)+".")],
        params:{k,T,S,d,count}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
