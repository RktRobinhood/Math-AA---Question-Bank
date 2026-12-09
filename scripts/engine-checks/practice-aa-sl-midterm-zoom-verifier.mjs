/* Read dimensions from actual SVG primitives and model memory independently. */
function verify(q,T){
  const n=1+q.graph.shapes.filter(s=>s.type==="line"&&s.from[0]<10&&s.from[0]===s.to[0]).length;
  const n1=1+q.graph.shapes.filter(s=>s.type==="line"&&s.from[0]>10&&s.from[0]===s.to[0]).length,b=n1/n;
  const {j,unit,bound,baseUnits}=q.params;
  const square=z=>Math.pow(n*Math.pow(b,z),2);
  const bytes=z=>square(z)*unit+baseUnits*Math.pow(b,z);
  T.require(q.course==="aa-sl"&&q.calculator===(q.level>=4)&&Number.isInteger(b)&&b>1&&n>=2,"two countable map grids and proper tool use");
  if(q.level===1){
    const choices=[["total number of tiles after one",square(1)],["original map",square(0)],["in one row after the zoom?",n1],["more tiles",n1-n]];
    const prompt=q.parts[1].prompt,match=choices.find(([str])=>prompt.includes(str));
    T.require(Boolean(match),"which comparison the question asks");
    return {a:b,b:match[1]};
  }
  if(q.level===2)return {a:b,b:square(j)};
  if(q.level===3){const count=square(q.params.q);return {a:b,b:square(1)/square(0),c:[0,1,2,3,4,5,6].find(z=>square(z)===count)};}
  const choices=Array.from({length:13},(_,i)=>i);
  const max=choices.filter(i=>bytes(i)<=bound).at(-1);
  T.require(bytes(max+1)>bound&&bytes(max)<bound,"budget threshold strictly between two integer zoom levels");
  if(q.level===4){
    let l=max,r=max+1;
    for(let i=0;i<60;i++){const m=(l+r)/2;if(bytes(m)<bound)l=m;else r=m;}
    return {a:b,b:bytes(0),c:(l+r)/2,d:max};
  }
  const uMax=Math.pow(b,max+1),u=Array.from({length:uMax},(_,i)=>i+1).find(x=>unit*n*n*x*x+baseUnits*x===bound);
  T.require(Number.isInteger(u)&&u>Math.pow(b,max),"positive root between integer zoom levels");
  return {a:b,b:square(1)/square(0),c:bytes(0),d:u,e:max};
}
export default {
  "t1-midterm-map-zoom/read-the-linear-zoom-factor/diagram": verify,
  "t1-midterm-map-zoom/extend-the-tile-count/diagram": verify,
  "t1-midterm-map-zoom/work-back-from-a-tile-count/diagram": verify,
  "t1-midterm-map-zoom/limit-the-zoom-by-available-memory/diagram": verify,
  "t1-midterm-map-zoom/count-two-sources-of-memory/diagram": verify
};
