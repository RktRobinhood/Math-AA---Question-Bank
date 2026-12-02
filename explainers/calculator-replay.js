/* Adapt an explainer's clock to the Calculator Skills handset and number-entry model.
   Never substitute a second calculator, replay clock, or prerecorded worked example. */
(() => {
 'use strict';
 const preference='qb-calculator-watch-frame';
 const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
 function mount(stage,cfg,onLeave){
   const M=window.CT01Math, Handset=window.CalculatorLessonHandset;
   const panel=el('section','exp-replay lw-stage');panel.dataset.mode='watch';panel.setAttribute('aria-label','TI-Nspire calculator walkthrough');
   const surface=el('div','exp-replay-grid');
   const device=el('div','lw-device exp-replay-device'), guide=el('div','exp-replay-guide');
   const framing=el('div','exp-replay-frames');framing.setAttribute('role','group');framing.setAttribute('aria-label','Calculator framing');
   const screen=el('div','exp-replay-screen');screen.setAttribute('aria-label','Recreated TI-Nspire Calculator screen');
   const status=el('div','exp-replay-status','1.1   Calculator'), lcd=el('div','exp-replay-lcd');
   screen.append(status,lcd);device.append(screen);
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
   const link=el('a','exp-replay-try','Try it on the TI-Nspire');link.href=cfg.path;link.addEventListener('click',onLeave);
   guide.append(steps,link);surface.append(device,guide);panel.append(framing,surface);stage.append(panel);
   const frames=[M.pristine('calc')];
   cfg.replay.forEach(([,key])=>frames.push(M.pressed(frames.at(-1),key)));
   let seen=-1,lit=-1,litKey;
   function display(s){
     lcd.replaceChildren();
     for(const row of s.rows.slice(-2)){
       const block=el('div','exp-lcd-row');block.append(el('div','',M.show(row.text)),el('div','exp-lcd-result',M.number(row.value)));lcd.append(block);
     }
     const entry=el('div','exp-lcd-input',M.show(s.entry.slice(0,s.at)));
     entry.append(el('i','exp-lcd-caret'), M.show(s.entry.slice(s.at)));lcd.append(entry);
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
