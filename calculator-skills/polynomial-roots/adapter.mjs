import {ExplainerPolynomialReplay as M} from '../../explainers/polynomial-replay.mjs';
const contexts=new WeakMap();
const fmt=n=>String(Number(n.toPrecision(10))).replace('-', '−');
const keys=new Set(['menu','enter','tab','neg','esc','del',...'0123456789']);
function step(s,key){
 if(key==='esc')return M.initial();
 if(key==='del'&&s.page==='coefficients'){
  const values=s.values.slice();values[s.field]=values[s.field].slice(0,-1);
  return {...s,values,editing:true,error:''};
 }
 return M.step(s,key);
}
function create(host){
 const doc=host.ownerDocument, frame=doc.createElement('div'), lcd=doc.createElement('div'), view=doc.createElement('section');
 frame.className='poly-handset';lcd.className='poly-lcd';frame.tabIndex=0;
 let watch=M.initial(), trial=M.initial(), current=0, painted=false, isTry=false, light;
 const el=(tag,text,cls)=>{const a=doc.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a;};
 const task=el('p',undefined,'poly-task'),feedback=el('p',undefined,'poly-task poly-feedback');
 task.innerHTML='Find all real solutions of <math aria-label="two x squared minus five x equals three"><mn>2</mn><msup><mi>x</mi><mn>2</mn></msup><mo>−</mo><mn>5</mn><mi>x</mi><mo>=</mo><mn>3</mn></math>. Put the equation in standard form before you enter the coefficients.';
 feedback.setAttribute('role','status');
 const button=el('button','Reset calculator');button.type='button';
 const shell=window.CalculatorLessonHandset.mount(frame,{screen:lcd,label:'TI-Nspire CX II-T Calculator',onKey:send});
 function menuLine(text,index,s){
  if(isTry&&index===M.selected[s.page]){
   const line=el('button',text,'poly-line is-current');line.type='button';
   line.addEventListener('click',()=>send(text.split(":")[0]));return line;
  }
  return el('span',text,'poly-line'+(index===M.selected[s.page]?' is-current':''));
 }
 function paint(s){
  const help={menu:'Calculator menu',algebra:'Algebra',polynomial:'Polynomial Tools',degree:'Find Roots of a Polynomial',coefficients:'Roots of a Polynomial',confirm:'Calculator',result:'Calculator'};
  lcd.replaceChildren(el('small',help[s.page]||'Calculator'));
  if(M.menus[s.page])M.menus[s.page].forEach((item,i)=>lcd.append(menuLine(item,i,s)));
  if(s.page==='degree')lcd.append(el('span','Degree: '+s.degree,'poly-field is-current'),el('span','Roots: Real'),el('small','Enter to accept'));
  if(s.page==='coefficients'){
   const fields=el('div',undefined,'poly-fields');
   for(const [i,name] of M.fieldsFor(s.degree).entries()){
    const item=el('span',name+': '+String(s.values[i]).replace('-', '−'),'poly-field'+(i===s.field?' is-current':''));
    fields.append(item);
   }
   lcd.append(fields,el('small','Tab for next coefficient · Enter to paste'));
  }
  if(s.page==='confirm'||s.page==='result')lcd.append(el('span',M.command(s.values),'poly-command'));
  if(s.page==='confirm')lcd.append(el('small','Enter to evaluate'));
  if(s.page==='result'){
   const out=el('output',s.roots.length?'{'+[...new Set(s.roots.map(fmt))].join(', ')+'}':'{}','poly-result');
   out.dataset.roots=JSON.stringify(s.roots);lcd.append(out);
  }
  if(s.error)lcd.append(el('small',s.error));
 }
 function send(key){
  if(!isTry||!keys.has(key))return;
  trial=step(trial,key);
  shell.setKeys([key]);clearTimeout(light);light=setTimeout(()=>shell.setKeys([]),180);
  paint(trial);
  if(trial.error){feedback.textContent=trial.error;return;}
  if(trial.page!=='result'){feedback.textContent='';return;}
  const [a,b]=trial.roots;
  feedback.textContent=trial.degree==='2'&&trial.values.map(Number).join(',')==='2,-5,-3'&&trial.roots.length===2&&Math.abs(a+.5)<1e-8&&Math.abs(b-3)<1e-8
   ?'Correct. The complete solution set is {−0.5, 3}.'
   :'Not the required solution set. Check the degree and move 3 to the left before entering coefficients.';
 }
 frame.addEventListener('keydown',e=>{
  const k=({Enter:'enter',Escape:'esc',Backspace:'del','-':'neg',Tab:'tab',m:'menu'})[e.key]||e.key;
  if(isTry&&keys.has(k)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(e.key==='Enter'&&e.target.closest('button'))&&(k!=='tab'||(trial.page==='coefficients'&&!e.target.closest('button')))){
   e.preventDefault();send(k);
  }
 });
 button.addEventListener('click',()=>{trial=M.initial();feedback.textContent='';paint(trial);frame.focus({preventScroll:true});});
 return {
  render({beat,key,crossed}){
   isTry=false;
   if(frame.parentNode!==host){host.replaceChildren(frame);shell.setInteractive(false);}
   if(crossed.length<current){watch=M.initial();current=0;painted=false;}
   const changed=!painted||crossed.length!==current;
   for(const action of crossed.slice(current))watch=step(watch,action.key);
   if(watch.error)throw new Error('Invalid authored polynomial replay');
   current=crossed.length;
   if(changed){paint(watch);painted=true;}
   shell.setKeys(key?.beat===beat?[key.key]:[]);
  },
  enter(){
   isTry=true;clearTimeout(light);view.replaceChildren(task,frame,feedback,button);host.replaceChildren(view);
   shell.setInteractive(true);shell.setKeys([]);paint(trial);frame.focus({preventScroll:true});
  },
  exit(){isTry=false;clearTimeout(light);shell.setInteractive(false);painted=false;}
 };
}
function context(host){if(!contexts.has(host))contexts.set(host,create(host)); return contexts.get(host);}
window.CalculatorLessonAdapter=Object.freeze({
 initialMode:new URLSearchParams(location.search).get("mode")==="try"?"try":"watch",
 renderWatch:(host,state)=>context(host).render(state),
 enterTry:host=>context(host).enter(),
 exitTry:host=>context(host).exit()
});
await import('../handheld/watch-bootstrap.js?v=1');
