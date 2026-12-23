/* V12: a checkerboard invariant, then a counterexample and forced cells. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const type="t1-v12-domino-parity", core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["1.6"],skills:["SL1.6.integer-proof","SL1.6.conditional-proof"],
    representation:"graph",format:"value",situationKey:"domino-parity",calculator:false};
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+fmt.num(n)+"$";
  const stem="A domino covers exactly two squares that share an edge. In a complete covering of a board, every square is covered by exactly one domino. The dots on the squares of the board shown alternate between filled and open.";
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
    const alt="Squares with filled dots: "+cells.filter(p=>parity(p,flip)).map(coord).join(", ")+". Squares with open dots: "+cells.filter(p=>!parity(p,flip)).map(coord).join(", ")+"."
      +(holes.length?" Missing squares: "+holes.map(coord).join(", ")+".":"")
      +(labelText.length?" Labels: "+labelText.join("; ")+".":"")
      +(ghosts.length?" Squares not on the original board: "+ghosts.map(p=>p[2]+" at "+coord(p)).join("; ")+".":"");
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
      P("Write down the number of squares with filled dots.",1,ans.int(s.filled),"Count the filled dots only. A missing square does not count."),
      P("Write down the number of squares with open dots.",1,ans.int(s.cells.length-s.filled),"Count the open dots only.")
    ]};}});
  register({...core,unknown:"track-the-domino-invariant",title:"Domino board: what does one domino cover?",levels:[2],
    build({rng}){const s=board(rng),n=rng.int(1,Math.floor(s.w/2)),open=s.cells.length-s.filled;return {stem:stem+"",graph:figure(s.cells,s.flip,{holes:s.holes,axes:true}),params:{...s.params,n},parts:[
      P("Write down the number of filled dots that one domino covers.",1,ans.int(1),"Two squares that share an edge always have different types of dot."),
      P((n===1?"One domino is":N(n)+" dominoes are")+" placed on the board"+(n===1?"":" without overlapping")+". Find the number of open dots that are not covered.",2,ans.int(open-n),"Each domino covers one open dot, so subtract "+N(n)+" from the number of open dots.")
    ]};}});
  register({...core,unknown:"prove-the-unequal-board-impossible",title:"Domino board: prove an impossible covering",levels:[3],
    build({rng}){const s=board(rng);return {stem,graph:figure(s.cells,s.flip,{holes:s.holes,axes:true}),params:s.params,parts:[
      P("The numbers of filled and open dots give an upper limit for the number of dominoes that can be placed without overlapping. Find this limit.",2,ans.int(Math.min(s.filled,s.cells.length-s.filled)),"Each domino uses one square of each kind. There cannot be more dominoes than squares of the less common dot type."),
      P("Explain why a complete covering of this board is not possible.",3,ans.self("Every domino covers one filled and one open dot; a complete covering requires equal counts; the board has unequal counts."),
        "Each domino covers one filled and one open dot, so a complete covering needs equal numbers of filled and open dots. On this board the two numbers differ by "+N(2)+".")
    ]};}});
  const ways=[1,1,2,3,5,8,13,21,34];
  register({...core,unknown:"compare-the-corner-decisions",title:"Domino board: compare two ways to start",levels:[4],
    build({rng}){const w=rng.int(4,8),flip=rng.int(0,1),cells=grid(w,2),up=rng.bool(),left=rng.bool(),at=[left?0:w-1,up?1:0];return {stem:stem+" Square A is in the "+(up?"top":"bottom")+"-"+(left?"left":"right")+" corner. Two coverings are different if they do not have all their dominoes in the same positions.",graph:figure(cells,flip,{labels:{[at.join()]:"A"}}),params:{w,flip,cells,at},parts:[
      P("Find the number of complete coverings in which a vertical domino covers A.",3,ans.int(ways[w-1]),"This leaves "+N(w-1)+" complete columns. At one end of a strip there is either one vertical domino or two horizontal dominoes, one above the other. These use one column or two columns, respectively. A strip of no columns or one column has one covering."),
      P("Find the number of complete coverings in which a horizontal domino covers A.",3,ans.int(ways[w-2]),"The square "+(up?"below":"above")+" A now also needs a horizontal domino, since a vertical one would overlap. The two dominoes leave "+N(w-2)+" complete columns. Count their coverings by the same two cases."),
      P("Find the total number of complete coverings.",1,ans.int(ways[w]),"The domino that covers A is either vertical or horizontal, so add "+N(ways[w-1])+" and "+N(ways[w-2])+".")
    ]};}});
  // A and C are ordered around their shared neighbour; the two repairs differ structurally.
  const challengeBoards=[
    ["A2 B2 B3 C1 C2 D2","B1 D3"],
    ["A2 B2 B3 C1 C2 D2","B1 D1"],
    ["A2 B2 B3 C1 D1 E1 C2 D2","B1 E2"],
    ["A2 B2 B3 C1 C2 D2 E2 E3","D1 D3"],
    ["A2 B2 B3 B1 C1 D1 E1 D2 E2 E3","D3 E4"],
    ["A2 B2 B3 C1 D1 E1 C2 D2 E2 E3","D3 E4"]
  ];
  const decode=s=>s.split(" ").map(p=>[p.charCodeAt(0)-65,Number(p[1])-1]);
  const beside=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
  function covers(cells){
    if (!cells.length) return [[]];
    const head=cells[0],tail=cells.slice(1);
    return tail.flatMap((p,i)=>beside(head,p)?covers(tail.filter((_,k)=>k!==i)).map(rest=>[[head,p],...rest]):[]);
  }
  register({...core,unknown:"refute-balance-then-repair",title:"Domino board: balanced counts are not enough",levels:[5],
    build({rng}){
      const shape=rng.int(0,challengeBoards.length-1),turn=rng.int(0,3),mirror=rng.int(0,1),flip=rng.int(0,1),swap=rng.int(0,1);
      const proposed=["P","Q","R"],partner=proposed[rng.int(0,proposed.length-1)];
      const alternatives=proposed.filter(label=>label!==partner), rawCells=decode(challengeBoards[shape][0]), rawCandidates=decode(challengeBoards[shape][1]);
      if(swap)rawCandidates.reverse();
      const raw=([a,b])=>{if(mirror)a=-a;return [[a,b],[-b,a],[-a,-b],[b,-a]][turn];};
      const bound=[...rawCells,...rawCandidates].map(raw),left=Math.min(...bound.map(p=>p[0])),bot=Math.min(...bound.map(p=>p[1]));
      const move=p=>{const [x,y]=raw(p);return [x-left,y-bot];};
      const cells=rawCells.map(move),candidates=rawCandidates.map(move);
      const [a,shared,c,...other]=cells, active={};
      const mark=(cell,label)=>{active[cell.join(",")]=label;};
      mark(a,"A");mark(shared,partner);mark(c,"C");
      other.forEach((cell,i)=>mark(cell,[...alternatives,"D","E","F","G","H"][i]));
      const ghosts=candidates.map((p,i)=>[...p,["X","Y"][i]]);
      function repair(i){
        const target=["X","Y"][i];
        const completions=covers([...other,candidates[i]]);
        const pairLabel=p=>p===candidates[i]?target:active[p.join(",")];
        const list=completions.map(cover=>cover.map(([u,v])=>pairLabel(u)+"–"+pairLabel(v)).join(", "));
        return P(i===0?"Square A is removed from the original board and square X is added. Find the number of complete coverings of the new board.":"Instead, square A is removed from the original board and square Y is added. Find the number of complete coverings of the new board.",3,ans.int(completions.length),
          "C still shares an edge only with "+partner+", so one domino must cover these two squares.",
          "For the other squares, choose an uncovered square and try each uncovered square that shares an edge with it. Continue until all the squares are covered.",
          "Complete coverings of the other squares: "+list.join("; ")+".");
      }
      return {stem:stem+" The dashed squares X and Y are not part of the original board. Two coverings are different if they do not have all their dominoes in the same positions.",
        graph:figure(cells,flip,{labels:active,ghosts}),params:{cells,candidates,flip,active,shape},
        parts:[
          P("A player claims that every board with equal numbers of filled and open dots has a complete covering. The original board shows that this is false. Which square is the only one that shares an edge with A and also the only one that shares an edge with C?",3,
            ans.choice(rng,{text:"Square "+partner,value:partner},alternatives.map(label=>({text:"Square "+label,value:label}))),
            "The original board has equal numbers of filled and open dots, but A and C each share an edge only with "+partner+". One square cannot be covered by two dominoes, so there is no complete covering."),
          repair(0),repair(1)
        ]};
    }});
})(typeof window==="undefined"?globalThis:window);
