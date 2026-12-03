/* The shared Questions card grid, view switch and file list for a syllabus subtopic. */
(() => {
 'use strict';
 const $=id=>document.getElementById('exp-'+id);
 const el=(tag,cls,label)=>{
   const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n;
 };
 const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 function mount({lib,onOpen}){
   const root=$('collection'),heading=$('collection-title'),results=$('collection-results'),count=$('collection-count');
   const views=[...root.querySelectorAll('[data-view]')], key='qb-explainers-view';
   let selection=null,course,order='syllabus',view='grid';
   try{if(localStorage.getItem(key)==='list')view='list';}catch{}
   function link(row){
     const a=el('a'),url=new URL(location.href);
     url.searchParams.set('course',course);url.searchParams.set('lesson',row.id);
     url.searchParams.set('subtopic',selection.code);
     a.href=url;
     a.addEventListener('click',e=>{
       if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
       e.preventDefault();onOpen(a.href);
     });
     return a;
   }
   function thumbnail(row){
     const box=el('div','thumb exp-collection-thumb');box.setAttribute('aria-hidden','true');
     const lesson=lib.lessons[row.id], intro=lesson.beats.slice(0,2);
     const beat=intro.find(b=>b.visual);
     if(beat&&window.ExplainerBoardInk.poster(box,beat))return box;
     const line=intro.flatMap(b=>b.lines).find(([kind])=>kind==='m');
     const preview=el('span','exp-collection-formula');
     if(line)window.katex.render(line[1],preview,{throwOnError:true,strict:'error'});
     else preview.textContent=intro[0]?.heading??row.title;
     box.replaceChildren(preview);
     return box;
   }
   function card(row){
     const n=el('article','card'),a=link(row);
     const code=el('div','code');
     code.append(el('span','',row.title),el('span','mk',time(row.duration)));
     const body=el('div','cb');body.append(code);
     const meta=el('div','meta');meta.append(el('span','x',row.id));
     a.append(thumbnail(row),body,meta);n.append(a);return n;
   }
   function list(rows){
     const table=el('table','tbl qtbl'),head=table.createTHead().insertRow(),body=table.createTBody();
     for(const [label,cls] of [['Explainer','cap'],['ID','cap'],['Duration','cap num']]){
       const th=el('th',cls,label);th.scope='col';head.append(th);
     }
     for(const row of rows){
       const tr=body.insertRow();tr.className='card';
       const td=tr.insertCell();td.className='qcode';const a=link(row);a.textContent=row.title;td.append(a);
       tr.insertCell().append(el('span','mono',row.id));
       const duration=tr.insertCell();duration.className='num';duration.textContent=time(row.duration);
     }
     return table;
   }
   function paint(){
     if(!selection)return;
     const rows=[...selection.rows], cmp=(a,b)=>a.title.localeCompare(b.title,'en',{numeric:true});
     if(order==='title')rows.sort(cmp);
     if(order==='short')rows.sort((a,b)=>a.duration-b.duration||cmp(a,b));
     views.forEach(node=>{
       const active=node.dataset.view===view;
       node.classList.toggle('on',active);node.setAttribute('aria-pressed',String(active));
     });
     results.className=view==='list'?'qlist':'grid';
     results.replaceChildren(...(view==='list'?[list(rows)]:rows.map(card)));
   }
   views.forEach(node=>node.addEventListener('click',()=>{
     view=node.dataset.view;try{localStorage.setItem(key,view);}catch{}
     paint();
   }));
   return {
     show(sub,id){
       selection=sub;course=id;
       heading.textContent=sub.code+' '+sub.title;
       count.textContent=sub.rows.length+' explainers';
       root.hidden=false;paint();
     },
     hide(){root.hidden=true;selection=null;results.replaceChildren();},
     sort(mode){order=mode;paint();},
     focus(){heading.focus();}
   };
 }
 window.ExplainerCollection=Object.freeze({mount});
})();
