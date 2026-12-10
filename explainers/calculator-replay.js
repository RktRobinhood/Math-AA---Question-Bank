/* Adapt an explainer's clock to the Calculator Skills handset and number-entry model.
   Never substitute a second calculator, replay clock, or prerecorded worked example. */
(() => {
 'use strict';
 const preference='qb-calculator-watch-frame';
 const paletteKey=(M,s,key)=>s.piPalette
   ? key==='enter'||key==='select'?{...M.pressed(s,'pi'),piPalette:false}:{...s,piPalette:key!=='esc'}
   : key==='pi'?{...s,piPalette:true}:M.pressed(s,key);
 window.ExplainerPaletteKey=paletteKey;
 const rootTemplateKey=(M,s,key)=>{
   if(s.ctrl&&key==='square'){
     const {entry,at}=s, opened=M.typed(s,entry.slice(0,at)+'√()'+entry.slice(at));
     return {...opened,at:at+2};
   }
   return M.pressed(s,key);
 };
 window.ExplainerRootTemplateKey=rootTemplateKey;
 const trigNames=['sin','cos','tan','sin⁻¹','cos⁻¹','tan⁻¹'];
 const trigPaletteKey=(M,s,key,mode='DEG')=>{
   const insert=(fragment,setBack=0)=>{
     const {entry,at}=s,opened=M.typed(s,entry.slice(0,at)+fragment+entry.slice(at));
     return {...opened,at:at+fragment.length-setBack,trigPalette:null};
   };
   if(Number.isInteger(s.trigPalette)){
     const i=s.trigPalette,col=i%3,row=Math.floor(i/3);
     if(['left','right'].includes(key))return {...s,trigPalette:row*3+(col+(key==='right'?1:2))%3};
     if(['up','down'].includes(key))return {...s,trigPalette:3*(1-row)+col};
     if(['enter','select','return'].includes(key))return insert(trigNames[i]+'()',1);
     if(['esc','trig'].includes(key))return {...s,trigPalette:null};
     return s;
   }
   if(key==='trig')return {...s,trigPalette:0};
   if(s.ctrl&&key==='neg')return insert('Ans');
   if(s.ctrl&&key==='square')return insert('√()',1);
   return M.pressed(s,key,mode);
 };
 window.ExplainerTrigPaletteKey=trigPaletteKey;
 const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
 function mount(stage,cfg,onLeave){
   const numericDerivative=cfg.kind==='numerical-derivative-command',ND=window.ExplainerNumericalDerivative;
   const poisson=cfg.kind==='poisson-command',PC=window.ExplainerPoissonCommand,confidenceInterval=cfg.kind==='confidence-intervals',densityIntegral=cfg.kind==='density-integral',tTest=cfg.kind==='two-sample-t-test',goodnessOfFit=cfg.kind==='chi-square-goodness-of-fit',chiSquare=cfg.kind==='chi-square-independence',dist=cfg.kind==='binomial-distribution'||cfg.kind==='normal-distribution',regression=cfg.kind==='linear-regression',stats=cfg.kind==='one-variable-stats',linear=cfg.kind==='linear-system', finance=cfg.kind==='finance', recurring=cfg.kind==='recurring-tvm', logs=cfg.kind==='logarithms', binomial=cfg.kind==='binomial', polynomial=cfg.kind==='polynomial', complex=cfg.kind==='complex', linearThree=cfg.kind==='linear-three', isIntersection=cfg.kind==='intersection', minimum=cfg.kind==='minimum', derivativeGraph=cfg.kind==='derivative-at-point', signGraph=cfg.kind==='derivative-signs', stationaryGraph=cfg.kind==='stationary-maximum', graph=stationaryGraph||signGraph||derivativeGraph||cfg.kind==='trace'||isIntersection||minimum||densityIntegral, matrixDiagonal=cfg.kind==='matrix-diagonal', matrixTransform=cfg.kind==='matrix-transform', matrixAdjacency=cfg.kind==='matrix-adjacency', markov=cfg.kind==='markov-chain', matrix=cfg.kind==='matrix'||markov||matrixDiagonal||matrixTransform||matrixAdjacency,
     M=(confidenceInterval?window.CT49:tTest?window.CT46:goodnessOfFit?window.CT48:chiSquare?window.CT47:regression?window.CT31:stats?window.CT29:finance||recurring?window.CT05:linear?window.CT07:linearThree?window.CT07Three:markov?window.ExplainerMarkovModel:matrix?window.CTMatrix:complex?window.CT20:window.CT01Math), Handset=window.CalculatorLessonHandset;
   const panel=el('section','exp-replay lw-stage');panel.dataset.mode='watch';panel.setAttribute('aria-label','TI-Nspire calculator walkthrough');
   if(cfg.rootTemplate)panel.dataset.rootTemplate='true';
   if(cfg.trigPalette)panel.dataset.trigPalette='true';
   const surface=el('div','exp-replay-grid');
   const device=el('div','lw-device exp-replay-device'), guide=el('div','exp-replay-guide');
   const framing=el('div','exp-replay-frames');framing.setAttribute('role','group');framing.setAttribute('aria-label','Calculator framing');
   const screen=el('div','exp-replay-screen');screen.setAttribute('aria-label','Recreated TI-Nspire Calculator screen');
   const status=el('div','exp-replay-status',(stats||regression||goodnessOfFit)?'1.1   Lists & Spreadsheet':complex||cfg.angleMode==='RAD'?'Calculator · RAD':cfg.trigPalette?'Calculator · DEG':'1.1   Calculator'), lcd=el('div','exp-replay-lcd');
   let graphSurface,graphState;
   if(graph){
     const paint=el('canvas','exp-replay-graph');paint.width=640;paint.height=480;paint.setAttribute('aria-hidden','true');
     screen.append(paint);
     if(minimum)window.ExplainerMinimumReplay.painter().then(kit=>{
       if(!paint.isConnected)return;
       graphSurface=kit.screen(paint,{canvasOnly:true});
       if(graphState)graphSurface.draw(graphState);
     }).catch(()=>{paint.setAttribute('aria-hidden','false');paint.textContent='Graph screen could not load.';});
     else graphSurface=(stationaryGraph?window.CT12MaxScreen:signGraph?window.CT10Screen:derivativeGraph?window.CT51Screen:densityIntegral?window.CT54Screen:isIntersection?window.CT11Screen:window.CT09Screen).screen(paint);
   }else screen.append(status,lcd);
   device.append(screen);
   const handset=Handset.mount(device,{screen,label:'TI-Nspire CX II-T Calculator',interactive:false});
   let mode='screen';try{if(localStorage.getItem(preference)==='full')mode='full';}catch{}
   const buttons=['screen','full'].map((value,i)=>{
     const b=el('button','',i?'Full calculator':'Screen-only');b.type='button';
     b.addEventListener('click',()=>select(value,true));framing.append(b);return b;
   });
   function select(value,save=false){
     mode=value;panel.dataset.framing=value;
     buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String((i?'full':'screen')===value)));
     if(save)try{localStorage.setItem(preference,value);}catch{}
   }
   select(mode);
   const steps=el('ol','exp-key-steps');steps.setAttribute('aria-label','TI-Nspire button sequence');
   const trail=[];
   for(const step of cfg.steps){
     const line=el('li'), keys=el('div','exp-replay-keys');
     for(const key of step.slice(0,-1)){const k=el('kbd','',key);keys.append(k);trail.push(k);}
     line.append(keys,el('span','',step.at(-1)));steps.append(line);
   }
   guide.append(steps);
   if(cfg.path){const link=el('a','exp-replay-try','Try it on the TI-Nspire');link.href=cfg.path;link.addEventListener('click',onLeave);guide.append(link);}
   if(cfg.related){
     const link=el('a','exp-replay-try',cfg.related.label);link.href=cfg.related.path;
     const row=el('div','exp-replay-related');row.append(link);
     link.addEventListener('click',onLeave);guide.append(row);
   }
   surface.append(device,guide);panel.append(framing,surface);stage.append(panel);
   const LM=window.ExplainerLogReplay,BM=window.ExplainerBinomialReplay,TM=window.ExplainerRecurringTVM,PM=window.ExplainerPolynomialReplay,TR=stationaryGraph?window.ExplainerStationaryReplay:signGraph?window.ExplainerDerivativeSignReplay:derivativeGraph?window.ExplainerDerivativeReplay:densityIntegral?window.ExplainerDensityIntegral:minimum?window.ExplainerMinimumReplay:isIntersection?window.ExplainerIntersectionReplay:window.ExplainerTraceReplay,DR=window.ExplainerDistributionReplay,frames=[numericDerivative?ND.start():poisson?PC.start():tTest||confidenceInterval?M.start():goodnessOfFit?M.start({obs:cfg.obs}):chiSquare?M.press(M.prefill(cfg.counts),'enter'):dist?DR.initial(cfg):regression?M.init(cfg):stats?M.create({values:cfg.values,freq:cfg.freq}):graph?TR.initial(cfg):matrixTransform?window.ExplainerMatrixTransformReplay.initial(cfg):markov&&cfg.prefilled?{...M.start(),vars:{t:M.worked.transition,s:[[1],[0]]}}:matrix?M.start():linearThree?M.boot():complex?M.start('rad','rect'):polynomial?PM.initial():recurring?TM.initial(cfg.seed):binomial?BM.initial():logs?LM.initial():finance?M.start():linear?M.base():M.pristine('calc',cfg.initialEntry??'')];
   const numberKey=cfg.rootTemplate?(s,k)=>rootTemplateKey(M,s,k):cfg.trigPalette?(s,k)=>trigPaletteKey(M,s,k,cfg.angleMode):cfg.symbolPalette?(s,k)=>paletteKey(M,s,k):M.pressed;
   cfg.replay.forEach(([,key])=>frames.push((numericDerivative?ND.press:poisson?PC.press:tTest||confidenceInterval||goodnessOfFit||chiSquare?M.press:dist?DR.step:regression?M.press:stats?M.press:graph?TR.step:matrixAdjacency?window.ExplainerAdjacencyReplay.step:matrixTransform?window.ExplainerMatrixTransformReplay.step:matrixDiagonal?window.ExplainerDiagonalReplay.step:matrix?M.press:linearThree?M.step:complex?M.press:polynomial?PM.step:recurring?TM.step:binomial?BM.step:logs?LM.step:finance?M.choose:linear?M.key:numberKey)(frames.at(-1),key)));
   let seen=-1,lit=-1,litKey;
   function display(s){
     if(graph){
       graphState=s;graphSurface?.draw(s);screen.setAttribute('aria-label',TR.label(s));
       if(derivativeGraph&&s.mark)screen.dataset.derivativeResult=String(s.mark.slope);
       else if(derivativeGraph)delete screen.dataset.derivativeResult;
       if(stationaryGraph)screen.dataset.stationaryMaximum=s.mark?[s.mark.x,s.mark.y].join(','):'';
       if(signGraph){screen.dataset.signZeros=s.zeros.join(',');screen.dataset.signSamples=s.samples.flat().join(',');}
       return;
     }
     lcd.replaceChildren();
     if(numericDerivative){
       const entry=el('div','exp-lcd-input',ND.renderEntry(s));
       if(s.result===null)entry.append(el('i','exp-lcd-caret'));
       lcd.append(entry);
       if(s.result!==null){
         const row=el('div','exp-lcd-result',String(Number(s.result.toPrecision(8))));
         row.dataset.numericalDerivative='true';lcd.append(row);
       }
       return;
     }
     if(poisson){
       const entry=el('div','exp-lcd-input',s.result?.expression??s.entry.replace(/poisspdf/i,'poissPdf').replace(/poisscdf/i,'poissCdf').replaceAll('-','−'));
       if(!s.result)entry.append(el('i','exp-lcd-caret'));
       lcd.append(entry);
       if(s.result){
         const row=el('div','exp-lcd-result',window.CT42Math.fmt(s.result.value));
         row.dataset.poissonResult='true';lcd.append(row);
       }
       return;
     }
     if(confidenceInterval){
       const box=el('div','exp-lin-system');
       const row=(name,value,id='',active=false)=>{
         const item=el('div','exp-fin-field');
         if(id)item.dataset.intervalResult=id;
         item.dataset.active=String(active);
         item.append(el('span','',name),el('span','',value));box.append(item);return item;
       };
       if(M.menu[s.page]){
         M.menu[s.page].forEach(([key,name])=>{
           const item=el('div','exp-lin-menu',key+': '+name);
           item.dataset.target=String(key===({menu:6,stats:6,intervals:cfg.interval==='z'?1:2})[s.page]);box.append(item);
         });
       }else if(s.page==='method'){
         box.append(el('strong','',M.title(s.kind)));
         row('Data Input Method',s.method,'',true);
         if(s.list){row('Data','');row('Stats','');}
       }else if(s.page==='form'){
         box.append(el('strong','',M.title(s.kind)));
         M.fields(s.kind).forEach((key,i)=>row(M.labelFields(s.kind)[key],s.values[key]||'—','',i===s.field));
       }else if(s.result){
         box.append(el('strong','',M.title(s.kind)));
         const fmt=n=>String(Number(n.toPrecision(8)));
         row('CLower',fmt(s.result.low),'low');
         row('CUpper',fmt(s.result.high),'high');
         row('ME',fmt(s.result.me),'me');
         if(s.result.df!==null)row('df',fmt(s.result.df),'df');
       }else box.append(el('div','','Ready'));
       lcd.append(box);
       return;
     }
     if(tTest){
       const box=el('div','exp-lin-system');
       const row=(name,value,id,active=false)=>{
         const item=el('div','exp-fin-field');
         if(id)item.dataset.tTestResult=id;
         item.dataset.active=String(active);
         item.append(el('span','',name),el('span','',value));box.append(item);return item;
       };
       if(M.menu[s.page]){
         M.menu[s.page].forEach(([key,name])=>{
           const item=el('div','exp-lin-menu',key+': '+name);
           item.dataset.target=String(key===({menu:6,stats:7,tests:4})[s.page]);box.append(item);
         });
       }else if(s.page==='method'){
         box.append(el('strong','',M.title(s.test)));
         row('Data Input Method',s.method,'',true);
         if(s.list){row('Data','');row('Stats','');}
       }else if(s.page==='form'){
         box.append(el('strong','',M.title(s.test)));
         M.fields(s.test).forEach((key,i)=>{
           const raw=s.values[key];
           const v=key==='alt'?M.hypothesis(s.test,raw):key==='pooled'?raw==='yes'?'Yes':'No':raw||'—';
           row(M.labels[key],v,'',i===s.field);
         });
       }else if(s.result){
         box.append(el('strong','',M.title(s.test)));
         const fmt=n=>String(Number(n.toPrecision(6)));
         row('t',fmt(s.result.t),'t');
         row('PVal',fmt(s.result.p),'p');
         row('df',fmt(s.result.df),'df');
       }else box.append(el('div','','Ready'));
       lcd.append(box);
       return;
     }
     if(goodnessOfFit){
       const box=el('div','exp-lin-system');
       const row=(name,value,id)=>{
         const item=el('div','exp-fin-field');
         if(id)item.dataset.gofResult=id;
         item.append(el('span','',name),el('span','',value));box.append(item);return item;
       };
       if(M.menu[s.page]){
         M.menu[s.page].forEach(([key,name])=>{
           const item=el('div','exp-lin-menu',key+': '+name);
           item.dataset.target=String(key===({menu:4,stats:4,tests:7})[s.page]);box.append(item);
         });
       }else if(s.page==='form'){
         box.append(el('strong','','χ² GOF'));
         M.fields.slice(0,3).forEach((name,i)=>{
           row(M.labels[name],s.fields[name]||'—').dataset.active=String(i===s.field);
         });
       }else if(s.result){
         box.append(el('strong','','χ² GOF'));
         row('χ²',String(Number(s.result.stat.toPrecision(6))),'stat');
         row('PVal',String(Number(s.result.p.toPrecision(6))),'p');
         row('df',String(s.result.df),'df');
       }else{
         row('obs','expt');
         s.cells[0].forEach((v,i)=>row(v,i===s.row&&s.draft!==null?s.draft:s.cells[1][i]||'—').dataset.active=String(i===s.row));
       }
       lcd.append(box);
       return;
     }
     if(chiSquare){
       const box=el('div','exp-lin-system');
       const row=(name,value,id)=>{
         const item=el('div','exp-fin-field');
         if(id)item.dataset.chiResult=id;
         item.append(el('span','',name),el('span','',value));box.append(item);
       };
       if(M.menus[s.page]){
         M.menus[s.page].forEach(([key,name])=>{
           const item=el('div','exp-lin-menu',key+': '+name);
           item.dataset.target=String(key===({menu:6,stats:7,tests:8})[s.page]);box.append(item);
         });
       }else if(s.page==='wizard'){
         box.append(el('strong','','χ² 2-way Test'));
         row('Observed Matrix',s.name||'—');
       }else if(s.page==='expected'){
         box.append(el('strong','','stat.expmat'));
         s.result.expected.forEach((v,i)=>row('Row '+(i+1),v.join('   '),'expected-'+i));
       }else if(s.result){
         box.append(el('strong','','χ² 2-way Test'));
         row('χ²',String(Number(s.result.stat.toPrecision(6))),'stat');
         row('PVal',M.pText(s.result),'p');
         row('df',String(s.result.df),'df');
         if(s.command)box.append(el('div','',s.command));
       }else{
         box.append(el('strong','','a — observed counts'));
         s.stored.forEach((v,i)=>row('Row '+(i+1),v.join('   ')));
       }
       lcd.append(box);
       return;
     }
     if(dist){
       const box=el('div','exp-lin-system');
       if(s.page==='menu'){
         DR.shelves(s).forEach((label,i)=>{
           const item=el('div','exp-lin-menu',label);
           item.dataset.target=String(i===DR.chosen(s));box.append(item);
         });
       }else if(s.page==='wizard'){
         box.append(el('strong','',DR.title(s)));
         DR.fields(s).forEach((field,i)=>{
           const row=el('div','exp-fin-field');
           row.dataset.active=String(i===s.field);row.append(el('span','',field),el('span','',s.values[i]||'—'));
           box.append(row);
         });
       }else if(s.command){
         box.append(el('div','',s.command));
         if(s.page==='result'){const result=el('div','exp-lcd-result',String(Number(s.value.toPrecision(s.inverse?13:6))));result.dataset.distributionResult=s.kind==='normal-distribution'?s.inverse?'inverse':'normal':s.cdf?'cdf':'pdf';box.append(result);}
       }
       lcd.append(box);
       return;
     }
     if(regression){
       const box=el('div','exp-lin-system');
       const row=(name,value,active=false)=>{
         const item=el('div','exp-fin-field');
         item.dataset.active=String(active);
         item.append(el('span','',name),el('span','',value));box.append(item);return item;
       };
       if(s.page==='menu'){
         M.menu[s.menu].forEach((name,i)=>{
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===[3,0,2][s.menu]);box.append(item);
         });
       }else if(s.page==='wizard'){
         row('X List',s.settings[0]||'—',s.field===0);row('Y List',s.settings[1]||'—',s.field===1);
         if(s.dropdown!==null)['xval','yval','a[]','b[]'].forEach((name,i)=>{
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===s.dropdown);box.append(item);
         });
       }else if(s.run){
         const n=v=>String(Number(v.toPrecision(6)));
         box.append(el('strong','','mx + b'));
         for(const [key,name] of [['m','m'],['b','b'],['r','r'],...(cfg.showRSquared?[['r2','r²']]:[])]){
           const item=row(name,s.run[key]===null?'—':n(s.run[key]));item.dataset.regressionResult=key;
         }
       }else{
         row('xval','yval');s.x.forEach((v,i)=>{if(v!==null)row(String(v),String(s.y[i]));});
       }
       lcd.append(box);
       return;
     }
     if(stats){
       const box=el('div','exp-lin-system');
       const row=(name,value,active=false)=>{
         const item=el('div','exp-fin-field');
         item.dataset.active=String(active);
         item.append(el('span','',name),el('span','',value));box.append(item);
       };
       if(s.page==='menu'){
         M.menu[s.menu].forEach((name,i)=>{
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===s.field);box.append(item);
         });
       }else if(s.page==='count'){
         box.append(el('strong','','One-Variable Statistics'));row('Num of Lists',s.count,true);
       }else if(s.page==='wizard'){
         row('X1 List',s.x,s.field===0);row('Frequency List',s.freq,s.field===1);
         if(s.drop!==null)M.choices(s).forEach((name,i)=>{
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===s.drop);box.append(item);
         });
       }else if(s.page==='result'){
         const n=v=>String(Number(v.toPrecision(6)));
         for(const [key,name] of [['mean','x̄'],['median','Med'],['sd','σx'],['sample','sx'],['n','n']]){
           const result=el('div','exp-fin-field');
           result.append(el('span','',name),el('span','exp-fin-result',n(s.result[key])));result.dataset.statResult=key;box.append(result);
         }
       }else{
         row('values','freq');
         for(const [i,v] of s.data.values.entries())row(v,s.data.freq[i]);
       }
       lcd.append(box);
       return;
     }
     if(matrix){
       const box=el('div','exp-lin-system');
       const pretty=v=>String(markov&&typeof v==='number'?Number(v.toPrecision(6)):v).replaceAll('-', '−');
       const expression=value=>{
         const [lead,exp,tail]=/^(.*)\^(\d*)(.*)$/.exec(value)?.slice(1)??[];
         if(markov&&lead!==undefined){
           const row=el('div','',lead);
           row.append(el('sup','',exp),document.createTextNode(tail));return row;
         }
         return el('div','',pretty(value).replace('^−1','⁻¹'));
       };
       const grid=(rows,highlight=-1)=>{
         const shape=el('div','exp-matrix-cells');
         shape.style.gridTemplateColumns='repeat('+rows[0].length+',minmax(1.05em,auto))';
         for(const [i,v] of rows.flat().entries()){
           const cell=el('span','',pretty(v)||'□');
           cell.dataset.active=String(i===highlight);shape.append(cell);
         }
         return shape;
       };
       if(s.page==='menu'){
         const choice=matrixTransform&&s.menu===1&&s.history.at(-1)?.kind==='matrix-product'?3:[7,1,1][s.menu],rows=M.menus[s.menu];
         for(const [i,[num,name]] of rows.entries()){
           if(Math.abs(i-rows.findIndex(([id])=>id===choice))>1)continue;
           const item=el('div','exp-lin-menu',num+': '+name);item.dataset.target=String(num===choice);box.append(item);
         }
       } else if(s.page==='dims'){
         box.append(el('strong','','Create Matrix'),el('div','','Rows: '+s.dim[0]),el('div','','Columns: '+s.dim[1]));
       } else if(s.page==='cells'){
         const n=Number(s.dim[1]);
         box.append(el('div','',s.input),grid(Array.from({length:Number(s.dim[0])},(_,i)=>s.cells.slice(i*n,(i+1)*n)),s.cell));
       } else {
         if(s.input||!s.history.length)box.append(expression(s.input));
         else{
           const last=s.history.at(-1),value=last.kind==='determinant-scalar'?el('div','exp-lin-result',pretty(last.result)):grid(last.result,last.kind==='adjacency-square'?0:-1);
           box.append(expression(last.name),value);
           if(markov&&last.kind==='prediction')value.dataset.markovResult=String(last.k);
           if(['inverse','diagonal'].includes(last.kind))value.classList.add('exp-matrix-result');
         }
       }
       lcd.append(box);
       return;
     }
     if(linearThree){
       const box=el('div','exp-lin-system'), menus=window.CT07.MENUS;
       if(s.page==='menu'||s.page==='algebra'){
         const rows=s.page==='menu'?menus.main:menus.algebra,target=s.page==='menu'?2:1;
         for(const [i,name] of rows.entries()){
           if(Math.abs(i-target)>1)continue;
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===target);box.append(item);
         }
       } else if(s.page==='setup'){
         box.append(el('strong','','Solve a System of Linear Equations'),
           el('div','','Number of equations: '+s.dim),
           el('div','','Variables: '+s.order),el('div','exp-lin-result','OK'));
       } else if(s.page==='entry'||s.result){
         box.append(el('div','','linSolve(…, {'+s.order+'})'));
         for(const [i,row] of s.rows.entries()){
           const field=el('div','exp-lin-equation',window.CT07.disp(row)||'□');
           if(!s.result&&i===s.field){field.dataset.active='true';field.append(el('i','exp-lcd-caret'));}
           box.append(field);
         }
         if(s.result)box.append(el('div','exp-lin-result',s.result.kind==='unique'?
           '{'+s.result.values.join(', ').replaceAll('-', '−')+'}':
           s.result.kind==='none'?'No solution found':'Infinitely many solutions'));
       } else box.append(el('i','exp-lcd-caret'));
       lcd.append(box);
       return;
     }
     if(complex){
       if(s.page==='symbols'){
         const palette=el('div','exp-lin-system');
         for(const [i,symbol] of M.symbol.slice(0,4).entries()){
           const item=el('div','exp-lin-menu',symbol);item.dataset.target=String(i===s.field);palette.append(item);
         }
         lcd.append(palette);
       } else {
         for(const row of s.hist.slice(-2)){
           const block=el('div','exp-lcd-row');
           block.append(el('div','',row.input.replaceAll('-', '−')),el('div','exp-lcd-result',row.out));lcd.append(block);
         }
         if(s.input||!s.hist.length){const entry=el('div','exp-lcd-input',s.input.replaceAll('-', '−'));entry.append(el('i','exp-lcd-caret'));lcd.append(entry);}
       }
       return;
     }
     if(polynomial){
       const box=el('div','exp-lin-system');
       const pretty=v=>String(v).replace('-', '−');
       if(PM.menus[s.page]){
         for(const [i,name] of PM.menus[s.page].entries()){
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===PM.selected[s.page]);box.append(item);
         }
       } else if(s.page==='degree'){
         box.append(el('strong','','Find Roots of Polynomial'),el('div','','Degree: '+s.degree),el('div','','Root type: Real'));
       } else if(s.page==='coefficients'){
         box.append(el('strong','','Enter coefficients'));
         const fields=el('div','exp-fin-fields');
         for(const [i,name] of PM.fieldsFor(s.degree).entries()){
           const field=el('div','exp-fin-field');field.dataset.active=String(i===s.field);
           field.append(el('span','',name),el('span','',pretty(s.values[i])));fields.append(field);
         }
         box.append(fields);
       } else if(s.page==='confirm'||s.page==='result'){
         box.append(el('div','',PM.command(s.values)));
         if(s.roots)box.append(el('div','exp-lin-result',s.roots.length?'{'+s.roots.map(x=>M.number(x)).join(', ')+'}':'No real roots'));
         else box.append(el('i','exp-lcd-caret'));
       } else box.append(el('i','exp-lcd-caret'));
       lcd.append(box);
       return;
     }
     if(binomial){
       const C=window.CT03;
       if(C.MENU[s.count.page]){
         const box=el('div','exp-lin-system'), target=s.count.page==='main'?4:2;
         for(const [i,name] of C.MENU[s.count.page].entries()){
           if(Math.abs(i-target)>1)continue;
           const item=el('div','exp-lin-menu',name);item.dataset.target=String(i===target);box.append(item);
         }
         lcd.append(box);
       }else{
         const rows=[...s.count.rows,...(s.number?.rows??[])];
         for(const row of rows.slice(-2)){
           const block=el('div','exp-lcd-row exp-log-lcd-row');
           block.append(el('div','',M.show(row.text)),el('div','exp-lcd-result',String(row.value)));lcd.append(block);
         }
         const entry=s.number?.entry??s.count.entry;
         if(entry){const input=el('div','exp-lcd-input',M.show(entry));input.append(el('i','exp-lcd-caret'));lcd.append(input);}
       }
       return;
     }
     if(logs){
       for(const row of s.rows.slice(-3)){
         const block=el('div','exp-lcd-row exp-log-lcd-row');block.append(el('div','',row.text),el('div','exp-lcd-result',M.number(row.value)));lcd.append(block);
       }
       if(s.fn||s.left){
         const entry=el('div','exp-lcd-input',LM.printable(s));entry.append(el('i','exp-lcd-caret'));lcd.append(entry);
       }
       return;
     }
     if(finance||recurring){
       const box=el('div','exp-lin-system');
       if(s.page==='solver'){
         box.append(el('strong','','Finance Solver'));
         const fields=el('div','exp-fin-fields');
         for(const [i,name] of M.fieldNames.entries()){
           const field=el('div','exp-fin-field');
           field.dataset.active=String(i===s.field);
           const isResult=s.result&&i===(s.result.field??4);
           field.append(el('span','',name),el('span',isResult?'exp-fin-result':'',
             isResult?new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}).format(s.result.value).replace('-','−'):
                      String(s.values[i]).replace('-','−')));
           fields.append(field);
         }
         box.append(fields);
       } else if(s.page==='menu'||s.page==='finance'){
         for(const [id,title] of (s.page==='menu'?M.menu0:M.menu1)){
           const row=el('div','exp-lin-menu',id+': '+title);
           row.dataset.target=String(id===8||s.page==='finance');box.append(row);
         }
       } else box.append(el('i','exp-lcd-caret'));
       lcd.append(box);
       return;
     }
     if(linear){
       const box=el('div','exp-lin-system');
       if(M.MENUS[s.page]){
         const rows=M.MENUS[s.page];
         for(const [i,row] of rows.entries()){
           const item=el('div','exp-lin-menu',row);
           if((s.page==='main'&&i===2)||(s.page==='algebra'&&i===1))item.dataset.target='true';
           box.append(item);
         }
       } else if(s.page==='setup'){
         box.append(el('strong','','Solve System of Linear Equations'),
           el('div','','Number of equations: '+s.dim),
           el('div','','Variables: '+s.order),el('div','exp-lin-result','OK'));
       } else if(s.page==='entry'||s.last){
         const rows=s.last?.rows??s.rows, order=s.last?s.last.order.join(','):s.order;
         box.append(el('div','','linSolve({'));
         for(const [i,row] of rows.entries()){
           const entry=el('div','exp-lin-equation',M.disp(row)||'□');
           if(!s.last&&i===s.field){entry.dataset.active='true';entry.append(el('i','exp-lcd-caret'));}
           box.append(entry);
         }
         box.append(el('div','','}, {'+order+'})'));
         if(s.last){
           const answer=s.last.result;
           box.append(el('div','exp-lin-result',answer.kind==='unique'?
             '{'+s.last.order.map(v=>M.qtext(answer[v])).join(', ')+'}':
             answer.kind==='none'?'No solution found':'Infinitely many solutions'));
         }
       } else box.append(el('i','exp-lcd-caret'));
       lcd.append(box);
       return;
     }
     const pretty=v=>cfg.symbolPalette?M.show(v).replace(/pi/g,'π'):M.show(v);
     if(s.piPalette){
       const box=el('div','exp-lin-system');
       const pi=el('div','exp-lin-menu','π');pi.dataset.target='true';
       box.append(pi,el('div','exp-lin-menu','e    i    ∞    θ'));
       lcd.append(box);
     }
     if(Number.isInteger(s.trigPalette)){
       const box=el('div','exp-lcd-trig');box.setAttribute('aria-label','Trigonometric functions');
       trigNames.forEach((name,i)=>{
         const option=el('span','',name);
         if(i===s.trigPalette)option.setAttribute('aria-current','true');
         box.append(option);
       });
       lcd.append(box);
       return;
     }
     for(const row of s.rows.slice(-2)){
       const block=el('div','exp-lcd-row');block.append(el('div','',pretty(row.text)),el('div','exp-lcd-result',M.number(row.value)));lcd.append(block);
     }
     const entry=el('div','exp-lcd-input',pretty(s.entry.slice(0,s.at)));
     entry.append(el('i','exp-lcd-caret'), pretty(s.entry.slice(s.at)));lcd.append(entry);
   }
   return {draw(seconds){
     const count=cfg.replay.findLastIndex(([at])=>at<=seconds)+1, last=cfg.replay[count-1];
     const litNow=last&&seconds-last[0]<.64?count-1:-1;
     if(count!==seen){
       seen=count;display(frames[count]);
       trail.forEach((k,i)=>k.classList.toggle('exp-key-entered',i<count));
       let i=0;
       [...steps.children].forEach(row=>{const n=row.querySelectorAll('kbd').length;row.classList.toggle('exp-key-active',count>=i&&count<i+n||(count===trail.length&&i+n===count));i+=n;});
     }
     const active=litNow>=0?last[1]:seconds>=cfg.orient?.[0]&&seconds<cfg.orient?.[1]?cfg.orient[2]:'';
     if(active!==litKey){handset.setKeys(active?[active]:[]);litKey=active;}
     if(litNow!==lit){
       if(lit>=0)trail[lit]?.classList.remove('exp-key-live');
       if(litNow>=0)trail[litNow]?.classList.add('exp-key-live');
       lit=litNow;
     }
   },destroy:()=>handset.destroy()};
 }
 window.ExplainerCalculatorReplay=Object.freeze({mount});
})();
