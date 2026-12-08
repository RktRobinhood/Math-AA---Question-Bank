/* V12: a checkerboard invariant, then a counterexample and forced cells. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const type="t1-v12-domino-parity", core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["1.6"],skills:["SL1.6.integer-proof","SL1.6.conditional-proof"],
    representation:"graph",format:"value",situationKey:"domino-parity",calculator:false};
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+fmt.num(n)+"$";
  const stem="A domino covers exactly two squares that share an edge. A covering must use each playable square exactly once, with no gaps or overlaps. The dots alternate between filled and open.";
  const grid=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
  const parity=([x,y],flip)=>(x+y+flip+40)%2===0;
  const coord=([x,y])=>String.fromCharCode(65+x)+(y+1);
  function figure(cells,flip,{labels={},ghosts=[],holes=[],axes=false}={}){
    const shapes=[], plus=(x,y,n=.5)=>[[x-n,y-n],[x+n,y-n],[x+n,y+n],[x-n,y+n]];
    const right=Math.max(...cells.map(p=>p[0])), top=Math.max(...cells.map(p=>p[1]));
    for(const [x,y] of cells){
      const label=labels[x+","+y], open=!parity([x,y],flip);
      shapes.push({type:"polygon",points:plus(x,y)});
      const centre=[x,y+(label?.18:0)];
      shapes.push({type:"circle",centre,radius:.14});
      if(!open)shapes.push({type:"point",at:centre});
      if(label) shapes.push({type:"text",at:[x,y-.19],text:label});
    }
    for(const [x,y,label] of ghosts){
      shapes.push({type:"polygon",points:plus(x,y),dashed:true});
      shapes.push({type:"text",at:[x,y],text:label});
    }
    if(axes){
      for(let x=0;x<=right;x++)shapes.push({type:"text",at:[x,-.88],text:String.fromCharCode(65+x)});
      for(let y=0;y<=top;y++)shapes.push({type:"text",at:[-.93,y],text:String(y+1)});
    }
    const labelText=Object.entries(labels).map(([xy,label])=>label+" at "+coord(xy.split(",").map(Number)));
    const alt="Playable filled dots: "+cells.filter(p=>parity(p,flip)).map(coord).join(", ")+". Playable open dots: "+cells.filter(p=>!parity(p,flip)).map(coord).join(", ")+"."
      +(holes.length?" Missing squares: "+holes.map(coord).join(", ")+".":"")
      +(labelText.length?" Labels: "+labelText.join("; ")+".":"")
      +(ghosts.length?" Unavailable candidate squares: "+ghosts.map(p=>p[2]+" at "+coord(p)).join("; ")+".":"");
    return {shapes,alt};
  }
  function board(rng){
    const w=rng.int(3,5),h=2*rng.int(2,3),flip=rng.int(0,1),p=rng.int(0,1);
    const all=grid(w,h), pool=all.filter(([x,y])=>(x+y)%2===p);
    const first=rng.int(0,pool.length-1),off=rng.int(1,pool.length-1),holes=[pool[first],pool[(first+off)%pool.length]];
    const cells=all.filter(p=>!holes.includes(p));
    return {w,h,flip,p,holes,cells,filled:cells.filter(p=>parity(p,flip)).length,params:{w,h,flip,holes,cells}};
  }
  register({...core,unknown:"count-the-two-dot-classes",title:"Domino board: count both dot types",levels:[1],
    build({rng}){const s=board(rng);return {stem,graph:figure(s.cells,s.flip,{holes:s.holes,axes:true}),params:s.params,parts:[
      P("Count the playable squares with filled dots.",1,ans.int(s.filled),"Count the filled dots only. A missing square does not count."),
      P("Count the playable squares with open dots.",1,ans.int(s.cells.length-s.filled),"Count the open dots only.")
    ]};}});
  register({...core,unknown:"track-the-domino-invariant",title:"Domino board: what does one domino remove?",levels:[2],
    build({rng}){const s=board(rng),n=rng.int(1,Math.floor(s.w/2)),open=s.cells.length-s.filled;return {stem:stem+" Each time you place a domino, its two squares are no longer available.",graph:figure(s.cells,s.flip,{holes:s.holes,axes:true}),params:{...s.params,n},parts:[
      P("How many filled dots does a single domino cover?",1,ans.int(1),"Sharing an edge always changes the dot type, across a row or down a column."),
      P("Suppose "+N(n)+" dominoes are placed without overlaps. How many open dots remain playable?",2,ans.int(open-n),"Every domino covers one open dot, so the open-dot count decreases by "+N(n)+".")
    ]};}});
  register({...core,unknown:"prove-the-unequal-board-impossible",title:"Domino board: prove an impossible covering",levels:[3],
    build({rng}){const s=board(rng);return {stem,graph:figure(s.cells,s.flip,{holes:s.holes,axes:true}),params:s.params,parts:[
      P("What is the smallest upper bound on the number of dominoes you can place, using only the two dot counts?",2,ans.int(Math.min(s.filled,s.cells.length-s.filled)),"Each domino uses one square of each kind. There cannot be more dominoes than squares of the less common dot type."),
      P("Explain why no complete domino covering is possible.",3,ans.self("Every domino covers one filled and one open dot; a complete covering requires equal counts; the board has unequal counts."),
        "Every domino would remove one filled and one open dot. The difference between the two counts would stay "+N(2)+", but a completely covered board would have difference "+N(0)+".")
    ]};}});
  const ways=[1,1,2,3,5,8,13,21];
  register({...core,unknown:"compare-the-corner-decisions",title:"Domino board: compare two ways to start",levels:[4],
    build({rng}){const w=rng.int(4,7),flip=rng.int(0,1),cells=grid(w,2);return {stem:stem+" The marked square A is in the top-left corner. Coverings count as different only if at least one pair of squares is different.",graph:figure(cells,flip,{labels:{"0,1":"A"}}),params:{w,flip,cells},parts:[
      P("How many complete coverings use a vertical domino at A?",3,ans.int(ways[w-1]),"This leaves "+N(w-1)+" complete columns. At the left of any such strip, use one vertical domino or two stacked horizontal dominoes. These cases remove one or two columns, respectively. A strip of zero or one columns has one covering."),
      P("How many complete coverings use a horizontal domino at A?",3,ans.int(ways[w-2]),"The square below A now also needs a horizontal domino, since a vertical one would overlap. The two dominoes leave "+N(w-2)+" complete columns. Count their coverings by the same two cases."),
      P("Find the total number of complete coverings.",1,ans.int(ways[w]),"The two starting orientations are disjoint and exhaustive. Add "+N(ways[w-1])+" and "+N(ways[w-2])+".")
    ]};}});
  register({...core,unknown:"refute-balance-then-repair",title:"Domino board: balanced counts are not enough",levels:[5],
    build({rng}){
      const turn=rng.int(0,3),mirror=rng.int(0,1),flip=rng.int(0,1),swap=rng.int(0,1),pool=[[1,0],[3,0],[3,2]];
      const one=[0,2][rng.int(0,1)], cand=swap?[pool[1],pool[one]]:[pool[one],pool[1]];
      const sample=[[0,1],[1,1],[2,1],[1,2],[3,1],[2,0]];
      const raw=([a,b])=>{if(mirror)a=-a;return [[a,b],[-b,a],[-a,-b],[b,-a]][turn];};
      const bound=[...sample,...cand].map(raw), left=Math.min(...bound.map(p=>p[0])),bot=Math.min(...bound.map(p=>p[1]));
      const move=p=>{const [x,y]=raw(p);return [x-left,y-bot];};
      const cells=sample.map(move), candidates=cand.map(move), active={};
      ["A","B","D","C","E","F"].forEach((label,i)=>active[cells[i].join(",")]=label);
      const ghosts=candidates.map((p,i)=>[...p,["X","Y"][i]]);
      const coverings=(target)=>{
        const i=target==="X"?0:1, rawX=cand[i][0], rawY=cand[i][1];
        const list=(rawY===0?["BC, DE, F"+target]:[]).concat(rawX===3?["BC, DF, E"+target]:[]);
        return "Pair B with C, since C still has only B as a neighbour. On the four remaining cells, the possible complete pairings give: "+list.join("; ")+".";
      };
      return {stem:stem+" The squares marked X and Y are not initially playable. Two different coverings pair at least one square with a different neighbour.",
        graph:figure(cells,flip,{labels:active,ghosts}),params:{cells,candidates,flip,active},
        parts:[
          P("A player claims that equal filled and open dot counts guarantee a covering. Which square is the only possible partner for both A and C on the original board?",3,
            ans.choice(rng,{text:"Square B",value:"B"},[{text:"Square D",value:"D"},{text:"Square X",value:"X"},{text:"Square Y",value:"Y"}]),
            "The original board has equal dot counts, but A and C each have only B as a playable edge-neighbour. B cannot belong to two dominoes, so this board disproves the claim."),
          P("Remove A and make X playable, while Y stays unavailable. Find the number of complete coverings.",3,ans.int(swap?2:1),
            coverings("X")),
          P("Instead, remove A and make Y playable, while X stays unavailable. Find the number of complete coverings.",3,ans.int(swap?1:2),
            coverings("Y"))
        ]};
    }});
})(typeof window==="undefined"?globalThis:window);
