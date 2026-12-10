/* Independent enumeration of individual faces and ordered pairs for V01. */
function model(n,b,t){
  const faces=Array.from({length:n},(_,i)=>i+1), pairs=faces.flatMap(x=>faces.map(y=>[x,y]));
  const misses=x=>x<t, reaches=x=>x>=t;
  const a=pairs.filter(([x,y])=>reaches(x)||reaches(y)).length/(n*n);
  const one=faces.filter(x=>x+b>=t).length/n;
  const joint=pairs.filter(([x,y])=>misses(x)&&reaches(y)).length/(n*n);
  const given=pairs.filter(([x])=>misses(x)).length;
  return {a,one,joint,conditional:joint*n*n/given,miss:faces.filter(misses).length/n};
}
const test=(q,T,level)=>{
  T.require(q.course==="ai-sl"&&q.level===level&&q.calculator===(level>=4),"exact AI SL level and calculator policy");
  T.require(q.graph.alt.includes("higher roll")&&q.graph.shapes.filter(x=>x.type==="polygon").length===3,"shared accessible two-plan diagram");
  T.require(q.syllabus.join()===(level===5?"4.6,1.8":"4.6"),"scope follows actual demands");
};
const key="t4-v01-dice-strategy/";
export default {
  [key+"count-one-roll/graph"]:(q,T)=>{test(q,T,1);const {n,b,t}=q.params;return {a:model(n,b,t).one};},
  [key+"use-the-complement/graph"]:(q,T)=>{test(q,T,2);const {n,b,t}=q.params,z=model(n,b,t);return {a:z.miss,b:z.a};},
  [key+"rescue-a-missed-roll/graph"]:(q,T)=>{test(q,T,3);const {n,b,t}=q.params,z=model(n,b,t);T.require(z.conditional>z.joint&&z.a>z.conditional,"conditional, joint and overall are distinct");return {a:z.conditional,b:z.joint,c:z.a};},
  [key+"compare-two-targets/graph"]:(q,T)=>{test(q,T,4);const {n,b,t,u}=q.params,x=model(n,b,t),y=model(n,b,u);T.require(x.a>x.one&&y.a<y.one,"better plan genuinely switches");return {a:x.a-x.one,b:y.a-y.one};},
  [key+"recover-the-winning-window/graph"]:(q,T)=>{test(q,T,5);const {n,b,t}=q.params;
    const good=Array.from({length:n-b-1},(_,i)=>i+b+2).filter(k=>{const z=model(n,b,k);return z.a-z.one>1e-10;});
    T.require(good.length>2&&good.at(-1)-good[0]+1===good.length,"strict winning targets form one interval");
    return {a:model(n,b,t).a,b:good[0],c:good.at(-1)};
  }
};
