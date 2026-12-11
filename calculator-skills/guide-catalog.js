(() => {
  'use strict';
  const model=window.CalculatorGuideModel,course=window.QB_COURSE;
  const {scope,topicText,courseRows,scopes}=model;
  const search=document.getElementById('search'),groups=document.getElementById('skills-topic-groups'),
        allTopics=document.getElementById('skills-all-topics'),results=document.getElementById('results');
  let selected='',visible=[],sections=[],filters=new Set(),currentResults=[];
  const validFilters=keys=>model.validFilters(sections,keys);
  // Levels: need to know, nice to know, advanced. All ticked to begin with; the URL keeps a narrower choice.
  const levelKeys=model.levels.map(level=>level.key);
  const asked=(new URLSearchParams(location.search).get('level')??'').split(',').filter(key=>levelKeys.includes(key));
  let wanted=new Set(asked.length?asked:levelKeys);
  const levelBoxes=new Map(),levelCounts=new Map();
  const levelHost=document.getElementById('skills-levels'),summary=document.getElementById('skills-summary');
  for(const level of model.levels){
    const row=el('label',null,'skills-level'),box=el('input');
    box.type='checkbox';box.checked=wanted.has(level.key);box.setAttribute('aria-controls','results');
    box.addEventListener('change',()=>{
      box.checked?wanted.add(level.key):wanted.delete(level.key);
      commitFilters(filters);
    });
    const count=el('span','','skills-topic-count');
    row.title=level.about;
    row.append(box,el('span',null,'skills-level-dot level-'+level.key),el('span',level.title,'skills-level-text'),count);
    levelBoxes.set(level.key,box);levelCounts.set(level.key,count);levelHost.append(row);
  }
  function el(tag,text,cls){
    const item=document.createElement(tag);
    if(text!==null && text!==undefined)item.textContent=String(text);
    if(cls)item.className=cls;
    return item;
  }
  function pageFilters(){
    const params=new URLSearchParams(location.search);
    return validFilters(params.has('scope')?params.get('scope').split(','):[params.get('topic')]);
  }
  function filterURL(values){
    const url=new URL(location.href);
    url.searchParams.set('course',selected);
    url.searchParams.delete('scope');url.searchParams.delete('topic');
    if(values.size)url.searchParams.set('scope',[...values].sort().join(','));
    if(search.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');
    if(wanted.size&&wanted.size<levelKeys.length)url.searchParams.set('level',levelKeys.filter(key=>wanted.has(key)).join(','));
    else url.searchParams.delete('level');
    return url;
  }
  function commitFilters(next,write=true){
    filters=validFilters(next);
    if(write)history.replaceState(history.state,'',filterURL(filters));
    for(const section of sections){
      const entire=filters.has(section.key);
      section.box.checked=entire;
      section.box.indeterminate=!entire&&section.children.some(child=>filters.has(child.key));
      section.node.classList.toggle('has-selection',entire||section.box.indeterminate);
      for(const child of section.children){
        child.box.checked=entire||filters.has(child.key);
        child.node.classList.toggle('has-selection',child.box.checked);
        child.link.href=filterURL(validFilters(new Set([child.key])));
      }
    }
    allTopics.setAttribute('aria-pressed',String(!filters.size&&(!wanted.size||wanted.size===levelKeys.length)));
    render();
  }
  function checkbox(title,changed){
    const target=el('label',null,'skills-check');
    const box=el('input');box.type='checkbox';box.setAttribute('aria-label',title);
    box.setAttribute('aria-controls','results');
    box.addEventListener('change',()=>changed(box.checked));
    target.append(box);return {target,box};
  }
  function tally(count){
    const span=el('span',count,'skills-topic-count');
    span.setAttribute('aria-hidden','true');
    return span;
  }
  const dotClass=topic=>'dot '+(topic==='start'||topic==='prior'?'bg-'+topic:'bg'+topic);
  function topicTree(expanded){
    const fragment=document.createDocumentFragment();
    for(const section of sections){
      const active=filters.has(section.key)||section.children.some(child=>filters.has(child.key));
      const leafless=!section.children.length;
      const name=el('span',section.title,'skills-topic-title');
      const arrow=el('span',null,'skills-chevron');arrow.setAttribute('aria-hidden','true');
      if(leafless)arrow.style.visibility='hidden';
      const dot=el('span',null,dotClass(section.key));
      dot.setAttribute('aria-hidden','true');
      const title=el('button',null,'skills-topic-summary');title.type='button';
      const total=tally(section.count);
      title.append(arrow,dot,name,total);
      const header=el('div',null,'skills-topic-head');
      const node=el('div',null,'skills-topic');
      const field=checkbox('Select all '+section.title,checked=>{
        const next=new Set(filters);
        for(const child of section.children)next.delete(child.key);
        if(checked)next.add(section.key);else next.delete(section.key);
        commitFilters(next);
      });
      Object.assign(section,{node,box:field.box,tally:total});
      header.append(title,field.target);node.append(header);
      if(leafless){
        title.addEventListener('click',()=>{commitFilters(new Set([section.key]));if(compact.matches)setFilters(false,true);});
      }else{
        const list=el('div',null,'skills-topic-children');list.id='skills-topic-'+section.key;
        const show=open=>{title.setAttribute('aria-expanded',String(open));list.hidden=!open;};
        title.setAttribute('aria-controls',list.id);show(active||expanded.has(section.key));
        title.addEventListener('click',()=>show(list.hidden));
        for(const child of section.children){
          const leaf=el('div',null,'skills-topic-leaf');
          const link=el('a',null,'skills-topic-subtopic');
          if(child.code)link.append(el('span',child.code,'skills-syllabus-code'));
          const total=tally(child.count);
          link.append(el('span',child.title,'skills-syllabus-title'),total);
          link.addEventListener('click',e=>{
            if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
            e.preventDefault();commitFilters(new Set([child.key]));
            if(compact.matches)setFilters(false,true);
          });
          const field=checkbox('Select '+(child.code?child.code+' '+child.title:section.title+': '+child.title),checked=>{
            const next=new Set(filters);
            if(next.delete(section.key))for(const sibling of section.children)next.add(sibling.key);
            if(checked)next.add(child.key);else next.delete(child.key);
            commitFilters(next);
          });
          Object.assign(child,{node:leaf,box:field.box,link,tally:total});
          leaf.append(link,field.target);list.append(leaf);
        }
        node.append(list);
      }
      fragment.append(node);
    }
    groups.replaceChildren(fragment);
  }
  const layoutButtons=[...document.querySelectorAll('.skills-shell .vt button')];
  const viewKey='qb-calculator-skills-view';
  const validView=v=>v==='grid'||v==='list';
  let saved;
  try{saved=localStorage.getItem(viewKey);}catch{}
  const fromUrl=new URLSearchParams(location.search).get('view');
  let view=validView(fromUrl)?fromUrl:validView(saved)?saved:'grid';
  function applyView(persist=false){
    results.dataset.view=view;
    layoutButtons.forEach(button=>{
      const active=button.dataset.view===view;
      button.classList.toggle('on',active);button.setAttribute('aria-pressed',String(active));
    });
    if(persist){
      try{localStorage.setItem(viewKey,view);}catch{}
      const url=new URL(location.href);
      url.searchParams.set('view',view);
      history.replaceState(history.state,'',url);
      render();
    }
  }
  layoutButtons.forEach(button=>button.addEventListener('click',()=>{view=button.dataset.view;applyView(true);}));
  applyView();
  const sheet=document.getElementById('skills-filters'),toggle=document.getElementById('skills-filter-toggle'),
        close=document.getElementById('filters-done'),main=results.closest('main'),
        compact=matchMedia('(max-width:860px)');
  function setFilters(open,restore=false){
    open=compact.matches&&open;
    document.body.classList.toggle('sheet-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    main.inert=open;sheet.inert=compact.matches&&!open;
    if(open){sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');close.focus({preventScroll:true});}
    else{sheet.removeAttribute('role');sheet.removeAttribute('aria-modal');if(restore&&compact.matches)toggle.focus();}
  }
  toggle.addEventListener('click',()=>setFilters(true));
  close.addEventListener('click',()=>setFilters(false,true));
  document.getElementById('skills-scrim').addEventListener('click',()=>setFilters(false,true));
  compact.addEventListener('change',()=>setFilters(false));setFilters(false);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&document.body.classList.contains('sheet-open')){e.preventDefault();setFilters(false,true);}
    if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')){
      e.preventDefault();if(compact.matches)setFilters(true);search.focus();
    }
    if(e.key==='Tab'&&document.body.classList.contains('sheet-open')){
      const stops=[...sheet.querySelectorAll('input,button,a[href]')].filter(n=>n.getClientRects().length&&!n.disabled);
      if(e.shiftKey&&e.target===stops[0]){e.preventDefault();stops.at(-1)?.focus();}
      else if(!e.shiftKey&&e.target===stops.at(-1)){e.preventDefault();stops[0]?.focus();}
    }
  });

  const lucky=window.QBCalculatorLucky;
  const origin=()=>({course:selected,filters,query:search.value.trim(),view});
  const skillURL=r=>lucky.skillURL(r,origin());
  const setLucky=lucky.mountCatalogue({rows:()=>currentResults,origin});
  function makeRow(r){
    const card=el('article',null,'card catalog-entry');
    card.dataset.skill=r.id;
    card.dataset.catalogueKind=r.companion?'companion':'skill';
    card.dataset.skillTopics=r.topics.join(' ');
    const record=el('div',null,'cb'),title=el('h3'),link=el('a',r.title);
    const colorTopic=r.topics.find(topic=>filters.has(topic)||(topic==='prior'&&r.groups.some(key=>key.startsWith('prior:')&&filters.has(key)))||r.codes.some(code=>filters.has(code)&&code.split('.')[0]===topic))||r.topics[0];
    const color=el('span',null,dotClass(colorTopic));
    color.setAttribute('aria-hidden','true');
    link.href=skillURL(r);title.append(color,link);record.append(title);
    // The level sits on the title line, so it never costs the card a row of its own.
    const level=model.levels.find(item=>item.key===r.level);
    if(level){
      const badge=el('span',level.short,'skills-level-badge level-'+level.key);
      badge.title=level.title+'. '+level.about;badge.setAttribute('aria-label',level.title);record.append(badge);
    }
    record.append(el('p',r.description,'catalog-scope'));
    card.dataset.level=r.level;
    card.append(record);
    return card;
  }
  function render(){
    const found=model.matchingRows(visible,filters,search.value,wanted);
    const inScope=model.matchingRows(visible,filters,search.value);
    for(const key of levelKeys)levelCounts.get(key).textContent=inScope.filter(row=>row.level===key).length;
    // Each filter's number is what ticking it would show, given the other filters: topics count within the ticked levels and the search.
    const inLevels=model.matchingRows(visible,new Set(),search.value,wanted);
    const recount=(item,count)=>{item.tally.textContent=count;item.tally.classList.toggle('is-empty',!count);};
    for(const section of sections){
      recount(section,inLevels.filter(row=>row.topics.includes(section.key)).length);
      for(const child of section.children)recount(child,inLevels.filter(row=>row.groups.includes(child.key)).length);
    }
    currentResults=found;
    setLucky?.(found.length>0);
    // Lessons sit under the core skill they are a use of: a short list to remember, many places to use it.
    const groups=model.grouped(found);
    results.replaceChildren(...groups.flatMap(group=>{
      const head=el('header',null,'skills-core');
      const uses=group.rows.length===1?'1 lesson':group.rows.length+' lessons';
      head.append(el('h2',group.title),el('span',uses,'skills-core-count'));
      if(group.about)head.append(el('p',group.about));
      return [head,...group.rows.map(makeRow)];
    }));
    const needed=model.grouped(inScope).filter(group=>group.key&&group.rows.some(row=>row.level==='need')).length;
    summary.textContent=found.length?`${groups.length} core ${groups.length===1?'skill':'skills'} shown, ${found.length} ${found.length===1?'lesson':'lessons'}. `+
      `Need to know: ${needed} core ${needed===1?'skill':'skills'}; each lesson is one place to use it.`:'';
    if(!found.length){
      const empty=el('p',scope&&selected?'No matches for this course. Try another search or topic.':'The skill library didn’t load.','hint');
      empty.setAttribute('role','status');results.append(empty);
    }
    const narrowed=wanted.size>0&&wanted.size<levelKeys.length;
    toggle.textContent=search.value.trim()||filters.size||narrowed?'Filters · active':'Filters';
  }
  function change(id){
    const switching=Boolean(selected);
    const expanded=new Set(sections.filter(section=>section.node.querySelector('[aria-expanded=true]')).map(section=>section.key));
    selected=id;visible=courseRows(id);sections=scopes(id,visible);
    // Course codes are course-specific. Retain whole units, never reinterpret an old code.
    filters=switching?validFilters([...filters].filter(model.portableFilter)):pageFilters();
    topicTree(expanded);commitFilters(filters,switching);
  }
  search.value=new URLSearchParams(location.search).get('q')??'';
  search.addEventListener('input',()=>commitFilters(filters));
  allTopics.addEventListener('click',()=>{
    search.value='';wanted=new Set(levelKeys);for(const box of levelBoxes.values())box.checked=true;commitFilters(new Set());
    if(compact.matches)setFilters(false,true);
  });
  course?.onChange(change);
  change(course?.get()||'');
})();
