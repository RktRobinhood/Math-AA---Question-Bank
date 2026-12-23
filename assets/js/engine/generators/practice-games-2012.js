/* Inventory counting model, with coordinates unique up to turning the bar end-for-end. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, I=n=>M(fmt.num(n));
  const type="t1-games-2012-inventory-grid", title="Inventory Grid";
  const P=(prompt,marks,value,...working)=>({prompt,marks,answer:ans.int(value),working});
  function countThrough(index,width,length){
    return Math.max(0,Math.min(index,width-length+1)-Math.max(1,index-length+1)+1);
  }
  for(const [unknown,level] of [["open-inventory-grid",2],["blocked-inventory-grid",3]]) register({
    type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.10"],
    skills:level===2?["AHL1.10.counting-principle","AHL1.10.multiplication-addition"]:
      ["AHL1.10.counting-principle","AHL1.10.multiplication-addition","AHL1.10.restricted-arrangements"],
    unknown,title,representation:"table",levels:[level],calculator:false,format:"value",situationKey:"inventory-grid",
    build({rng}){
      const cols=rng.int(3,6),rows=rng.int(3,6),length=rng.int(2,Math.min(rows,cols));
      let row=null,col=null,caseId=null;
      if(level===3){
        caseId=rng.int(0,2);
        const first=rng.bool();
        row=caseId===0||(caseId===1&&first)?rng.pick([1,rows]):rng.int(2,rows-1);
        col=caseId===0||(caseId===1&&!first)?rng.pick([1,cols]):rng.int(2,cols-1);
      }
      const colN=cols-length+1,rowN=rows-length+1;
      const removedH=level===3?countThrough(col,cols,length):0,removedV=level===3?countThrough(row,rows,length):0;
      const h=rows*colN-removedH,v=cols*rowN-removedV,open=rows*cols-length-(level===3?1:0);
      let stem="The grid is a game's inventory. One bar occupying "+I(length)+" adjacent cells in a straight horizontal or vertical line is placed in the grid, and one token is placed in any other usable cell. Two arrangements are different only if the bar or the token covers different cells, so turning the bar end to end does not give a new arrangement.";
      stem+=level===2?" All cells are usable.":" The cell marked X is blocked: neither item may cover it.";
      const table={head:["↓",...Array.from({length:cols},(_,i)=>I(i+1))],
        rows:Array.from({length:rows},(_,j)=>[I(j+1),...Array.from({length:cols},(_,i)=>i+1===col&&j+1===row?"X":"·")])};
      const stepsH=["There are "+M(String(colN))+" possible starting columns in each of "+M(String(rows))+" rows."];
      const stepsV=["There are "+M(String(rowN))+" possible starting rows in each of "+M(String(cols))+" columns."];
      if(level===3){
        stepsH.push("Only row "+I(row)+" contains X. In that row, "+M(String(removedH))+" of the starting columns put part of the bar in column "+I(col)+".",
          "Subtract those placements: "+M(rows+"("+colN+")-"+removedH+"="+h)+".");
        stepsV.push("Only column "+I(col)+" contains X. In that column, "+M(String(removedV))+" of the starting rows put part of the bar in row "+I(row)+".",
          "Subtract those placements: "+M(cols+"("+rowN+")-"+removedV+"="+v)+".");
      }
      let parts;
      if(level===2)parts=[
        P("Find the number of arrangements in which the bar is vertical.",2,v*open,...stepsV,"There are "+M(String(open))+" choices for the token after choosing the bar: "+M(v+"\\times "+open+"="+v*open)+"."),
        P("Find the total number of arrangements.",2,(h+v)*open,...stepsH,"Either orientation leaves "+M(String(open))+" token cells. Therefore the total is "+M("("+h+"+"+v+")\\times "+open+"="+(h+v)*open)+".")
      ];
      else parts=[
        P("Find the number of possible positions for a horizontal bar, ignoring the token.",2,h,...stepsH),
        P("Find the number of possible positions for a vertical bar, ignoring the token.",2,v,...stepsV),
        P("Find the total number of arrangements of the bar and the token.",2,(h+v)*open,
          "The blocked cell and the "+I(length)+" cells under the bar are unavailable, leaving "+M(rows+"\\times "+cols+"-1-"+length+"="+open)+" token choices.",
          "Horizontal and vertical placements are disjoint, so add them before multiplying: "+M("("+h+"+"+v+")\\times "+open+"="+(h+v)*open)+".")
      ];
      return {stem,table,parts,params:{cols,rows,length,row,col,caseId}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
