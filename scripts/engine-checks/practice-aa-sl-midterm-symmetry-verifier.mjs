/* Independent use of the rendered graph coordinates and polynomial. */
function verify(q,T){
  const [A,B]=q.graph.points,[c,b,a]=q.graph.functions[0].fn.coeffs;
  const h=-b/(2*a),f=x=>c+b*x+a*x*x;
  const {arrow,offset,L,U,low,high}=q.params;
  const x=arrow===1?B.x+offset:A.x-offset;
  const num=Array.from({length:2*h+31},(_,i)=>i-15);
  const partner=num.filter(k=>k!==x&&f(k)===f(x));
  T.require(q.course==="aa-sl"&&!q.calculator&&A.y===B.y&&f(A.x)===A.y&&f(B.x)===B.y&&partner.length===1,"two equal-height marks and unique reflected partner");
  if(q.level===1)return {a:B.x-A.x,b:h};
  if(q.level===2)return {a:h,b:partner[0]};
  if(q.level===3)return {a:h,b:-a,c:partner[0]};
  const crossings=num.filter(k=>f(k)===low);
  T.require(crossings.length===2,"two integer crossings of the minimum height");
  if(q.level===4)return {a:h,b:-a,c:crossings[1]-crossings[0]};
  const legal=num.filter(k=>k>=L&&k<=U&&f(k)>=low&&f(k)<=high);
  T.require(legal.some(k=>k<h)&&legal.some(k=>k>h)&&!legal.includes(h),"both height bands are nonempty; peak is excluded");
  return {a:h,b:-a,c:crossings[1]-h,d:legal.length};
}
export default {"fn-midterm-symmetry-profile/find-the-symmetry-axis/graph": verify,
"fn-midterm-symmetry-profile/find-the-other-side/graph": verify,
"fn-midterm-symmetry-profile/recover-curvature-from-symmetry/graph": verify,
"fn-midterm-symmetry-profile/measure-clearance-width/graph": verify,
"fn-midterm-symmetry-profile/count-platform-positions/graph": verify};
