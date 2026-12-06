export default {
  "t4-regression-x-on-y/audit-two-reports-with-plausible-outputs/table":(q,T)=>{
    const {xs,ys,nearY,farY,ordered,farEstimate,inverseNear}=q.params;
    const mean=a=>a.reduce((s,n)=>s+n,0)/a.length,mx=mean(xs),my=mean(ys);
    const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),u=xs.map(x=>x-mx),v=ys.map(y=>y-my);
    const xx=dot(u,u),yy=dot(v,v),xy=dot(u,v),inside=(x,a)=>x>Math.min(...a)&&x<Math.max(...a);
    T.require(farY>Math.max(...ys)&&inside(nearY,ys)&&xy!==0&&xy*xy<xx*yy);
    T.require(inside(farEstimate,xs)&&inside(inverseNear,xs));
    T.require(T.close(mx+xy/yy*(farY-my),farEstimate)&&T.close(mx+xx/xy*(nearY-my),inverseNear));
    return {a:T.optionWhere(q,"a",v=>v===(ordered?"outside":"wrong-fit")),b:T.optionWhere(q,"b",v=>v===(ordered?"wrong-fit":"outside")),c:Number((mx+xy/yy*(nearY-my)).toFixed(1))};
  },
  "t5-ahl-by-parts/choose-a-coefficient-to-cancel-the-logarithmic-term/equation":(q,T)=>{
    const {k,m,n}=q.params,L=Math.tan(Math.PI/m)/k,end=L*Math.PI/m,p=x=>Math.atan(k*x),D=x=>1+(k*x)**2;
    const integrate=f=>{const steps=500,h=L/steps;let s=f(0)+f(L);for(let i=1;i<steps;i++)s+=(i%2===0?2:4)*f(i*h);return s*h/3;};
    const plain=integrate(p),sq=integrate(x=>p(x)/D(x)),linear=integrate(x=>x/D(x));
    const a=(end-plain)/Math.log(n),b=sq/(Math.PI**2),c=(end-plain)/linear;
    T.require(T.close(c,k));
    return {a,b,c:Math.round(c),d:T.optionWhere(q,"d",v=>v==="product")};
  },
};
