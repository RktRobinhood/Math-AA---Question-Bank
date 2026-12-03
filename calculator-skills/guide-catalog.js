(() => {
  'use strict';
  const inventory=Array.isArray(window.CALCULATOR_INVENTORY)?window.CALCULATOR_INVENTORY:[];
  const staged=window.HANDHELD_CATALOG_ROUTES??{skills:{},companions:{}};
  const safeRoute=path=>typeof path==='string'&&/^(?:[a-z][a-z0-9-]*\/)?index\.html$/.test(path)?path:null;
  const launch=window.CALCULATOR_LAUNCH_SCOPE??{};
  const scope=window.CALCULATOR_COURSE_SCOPE,course=window.QB_COURSE;
  const companionTitles={maximum:'maximum maxima optimization',histogram:'histogram frequency bin class width'};
  const search=document.getElementById('search'),groups=document.getElementById('skills-topic-groups'),
        allTopics=document.getElementById('skills-all-topics'),results=document.getElementById('results');
  const syllabus=window.QB_EXPLAINER_SYLLABUS??{courses:{},topics:{}};
  const syllabusScope=window.CALCULATOR_CATALOGUE_SYLLABUS??{skills:{},routes:{}};
  const topicText={
    1:'Numbers and Algebra',2:'Functions',3:'Geometry and Trigonometry',4:'Statistics and Probability',5:'Calculus',
    ...syllabus.topics,start:'Getting started',
  };
  let selected='',visible=[],sections=[],filters=new Set();
  function el(tag,text,cls){
    const item=document.createElement(tag);
    if(text!==null && text!==undefined)item.textContent=String(text);
    if(cls)item.className=cls;
    return item;
  }
  const rows=inventory.map(row=>{
    const id=CalculatorLessonLinks.skillId(row.id);
    if(!id)return null;
    const title=launch[id]?.title||row.title;
    const simulator=safeRoute(staged.skills?.[id]?.path);
    return title?{id,title,href:simulator||CalculatorLessonLinks.lessonHref(id)}:null;
  }).filter(Boolean).sort((a,b)=>a.id.localeCompare(b.id));
  const companionRows=rows.flatMap(parent=>(staged.companions?.[parent.id]??[]).flatMap(c=>{
    const href=safeRoute(c.path),part=href&&scope?.companions?.[href];
    if(!part||part.parent!==parent.id)return [];
    return [{id:parent.id,href,title:part.title,topics:part.topics,description:part.description||part.note,companion:true,
      tag:part.keywords||companionTitles[href.split('/')[0]]||'',direct:part.direct}];
  }));
  const foundations=Object.entries(scope?.foundations??{}).flatMap(([route,row])=>{
    const href=safeRoute(route);
    return href?[{id:row.id,href,title:row.title,topics:row.topics,description:row.note,
      companion:true,direct:row.direct}]:[];
  });
  function rowsFor(id){
    const primary=rows.flatMap(r=>{
      const entry=scope?.skills?.[r.id], limited=entry?.scoped?.[id];
      if(!entry?.direct?.includes(id)&&!limited)return [];
      return [{...r,title:limited?.title||r.title,topics:limited?.topics||entry.topics,description:limited?.note||entry.description,href:safeRoute(limited?.path)||r.href,limited}];
    });
    const curriculum=[...primary,...companionRows.filter(c=>c.direct.includes(id))];
    curriculum.sort((a,b)=>a.id.localeCompare(b.id)||Number(!!a.companion)-Number(!!b.companion));
    return [...foundations.filter(c=>c.direct.includes(id)),...curriculum];
  }
  function withCourse(href,id,params={}){
    const url=new URL(href,document.baseURI);
    url.searchParams.set('course',id);
    for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
    return url.href;
  }
  function courseRows(id){
    const statements=new Map((syllabus.courses[id]??[]).map(part=>[part.code,part]));
    return rowsFor(id).map(row=>{
      const links=row.companion?syllabusScope.routes[row.href]:syllabusScope.skills[row.id];
      const codes=(links?.[id]??[]).filter(code=>row.topics.includes(statements.get(code)?.topic));
      const general=row.topics.filter(topic=>!codes.some(code=>statements.get(code)?.topic===topic));
      return {...row,codes,groups:[...codes,...general.map(topic=>topic==='start'?topic:topic+':general')],
        labels:codes.map(code=>statements.get(code).title)};
    });
  }
  function scopes(id,rows){
    const codes=new Map();
    for(const row of rows)for(const key of row.groups)codes.set(key,(codes.get(key)??0)+1);
    return Object.entries(topicText).flatMap(([key,title])=>{
      const count=rows.filter(row=>row.topics.includes(key)).length;
      if(!count)return [];
      const children=(syllabus.courses[id]??[]).filter(part=>part.topic===key&&codes.has(part.code))
        .map(part=>({key:part.code,code:part.code,title:part.title,count:codes.get(part.code)}));
      const general=key+':general';
      if(children.length&&codes.has(general)){
        children.push({key:general,title:'Other calculator tools',count:codes.get(general)});
      }
      return [{key,title,count,children}];
    });
  }
  function validFilters(keys){
    const valid=new Set(sections.flatMap(section=>[section.key,...section.children.map(child=>child.key)]));
    const next=new Set([...keys].filter(key=>valid.has(key)));
    for(const section of sections){
      if(section.children.length&&section.children.every(child=>next.has(child.key)))next.add(section.key);
      if(next.has(section.key))for(const child of section.children)next.delete(child.key);
    }
    return next;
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
    allTopics.setAttribute('aria-pressed',String(!filters.size));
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
  function topicTree(expanded){
    const fragment=document.createDocumentFragment();
    for(const section of sections){
      const active=filters.has(section.key)||section.children.some(child=>filters.has(child.key));
      const leafless=!section.children.length;
      const name=el('span',section.title,'skills-topic-title');
      const arrow=el('span',null,'skills-chevron');arrow.setAttribute('aria-hidden','true');
      if(leafless)arrow.style.visibility='hidden';
      const dot=el('span',null,section.key==='start'?'dot bg-start':'dot bg'+section.key);
      dot.setAttribute('aria-hidden','true');
      const title=el('button',null,'skills-topic-summary');title.type='button';
      title.append(arrow,dot,name,tally(section.count));
      const header=el('div',null,'skills-topic-head');
      const node=el('div',null,'skills-topic');
      const field=checkbox('Select all '+section.title,checked=>{
        const next=new Set(filters);
        for(const child of section.children)next.delete(child.key);
        if(checked)next.add(section.key);else next.delete(section.key);
        commitFilters(next);
      });
      Object.assign(section,{node,box:field.box});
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
          link.append(el('span',child.title,'skills-syllabus-title'),tally(child.count));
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
          Object.assign(child,{node:leaf,box:field.box,link});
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

  function makeRow(r,id){
    const card=el('article',null,'card catalog-entry');
    card.dataset.skill=r.id;
    card.dataset.catalogueKind=r.companion?'companion':'skill';
    card.dataset.skillTopics=r.topics.join(' ');
    const record=el('div',null,'cb'),title=el('h2'),link=el('a',r.title);
    const colorTopic=r.topics.find(topic=>filters.has(topic)||r.codes.some(code=>filters.has(code)&&code.split('.')[0]===topic))||r.topics[0];
    const color=el('span',null,colorTopic==='start'?'dot bg-start':'dot bg'+colorTopic);
    color.setAttribute('aria-hidden','true');
    link.href=withCourse(r.href,id,r.limited?.params);title.append(color,link);record.append(title);
    record.append(el('p',r.description,'catalog-scope'));
    card.append(record);
    return card;
  }
  function render(){
    const bits=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found=visible.filter(row=>{
      if(filters.size&&![...row.topics,...row.groups].some(key=>filters.has(key)))return false;
      const text=[row.title,row.description,row.tag,...row.topics.map(topic=>topicText[topic]),...row.labels,...row.codes].join(' ').toLowerCase();
      return bits.every(bit=>text.includes(bit));
    });
    results.replaceChildren(...found.map(r=>makeRow(r,selected)));
    if(!found.length){
      const empty=el('p',scope&&selected?'No matches for this course. Try another search or topic.':'The skill library didn’t load.','hint');
      empty.setAttribute('role','status');results.append(empty);
    }
    toggle.textContent=search.value.trim()||filters.size?'Filters · active':'Filters';
  }
  function change(id){
    const switching=Boolean(selected);
    const expanded=new Set(sections.filter(section=>section.node.querySelector('[aria-expanded=true]')).map(section=>section.key));
    selected=id;visible=courseRows(id);sections=scopes(id,visible);
    // Course codes are course-specific. Retain whole units, never reinterpret an old code.
    filters=switching?validFilters([...filters].filter(key=>Object.hasOwn(topicText,key))):pageFilters();
    topicTree(expanded);commitFilters(filters,switching);
  }
  search.value=new URLSearchParams(location.search).get('q')??'';
  search.addEventListener('input',()=>commitFilters(filters));
  allTopics.addEventListener('click',()=>{
    search.value='';commitFilters(new Set());
    if(compact.matches)setFilters(false,true);
  });
  course?.onChange(change);
  change(course?.get()||'');
})();
