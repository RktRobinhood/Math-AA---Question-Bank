// Independent column-matrix oracle for Checkpoint Replay.
const ids=["read-move-table","two-move-policy","mix-policy-timing"];
const matrix=(s,d,c)=>[
 [0,0,0,0],
 [s,0,0,0],
 [d,c,1,0],
 [1-s-d,1-c,0,1]
];
const step=(M,v)=>M.map(row=>row.reduce((sum,n,i)=>sum+n*v[i],0));
const initial=[1,0,0,0];
const read=s=>{
 const f=s.replace(/\\,/g,"").match(/\\(?:d|t)?frac\{(\d+)\}\{(\d+)\}/);
 if(f) return +f[1]/+f[2];
 const n=s.match(/\d+(?:\.\d+)?/);
 if(!n) throw Error("No numeric probability in "+s);
 return +n[0];
};
function verify(q,test){
 const m=q.table.head.slice(1).map((_,i)=>matrix(...q.table.rows.map(row=>read(row[i+1]))));
 for(const M of m)for(let k=0;k<4;k++){
   test.require(M.every(row=>row[k]>=-1e-12),"No negative transition probability");
   test.require(Math.abs(M.reduce((sum,row)=>sum+row[k],0)-1)<1e-12,"Each transition column sums to one");
 }
 const finish=M=>step(M,step(M,initial))[2];
 const checkpoint=M=>M[1][0]*M[2][1];
 let values;
 if(q.level===2) values=[m[0][3][0],m[0][3][1]];
 else if(q.level===4) values=[checkpoint(m[0]),finish(m[0])];
 else {
   const [A,B]=m, fA=finish(A),fB=finish(B);
   test.require(Math.abs(fA-fB)<1e-12,"Both fixed plans clear equally often");
   const fraction=q.stem.split("the probability that the player visited C is ")[1];
   test.require(!!fraction,"Conditional probability is supplied to the learner");
   const p=(read(fraction)*fA-checkpoint(B))/(checkpoint(A)-checkpoint(B));
   const mixed=A.map((row,i)=>row.map((x,j)=>p*x+(1-p)*B[i][j]));
   const result=finish(mixed);
   test.require(p>0&&p<1&&Math.abs(result-fA)>1e-9,"A real mix with a strict change");
   values=[fA,p,result,test.option(result>fA?"increases":"decreases")];
 }
 test.require(values.length===q.parts.length,"Every part has an independent expected answer");
 return Object.fromEntries(q.parts.map((part,i)=>[part.label,values[i]]));
}
export default Object.fromEntries(ids.map(id=>["t4-next20-checkpoint-replay/"+id+"/table",verify]));
