/* Generated Practice references: exact skills, reviewed task routing, and booklet provenance. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(null);
  else root.QBPracticeFormulas=factory(root);
})(typeof window==='undefined'?null:window,function(win){
  'use strict';
  const R=String.raw;
  const formulas=Object.freeze({
    'arith-term':['Arithmetic sequence',R`u_n=u_1+(n-1)d`],
    'arith-sum':['Arithmetic series',R`S_n=\tfrac n2[2u_1+(n-1)d]`],
    'geo-term':['Geometric sequence',R`u_n=u_1r^{n-1}`],
    'geo-sum':['Geometric series',R`S_n=\frac{u_1(1-r^n)}{1-r}`,R`For $r\ne1$.`],
    'cosine-side':['Cosine rule',R`c^2=a^2+b^2-2ab\cos C`,'Angle C is between sides a and b, opposite c.'],
    'cosine-angle':['Cosine rule',R`\cos C=\frac{a^2+b^2-c^2}{2ab}`,'Angle C is opposite side c.'],
    'sine':['Sine rule',R`\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}`,'Each side is paired with its opposite angle.'],
    'pythagoras':['Pythagoras’ theorem',R`c^2=a^2+b^2`,'For a right triangle, c is the hypotenuse.'],
    'right-sine':['Sine in a right triangle',R`\sin\theta=\frac{\text{opposite}}{\text{hypotenuse}}`,'The opposite side is across from the angle.'],
    'right-tangent':['Tangent in a right triangle',R`\tan\theta=\frac{\text{opposite}}{\text{adjacent}}`,'The adjacent side meets the angle and is not the hypotenuse.'],
    'triangle-area':['Triangle area',R`\text{Area}=\tfrac12 ab\sin C`,'Angle C is between sides a and b.'],
    'arc':['Arc length',R`l=r\theta`,'Use radians for θ.'],
    'sector':['Sector area',R`\text{Area}=\tfrac12 r^2\theta`,'Use radians for θ.'],
    'arc-degrees':['Arc length',R`l=\frac{\theta}{360}\cdot 2\pi r`,'Use degrees for θ.'],
    'sector-degrees':['Sector area',R`\text{Area}=\frac{\theta}{360}\cdot\pi r^2`,'Use degrees for θ.'],
    'distance-plane':['Distance in 2D',R`d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}`],
    'distance':['Distance in 3D',R`d=\sqrt{\Delta_x^2+\Delta_y^2+\Delta_z^2}`,R`$\Delta_x$, $\Delta_y$ and $\Delta_z$ are differences in the three coordinates.`],
    'midpoint':['Midpoint in 3D',R`\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2},\frac{z_1+z_2}{2}\right)`],
    'discriminant':['Discriminant',R`\Delta=b^2-4ac`,R`For $ax^2+bx+c=0$, with $a\ne 0$.`],
    'conditional':['Conditional probability',R`P(A\mid B)=\frac{P(A\cap B)}{P(B)}`,R`Requires $P(B)>0$.`],
    'binomial':['Binomial probability',R`P(X=x)=\binom nx p^x(1-p)^{n-x}`,R`For $X\sim B(n,p)$.`],
    'product':['Product rule',R`(uv)'=u'v+uv'`],
    'quotient':['Quotient rule',R`\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}`,R`For $v\ne0$.`],
    'chain':['Chain rule',R`(f(g(x)))'=f'(g(x))\,g'(x)`],
  });
  const tags=new Map(Object.entries({
    'SL1.2.nth-term':'arith-term','SL1.2.sum':'arith-sum','SL1.3.nth-term':'geo-term','SL1.3.sum':'geo-sum',
    'SL3.2.cosine-rule-side':'cosine-side','SL3.2.cosine-rule-angle':'cosine-angle',
    'SL3.2.sine-rule':'sine','SL3.2.area-sine':'triangle-area',
    'SL3.1.distance-3d':'distance','SL3.1.midpoint-3d':'midpoint','AHL3.12.distance-between-points':'distance',
    'SL3.4.arc-length':'arc','SL3.4.sector-area':'sector',
    'AI-SL3.4.arc-length':'arc-degrees','AI-SL3.4.sector-area':'sector-degrees',
    'AI-AHL3.7.arc-length':'arc','AI-AHL3.7.sector-area':'sector',
    'AHL3.7.arc-length':'arc','AHL3.7.sector-area':'sector',
    'SL2.7.discriminant':'discriminant','SL2.7.discriminant-parameter':'discriminant',
    'SL4.11.conditional-formula':'conditional','SL4.11.reverse-conditional':'conditional','SL4.6.conditional-diagram':'conditional',
    'SL4.8.binomial-in-context':'binomial','SL5.6.product-rule':'product','AHL5.9.product-rule':'product',
    'SL5.6.quotient-rule':'quotient','AHL5.9.quotient-rule':'quotient','SL5.6.chain-rule':'chain','AHL5.9.chain-rule':'chain',
    'AI-AHL5.9.product-rule':'product','AI-AHL5.9.quotient-rule':'quotient','AI-AHL5.9.chain-rule':'chain',
  }));
  // Exact generated task overrides: some generators share a broad situation's tags,
  // and a tag can describe a later part rather than the first applicable formula.
  const taskOrder=new Map(Object.entries({
    // A term and a total are different targets even when both carry the same tag.
    't1-arithmetic-sequence/two-omitted-records-with-gap/words':['arith-sum','arith-term'],
    't1-arithmetic-sequence/n-from-term/equation':['arith-term','arith-sum'],
    't1-arithmetic-sequence/d-from-two-terms/equation':['arith-term','arith-sum'],
    't1-arithmetic-in-context/first-total-past/words':['arith-term','arith-sum'],
    't1-arithmetic-sequence/n-from-sum/notation':['arith-sum','arith-term'],
    't1-scale-alternating-geometric/negative-ratio-from-odd-gap/equation':['geo-term','geo-sum'],
    // A supplied sum function is differenced; a generic arithmetic term formula does not help find its coefficients.
    't1-sequence-proof/term-from-sum/equation':[],
    't3-bearings-elevation/angle-from-bearing/words':[],
    't3-bearings-elevation/two-leg-distance/words':['cosine-side','sine'],
    't3-distance-midpoint/distance-2d/equation':['distance-plane'],
    't3-distance-midpoint/distance-two-points/words':['midpoint','distance'],
    't3-ambiguous-case/triangle-count-threshold/words':['right-sine','sine'],
    't3-3d-angle/cuboid-diagonal-base/words':['pythagoras','right-tangent'],
    't3-ext-rung-drone-lines-of-sight/connect-bearing-elevation-and-space-angle/words':['right-tangent','pythagoras','distance','cosine-angle'],
    't3-arc-sector/sector-area/equation':['arc','sector'],
    't3-scale-sector-reverse/solve/words':['sector','arc'],
    'w4-t3-two-overlapping-circular-sweeps/result/words':['cosine-angle','sector','triangle-area'],
    't3-composite-circular-region/segment-area/words':['sector','triangle-area','cosine-side'],
    't3-composite-circular-region/segment-exact/words':['sector','triangle-area'],
    't3-ai-sector-degrees/angle-from-arc-length/words':['arc-degrees','sector-degrees'],
    't3-ai-sector-degrees/segment-area-and-perimeter/diagram':['sector-degrees','triangle-area','arc-degrees','cosine-side'],
    't3-ai-sector-degrees/area-swept-by-a-wiper/words':['sector-degrees','arc-degrees'],
    't3-ai-radian-measure/segment/diagram':['sector','triangle-area'],
  }));
  const bookletGroup=Object.freeze({
    'arith-term':['SL 1.2',4,4],'arith-sum':['SL 1.2',4,4],
    'geo-term':['SL 1.3',4,4],'geo-sum':['SL 1.3',4,4],
    'cosine-side':['SL 3.2',7,7],'cosine-angle':['SL 3.2',7,7],
    sine:['SL 3.2',7,7],'triangle-area':['SL 3.2',7,7],
    'distance-plane':['Prior learning',3,3],distance:['SL 3.1',7,7],midpoint:['SL 3.1',7,7],
    'arc-degrees':['SL 3.4',0,7],'sector-degrees':['SL 3.4',0,7],
    conditional:['SL 4.6',10,10],
  });
  const booklet=(id,course)=>{
    const family=course.startsWith('aa')?'aa':'ai';
    const hl=course.endsWith('-hl');
    let ref=bookletGroup[id];
    if(id==='arc'||id==='sector')ref=family==='aa'?['SL 3.4',7,0]:['AHL 3.7',0,hl?8:0];
    if(id==='discriminant')ref=family==='aa'?['SL 2.7',6,0]:['AHL 1.12',0,hl?5:0];
    if(['product','quotient','chain'].includes(id))ref=family==='aa'?['SL 5.6',12,0]:['AHL 5.9',0,hl?12:0];
    if(['binomial','pythagoras','right-sine','right-tangent'].includes(id))return {supplement:true};
    const page=ref?.[family==='aa'?1:2];
    return page?{family,section:ref[0],pdfPage:page}:null;
  };
  const courses=new Set(['aa-sl','aa-hl','ai-sl','ai-hl']);
  function forQuestion({item,question,course,tab='practice'}={}){
    if(item?.kind!=='generated'||question?.course!==course||!courses.has(course)||tab!=='practice')return [];
    const skills=question.skills||[];
    let chosen=taskOrder.get(question.generator);
    if(question.generator==='t5-ai-derivative-rules/product-quotient/equation'){
      const family=question.params?.fam; // information already visible in the function's structure
      chosen=['lnx','xover'].includes(family)?['quotient']:['xexp','x2exp','xlnx'].includes(family)?['product']:[];
    }
    if(!chosen)chosen=skills.map(s=>tags.get(s)).filter(Boolean);
    const aiRadian=skills.some(s=>/^(?:AI-)?AHL3\.7\.(?:arc-length|sector-area)$/.test(s));
    const specs=[];
    for(const id of new Set(chosen)){
      if((id==='arc'||id==='sector')&&course.startsWith('ai')&&!aiRadian)continue;
      const source=booklet(id,course);
      if(!source)continue;
      const [label,tex,note]=formulas[id];
      specs.push([id,label,tex,note,source]);
    }
    return specs;
  }
  function mount(app,format){
    const d=app.ownerDocument;
    const desktop=win.matchMedia('(min-width: 1200px)');
    const compactTouch=win.matchMedia('(any-pointer: coarse) and (max-device-width: 700px), (any-pointer: coarse) and (max-device-height: 600px)');
    const el=(tag,cls,text)=>{const n=d.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;};
    const panel=el('dialog','practice-formula-panel');panel.id='practice-formulas';panel.setAttribute('aria-labelledby','practice-formulas-title');
    const head=el('header','practice-formula-head'), slot=el('span','practice-formula-slot');
    const title=el('h2','','Relevant formulas');title.id='practice-formulas-title';
    const back=el('button','practice-formula-back','×');back.type='button';back.setAttribute('aria-label','Close formulas');
    const body=el('div','practice-formula-content');
    const controls=el('footer','practice-formula-actions');
    const previous=el('button','practice-formula-page','Previous'),nextPage=el('button','practice-formula-page','More formulas');
    previous.type=nextPage.type='button';
    const pageStatus=el('span','practice-formula-count');pageStatus.setAttribute('aria-live','polite');
    controls.append(previous,pageStatus,nextPage);
    head.append(title,slot,back);panel.append(head,body,controls);app.append(panel);
    let owner=null,trigger=null,placeholder=null,pages=[],current=0;
    const wide=()=>desktop.matches&&!compactTouch.matches;
    function fitMath(){
      const math=body.querySelector('.practice-formula-math'),tex=math?.querySelector('.katex');
      if(!panel.open||!tex)return;
      tex.style.fontSize='';
      const size=parseFloat(win.getComputedStyle(tex).fontSize),actual=tex.getBoundingClientRect().width;
      const available=math.getBoundingClientRect().width-2;
      if(actual>available&&available>0)tex.style.fontSize=(size*available/actual)+'px';
    }
    if(win.ResizeObserver)new win.ResizeObserver(fitMath).observe(panel);
    d.fonts?.ready.then(fitMath);
    function renderReference(){
      body.replaceChildren();
      const data=pages[current];
      controls.hidden=pages.length<2;
      if(!data)return;
      const [id,label,tex,note,source]=data,primary=pages[0][4];
      const card=el('section','practice-formula-item');card.dataset.formula=id;
      const same=source.family&&source.family===primary.family&&source.section===primary.section;
      card.append(el('div','practice-formula-kind',current===0?'Recommended first':same?'Same booklet section':'Also useful for this question'));
      const expression=format('$'+tex+'$','div');expression.className='practice-formula-math';
      card.append(el('h3','',label),expression);
      if(note)card.append(format(note,'p'));
      if(source.supplement){
        card.append(el('p','practice-formula-source','General reference, not printed in the booklet.'));
      }else{
        const link=el('a','practice-formula-source',source.family.toUpperCase()+' booklet · '+source.section);
        link.href='assets/formula-booklet-'+source.family+'.pdf#page='+source.pdfPage;
        link.target='_blank';link.rel='noopener';
        card.append(link);
      }
      body.append(card);
      previous.hidden=current===0;
      nextPage.hidden=current===pages.length-1;
      nextPage.textContent=current===0?'More formulas':'Next';
      pageStatus.textContent=(current+1)+' of '+pages.length;
      fitMath();
    }
    previous.addEventListener('click',()=>{
      if(current===0)return;
      current--;renderReference();
      if(previous.hidden)nextPage.focus({preventScroll:true});
    });
    nextPage.addEventListener('click',()=>{
      if(current>=pages.length-1)return;
      current++;renderReference();
      if(nextPage.hidden)previous.focus({preventScroll:true});
    });
    function mark(on){
      if(!trigger)return;
      trigger.setAttribute('aria-expanded',String(on));
      trigger.setAttribute('aria-controls',panel.id);
    }
    function restore(){
      if(placeholder?.isConnected&&trigger)placeholder.replaceWith(trigger);
      else if(placeholder&&trigger)trigger.remove();
      placeholder=null;
    }
    function position(){
      if(wide()||!trigger||!trigger.isConnected||placeholder)return;
      placeholder=d.createComment('practice formula toggle');trigger.replaceWith(placeholder);slot.append(trigger);
    }
    function finish(restoreFocus){
      restore();mark(false);app.classList.remove('with-practice-formulas');
      if(restoreFocus&&trigger?.isConnected)trigger.focus({preventScroll:true});
    }
    function close(restoreFocus=true){
      if(!panel.open)return;
      panel.close();finish(restoreFocus);
    }
    panel.addEventListener('cancel',e=>{e.preventDefault();close();});
    back.addEventListener('click',()=>close());
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.matches(':modal')){e.preventDefault();close();}});
    desktop.addEventListener('change',()=>close());
    compactTouch.addEventListener('change',()=>close());
    function toggle(){
      if(panel.open){close();return;}
      if(!trigger?.isConnected||!owner)return;
      if(wide())panel.show();
      else { win.QBPracticeCalculator?.close(false);position();panel.showModal(); }
      mark(true);app.classList.add('with-practice-formulas');
      current=0;renderReference();
      (wide()?back:trigger).focus({preventScroll:true});
    }
    function bind(next,nextTrigger,entries){
      if(next!==owner){
        close(false);owner=next;
        pages=entries;current=0;renderReference();
      } else if(panel.open&&nextTrigger&&trigger!==nextTrigger){
        restore();trigger=nextTrigger;position();mark(true);
      }
      trigger=nextTrigger;
      mark(panel.open);
    }
    return Object.freeze({toggle,bind,close});
  }
  // formulas: read-only labels and expressions, also used by the Question Dissector's start-point options.
  return Object.freeze({forQuestion,mount,formulas});
});
