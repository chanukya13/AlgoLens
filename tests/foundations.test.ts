import test from "node:test";
import assert from "node:assert/strict";
import { foundationLessons,runFoundation,parseLessonInput,formatLessonInput } from "../lib/algorithms/foundations.ts";
import { getAlgorithm,algorithms } from "../lib/algorithms/index.ts";
import { outcome,findCounterexample,variantsFor } from "../lib/learning/variants.ts";
import { challenges,gradeChallenge } from "../lib/learning/challenges.ts";
import { generateAssessment } from "../lib/learning/mastery.ts";
import { emptyData,appendEvents,decodeData } from "../lib/learning/repository.ts";
import { makeEvent,type ConceptId } from "../lib/learning/models.ts";
test("the expanded library includes nine foundations, each with a real challenge, mutation and mastery assessment",()=>{
 assert.equal(algorithms.length,80);assert.equal(foundationLessons.length,9);
 for(const l of foundationLessons){
  const c=challenges.find(c=>c.algorithm===l.id)!;assert.ok(c);assert.ok(gradeChallenge(c,c.valid[0].strategy,c.valid[0].reason).correct);
  assert.equal(generateAssessment(l.id,3).length,5);assert.equal(variantsFor(l.id).length,1);
  assert.ok(findCounterexample(l.id,variantsFor(l.id)[0].id).failure);
 }
});
function* arrays(length:number):Generator<number[]>{if(length===0){yield [];return;}for(const a of arrays(length-1))for(const i of [-2,0,3])yield [...a,i];}
test("foundation reference results agree with independent implementations over exhaustive short arrays",()=>{
 for(let n=0;n<=4;n++)for(const a of arrays(n)){
  const total=a.reduce((s,v)=>s+v,0);
  assert.equal(outcome(runFoundation("array",a)).value,total);
  assert.equal(outcome(runFoundation("recursion",a)).value,total);
  assert.deepEqual(outcome(runFoundation("stack",a)).value,[...a].reverse());
  assert.deepEqual(outcome(runFoundation("queue",a)).value,a);
  assert.deepEqual(outcome(runFoundation("linked-list",a)).value,[...a].reverse());
  assert.deepEqual(outcome(runFoundation("prefix-sum",a)).value,[0,...a.map((_,i)=>a.slice(0,i+1).reduce((s,v)=>s+v,0))]);
  const frequency=JSON.parse(String(outcome(runFoundation("hash-table",a)).value));
  for(const x of new Set(a))assert.equal(frequency[String(x)],a.filter(v=>v===x).length);
  assert.equal(Object.keys(frequency).length,new Set(a).size);
  const sorted=[...a].sort((x,y)=>x-y);
  for(const target of [-4,-2,0,1,3,6])assert.equal(outcome(runFoundation("two-pointers",sorted,target)).value,String(sorted.some((x,i)=>sorted.slice(i+1).some(y=>x+y===target))));
  const chars=a.map(x=>100+x);
  assert.equal(outcome(runFoundation("string",chars)).value,String(chars.every((x,i)=>x===chars[chars.length-1-i])));
 }
});
test("string input round trips with case and spaces; invalid characters and unsorted pairs reject",()=>{
 for(const s of ["","A","radar","Ab ba","a a","a!"]){assert.equal(formatLessonInput("string",parseLessonInput("string",s)),s);}
 assert.throws(()=>parseLessonInput("string","a".repeat(25)),/24/);assert.throws(()=>parseLessonInput("string","é"),/ASCII/);
 assert.throws(()=>runFoundation("two-pointers",[2,1],3),/sorted/);assert.throws(()=>runFoundation("two-pointers",[1,2]),/Target/);
});
test("structures are frozen snapshots, links use node identities, and wide sums stay exact",()=>{
 const trace=runFoundation("linked-list",[7,7,7]);const init=trace.steps[0].structure!;
 assert.equal(init.items[0].next,"node 1");assert.equal(trace.steps.at(-1)!.structure!.items[2].next,"node 1");assert.equal(trace.steps.at(-1)!.structure!.items[0].next,"null");
 assert.ok(Object.isFrozen(init));assert.ok(Object.isFrozen(init.items));assert.ok(Object.isFrozen(init.items[0]));
 const q=runFoundation("queue",[1,2,3]);assert.deepEqual(q.steps[1].structure!.items.map(x=>x.value),[1]);assert.deepEqual(q.steps.at(-1)!.structure!.output,[1,2,3]);assert.ok(Object.isFrozen(q.steps.at(-1)!.structure!.output));
 assert.equal(outcome(runFoundation("array",[2147483647,2147483647])).value,4294967294);
});
test("new lesson evidence persists through the versioned repository",()=>{
 for(const lesson of foundationLessons){
  const event=makeEvent({sessionId:"s",questionId:lesson.id,source:"prediction",algorithm:lesson.id,concepts:[lesson.concept as ConceptId],outcome:"correct",detail:"Verified"});
  const data=appendEvents(emptyData(),[event]);assert.equal(decodeData(JSON.stringify(data)).events[0].algorithm,lesson.id);
  assert.ok(getAlgorithm(lesson.id));
 }
});
