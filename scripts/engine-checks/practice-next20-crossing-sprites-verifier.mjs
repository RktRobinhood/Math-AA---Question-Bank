/* Independent finite differences and direct search of the exact quadratic-in-u² profile. */
function verify(q,test){
 const {a,b,v,h,p,q:endPad,at,start,end}=q.params;
 const xy=t=>[a*(t-h),b-v*(t-h)*(t-h)],S=t=>xy(t).reduce((s,c)=>s+c*c,0);
 const [x,y]=xy(at);
 test.require(q.course==="ai-hl"&&q.table.rows.length===2&&start===h-p&&end>h+endPad,"course and valid replay data");
 if(q.level===4)return {a:x,b:y,c:Math.hypot(x,y),d:Math.hypot(...xy(h-p))};
 // Symmetric second differences cancel odd terms. Richardson extrapolation removes the quartic correction.
 const sym=(j)=> (S(h+j)+S(h-j)-2*S(h))/(j*j);
 const second=(4*sym(1)-sym(2))/3;
 const pool=Array.from({length:15},(_,j)=>h+j-7);
 const min=Math.min(...pool.map(S)),ties=pool.filter(x=>S(x)===min);
 const D=Array.from({length:4*(end-start)+1},(_,j)=>start+j/4).sort((a,b)=>S(a)-S(b));
 const t=D[0];
 test.require(ties.length===2&&ties[0]<start&&ties[1]===t&&S(start)>S(t)&&S(end)>S(t)&&second<0,"one of two symmetric minima remains and beats endpoints");
 return {a:second,c:ties[0],d:ties[1],e:t,f:S(t)};
}
export default Object.fromEntries(["read-the-replay-distance","find-closest-replay-frame"].map(id=>["t3-next20-crossing-sprites/"+id+"/table",verify]));
