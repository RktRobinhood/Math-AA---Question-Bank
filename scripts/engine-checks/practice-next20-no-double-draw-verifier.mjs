/* Independent enumeration of individual card draws without replacement. */
function verify(q,test){
  const {a,b,n}=q.params,bag=n.flatMap((f,r)=>Array(f).fill(r));
  const held=[a,b],bank=held.reduce((u,v)=>u+v,0),N=bag.length;
  const draw1=bag.map(x=>held.includes(x)?0:bank+x);
  const draw2=bag.flatMap((x,i)=>bag.filter((_,k)=>k!==i).map(y=>
    new Set([...held,x,y]).size!==4?0:bank+x+y));
  const how=(v,k)=>v.filter(x=>x===k).length/v.length;
  const tally=v=>v.reduce((u,w)=>u+w,0);
  const sum1=tally(draw1),sum2=tally(draw2),one=sum1/N,two=sum2/draw2.length;
  const bad=how(draw1,0),safeCount=draw2.filter(x=>x>0).length;
  test.require(q.course==="aa-hl"&&bag.length>=6&&q.table.rows.length===4,"proper deck and exact course");
  test.require(q.graph.alt.includes("the numbers "+a+" and "+b)&&q.graph.shapes.some(x=>x.type==="text"&&x.text==="Draw pile"),"visible ranks match the dealt state");
  if(q.level===2)return {a:N,b:bad};
  if(q.level===3){
    const [c,d]=[1,2,3,4].filter(x=>!held.includes(x));
    return {a:bad,b:how(draw1,bank+c),c:how(draw1,bank+d)};
  }
  if(q.level===4)return {a:one,b:bad};
  let bonus=0;
  while(sum2+bonus*safeCount<=Math.max(bank*draw2.length,sum1*(N-1))&&bonus<200)bonus++;
  test.require(bonus<200&&safeCount>0,"finite bonus that strictly beats both alternatives");
  return {a:bank,b:one,c:safeCount/draw2.length,d:two,e:bonus};
}
export default Object.fromEntries([
 "read-the-live-deck","work-out-the-score-distribution","compare-banking-with-one-draw","compare-three-commitments"
].map(id=>["t4-next20-no-double-draw/"+id+"/table",verify]));
