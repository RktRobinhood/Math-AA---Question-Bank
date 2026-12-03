(() => {
 'use strict';
 const model=window.ExplainerLogReplay;
 const contexts=new WeakMap();
 const allowed=new Set(['ctrl','tenpow','exp','left','right','enter','div','dot','del','esc',...'0123456789']);
 const exact=Math.log(35)/Math.log(4);
 function create(host){
  const doc=host.ownerDocument, view=doc.createElement('section'), frame=doc.createElement('div'), lcd=doc.createElement('div');
  frame.className='log-handset';lcd.className='log-lcd';frame.tabIndex=0;
  let watch=model.initial(),trial=model.initial(),isTry=false,current=0,last='',light;
  const task=doc.createElement('p'),feedback=doc.createElement('p');
  task.className='log-task';feedback.className='log-task log-feedback';feedback.setAttribute('role','status');
  task.innerHTML='Evaluate <math aria-label="log base four of thirty-five"><msub><mi>log</mi><mn>4</mn></msub><mn>35</mn></math> to 3 significant figures. Start with Ctrl, then 10ˣ. Check using a different method if you like.';
  const shell=window.CalculatorLessonHandset.mount(frame,{screen:lcd,label:'TI-Nspire CX II-T Calculator',onKey:send});
  function el(tag,text,cls){const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
  function row(r){
   const line=el('div',undefined,'log-row'), entry=el('span');
   if(r.fn==='log')entry.append('log',el('sub',String(r.base)),'('+r.arg+')');
   else entry.textContent=r.text;
   const result=el('output',String(Number(r.value.toPrecision(10))),'log-result');
   result.dataset.result=String(r.value);line.append(entry,result);return line;
  }
  function slot(tag,t,active){
   const part=el(tag,t||'□','log-slot');if(active)part.dataset.active='';
   return part;
  }
  function paint(s){
   lcd.replaceChildren(el('small','Calculator'));
   for(const r of s.rows.slice(-3))lcd.append(row(r));
   if(s.left||s.fn){
    const input=el('span',undefined,'log-input');if(s.left)input.append(s.left+' ÷ ');
    if(s.fn==='ln')input.append('ln');
    if(s.fn==='log')input.append('log',slot('sub',s.base,s.field==='base'));
    if(s.fn)input.append('(',slot('span',s.arg,s.field!=='base'),')');
    lcd.append(input);
   }
   if(s.error)lcd.append(el('small',s.error));
  }
  function send(key){
   if(!isTry||!allowed.has(key))return;
   trial=model.step(trial,key);
   shell.setKeys(trial.ctrl?['ctrl']:[key]);
   clearTimeout(light);light=setTimeout(()=>shell.setKeys(trial.ctrl?['ctrl']:[]),170);
   paint(trial);
   const answer=trial.rows.at(-1);
   if(trial.error){feedback.textContent=trial.error;return;}
   if(trial.fn||trial.left||!answer){feedback.textContent='';return;}
   feedback.textContent=Math.abs(answer.value-exact)<1e-10
    ?'Correct. The calculator gives '+answer.value.toFixed(5)+'…, so the answer is 2.56 to 3 significant figures.'
    :'Check the base and the argument: 4 belongs in the small box and 35 inside the parentheses.';
  }
  frame.addEventListener('keydown',e=>{
   const key=({ArrowLeft:'left',ArrowRight:'right',Enter:'enter',Escape:'esc',Backspace:'del','.':'dot','/':'div'})[e.key]||e.key;
   if(isTry&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&allowed.has(key)&&!(e.key==='Enter'&&e.target.closest('button'))){e.preventDefault();send(key);}
  });
  return {
   render({beat,key,crossed}){
    isTry=false;
    if(!host.contains(frame)||frame.parentNode!==host){host.replaceChildren(frame);shell.setInteractive(false);}
    if(crossed.length<current){watch=model.initial();current=0;last='';}
    const changed=current!==crossed.length||!last;
    for(const step of crossed.slice(current))watch=model.step(watch,step.key);
    if(watch.error)throw new Error('Invalid authored logarithm replay');
    current=crossed.length;
    if(changed){paint(watch);last='painted';}
    shell.setKeys(key?.beat===beat?[key.key]:[]);
   },
   enter(){
    isTry=true;clearTimeout(light);view.replaceChildren(task,frame,feedback);host.replaceChildren(view);
    shell.setInteractive(true);shell.setKeys([]);paint(trial);frame.focus({preventScroll:true});
   },
   exit(){isTry=false;clearTimeout(light);shell.setInteractive(false);last='';}
  };
 }
 function context(host){if(!contexts.has(host))contexts.set(host,create(host));return contexts.get(host);}
 window.CalculatorLessonAdapter=Object.freeze({
 initialMode:new URLSearchParams(location.search).get("mode")==="try"?"try":"watch",
  renderWatch:(host,state)=>context(host).render(state),
  enterTry:host=>context(host).enter(),
  exitTry:host=>context(host).exit()
 });
})();
