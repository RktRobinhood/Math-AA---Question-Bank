/* Actual SVG stroke geometry driven by lesson time, not a cursor or text mask. */
(() => {
 'use strict';
 const ns='http://www.w3.org/2000/svg', clamp=x=>Math.max(0,Math.min(x,1));
 const motion=matchMedia('(prefers-reduced-motion: reduce)'), strokes=window.ExplainerPenStrokes;
 const ink=new WeakMap();
 const svg=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
 function glyphs(line) {
   const visual=line.querySelector('.katex-html')||line;
   if(visual===line&&!line.classList.contains('exp-decimal')){
     const words=line.textContent.split(/(\s+)/u);
     line.replaceChildren(...words.filter(Boolean).map(word=>{
       if(/^\s+$/u.test(word))return document.createTextNode(word);
       const unit=document.createElement('span');unit.className='exp-ink-word';unit.textContent=word;return unit;
     }));
   }
   // Let KaTeX draw multi-level notation at its own baselines and weights.
   // Keep the actual stylus strokes for prose and simple board arithmetic.
   const typeset=visual!==line&&Boolean(visual.querySelector('.mfrac,.msupsub,.sqrt,.op-limits,.op-symbol,.mtable,.delimsizing,.accent,.overline,.underline'));
   // KaTeX stacks a fraction bottom-up; teach it in pen order: top, bar, bottom.
   const gather=n=>{
     if(n.nodeType===3){
       const chars=Array.from(n.textContent), out=[],frag=document.createDocumentFragment();
       const math=visual!==line;
       if(math&&n.parentElement.closest('.vlist-s'))return out;
       const blackboard=math&&n.parentElement.closest('.mathbb');
       for(const ch of chars){
         if(/\s/u.test(ch)){frag.append(ch);continue;}
         const s=document.createElement('span'),raw=document.createElement('span');
         s.className=typeset?'exp-ink-typeset':'exp-ink-glyph';
         s.dataset.symbol=ch;
         if(typeset){
           s.textContent=ch;
         }else{
           raw.className='exp-pen-text';raw.textContent=ch;s.append(raw);
           s.dataset.pen='fallback';
           ink.set(s,strokes.mount(s,blackboard&&ch==='Z'?'ℤ':ch));
         }
         frag.append(s);out.push(s);
       }
       n.replaceWith(frag);return out;
     }
     if(n.nodeType!==1)return [];
     if(n.classList.contains('frac-line')){
       // Draw the actual rule, not an SVG dash shortened by the rule's aspect ratio.
       n.classList.add('exp-ink-rule');n.dataset.symbol='bar';
       ink.set(n,{draw:f=>{n.style.clipPath=f===1?'none':`inset(0 ${100*(1-f)}% 0 0)`;}});
       return [n];
     }
     const kids=Array.from(n.childNodes);
     if(n.classList.contains('vlist')&&n.parentElement.parentElement.parentElement?.classList.contains('mfrac')&&n.querySelector('.frac-line'))kids.reverse();
     // KaTeX's radicals and scalable delimiters can be stroked SVG glyphs rather
     // than text. Reveal them as units instead of leaving them on an empty board.
     if(typeset&&n.matches('svg')&&n.ownerSVGElement===null){n.classList.add('exp-ink-typeset');return [n];}
     return kids.flatMap(gather);
   };
   return gather(visual);
 }
 // Character lengths and little pauses are deliberately uneven, like writing,
 // while deterministic replay still produces the same result at the same time.
 function plan(targets){
   let total=0;
   const ends=targets.map((node,i)=>{
     const symbol=node.dataset.symbol??'';
     const weight=/[.,:;]/.test(symbol) ? .65 : 1+(i%7===4 ? .23 : 0);
     return total+=i===0&&symbol==='0' ? weight*1.65 : weight;
   });
   return {targets,ends,total,done:-1,nib:-1};
 }
 function paint(node,f){
   node.dataset.ink=f===0?'off':f===1?'on':'writing';
   ink.get(node)?.draw(f);
 }
 function draw(row,progress){
   const p=clamp(progress)*row.total;
   let done=0;while(done<row.ends.length&&row.ends[done]<=p+1e-8)done++;
   if(row.done<0)row.targets.forEach(x=>paint(x,0));
   for(let j=Math.min(done,row.done<0?0:row.done);j<Math.max(done,row.done);j++)paint(row.targets[j],j<done?1:0);
   if(row.nib>=0)paint(row.targets[row.nib],row.nib<done?1:0);
   const part=done<row.targets.length&&progress>0&&progress<1 ? done : -1;
   if(part>=0){
     const start=row.ends[part-1]??0;
     paint(row.targets[part],clamp((p-start)/(row.ends[part]-start)));
   }
   row.nib=part;row.done=done;
 }
 function art(type,stage) {
   if(!type)return null;
   const figure=document.createElement('figure');figure.className='exp-motion-art';
   const image=svg('svg',{viewBox:'0 0 220 124','aria-hidden':'true'});
   figure.append(image);stage.append(figure);
   const compound=window.ExplainerCompoundArt?.draw(type,image,{
     svg,trace:strokes.trace,clamp,reduced:()=>motion.matches
   });
   if(compound)return compound;
   const lift=window.ExplainerLogArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(lift)return lift;
   const series=window.ExplainerSeriesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(series)return series;
   const pascal=window.ExplainerBinomialArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(pascal)return pascal;
   const bounds=window.ExplainerBoundsArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(bounds)return bounds;
   const oblique=window.ExplainerObliqueArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(oblique)return oblique;
   const symmetry=window.ExplainerSymmetryArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(symmetry)return symmetry;
   const modulus=window.ExplainerModulusArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(modulus)return modulus;
   const logistic=window.ExplainerLogisticArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(logistic)return logistic;
   const spatial=window.ExplainerSpatialArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(spatial)return spatial;
   const triangleRules=window.ExplainerTriangleRulesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(triangleRules)return triangleRules;
   const ambiguousTriangle=window.ExplainerAmbiguousTriangleArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(ambiguousTriangle)return ambiguousTriangle;
   const bearings=window.ExplainerBearingsArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(bearings)return bearings;
   const circularMeasure=window.ExplainerCircularMeasureArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(circularMeasure)return circularMeasure;
   const unitCircle=window.ExplainerUnitCircleArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(unitCircle)return unitCircle;
   const trigEquation=window.ExplainerTrigEquationArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(trigEquation)return trigEquation;
   const voronoi=window.ExplainerVoronoiArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(voronoi)return voronoi;
   const reciprocalTrig=window.ExplainerReciprocalTrigArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(reciprocalTrig)return reciprocalTrig;
   const compoundAngle=window.ExplainerCompoundAngleArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(compoundAngle)return compoundAngle;
   const vector=window.ExplainerVectorArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(vector)return vector;
   const crossProduct=window.ExplainerCrossProductArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(crossProduct)return crossProduct;
   const vectorMotion=window.ExplainerVectorMotionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(vectorMotion)return vectorMotion;
   const linePlane=window.ExplainerLinePlaneArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(linePlane)return linePlane;
   const matrixTransform=window.ExplainerMatrixTransformArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(matrixTransform)return matrixTransform;
   const network=window.ExplainerNetworkArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(network)return network;
   /* Prior Knowledge renderer hooks */
   const priorP1=window.ExplainerPriorP1Art?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(priorP1)return priorP1;
   const priorP2=window.ExplainerPriorP2Art?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(priorP2)return priorP2;
   const priorP3=window.ExplainerPriorP3Art?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(priorP3)return priorP3;
   const priorP4=window.ExplainerPriorP4Art?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(priorP4)return priorP4;
   const priorP5=window.ExplainerPriorP5Art?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(priorP5)return priorP5;
   const poisson=window.ExplainerPoissonArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(poisson)return poisson;
   const critical=window.ExplainerCriticalRegionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(critical)return critical;
   const markov=window.ExplainerMarkovArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(markov)return markov;
   const derivative=window.ExplainerDerivativeArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(derivative)return derivative;
   const powerRule=window.ExplainerPowerRuleArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(powerRule)return powerRule;
   const signArt=window.ExplainerDerivativeSignArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(signArt)return signArt;
   const normalLines=window.ExplainerNormalLinesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(normalLines)return normalLines;
   const antiderivative=window.ExplainerAntiderivativeArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(antiderivative)return antiderivative;
   const stationary=window.ExplainerStationaryArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(stationary)return stationary;
   const substitution=window.ExplainerSubstitutionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(substitution)return substitution;
   const signedArea=window.ExplainerSignedAreaArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(signedArea)return signedArea;
   const trapezoid=window.ExplainerTrapezoidArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(trapezoid)return trapezoid;
   const firstPrinciples=window.ExplainerFirstPrinciplesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(firstPrinciples)return firstPrinciples;
   const rates=window.ExplainerRelatedRatesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(rates)return rates;
   const volume=window.ExplainerVolumeArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(volume)return volume;
   const de=window.ExplainerDEArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(de)return de;
   const euler=window.ExplainerEulerArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(euler)return euler;
   const deStructure=window.ExplainerStructureArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(deStructure)return deStructure;
   const maclaurin=window.ExplainerMaclaurinArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(maclaurin)return maclaurin;
   const twoDimensionalMotion=window.ExplainerTwoDimensionalMotionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(twoDimensionalMotion)return twoDimensionalMotion;
   const coupledPhaseC27=window.ExplainerCoupledPhaseC27?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(coupledPhaseC27)return coupledPhaseC27;
   const oscillatorStateC28=window.ExplainerOscillatorStateC28?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(oscillatorStateC28)return oscillatorStateC28;
   const horizontalVolumeC29=window.ExplainerHorizontalVolumeC29?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(horizontalVolumeC29)return horizontalVolumeC29;
   const implicit=window.ExplainerImplicitArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(implicit)return implicit;
   const limits=window.ExplainerLimitArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(limits)return limits;
   const kinematics=window.ExplainerKinematicsArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(kinematics)return kinematics;
   const curvature=window.ExplainerCurvatureArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(curvature)return curvature;
   const structure=window.ExplainerRuleStructure?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(structure)return structure;
   const family=window.ExplainerDerivativeFamilyArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(family)return family;
   const optimization=window.ExplainerOptimizationArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(optimization)return optimization;
   const samplingDist=window.ExplainerSamplingDistributionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(samplingDist)return samplingDist;
   const intervals=window.ExplainerConfidenceIntervalArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(intervals)return intervals;
   const validity=window.ExplainerValidityArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(validity)return validity;
   const density=window.ExplainerDensityArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(density)return density;
   const bayes=window.ExplainerBayesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(bayes)return bayes;
   const tTest=window.ExplainerTTestArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(tTest)return tTest;
   const goodnessOfFit=window.ExplainerGoodnessOfFitArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(goodnessOfFit)return goodnessOfFit;
   const chiSquare=window.ExplainerChiSquareArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(chiSquare)return chiSquare;
   const spearman=window.ExplainerSpearmanArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(spearman)return spearman;
   const normalProbability=window.ExplainerNormalProbabilityArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(normalProbability)return normalProbability;
   const binomialProbability=window.ExplainerBinomialProbabilityArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(binomialProbability)return binomialProbability;
   const expectation=window.ExplainerExpectationArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(expectation)return expectation;
   const conditional=window.ExplainerConditionalArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(conditional)return conditional;
   const eventSets=window.ExplainerEventSetsArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(eventSets)return eventSets;
   const reverseRegression=window.ExplainerReverseRegressionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(reverseRegression)return reverseRegression;
   const regression=window.ExplainerRegressionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(regression)return regression;
   const centreSpread=window.ExplainerCentreSpreadArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(centreSpread)return centreSpread;
   const frequency=window.ExplainerFrequencyArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(frequency)return frequency;
   const sampling=window.ExplainerSamplingArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(sampling)return sampling;
   const trigSymmetry=window.ExplainerTrigSymmetryArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(trigSymmetry)return trigSymmetry;
   const tsp=window.ExplainerTspArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(tsp)return tsp;
   const weightedNetwork=window.ExplainerWeightedNetworkArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(weightedNetwork)return weightedNetwork;
   const polynomialRoots=window.ExplainerPolynomialRootsArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(polynomialRoots)return polynomialRoots;
   const sinusoid=window.ExplainerSinusoidArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(sinusoid)return sinusoid;
   const variation=window.ExplainerVariationArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(variation)return variation;
   const transform=window.ExplainerTransformArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(transform)return transform;
   const logGraph=window.ExplainerLogGraphArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(logGraph)return logGraph;
   const rational=window.ExplainerRationalArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(rational)return rational;
   const discriminant=window.ExplainerDiscriminantArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(discriminant)return discriminant;
   const modelling=window.ExplainerModellingArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(modelling)return modelling;
   const graphFeatures=window.ExplainerGraphFeaturesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(graphFeatures)return graphFeatures;
   const composition=window.ExplainerCompositionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(composition)return composition;
   const functionGraph=window.ExplainerFunctionArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(functionGraph)return functionGraph;
   const straight=window.ExplainerStraightArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(straight)return straight;
   const phasor=window.ExplainerPhasorArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(phasor)return phasor;
   const eigen=window.ExplainerEigenArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(eigen)return eigen;
   const matrix=window.ExplainerMatrixArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(matrix)return matrix;
   const planes=window.ExplainerPlanesArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(planes)return planes;
   const proof=window.ExplainerProofArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(proof)return proof;
   const roots=window.ExplainerRootsArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(roots)return roots;
   const complex=window.ExplainerComplexArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(complex)return complex;
   const partial=window.ExplainerPartialArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(partial)return partial;
   const generalized=window.ExplainerGeneralizedArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(generalized)return generalized;
   const count=window.ExplainerCountingArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(count)return count;
   const system=window.ExplainerSystemArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(system)return system;
   const loan=window.ExplainerLoanArt?.draw(type,image,{svg,trace:strokes.trace,clamp,reduced:()=>motion.matches});
   if(loan)return loan;

   if(type==='electron'){
     const group=svg('g',{transform:'translate(110 57)'});image.append(group);
     group.append(svg('ellipse',{rx:60,ry:27,transform:'rotate(-24)',class:'exp-orbit-loop'}),svg('ellipse',{rx:60,ry:27,transform:'rotate(34)',class:'exp-orbit-loop secondary'}));
     for(let i=0;i<34;i++){const a=i*2.399963, r=8+Math.sqrt(i/34)*36;group.append(svg('circle',{cx:Math.cos(a)*r,cy:Math.sin(a)*r*.69,r:(i%4===0?1.7:.9),class:'exp-orbit-speck'}));}
     group.append(svg('circle',{r:5,class:'exp-orbit-core'}));
     const dot=svg('circle',{r:4.6,class:'exp-orbit-electron'});group.append(dot);
     return seconds=>{
       const a=motion.matches ? -.65 : -.65+seconds*.74, x=60*Math.cos(a),y=27*Math.sin(a),r=-.419;
       dot.setAttribute('cx',(x*Math.cos(r)-y*Math.sin(r)).toFixed(2));dot.setAttribute('cy',(x*Math.sin(r)+y*Math.cos(r)).toFixed(2));
     };
   }
   if(type==='geometric-fold'){
     image.setAttribute('viewBox','0 0 220 86');
     const sizes=[[1,1],[.5,1],[.5,.5],[.25,.5]], panels=[];
     for(const [i,[w,h]] of sizes.entries()){
       const x=11+i*52, y=19, a=38;
       const boundary=svg('path',{d:'M'+x+' '+y+'h'+a+'v'+a+'h-'+a+'Z',class:'exp-orbit-loop'});
       const remaining=svg('path',{d:'M'+x+' '+y+'h'+(a*w)+'v'+(a*h)+'h-'+(a*w)+'Z',class:'exp-scale-axis'});
       image.append(boundary,remaining);
       panels.push(strokes.trace([boundary,remaining]));
     }
     return seconds=>panels.forEach((p,i)=>p.draw(motion.matches?1:clamp((seconds-(3+i*3.4))/2.7)));
   }
   if(type==='arithmetic-stairs'){
     image.setAttribute('viewBox','0 0 220 124');
     const levels=[[20,101],[66,79],[112,57],[158,35]];
     const rise=[],points=[];
     for(let i=0;i<levels.length;i++){
       const [x,y]=levels[i];
       rise.push(svg('path',{d:'M'+x+' '+y+'h36'+(i===levels.length-1?'':'h10v-22'),class:'exp-scale-axis'}));
       const p=svg('circle',{cx:x+15,cy:y,r:3.3,class:'exp-orbit-electron'});points.push(p);
     }
     image.append(...rise,...points);const drawn=strokes.trace(rise);
     return seconds=>{
       const f=motion.matches?1:clamp((seconds-4)/10);
       drawn.draw(f);
       points.forEach((point,i)=>point.style.visibility=(f>=(i+.3)/4)?'visible':'hidden');
     };
   }
   if(type==='zoom'){
     image.setAttribute('viewBox','0 0 220 105');
     const label=(x,y,s,cls='')=>{const t=svg('text',{x,y,class:cls});t.textContent=s;image.append(t);return t;};
     const axis=['M31 70H192','M187 65l5 5-5 5','M31 66v8','M110 66v8','M190 66v8']
       .map(d=>svg('path',{d,class:'exp-scale-axis'}));
     image.append(...axis);
     const axisInk=strokes.trace(axis);
     const ticks=[label(31,90,'0.4'),label(110,90,'4'),label(190,90,'40')];
     const sign=label(110,24,'4 × 10⁰','exp-scale-label'), cursor=svg('circle',{cx:110,cy:70,r:5,class:'exp-orbit-electron'});image.append(cursor);
     let previous='';
     return seconds=>{
       // Timed to the N01-02 narration: "think of the power" 9.4 s, "zoom" 10.6, "positive" 12.0, "negative" 14.9.
       axisInk.draw(motion.matches?1:clamp((seconds-9.4)/1.2));
       for(const n of [...ticks,sign,cursor])n.style.visibility=motion.matches||seconds>=10.6?'visible':'hidden';
       const key=seconds>=14.9?'minus':seconds>=12?'plus':'base', from=key==='minus'?190:110, to=key==='plus'?190:key==='minus'?31:110;
       const start=key==='minus'?14.9:12, f=motion.matches?1:clamp((seconds-start)/2.4);
       cursor.setAttribute('cx',(from+(to-from)*f).toFixed(2));
       if(key!==previous){sign.textContent={base:'4 × 10⁰',minus:'4 × 10⁻¹',plus:'4 × 10¹'}[key];previous=key;}
     };
   }
   return null;
 }
 function mount(stage,beat){
   const heading=stage.querySelector('h3'), headingText=heading.textContent, title=plan(glyphs(heading));
   heading.setAttribute('aria-label',headingText);
   // MathML stays intact for assistive tech; we only reveal its visual counterpart.
   const rows=Array.from(stage.querySelectorAll('.exp-line')).map(n=>({element:n,...plan(glyphs(n))}));
   const animate=art(beat.visual,stage);
   return (since,{poster=false}={})=>{
     const reduced=motion.matches;
     draw(title,beat.challenge||poster||reduced?1:clamp(since/2.5));
     for(const [i,row] of rows.entries()){
       const [at,span]=beat.write[i], p=beat.challenge?1:reduced?Number(since>=at):clamp((since-at)/span);
       draw(row,p);
       row.element.setAttribute('aria-hidden',String(p===0));
     }
     animate?.(since);
   };
 }
 // A catalogue poster is a frozen, non-interactive frame of the authored diagram.
 function poster(target,beat){
   const drawPoster=art(beat.visual,target);
   if(!drawPoster){target.replaceChildren();return false;}
   drawPoster(beat.diagramEnd??Math.max(0,beat.voiceEnd-beat.at));
   const svg=target.querySelector('svg');
   return Boolean(svg?.childElementCount);
 }
 window.ExplainerBoardInk=Object.freeze({mount,poster});
})();
