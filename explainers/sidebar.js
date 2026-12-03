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
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const count=n=>n+' lesson'+(n===1?'':'s');

 function coverage(lib,course){
   const rowsByCode=new Map();
   for(const row of lib.catalogue){
     const codes=row.codes[course];
     if(!codes||!Object.hasOwn(lib.lessons,row.id))continue;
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
   return [...byTopic.values()];
 }

 function mount({onPick,onBrowse,onSort}){
   const library=$('library'), search=$('syllabus-search'), status=$('syllabus-status'), empty=$('syllabus-empty');
   const panel=$('syllabus-panel'), toggle=$('syllabus-toggle'), total=$('syllabus-total');
   const sort=$('syllabus-sort'), close=$('syllabus-close'), scrim=$('syllabus-scrim'), content=$('content');
   const smallScreen=matchMedia('(max-width: 860px)');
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

   sort.addEventListener('change',()=>onSort(sort.value));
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
     return {details,tally};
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
     const row=sub.rows.length===1?sub.rows[0]:null;
     const link=el('a','exp-syllabus-summary exp-syllabus-subtopic '+(row?'exp-syllabus-direct':'exp-syllabus-browse'));
     const href=new URL(location.href);
     href.searchParams.set('course',course);
     href.searchParams.delete('lesson');href.searchParams.delete('subtopic');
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
   function render(course,groups){
     const openTopics=new Set(sections.filter(item=>item.details.open).map(item=>item.id));
     expansion=null;
     sections=groups.map(topic=>{
       const dot=el('span','dot bg'+topic.id);dot.setAttribute('aria-hidden','true');
       const part=el('span','exp-syllabus-topic-title',topic.title);
       const {details,tally}=disclosure('exp-syllabus-topic',[dot,part]);
       const subs=topic.subtopics.map(sub=>{
         const link=subtopicLink(sub,course);
         const code=el('span','exp-syllabus-code',sub.code);
         const caption=el('span','exp-syllabus-subtitle',sub.title);
         let badge=null;
         if(sub.rows.length===1)link.append(playIcon(),code,caption);
         else {
           const grid=el('span','exp-syllabus-grid','▦');grid.setAttribute('aria-hidden','true');
           badge=navCount();
           link.append(grid,code,caption,badge.shown,badge.label);
         }
         details.append(link);
         return {...sub,node:link,name:normal(sub.title),badge};
       });
       details.open=openTopics.has(topic.id);
       return {details,tally,subs,id:topic.id,topic:normal('topic '+topic.id+' '+topic.title)};
     });
     library.replaceChildren(...sections.map(s=>s.details));
     filter();
   }
   function filter(){
     const words=normal(search.value.trim()).split(/\s+/).filter(Boolean);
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
           const text=[section.topic,sub.code,sub.name,normal(row.title)].join(' ');
           const show=words.every(word=>/^\d+\.\d+$/.test(word)?word===sub.code:text.includes(word));
           if(show){
             matches++;visible.add(row.id);found.add(row.id);
           }
           released.add(row.id);
         }
         sub.node.hidden=!matches;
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
   search.addEventListener('input',filter);
   return {render,select};
 }
 window.ExplainerSidebar=Object.freeze({coverage,mount});
})();
