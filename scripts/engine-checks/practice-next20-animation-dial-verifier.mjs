/* Independent polynomial-series convolution, rather than simplified closed forms. */
const conv=(a,b)=>Array.from({length:4},(_,k)=>{
 let sum=0;
 for(let i=0;i<=k;i++)sum+=(a[i]||0)*(b[k-i]||0);
 return sum;
});
const series=(n,a,b)=>{
 let bin=[1,0,0,0];
 for(let i=0;i<n;i++)bin=conv(bin,[1,1]);
 const factorial=[1,1,2,6];
 const exp=factorial.map((f,k)=>(-a)**k/f);
 return {bin,all:conv(conv(bin,exp),[1,0,b])};
};
function verify(q,test){
 const {n,B,b4,revised4}=q.params, actual=series(n,n,b4/4);
 test.require(q.course==="aa-hl"&&actual.all[0]===1&&actual.all[1]===0&&series(n,n+1,b4/4).all[1]!==0,"unique local first-order continuation");
 if(q.level===4)return {a:actual.bin[2],b:n,c:actual.all[2]};
 const ns=Array.from({length:16},(_,i)=>i+1).filter(i=>Math.abs(series(i,i,0).all[3]-actual.all[3])<1e-10);
 const offset=series(n,n,0).all[2],b=(actual.all[2]-offset),newTarget=series(n,n,revised4/4).all[2];
 test.require(ns.length===1&&b>=0&&b<=B&&Math.abs(series(n,n,revised4/4).all[3]-actual.all[3])<1e-10,"valid and uniquely recovered original settings; revised cubic preserved");
 return {b:ns[0],c:b,d:newTarget-offset};
}
export default Object.fromEntries(["make-the-cut-flat","recover-allowed-zoom-dials"].map(id=>["t5-next20-animation-dial/"+id+"/table",verify]));
