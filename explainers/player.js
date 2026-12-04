(() => {
 'use strict';
 const $=id=>document.getElementById('exp-'+id), lib=window.QB_EXPLAINERS, course=window.QB_COURSE;
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;};
 const el=(tag,text,className)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(className)n.className=className;return n;};
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 const audio=$('audio'), calculatorTry=$('calculator-try');
 calculatorTry.addEventListener('click',halt);
 const practice=window.ExplainerPracticeBridge?.mount({
   toolbar:$('practice-top'),recap:$('practice'),end:$('practice-end'),stage:$('stage'),
   focusTransport:()=>$('play').focus({preventScroll:true}),halt,replay:toggle,
 });
 const timeline=window.ExplainerTimeline.mount({root:$('timeline'),seek:$('seek'),chapters:$('chapters'),
   preview:$('preview'),stamp:$('preview-stamp'),mini:$('preview-board'),current:$('current'),
   onJump:(seconds,resume)=>jump(seconds,resume),renderMath:(n,src)=>math(n,src)});
 let lesson, chosen, t=0, running=false, cc=false, scene=-1, titleScene=-1, prev=-1, last=0, frame, penDraw, calculatorReplay;
 const cueText=s=>s.match(/(?:\S+\s*){1,12}/g)?.map(x=>x.trim())??[];
 function active(){return Math.max(0,lesson.beats.findLastIndex(b=>b.at<=t));}
 function math(n,src){window.katex.render(src,n,{throwOnError:true,strict:'error'});}
 function setAudio(beat){
   const src=['ready','partial'].includes(lesson.audio.status)&&lesson.audio.clips[beat.id];
   if(!src){audio.pause();audio.removeAttribute('src');return;}
   const uri=lesson.audio.clipDirectory+src;
   if(audio.getAttribute('src')!==uri)audio.src=uri;
   audio.currentTime=Math.max(0,t-beat.at);
   if(running&&t<beat.voiceEnd)audio.play().catch(()=>{});
 }
 function playButton(){
   const control=$('play'),label=running?'Pause':t>=lesson.duration?'Replay':'Play';
   control.dataset.playing=String(running);control.setAttribute('aria-label',label);control.title=label;
 }
 function halt(){running=false;cancelAnimationFrame(frame);audio.pause();if(lesson) playButton();}
 function jump(to,resume=running){
   halt();t=Math.max(0,Math.min(lesson.duration,to));
   if(resume&&t<lesson.duration){running=true;last=0;}
   const i=active();
   titleScene=Math.abs(t-lesson.beats[i].at)<.035 ? i : titleScene===i ? i : -1;
   if(scene===i)setAudio(lesson.beats[i]);
   render();if(running)frame=requestAnimationFrame(tick);
 }
 function render(){
   const i=active(), b=lesson.beats[i], since=t-b.at;
   if(i!==scene){
     scene=i;if(titleScene!==i)titleScene=-1;prev=-1;setAudio(b);
     calculatorReplay?.destroy();calculatorReplay=null;penDraw=null;
     const stage=$('stage'), authoredCalc=typeof b.calculator==='string'?lesson.calculators?.[b.calculator]:lesson.calculator;
     const coursePath=authoredCalc?.pathByCourse?.[course.get()];
     const calcConfig=coursePath?{...authoredCalc,path:coursePath}:authoredCalc;
     stage.dataset.board=lesson.board??'';
     stage.dataset.visual=b.visual??'';
     stage.dataset.calculator=String(Boolean(b.calculator&&calcConfig?.replay));
     stage.replaceChildren(el('p',b.mark,'exp-eyebrow'),el('h3',b.heading));
     const notes=el('div','','exp-notes');notes.setAttribute('aria-label','Board working');stage.append(notes);
     if(b.art){
       const ink=document.createElementNS('http://www.w3.org/2000/svg','svg');
       ink.setAttribute('viewBox','0 0 170 100');ink.setAttribute('aria-hidden','true');ink.classList.add('exp-ink');
       ink.innerHTML=b.art==='fold'?'<path d="M20 20h126v62H20zM83 20v62m32-62v62m-32-31h63"/><path class="accent" d="M115 20h31v31h-31z"/>':'<ellipse cx="46" cy="50" rx="28" ry="15" transform="rotate(-25 46 50)"/><ellipse cx="46" cy="50" rx="28" ry="15" transform="rotate(58 46 50)"/><circle cx="46" cy="50" r="4" class="dot"/><path d="M88 51h36m-8-7 8 7-8 7M147 25l4 14 13 4-13 4-4 14-4-14-13-4 13-4Z"/><path class="accent" d="M25 86q48 10 126-8"/>';
       stage.append(ink);
     }
     b.lines.forEach(([kind,content])=>{const line=el('div',kind!=='m'?content:'','exp-line '+(kind==='m'?'exp-math':kind==='d'?'exp-decimal':''));if(kind==='m')math(line,content);notes.append(line);});
     if(lesson.board==='pen')penDraw=window.ExplainerBoardInk.mount(stage,b);
     if(b.challenge){
       const row=el('div','','exp-actions');
       const hint=el('p',b.hint,'exp-hint');hint.id='exp-hint';hint.hidden=true;
       if(b.check){
         hint.setAttribute('role','status');
         const picks=b.check.choices.map(value=>{
           const pick=button(String(value),()=>{
             picks.forEach((choice,n)=>choice.setAttribute('aria-pressed',String(b.check.choices[n]===value)));
             hint.textContent=value===b.check.correct?b.check.pass:b.check.retry;
             hint.hidden=false;
           });
           const noun=b.check.noun??'triangle';
           pick.setAttribute('aria-label',value+' '+noun+(value===1?'':'s'));
           pick.setAttribute('aria-pressed','false');
           return pick;
         });
         row.append(...picks);
       }
       if(b.angleControl){
         const {turns,target}=b.angleControl, control=el('label','','exp-angle-control');
         const slider=el('input');slider.type='range';slider.min='0';slider.max=String(turns);slider.step='1';slider.value='0';
         slider.setAttribute('aria-label','Turn the radius');
         const result=el('output');result.setAttribute('aria-live','polite');control.append(slider,result);row.append(control);
         const gcd=(a,b)=>b?gcd(b,a%b):a;
         const redraw=()=>{
           const chosen=Number(slider.value),number=2*chosen,divisor=gcd(number,turns);
           const n=number/divisor,d=turns/divisor;
           const angle=n?(n===1?'':String(n))+'π'+(d===1?'':'/'+d):'0';
           slider.setAttribute('aria-valuetext',angle+' radians');
           result.textContent=(chosen===target?'✓ ':'')+angle;
           result.setAttribute('aria-label',chosen===target?'Target reached: '+angle+' radians':angle+' radians');
           stage.querySelector('.exp-motion-art svg')?.dispatchEvent(new CustomEvent('explainer-angle',{detail:chosen/turns*Math.PI*2}));
         };
         slider.addEventListener('input',redraw);redraw();
       }
       if(b.motionControl){
         const {max,step}=b.motionControl, control=el('label','','exp-angle-control');
         const slider=el('input');slider.type='range';slider.min='0';slider.max=String(max);slider.step=String(step);slider.value='0';
         slider.setAttribute('aria-label','Time for both objects');
         const value=el('output');value.setAttribute('aria-live','polite');control.append(slider,value);row.append(control);
         const redraw=()=>{
           const time=Number(slider.value);
           slider.setAttribute('aria-valuetext',`${time} seconds`);
           value.textContent=`${time} s`;
           stage.querySelector('.exp-motion-art svg')?.dispatchEvent(new CustomEvent('explainer-time',{detail:time}));
         };
         slider.addEventListener('input',redraw);redraw();
       }
       row.append(button('Hint',()=>{
         const same=hint.textContent===b.hint;
         hint.hidden=same&&!hint.hidden;
         if(!same)hint.textContent=b.hint;
       }),button('Reveal solution',()=>{jump(lesson.beats[i+1].at,false);$('player').focus();}));
       stage.append(row,hint);
     }
     if(b.calculator&&calcConfig?.replay){
       calculatorReplay=window.ExplainerCalculatorReplay.mount(stage,calcConfig,halt);
     }else if(b.calculator&&calcConfig){
       const cfg=calcConfig;
       const steps=el('ol','','exp-key-steps');
       steps.setAttribute('aria-label','TI-Nspire button sequence');
       for(const step of cfg.steps??[]){
         const line=el('li');
         for(const key of step.slice(0,-1)){line.append(el('kbd',key));}
         line.append(el('span',step.at(-1)));steps.append(line);
       }
       stage.append(steps);
       const calc=el('div','','exp-calc');
       const result=el('output');result.setAttribute('aria-live','polite');
       const calculate=button('Evaluate',()=>{
         if(cfg.equations){const q=CT07.solve(...cfg.equations.map(CT07.equation));result.textContent='x = '+CT07.qtext(q.x)+', y = '+CT07.qtext(q.y);}
         else{const v=CT01Math.evaluate(cfg.expr);result.textContent='= '+CT01Math.number(v)+' = '+String(Number(v.toPrecision(12)).toExponential()).replace(/e\+?/,'E');}
       });
       const link=el('a','Open full TI-Nspire');link.href=cfg.path;link.addEventListener('click',()=>halt());
       calc.append(calculate,result,link);stage.append(calc);
     }
   }
   if(penDraw)penDraw(since,{poster:i===0||titleScene===i});
   else{
     const rows=$('stage').querySelectorAll('.exp-line');
     const visible=b.challenge?rows.length:Math.min(rows.length,Math.floor(since/3)+1);
     rows.forEach((row,j)=>{row.classList.toggle('exp-not-yet',j>=visible&&running);row.setAttribute('aria-hidden',String(j>=visible&&running));});
   }
   if(calculatorReplay)calculatorReplay.draw(since);
   else{
     const keyRows=$('stage').querySelectorAll('.exp-key-steps li');
     keyRows.forEach((row,j)=>row.classList.toggle('exp-key-active',j===Math.min(keyRows.length-1,Math.floor(since/10))));
   }
   const spoken=cueText(b.spoken), voiceLength=b.voiceEnd-b.at;
   const ci=voiceLength>0&&since<voiceLength?Math.min(spoken.length-1,Math.floor(since/voiceLength*spoken.length)):-1;
   if(prev!==ci){$('caption').textContent=spoken[ci]??'';prev=ci;}
   $('caption').hidden=!cc||ci<0;
   timeline.draw(t,i);$('time').textContent=time(t)+' / '+time(lesson.duration);
   $('prev').disabled=i===0;$('next').disabled=i===lesson.beats.length-1;
   practice?.draw({recap:i===lesson.beats.length-1&&!b.challenge,ended:t>=lesson.duration});
   if(b.challenge&&running)halt();
   playButton();
 }
 function tick(ts){if(!running)return;if(last)t+=Math.min(.2,(ts-last)/1000);last=ts;
   if(t>=lesson.duration){t=lesson.duration;halt();}
   render();if(running)frame=requestAnimationFrame(tick);
 }
 function toggle(){
   if(running){halt();render();return;}
   const i=active();
   if(lesson.beats[i].challenge){const next=lesson.beats[i+1];if(next)jump(next.at,true);return;}
   if(t>=lesson.duration){t=0;scene=-1;titleScene=-1;}
   running=true;last=0;setAudio(lesson.beats[active()]);render();frame=requestAnimationFrame(tick);
 }
 $('play').addEventListener('click',toggle);
 $('prev').addEventListener('click',()=>jump(lesson.beats[Math.max(0,active()-1)].at));
 $('next').addEventListener('click',()=>{const b=lesson.beats[active()+1];if(b)jump(b.at);});
 $('cc').addEventListener('click',()=>{cc=!cc;$('cc').setAttribute('aria-pressed',String(cc));render();});
 window.CalculatorWatchPlayer.mount({player:$('player'),surface:$('board'),play:$('play'),seek:$('seek'),
   expand:$('full'),feedback:$('fullscreen-feedback'),active:()=>Boolean(lesson)});
 function lessonMeta(row){
   $('title').textContent=lesson.title;
   const supplement=lesson.calculatorTry, skills=new URL('../calculator-skills/',location.href);
   const url=supplement?new URL(supplement.path,location.href):null;
   const showTry=Boolean(url&&url.origin===skills.origin&&url.pathname.startsWith(skills.pathname)&&url.searchParams.get('mode')==='try'&&url.searchParams.get('course')===course.get());
   calculatorTry.hidden=!showTry;
   if(showTry){calculatorTry.href=url.href;calculatorTry.textContent=supplement.label;}
   else{calculatorTry.removeAttribute('href');calculatorTry.textContent='';}
   $('code').textContent=row.priorCode?'Prior Knowledge / '+row.priorCode
     :row.id+' / '+row.topic+' / '+course.info().short+' '+[row.codes[course.get()]].flat().join(' / ');
 }
 let pickedBoard;
 function pick(row){
   const base=lib.lessons[row.id], board=base?.boardsByCourse?.[course.get()];
   const same=row.id===chosen&&lesson;
   if(same&&board===pickedBoard){lessonMeta(row);return;}
   halt();chosen=row.id;pickedBoard=board;
   lesson=board?{...base,beats:base.beats.map(beat=>board[beat.id]?{...beat,lines:board[beat.id]}:beat)}:base;
   if(!lesson)return;
   if(!same)t=0;
   scene=-1;titleScene=-1;timeline.load(lesson);
   lessonMeta(row);
   const gate=lesson.beats.find(b=>b.challenge);
   const trans=$('transcript');trans.replaceChildren();
   lesson.beats.forEach(b=>{if(!b.spoken)return;const p=el('p');p.append(el('strong',time(b.at)+' '+b.name+' · '),document.createTextNode(b.spoken));if(gate&&b.at>gate.at){const box=el('details');box.append(el('summary',time(b.at)+' '+b.name+' (includes solution)'),p);trans.append(box);}else trans.append(p);});
   $('lesson').hidden=false;render();
 }
 const selection=window.ExplainerSelection;
 const ranks=new Map(lib.catalogue.map((row,i)=>[row.id,i]));
 const collection=window.ExplainerCollection.mount({lib,onOpen:navigate});
 const sidebar=window.ExplainerSidebar.mount({
   onPick(row,url){navigate(url);},onBrowse(sub,url){navigate(url);},
   onToggle(key,checked){
     changeFilters((url)=>{
       const codes=selection.decode(groups,url.searchParams.get('scope'));
       return setParam(url,'scope',selection.toggle(groups,codes,key,checked));
     });
   },
   onSearch(query){changeFilters(url=>setParam(url,'q',query),{coalesce:true});},
   onClear(focus=false){
     changeFilters(url=>{url.searchParams.delete('scope');url.searchParams.delete('q');},{focus});
   },
   onSort(mode){
     const u=new URL(location.href);
     setParam(u,'sort',mode==='syllabus'?'':mode);
     navigate(u.href,{replace:true,focus:false});
   }
 });
 const back=$('collection-back'),before=$('lesson-previous'),after=$('lesson-next');
 for(const a of [back,before,after])a.addEventListener('click',e=>{
   if(!a.hasAttribute('href')||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
   e.preventDefault();navigate(a.href,{focusLesson:a===back?chosen:null});
 });
 let renderedCourse, groups=[], luckyRows=[];
 const setLuckyEnabled=window.QBLucky?.register({pick:()=>{
   const shown=$('lesson').hidden?null:chosen;
   const pool=luckyRows.filter(row=>row.id!==shown);
   if(!pool.length)return;
   const row=pool[window.QBLucky.randomIndex(pool.length)],url=new URL(location.href);
   url.searchParams.set('course',course.get());
   url.searchParams.set('lesson',row.id);
   navigate(url.href);
 }});
 function setParam(url,key,value){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);}
 function navigate(url,{focus=true,replace=false,focusLesson=null}={}){
   if(location.href!==url)history[replace?'replaceState':'pushState'](history.state,'',url);
   sync(focus,focusLesson);
 }
 function changeFilters(change,{focus=false,coalesce=false}={}){
   const url=new URL(location.href);
   const replace=coalesce&&!$('collection').hidden&&url.searchParams.has('library');
   url.searchParams.set('course',course.get());
   url.searchParams.delete('lesson');url.searchParams.delete('subtopic');
   url.searchParams.set('library','1');
   change(url);
   navigate(url.href,{focus,replace});
 }
 function sequence(row,context,url){
   const nav=$('lesson-sequence');
   nav.hidden=!context;
   if(!context)return;
   const i=context.rows.findIndex(x=>x.id===row.id),target=new URL(url);
   target.searchParams.delete('lesson');back.href=target.href;
   $('lesson-position').textContent=(i+1)+' of '+context.rows.length;
   for(const [a,neighbour] of [[before,context.rows[i-1]],[after,context.rows[i+1]]]){
     a.setAttribute('aria-disabled',String(!neighbour));
     if(neighbour){target.searchParams.set('lesson',neighbour.id);a.href=target.href;}
     else a.removeAttribute('href');
   }
 }
 function sync(focus=false,focusLesson=null){
   const id=course.get(),url=new URL(location.href),requested=url.searchParams.get('lesson'),code=url.searchParams.get('subtopic');
   if(renderedCourse!==id){
     renderedCourse=id;groups=window.ExplainerSidebar.coverage(lib,id);
     sidebar.render(id,groups);
   }
   const subtopics=groups.flatMap(topic=>topic.subtopics);
   const sub=subtopics.find(x=>x.code===code),rows=subtopics.flatMap(x=>x.rows);
   const codes=selection.decode(groups,url.searchParams.get('scope'));
   const query=url.searchParams.get('q')??'', mode=selection.sortMode(url.searchParams.get('sort'));
   sidebar.syncSelection(codes,query,mode);
   const filtered=codes.size||query.trim()||url.searchParams.get('library')==='1';
   let context=null;
   if(filtered){
     const key=selection.encode(groups,codes),topic=groups.find(g=>g.id===key);
     const category=subtopics.find(s=>s.topic==='prior'&&s.code===key);
     const title=query.trim()?'Search results':topic?.title??(category?category.title:codes.size?'Selected explainers':'All explainers');
     context={title,rows:selection.order(selection.results(groups,codes,query),mode,ranks)};
   }else if(sub&&(sub.rows.length>1||sub.topic==='prior')){
     context={title:sub.topic==='prior'?sub.title:sub.code+' '+sub.title,rows:selection.order(sub.rows,mode,ranks)};
   }
   const rowRequested=(context?.rows??rows).find(x=>x.id===requested);
   if(setLuckyEnabled){
     // Same result set as Browse all; an empty search must not fall back.
     luckyRows=context?.rows??selection.results(groups,new Set(),'');
     setLuckyEnabled(luckyRows.some(row=>row.id!==rowRequested?.id));
   }
   $('empty').hidden=Boolean(rows.length)||Boolean(context);
   if(context&&!rowRequested){
     halt();$('lesson').hidden=true;
     collection.show(context,id,url.searchParams.get('view'));
     sidebar.select(null,filtered?null:sub.code);
     if(requested){url.searchParams.delete('lesson');history.replaceState(history.state,'',url);}
     if(focus)collection.focus(focusLesson);
     return;
   }
   collection.hide();
   const row=rowRequested??(sub?.rows.length===1?sub.rows[0]:null)??rows.find(x=>x.id===chosen)??rows[0];
   if(code&&!context)url.searchParams.delete('subtopic');
   if(row){
     if((requested||code)&&requested!==row.id)url.searchParams.set('lesson',row.id);
     practice?.configure(row,id,window.ExplainerPracticeBridge.originOf(row,id,sub?.code,codes));
     pick(row);$('lesson').hidden=false;
     sidebar.select(row.id,filtered?null:sub?.code);
     sequence(row,context,url);
     if(focus)$('title').focus();
   }else{
     halt();lesson=null;chosen=null;$('lesson').hidden=true;url.searchParams.delete('lesson');
     sidebar.select(null,null);
   }
   if(location.href!==url.href)history.replaceState(history.state,'',url);
 }
 window.addEventListener('popstate',()=>{
   const id=new URL(location.href).searchParams.get('course');
   if(id&&id!==course.get()){location.reload();return;}
   sync(true,chosen);
 });
 course.onChange(()=>sync());sync();
})();
