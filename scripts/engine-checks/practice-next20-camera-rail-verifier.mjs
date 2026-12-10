/* Independent verification by Euclidean distance and enumerated feasible stations. */
function verify(q,test){
  const u=q.params,{m,k,pos,length,d}=u;
  const P=[m,Math.sqrt(3)*m],D=s=>Math.hypot(s-P[0],P[1]);
  const nearest=Array.from({length:length+1},(_,x)=>x).sort((a,b)=>D(a)-D(b))[0];
  const diag=q.graph.shapes,rail=diag[0],offset=diag[1],ray=diag[2];
  test.require(rail.to[0]===length/d&&offset.to[0]===.5&&ray.from[0]===pos/d,"label geometry matches generated camera location");
  test.require(q.graph.alt.includes(length+" metres")&&q.graph.alt.includes(d+" metres"),"screen reader receives both necessary distances");
  if(q.level===3)return {a:60,b:Math.round(D(pos)**2),c:D(pos)};
  const b=Math.round(D(1)**2-D(0)**2-1);
  if(q.level===4)return {a:b,b:nearest,c:Math.round(D(nearest)**2)};
  const matches=Array.from({length:d+1},(_,x)=>x).filter(s=>Math.abs(D(s)**2-(P[1]**2+k*k))<1e-8);
  test.require(matches.length===2&&matches[0]<length&&matches[1]>length,"two roots, just one fits");
  return {a:b,b:matches[0],c:matches[1],e:matches[1]-length};
}
export default Object.fromEntries([
 "measure-from-camera-position","find-the-closest-position","select-an-inverse-branch"
].map(id=>["t3-next20-camera-rail/"+id+"/graph",verify]));
