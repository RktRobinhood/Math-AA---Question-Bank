import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../explainers/syllabus-index.js');
await import('../calculator-skills/guide-course-scope.js');
await import('../calculator-skills/guide-syllabus-scope.js');

const syllabus=globalThis.QB_EXPLAINER_SYLLABUS;
const catalogue=globalThis.CALCULATOR_COURSE_SCOPE;
const mapping=globalThis.CALCULATOR_CATALOGUE_SYLLABUS;
const valid=new Map(Object.entries(syllabus.courses).map(([course,rows])=>[course,new Map(rows.map(row=>[row.code,row]))]));
let edges=0;
function verifyEntries(entries,kind){
  for(const [id,byCourse] of Object.entries(entries)){
    const row=catalogue[kind][id];
    assert.ok(row,`${id} is not in the live catalogue`);
    for(const [course,codes] of Object.entries(byCourse)){
      const topics=row.scoped?.[course]?.topics??row.topics;
      assert.ok(row.direct.includes(course)||row.scoped?.[course],`${id} is not eligible for ${course}`);
      assert.equal(codes.length,new Set(codes).size,`${id} repeats a code for ${course}`);
      for(const code of codes){
        const part=valid.get(course)?.get(code);
        assert.ok(part,`${id} has unknown ${course} syllabus code ${code}`);
        assert.ok(topics.includes(part.topic),`${id} has ${course} syllabus code ${code} outside its audited topics`);
        edges++;
      }
    }
  }
}
verifyEntries(mapping.skills,'skills');
verifyEntries(mapping.routes,'companions');

// A shared skill can land under different numbered statements. Unrelated HL-only
// calculator techniques must not inherit an SL tag merely because the number exists.
assert.deepEqual(mapping.skills.CT03['aa-sl'],['1.9']);
assert.deepEqual(mapping.skills.CT03['ai-sl'],['4.8']);
assert.deepEqual(mapping.skills.CT19['ai-hl'],['3.10','3.13']);
assert.deepEqual(mapping.skills.CT46['ai-sl'],['4.11']);
assert.equal(mapping.skills.CT32['ai-sl'],undefined);
assert.equal(mapping.skills.CT14['ai-sl'],undefined);
assert.equal(mapping.skills.CT28,undefined); // general named-list preparation
assert.deepEqual(mapping.routes['second-derivative/index.html']['ai-hl'],['5.10']);
console.log(`${edges} verified Calculator Skills ↔ course-specific syllabus associations`);
