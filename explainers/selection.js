/* One course-local syllabus selection, shared by the tree, results and lesson sequence. */
(() => {
 'use strict';
 const normal=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const words=s=>normal(s).trim().split(/\s+/).filter(Boolean);
 function matches(tokens,topic,sub,row){
   if(!tokens.length)return true;
   const text=normal([topic.title,sub.code,sub.title,row?.priorCode,row?.title].join(' '));
   return tokens.every(word=>/^p?\d+\.\d+$/.test(word)?word===normal(row?.priorCode??sub.code):text.includes(word));
 }
 function decode(groups,raw){
   const keys=new Set(String(raw??'').split(','));
   return new Set(groups.flatMap(group=>group.subtopics.filter(sub=>keys.has(group.id)||keys.has(sub.code)).map(sub=>sub.code)));
 }
 function encode(groups,codes){
   return groups.flatMap(group=>group.subtopics.every(sub=>codes.has(sub.code))
     ?[group.id]:group.subtopics.filter(sub=>codes.has(sub.code)).map(sub=>sub.code)).join(',');
 }
 function toggle(groups,current,key,checked){
   const codes=new Set(current);
   const area=groups.find(group=>group.id===key)?.subtopics.map(sub=>sub.code)??[key];
   for(const code of area)checked?codes.add(code):codes.delete(code);
   return encode(groups,codes);
 }
 function results(groups,codes,query){
   const tokens=words(query),found=new Map();
   for(const group of groups)for(const sub of group.subtopics){
     if(codes.size&&!codes.has(sub.code))continue;
     for(const row of sub.rows)if(!found.has(row.id)&&matches(tokens,group,sub,row))found.set(row.id,row);
   }
   return [...found.values()];
 }
 const sortMode=s=>['title','title-desc','short'].includes(s)?s:'syllabus';
 function order(rows,mode,ranks){
   const list=[...rows],cmp=(a,b)=>a.title.localeCompare(b.title,'en',{numeric:true});
   if(mode==='title')return list.sort(cmp);
   if(mode==='title-desc')return list.sort((a,b)=>cmp(b,a));
   if(mode==='short')return list.sort((a,b)=>a.duration-b.duration||cmp(a,b));
   return list.sort((a,b)=>ranks.get(a.id)-ranks.get(b.id));
 }
 window.ExplainerSelection=Object.freeze({words,matches,decode,encode,toggle,results,sortMode,order});
})();
