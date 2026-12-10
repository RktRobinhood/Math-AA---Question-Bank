/* The shared Questions card grid, view switch and file list for a syllabus subtopic. */
(() => {
 'use strict';
 const $=id=>document.getElementById('exp-'+id);
 const el=(tag,cls,label)=>{
   const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n;
 };
 const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const MODES=[['syllabus','Recommended order'],['title','Title A–Z'],
   ['title-desc','Title Z–A'],['short','Shortest first']];
 const plain=e=>!e.button&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented;
 function sortControl(layout,onOpen){
   const tools=el('div','exp-collection-tools'),control=el('div','exp-collection-sort');
   const button=el('button','exp-collection-sort-trigger');button.type='button';
   button.setAttribute('aria-haspopup','menu');button.setAttribute('aria-expanded','false');
   button.setAttribute('aria-controls','exp-sort-menu');button.setAttribute('aria-label','Sort lessons');
   const ns='http://www.w3.org/2000/svg',icon=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
   icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
   path.setAttribute('d','M7 5v14m-3-3 3 3 3-3M13 6h7m-7 6h5m-5 6h3');
   icon.append(path);button.append(icon,el('span','','Sort'));
   const menu=el('div','exp-collection-sort-menu');menu.id='exp-sort-menu';menu.hidden=true;
   menu.setAttribute('role','menu');menu.setAttribute('aria-label','Sort lessons');
   const items=MODES.map(([mode,label])=>{
     const item=el('a','',label);item.dataset.sort=mode;
     item.setAttribute('role','menuitemradio');item.tabIndex=-1;
     item.addEventListener('click',e=>{
       if(!plain(e))return;
       e.preventDefault();close();onOpen(item.href,{replace:true,focus:false});button.focus({preventScroll:true});
     });
     return item;
   });
   menu.append(...items);control.append(button,menu);layout.before(tools);tools.append(control,layout);
   function update(){
     const url=new URL(location.href),mode=window.ExplainerSelection.sortMode(url.searchParams.get('sort'));
     for(const [i,item] of items.entries()){
       const [value,label]=MODES[i],target=new URL(url);
       if(value==='syllabus')target.searchParams.delete('sort');else target.searchParams.set('sort',value);
       item.href=target.href;item.setAttribute('aria-checked',String(value===mode));
       if(value===mode)button.title='Sort: '+label;
     }
   }
   function close(restore=false){
     menu.hidden=true;button.setAttribute('aria-expanded','false');
     if(restore)button.focus({preventScroll:true});
   }
   function show(i=items.findIndex(a=>a.getAttribute('aria-checked')==='true')){
     menu.hidden=false;button.setAttribute('aria-expanded','true');items[Math.max(i,0)].focus({preventScroll:true});
   }
   button.addEventListener('click',()=>menu.hidden?show():close(true));
   control.addEventListener('focusout',e=>{if(!menu.hidden&&!control.contains(e.relatedTarget))close();});
   document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!control.contains(e.target))close();});
   control.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();close(true);return;}
     if(e.target===button&&['ArrowDown','ArrowUp'].includes(e.key)){
       e.preventDefault();show(e.key==='ArrowDown'?0:items.length-1);return;
     }
     const i=items.indexOf(e.target);if(i<0)return;
     const next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
     if(next!==undefined){e.preventDefault();items[next].focus();}
     if(e.key===' '){e.preventDefault();items[i].click();}
   });
   return {update,close};
 }
 function mount({lib,onOpen}){
   const root=$('collection'),heading=$('collection-title'),results=$('collection-results'),count=$('collection-count'),empty=$('collection-empty');
   const views=[...root.querySelectorAll('[data-view]')], key='qb-explainers-view';
   const sort=sortControl(views[0].closest('.vt'),onOpen);
   let collection=null,course,view='grid';
   function link(row){
     const a=el('a'),url=new URL(location.href);
     url.searchParams.set('course',course);url.searchParams.set('lesson',row.id);
     url.searchParams.set('view',view);
     a.href=url;a.dataset.lesson=row.id;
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
     const meta=el('div','meta');meta.append(el('span','x',row.priorCode??row.id));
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
       tr.insertCell().append(el('span','mono',row.priorCode??row.id));
       const duration=tr.insertCell();duration.className='num';duration.textContent=time(row.duration);
     }
     return table;
   }
   function viewURL(mode){
     const u=new URL(location.href);
     u.searchParams.set('view',mode);return u.href;
   }
   function paint(){
     if(!collection)return;
     const rows=collection.rows;
     sort.update();
     views.forEach(node=>{
       const active=node.dataset.view===view;
       node.href=viewURL(node.dataset.view);node.classList.toggle('on',active);
       node.setAttribute('aria-current',active?'true':'false');
     });
     results.className=view==='list'?'qlist':'grid';
     results.hidden=!rows.length;empty.hidden=Boolean(rows.length);
     results.replaceChildren(...(!rows.length?[]:view==='list'?[list(rows)]:rows.map(card)));
   }
   views.forEach(node=>node.addEventListener('click',e=>{
     if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
     e.preventDefault();
     view=node.dataset.view;
     try{localStorage.setItem(key,view);}catch{}
     if(location.href!==node.href)history.replaceState(history.state,'',node.href);
     paint();
   }));
   return {
     show(result,id,urlView){
       collection=result;course=id;
       let saved='grid';try{saved=localStorage.getItem(key)==='list'?'list':'grid';}catch{}
       view=urlView==='list'||urlView==='grid'?urlView:saved;
       heading.textContent=result.title;
       count.textContent=result.rows.length+' explainer'+(result.rows.length===1?'':'s');
       root.hidden=false;paint();
     },
     hide(){sort.close();root.hidden=true;collection=null;results.replaceChildren();},
     focus(lesson){
       const target=lesson&&[...results.querySelectorAll('a[data-lesson]')].find(a=>a.dataset.lesson===lesson);
       (target||heading).focus();
     }
   };
 }
 window.ExplainerCollection=Object.freeze({mount});
})();
