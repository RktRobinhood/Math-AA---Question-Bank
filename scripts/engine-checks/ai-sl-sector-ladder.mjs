export default {
  "t3-ai-sector-degrees/fraction-from-angle-and-circumference/words": (q,T) => {
    const {angle,C}=q.params, sector=C*angle/360;
    T.require(Number.isInteger(sector) && sector>0 && sector<C,"the marked arc is a proper part of the track");
    T.require(q.level===1 && q.marks===2 && q.calculator,"appropriate AI entry task");
    return {a:angle/360,b:sector};
  },
  "t3-ai-sector-degrees/turn-from-area-then-curved-edge/words": (q,T) => {
    const {r,K}=q.params, area=K*Math.PI;
    const theta=T.bisect(d=>d*Math.PI*r**2/360-area,0,180);
    const length=2*area/r;
    T.require(theta>0 && theta<180 && Math.abs(theta-Math.round(theta))<1e-8,"unique integer central angle");
    T.require(q.level===2 && q.marks===4 && q.calculator,"appropriate AI inverse task");
    return {a:Math.round(theta),b:length};
  },
  "t3-ai-sector-degrees/equal-area-sector-boundary-choice/words": (q,T) => {
    const {r,Rb,angle}=q.params, area=Math.PI*r*r*(angle/360);
    const arcA=2*area/r, arcB=2*area/Rb;
    const b=arcB/(2*Math.PI*Rb)*360, pa=2*r+arcA, pb=2*Rb+arcB;
    T.require(b>0 && b<180 && Math.abs(b-Math.round(b))<1e-8 && arcA>arcB,"equal area produces the shorter curved edge for B");
    T.require(Math.abs(pa-pb)>0.4 && (angle<180 ? pa<pb : pb<pa),"one unambiguous cheaper perimeter; both directions represented");
    T.require(q.level===4 && q.marks===6 && q.calculator,"appropriate AI exam task");
    return {a:Math.round(b),b:Math.abs(pa-pb),c:T.option(pa<pb?"A":"B")};
  }
};
