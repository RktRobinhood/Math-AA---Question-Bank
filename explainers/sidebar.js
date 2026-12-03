/* A syllabus tree over the released lessons, not a second hand-maintained catalogue. */
(() => {
 'use strict';
 const syllabus=window.QB_EXPLAINER_SYLLABUS;
 const $=id=>document.getElementById('exp-'+id);
 const el=(tag,cls,label)=>{
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(label!==undefined)node.textContent=label;
   return node;
 };
 const selection=window.ExplainerSelection;
 const count=n=>n+' lesson'+(n===1?'':'s');
 const priorNames=Object.freeze({
   P1:'Number sense, fractions and percentages',
   P2:'Algebra and equations',
   P3:'Coordinates and linear systems',
   P4:'Geometry and right-triangle trigonometry',
   P5:'Probability, sets and data'
 });

 function coverage(lib,course){
   const rowsByCode=new Map(),prior=new Map();
   for(const row of lib.catalogue){
     if(!Object.hasOwn(lib.lessons,row.id))continue;
     if(row.priorCode){
       const code=row.priorCode.split('.')[0];
       if(!prior.has(code))prior.set(code,{code,title:priorNames[code],topic:'prior',rows:[]});
       prior.get(code).rows.push({...row,duration:lib.lessons[row.id].duration});
       continue;
     }
     const codes=row.codes[course];
     if(!codes)continue;
     for(const code of new Set([codes].flat())){
       if(!rowsByCode.has(code))rowsByCode.set(code,[]);
       rowsByCode.get(code).push(row);
     }
   }
   const byTopic=new Map();
   for(const subtopic of syllabus.courses[course]??[]){
     const rows=rowsByCode.get(subtopic.code);
     if(!rows)continue;
     const key=subtopic.topic;
     if(!byTopic.has(key))byTopic.set(key,{id:key,title:syllabus.topics[key],subtopics:[]});
     byTopic.get(key).subtopics.push({...subtopic,rows:rows.map(row=>({...row,duration:lib.lessons[row.id].duration}))});
   }
   // Keep the DP course's default lesson. Prior Knowledge is placed first
   // only in the rail, where it is a single collapsed optional section.
   const groups=[...byTopic.values()];
   if(prior.size)groups.push({id:'prior',title:'Prior Knowledge',subtopics:[...prior.values()]});
   return groups;
 }

 function mount({onPick,onBrowse,onToggle,onSearch,onClear}){
   const library=$('library'), search=$('syllabus-search'), status=$('syllabus-status'), empty=$('syllabus-empty');
   const panel=$('syllabus-panel'), toggle=$('syllabus-toggle'), total=$('syllabus-total');
   const close=$('syllabus-close'), scrim=$('syllabus-scrim'), content=$('content');
   const smallScreen=matchMedia('(max-width: 860px)');
   const clear=$('syllabus-clear'), selectedCount=$('syllabus-selected');
   let sections=[], expansion=null;

   function setPanel(open,returnFocus=false){
     const visible=Boolean(open&&smallScreen.matches);
     panel.dataset.open=String(visible);
     toggle.setAttribute('aria-expanded',String(visible));
     document.body.classList.toggle('sheet-open',visible);
     content.inert=visible;
     panel.inert=smallScreen.matches&&!visible;
     if(visible){
       panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
       close.focus({preventScroll:true});
     }else{
       panel.removeAttribute('role');panel.removeAttribute('aria-modal');
       if(returnFocus&&smallScreen.matches)toggle.focus({preventScroll:true});
     }
   }
   setPanel(false);
   smallScreen.addEventListener('change',()=>setPanel(false));
   toggle.addEventListener('click',()=>setPanel(true));
   close.addEventListener('click',()=>setPanel(false,true));
   scrim.addEventListener('click',()=>setPanel(false,true));
   panel.addEventListener('keydown',e=>{
     if(panel.dataset.open!=='true')return;
     if(e.key==='Escape'){
       e.preventDefault();setPanel(false,true);return;
     }
     if(e.key==='Tab'){
       const stops=[...panel.querySelectorAll('input,select,summary,a,button')].filter(n=>n.getClientRects().length&&!n.disabled);
       const edge=e.shiftKey?stops[0]:stops.at(-1);
       if(document.activeElement===edge){
         e.preventDefault();(e.shiftKey?stops.at(-1):stops[0])?.focus();
       }
     }
   });

   clear.addEventListener('click',()=>onClear());
   $('syllabus-all').addEventListener('click',()=>{if(smallScreen.matches)setPanel(false);onClear(true);});
   function navCount(){
     const shown=el('span','exp-syllabus-count');
     shown.setAttribute('aria-hidden','true');
     const label=el('span','sr-only');
     return {shown,label,set(n){shown.textContent=n;label.textContent=' ('+count(n)+')';}};
   }
   function disclosure(cls,parts){
     const details=el('details',cls),summary=el('summary','exp-syllabus-summary');
     const chevron=el('span','exp-syllabus-chevron');
     chevron.setAttribute('aria-hidden','true');
     const tally=navCount();
     summary.append(chevron,...parts,tally.shown,tally.label);
     details.append(summary);
     return {details,summary,tally};
   }

   function select(id,code){
     for(const section of sections)for(const sub of section.subs){
       const active=sub.code===code || (!code&&sub.rows.some(row=>row.id===id));
       if(active){
         sub.node.setAttribute('aria-current',code&&id?'location':'page');
         section.details.open=true;
         expansion?.set(section.details,true);
       }else sub.node.removeAttribute('aria-current');
     }
   }
   function subtopicLink(sub,course){
     const row=sub.topic!=='prior'&&sub.rows.length===1?sub.rows[0]:null;
     const link=el('a','exp-syllabus-summary exp-syllabus-subtopic '+(row?'exp-syllabus-direct':'exp-syllabus-browse'));
     const href=new URL(location.href);
     href.searchParams.set('course',course);
     for(const key of ['lesson','subtopic','scope','q','library'])href.searchParams.delete(key);
     href.searchParams.set(row?'lesson':'subtopic',row?.id??sub.code);
     link.href=href;
     link.addEventListener('click',e=>{
       if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
       e.preventDefault();
       if(smallScreen.matches)setPanel(false);
       if(row)onPick(row,link.href);
       else onBrowse(sub,link.href);
     });
     return link;
   }
   function playIcon(){
     const play=el('span','exp-syllabus-play');
     play.setAttribute('aria-hidden','true');
     return play;
   }
   function checkbox(key,label){
     const target=el('label','exp-syllabus-check');
     const box=el('input');box.type='checkbox';box.setAttribute('aria-label',label);
     box.addEventListener('click',e=>e.stopPropagation());
     box.addEventListener('change',()=>onToggle(key,box.checked));
     target.append(box);return {target,box};
   }
   function syncSelection(codes,query){
     if(search.value!==query){search.value=query;filter();}
     selectedCount.hidden=!codes.size;
     clear.hidden=!codes.size&&!query;
     selectedCount.textContent=codes.size+' subtopic'+(codes.size===1?'':'s')+' selected';
     for(const section of sections){
       const checked=section.subs.filter(sub=>codes.has(sub.code)).length;
       section.box.checked=checked===section.subs.length;
       section.box.indeterminate=checked>0&&checked<section.subs.length;
       for(const sub of section.subs)sub.box.checked=codes.has(sub.code);
     }
   }
   function render(course,groups){
     const openTopics=new Set(sections.filter(item=>item.details.open).map(item=>item.id));
     expansion=null;
     sections=groups.map(topic=>{
       const dot=el('span',topic.id==='prior'?'dot exp-prior-dot':'dot bg'+topic.id);dot.setAttribute('aria-hidden','true');
       const part=el('span','exp-syllabus-topic-title',topic.title);
       const {details,summary,tally}=disclosure('exp-syllabus-topic',[dot,part]);
       const topicBox=checkbox(topic.id,'Select all '+topic.title+' explainers');
       summary.append(topicBox.target);
       const subs=topic.subtopics.map(sub=>{
         const link=subtopicLink(sub,course);
         const code=el('span','exp-syllabus-code',sub.code);
         const caption=el('span','exp-syllabus-subtitle',sub.title);
         let badge=null;
         if(topic.id!=='prior'&&sub.rows.length===1)link.append(playIcon(),code,caption);
         else {
           const grid=el('span','exp-syllabus-grid','▦');grid.setAttribute('aria-hidden','true');
           badge=navCount();
           link.append(grid,code,caption,badge.shown,badge.label);
         }
         const row=el('div','exp-syllabus-leaf');
         const subBox=checkbox(sub.code,'Select '+sub.code+' '+sub.title);
         row.append(link,subBox.target);details.append(row);
         return {...sub,node:link,wrapper:row,box:subBox.box,badge};
       });
       details.open=openTopics.has(topic.id);
       return {details,tally,subs,id:topic.id,title:topic.title,box:topicBox.box};
     });
     const prior=sections.find(s=>s.id==='prior');
     library.replaceChildren(...(prior?[prior,...sections.filter(s=>s!==prior)]:sections).map(s=>s.details));
     filter();
   }
   function filter(){
     const words=selection.words(search.value);
     if(words.length&&!expansion){
       expansion=new Map(sections.map(s=>[s.details,s.details.open]));
     }else if(!words.length&&expansion){
       for(const [details,open] of expansion)details.open=open;
       expansion=null;
     }
     const found=new Set(),released=new Set();
     for(const section of sections){
       const visible=new Set();
       for(const sub of section.subs){
         let matches=0;
         for(const row of sub.rows){
           const show=selection.matches(words,section,sub,row);
           if(show){
             matches++;visible.add(row.id);found.add(row.id);
           }
           released.add(row.id);
         }
         sub.wrapper.hidden=!matches;
         sub.badge?.set(sub.rows.length);
       }
       section.details.hidden=!visible.size;
       section.tally.set(visible.size);
       if(words.length&&visible.size)section.details.open=true;
     }
     total.textContent=count(released.size);
     search.disabled=!released.size;
     empty.hidden=Boolean(found.size)||!released.size;
     empty.textContent='No matching lessons.';
     status.textContent=words.length?count(found.size)+' found.':'';
   }
   search.addEventListener('input',()=>{filter();onSearch(search.value);});
   return {render,select,syncSelection};
 }
 window.ExplainerSidebar=Object.freeze({coverage,mount});
})();
