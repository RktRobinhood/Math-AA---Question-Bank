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

 function mount({onPick}){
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

   function reorder(){
     for(const section of sections)for(const sub of section.subs){
       if(!sub.list)continue;
       const rows=[...sub.links];
       const cmp=(a,b)=>a.row.title.localeCompare(b.row.title,'en',{numeric:true});
       if(sort.value==='title')rows.sort(cmp);
       if(sort.value==='short')rows.sort((a,b)=>a.duration-b.duration||cmp(a,b));
       sub.list.append(...rows.map(e=>e.item));
     }
   }
   sort.addEventListener('change',reorder);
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

   function select(id){
     for(const section of sections)for(const sub of section.subs)for(const entry of sub.links){
       if(entry.row.id===id){
         entry.link.setAttribute('aria-current','page');
         section.details.open=true;
         expansion?.set(section.details,true);
         if(sub.details){
           sub.details.open=true;
           expansion?.set(sub.details,true);
         }
       }else entry.link.removeAttribute('aria-current');
     }
   }
   function lessonLink(row,course,cls){
     const link=el('a',cls);
     const href=new URL(location.href);
     href.searchParams.set('lesson',row.id);href.searchParams.set('course',course);
     link.href=href;
     link.addEventListener('click',e=>{
       if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
       e.preventDefault();
       const mobile=smallScreen.matches;
       if(mobile)setPanel(false);
       onPick(row,link.href,mobile);
     });
     return link;
   }
   function playIcon(){
     const play=el('span','exp-syllabus-play');
     play.setAttribute('aria-hidden','true');
     return play;
   }
   function render(course,groups,selected){
     expansion=null;
     sections=groups.map(topic=>{
       const dot=el('span','dot bg'+topic.id);dot.setAttribute('aria-hidden','true');
       const part=el('span','exp-syllabus-topic-title',topic.title);
       const {details,tally}=disclosure('exp-syllabus-topic',[dot,part]);
       const subs=topic.subtopics.map(sub=>{
         const code=el('span','exp-syllabus-code',sub.code);
         const caption=el('span','exp-syllabus-subtitle',sub.title);
         const meta={code:sub.code,name:normal(sub.title)};
         if(sub.rows.length===1){
           // Keep the syllabus row itself, without repeating the lesson title below it.
           const row=sub.rows[0];
           const link=lessonLink(row,course,'exp-syllabus-summary exp-syllabus-subtopic exp-syllabus-direct');
           link.append(playIcon(),code,caption);
           details.append(link);
           return {...meta,node:link,links:[{row,link,item:link,name:normal(row.title)}]};
         }
         const subnav=disclosure('exp-syllabus-subtopic',[code,caption]);
         const list=el('ul','exp-syllabus-lessons');
         const links=sub.rows.map(row=>{
           const item=el('li'),link=lessonLink(row,course,'exp-syllabus-link');
           link.append(playIcon(),el('span','',row.title));
           item.append(link);list.append(item);
           return {row,link,item,duration:row.duration,name:normal(row.title)};
         });
         subnav.details.append(list);
         details.append(subnav.details);
         return {...meta,...subnav,node:subnav.details,links,list};
       });
       details.open=subs.some(sub=>sub.links.some(x=>x.row.id===selected));
       return {details,tally,subs,topic:normal('topic '+topic.id+' '+topic.title)};
     });
     library.replaceChildren(...sections.map(s=>s.details));
     select(selected);
     reorder();
     filter();
   }
   function filter(){
     const words=normal(search.value.trim()).split(/\s+/).filter(Boolean);
     if(words.length&&!expansion){
       expansion=new Map(sections.flatMap(s=>[[s.details,s.details.open],...s.subs.filter(sub=>sub.details).map(sub=>[sub.details,sub.details.open])]));
     }else if(!words.length&&expansion){
       for(const [details,open] of expansion)details.open=open;
       expansion=null;
     }
     const found=new Set(),released=new Set();
     for(const section of sections){
       const visible=new Set();
       for(const sub of section.subs){
         let matches=0;
         for(const entry of sub.links){
           const text=[section.topic,sub.code,sub.name,entry.name].join(' ');
           const show=words.every(word=>/^\d+\.\d+$/.test(word)?word===sub.code:text.includes(word));
           entry.item.hidden=!show;
           if(show){
             matches++;visible.add(entry.row.id);found.add(entry.row.id);
           }
           released.add(entry.row.id);
         }
         sub.node.hidden=!matches;
         sub.tally?.set(matches);
         if(words.length&&matches&&sub.details)sub.details.open=true;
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
