export default {
  "t3-ai-prism-display-stand/coat-exposed-composite-faces/diagram":(q,T)=>{
    const {a,l,g,H,L}=q.params;
    const h=Math.sqrt(l*l-a*a), w=2*a+2*g;
    const areaBlock=2*(w*L+w*H+L*H);
    const areaPrism=2*(a*h)+L*(2*a+2*l);
    const internal=2*a*L;
    const coated=areaBlock+areaPrism-w*L-2*internal;
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="3.1"&&q.level===4&&q.calculator,"AI SL exam geometry only");
    T.require(Number.isInteger(h)&&internal>0&&w*L>internal,"positive exposed shoulders, integral rise");
    T.require(!q.graph.shapes.some(s=>s.type==="angle"),"no altitude or right-angle answer marker supplied");
    return {a:h,b:w*L*H+a*h*L,c:coated};
  }
};
