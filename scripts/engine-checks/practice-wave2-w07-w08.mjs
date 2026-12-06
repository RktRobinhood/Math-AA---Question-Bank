export default {
  "t3-scale-sector-cone-liner/compare-card-and-capacity-across-two-sector-patterns/table": (q,T) => {
    const {l,r,budget,need}=q.params;
    const data=r.map(cr=>{
      const angle=360*cr/l, arc=angle*Math.PI*l/180;
      const radius=arc/(2*Math.PI), height=Math.sqrt(l*l-radius*radius);
      return { radius,volume:radius*radius*height/3,area:angle/360*l*l };
    });
    T.require(r[0]<r[1] && Math.abs(data[0].volume-data[1].volume)>1);
    const ok=data.map(({volume,area})=>Math.round(volume)>=need && Math.round(area)<=budget);
    const which=ok[0]?(ok[1]?"both":"a"):(ok[1]?"b":"neither");
    return {a:data[0].radius,b:data[1].radius,c:data[0].volume,d:data[1].volume,
      e:T.optionWhere(q,"e",v=>v===(data[0].volume>data[1].volume?"a":"b")),
      f:T.optionWhere(q,"f",v=>v===which)};
  },
  "t3-cuboid-surface-route/compare-three-unfolded-strips-and-explain-ties/table": (q,T) => {
    const {dims,plans}=q.params;
    const lengths=plans.map(([[i,j],k])=>{
      const [a,b,c]=[dims[i],dims[j],dims[k]].map(Number);
      const seam=c*a/(a+b);
      return Math.hypot(a,seam)+Math.hypot(b,c-seam);
    });
    const best=Math.min(...lengths);
    const wanted=lengths.map((v,i)=>T.close(v,best)?"ABC"[i]:"").join("");
    T.require(best>Math.hypot(...dims) && wanted.length>=1);
    return {a:lengths[0]**2,b:lengths[1]**2,c:lengths[2]**2,
      d:T.optionWhere(q,"d",v=>v===wanted),e:T.optionWhere(q,"e",v=>v==="inside"),
      f:T.optionWhere(q,"f",v=>v==="small")};
  },
};
