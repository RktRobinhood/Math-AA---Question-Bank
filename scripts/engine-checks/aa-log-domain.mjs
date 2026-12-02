export default{
  "t1-log-laws/sum-or-product-domain/equation":(q,T)=>{
    const {a,b,k}=q.params,roots=[],valid=[];
    for(let x=-30;x<=30;x++){
      const left=x-a,right=x-b,p=left*right;
      if(p>0&&Math.abs(Math.log(p)-Math.log(k))<1e-10)roots.push(x);
      if(left>0&&right>0&&Math.abs(Math.log(left)+Math.log(right)-Math.log(k))<1e-10)valid.push(x);
    }
    T.require(roots.length===2&&roots[0]<a&&roots[1]>b,"opposite outer branches of the product logarithm");
    T.require(valid.length===1&&valid[0]===roots[1],"only the right root leaves both original arguments positive");
    T.require(!Number.isFinite(Math.log(a-b))&&Math.log((a-1-a)*(a-1-b))>=0,"one explicit extra input for G and strict endpoint exclusions");
    return{a:{optionValue:"above-b"},b:roots[0],c:roots[1],d:valid[0],e:{optionValue:"overlap-only"}};
  }
};
