/* Canonical Calculator Skills eligibility, course syllabus and search shared by the library and dice. */
(() => {
  'use strict';
  const inventory=Array.isArray(window.CALCULATOR_INVENTORY)?window.CALCULATOR_INVENTORY:[];
  const staged=window.HANDHELD_CATALOG_ROUTES??{skills:{},companions:{}};
  const safeRoute=path=>typeof path==='string'&&/^(?:[a-z][a-z0-9-]*\/)?index\.html$/.test(path)?path:null;
  const launch=window.CALCULATOR_LAUNCH_SCOPE??{};
  const scope=window.CALCULATOR_COURSE_SCOPE;
  const companionTitles={maximum:'maximum maxima optimization'};
  const syllabus=window.QB_EXPLAINER_SYLLABUS??{courses:{},topics:{}};
  const syllabusScope=window.CALCULATOR_CATALOGUE_SYLLABUS??{skills:{},routes:{}};
  const prior=scope?.prior??{groups:{},skills:{},routes:{}};
  const priorGroup=code=>'prior:'+code.split('.')[0];
  const topicText={
    1:'Numbers and Algebra',2:'Functions',3:'Geometry and Trigonometry',4:'Statistics and Probability',5:'Calculus',
    ...syllabus.topics,start:'Getting Started',prior:'Prior Knowledge',
  };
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
  const levels=[
    {key:'need',title:'Need to know',short:'Need',about:'The simplest, most general ways. Enough for everything the course can ask.'},
    {key:'nice',title:'Nice to know',short:'Nice',about:'A neater or quicker way to do something you can already do.'},
    {key:'advanced',title:'Advanced',short:'Advanced',about:'Saves time or deepens understanding. You can get by without it.'},
  ];
  function rowsFor(id){
    const primary=rows.flatMap(r=>{
      const entry=scope?.skills?.[r.id], limited=entry?.scoped?.[id];
      if(!entry?.direct?.includes(id)&&!limited)return [];
      return [{...r,title:limited?.title||r.title,topics:limited?.topics||entry.topics,description:limited?.note||entry.description,tag:entry.keywords||'',href:safeRoute(limited?.path)||r.href,limited}];
    });
    const curriculum=[...primary,...companionRows.filter(c=>c.direct.includes(id))];
    curriculum.sort((a,b)=>a.id.localeCompare(b.id)||Number(!!a.companion)-Number(!!b.companion));
    return [...foundations.filter(c=>c.direct.includes(id)),...curriculum];
  }
  function courseRows(id){
    const statements=new Map((syllabus.courses[id]??[]).map(part=>[part.code,part]));
    return rowsFor(id).map(row=>{
      const links=row.companion?syllabusScope.routes[row.href]:syllabusScope.skills[row.id];
      const codes=(links?.[id]??[]).filter(code=>row.topics.includes(statements.get(code)?.topic));
      const general=row.topics.filter(topic=>!codes.some(code=>statements.get(code)?.topic===topic));
      const priorCodes=(row.companion?prior.routes[row.href]:prior.skills[row.id])??[];
      const priorGroups=[...new Set(priorCodes.map(priorGroup))];
      return {...row,level:scope?.levels?.[id]?.[row.href]||'need',core:scope?.core?.[row.href]||'',codes,priorCodes,topics:priorGroups.length?[...row.topics,'prior']:row.topics,
        groups:[...codes,...general.map(topic=>topic==='start'?topic:topic+':general'),...priorGroups],
        labels:[...codes.map(code=>statements.get(code).title),...priorGroups.map(key=>prior.groups[key.slice(6)])]};
    });
  }
  function scopes(id,rows){
    const codes=new Map();
    for(const row of rows)for(const key of row.groups)codes.set(key,(codes.get(key)??0)+1);
    const order=['start',...Object.keys(topicText).filter(key=>key!=='start'&&key!=='prior'),'prior'];
    return order.flatMap(key=>{
      const title=topicText[key];
      const count=rows.filter(row=>row.topics.includes(key)).length;
      if(!count)return [];
      const children=key==='prior'?Object.entries(prior.groups)
        .map(([group,title])=>({key:'prior:'+group,title,count:codes.get('prior:'+group)??0}))
        .filter(group=>group.count):
        (syllabus.courses[id]??[]).filter(part=>part.topic===key&&codes.has(part.code))
        .map(part=>({key:part.code,code:part.code,title:part.title,count:codes.get(part.code)}));
      const general=key+':general';
      if(children.length&&codes.has(general)){
        children.push({key:general,title:'Other calculator tools',count:codes.get(general)});
      }
      return [{key,title,count,children}];
    });
  }
  function validFilters(sections,keys){
    const valid=new Set(sections.flatMap(section=>[section.key,...section.children.map(child=>child.key)]));
    const next=new Set([...keys].filter(key=>valid.has(key)));
    for(const section of sections){
      if(section.children.length&&section.children.every(child=>next.has(child.key)))next.add(section.key);
      if(next.has(section.key))for(const child of section.children)next.delete(child.key);
    }
    return next;
  }
  // wanted: the levels ticked. None ticked, or none given, shows every level.
  function matchingRows(rows,filters,query,wanted){
    const bits=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter(row=>{
      if(wanted?.size&&!wanted.has(row.level))return false;
      if(filters.size&&![...row.topics,...row.groups].some(key=>filters.has(key)))return false;
      const text=[row.title,row.description,row.tag,...row.topics.map(topic=>topicText[topic]),...row.labels,...row.codes,...row.priorCodes].join(' ').toLowerCase();
      return bits.every(bit=>text.includes(bit));
    });
  }
  // The core skill each lesson is a use of, in teaching order. A lesson with none goes last.
  function grouped(rows){
    const skills=[...(scope?.coreSkills??[]),{key:'',title:'Other lessons',about:''}];
    return skills.map(skill=>({...skill,rows:rows.filter(row=>row.core===skill.key)})).filter(group=>group.rows.length);
  }
  const portableFilter=key=>Object.hasOwn(topicText,key)||(key.startsWith('prior:')&&Object.hasOwn(prior.groups,key.slice(6)));
  window.CalculatorGuideModel=Object.freeze({scope,topicText,levels,grouped,courseRows,scopes,validFilters,matchingRows,portableFilter});
})();
