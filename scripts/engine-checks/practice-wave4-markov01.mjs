/* Independent verification by repeated column-vector multiplication. */
export default {
  "t4-cw4-markov-stay-in-band/distinguish-first-entry-from-permanent-band-entry/table":(q,T)=>{
    const {lo,hi,scale,matrices,mode}=q.params;
    const seq=matrices.map(({den,num})=>{
      const [[a,b],[c,d]]=num.map(row=>row.map(BigInt));
      T.require(a+c===BigInt(den)&&b+d===BigInt(den)&&[a,b,c,d].every(x=>x>0n),"proper positive column-stochastic matrix");
      const steady=Number(b)/Number(b+c), r=Number(a-b)/den;
      T.require(lo/scale<steady&&steady<hi/scale&&Math.abs(r)<1,"interior steady state with contraction");
      let x=1n,y=0n,D=1n;
      const side=[];
      for(let n=0;n<40;n++){
        const X=x*BigInt(scale);
        side.push(X<BigInt(lo)*D?-1:X>BigInt(hi)*D?1:0);
        [x,y,D]=[a*x+b*y,c*x+d*y,D*BigInt(den)];
      }
      const first=side.indexOf(0), last=side.findLastIndex(i=>i!==0), permanent=last+1;
      T.require(first>0&&permanent<25&&side[permanent]===0&&side[permanent+1]===0,"nontrivial entry and a short exact contractive witness");
      return {steady,r,first,permanent,exit:side.findIndex((v,i)=>i>first&&v!==0),side};
    });
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="4.19"&&q.calculator&&q.marks===13,"strict AI HL scope");
    T.require(T.close(seq[0].steady,seq[1].steady),"same stationary distribution");
    T.require(seq[0].r*seq[1].r<0,"one oscillating policy");
    const osc=seq.find(s=>s.r<0), winner=seq[0].permanent===seq[1].permanent?"tie":seq[0].permanent<seq[1].permanent?"a":"b";
    T.require(mode==="stays"?osc.exit===-1&&osc.first===osc.permanent:
      osc.exit>osc.first&&osc.side[osc.exit]===(mode==="upper-exit"?1:-1),"exact intended boundary behavior");
    const days=(part,key)=>T.optionWhere(q,part,(_,i,text)=>text.replaceAll(String.fromCharCode(36),"")==="A: "+seq[0][key]+"; B: "+seq[1][key]);
    return {a:seq[0].steady,b:days("b","first"),c:mode==="stays"?osc.permanent:osc.exit,d:days("d","permanent"),
      e:T.optionWhere(q,"e",name=>name===winner),f:T.optionWhere(q,"f",name=>name==="contract")};
  }
};
