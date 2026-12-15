import test from "node:test";
import assert from "node:assert/strict";
import { algorithms,getAlgorithm } from "../lib/algorithms/index.ts";
import { generatePredictions,pendingPrediction } from "../lib/learning/predictions.ts";
import { gradeQuestion,makeEvent,questionEvent,type LearningEvent,type ConceptId } from "../lib/learning/models.ts";
import { variants,variantsFor,execute,checkCase,findCounterexample,minimizeCase,firstDivergence,outcome,outputMatches,candidateInputs,variantCode } from "../lib/learning/variants.ts";
import { appendEvents,decodeData,emptyData,LearningRepository,STORAGE_KEY } from "../lib/learning/repository.ts";
import { conceptProgress,masteryProgress,sourceSummary,summarize } from "../lib/learning/progress.ts";
import { challenges,gradeChallenge,challengeEvent } from "../lib/learning/challenges.ts";
import { generateAssessment,assessmentEvents,scoreAssessment,dimensions } from "../lib/learning/mastery.ts";
import type { AlgorithmId } from "../lib/algorithms/types.ts";

test("prediction questions are deterministic, bounded, trace-derived and grade correctly",()=>{
 for(const a of algorithms)for(const preset of a.presets){
  const trace=a.run(preset.array,preset.parameter),questions=generatePredictions(trace);
  assert.deepEqual(questions,generatePredictions(trace));assert.ok(questions.length<=6);
  assert.equal(new Set(questions.map(q=>q.at)).size,questions.length);
  for(const q of questions){
   assert.equal(q.nextStep,q.at+1);assert.ok(q.nextStep<trace.steps.length);
   const next=trace.steps[q.nextStep];
   if(q.prompt.includes("mid become"))assert.equal(Number(q.answer),next.variables.mid);
   if(q.prompt.includes("new low"))assert.equal(Number(q.answer),next.variables.low);
   if(q.prompt.includes("new high"))assert.equal(Number(q.answer),next.variables.high);
   if(q.prompt.includes("running sum"))assert.equal(Number(q.answer),next.variables.sum);
   if(q.prompt.includes("initial maximum"))assert.equal(Number(q.answer),next.variables.max);
   assert.equal(gradeQuestion(q,q.answer).correct,true);
   assert.equal(gradeQuestion(q,q.kind==="number"?String(Number(q.answer)+1):"invalid").correct,false);
   assert.equal(pendingPrediction(questions,q.at,new Set())?.id,q.id);assert.equal(pendingPrediction(questions,q.at,new Set([q.id])),undefined);
  }
 }
});
test("numeric predictions reject blank, decimal, scientific notation and unsafe integers",()=>{
 const a=getAlgorithm("binary-search")!,q=generatePredictions(a.run([1,3],3)).find(q=>q.kind==="number")!;
 for(const bad of [""," ","1.0","1e0","NaN","9007199254740992"])assert.equal(gradeQuestion(q,bad).correct,false);
 assert.equal(gradeQuestion(q," +"+q.answer+" ").correct,true);
});
test("skips do not contribute to scored accuracy",()=>{
 const q=generatePredictions(getAlgorithm("binary-search")!.run([1,3],3))[0];
 const skipped=questionEvent(q,null,"s","prediction","binary-search");
 assert.equal(skipped.outcome,"skipped");assert.deepEqual(summarize([skipped]),{attempts:0,correct:0,incorrect:0,skipped:1,observed:0,accuracy:null});
});
test("all supported mutations discover real failing inputs",()=>{
 for(const v of variants){
  const result=findCounterexample(v.algorithm,v.id);
  assert.equal(result.status,"found",v.id);assert.ok(result.failure,v.id);
  assert.ok(result.checked>0);assert.ok(result.failure.divergence);
  assert.equal(outputMatches(result.failure.reference,result.failure.modified),false);
  assert.ok(checkCase(v.algorithm,v.id,result.failure.input));
  const lines=variantCode(v.algorithm,v.id);assert.equal(lines.find(l=>l.id===v.lineId)?.text,v.replacement);
  for(const s of result.failure.modified.steps)assert.ok(lines.some(l=>l.id===s.lineId));
 }
});
test("search detects repeated search interval and bounds exception, never hangs",()=>{
 const nonprogress=checkCase("binary-search","low-mid",{array:[1,3],parameter:3})!;
 assert.equal(nonprogress.kind,"nontermination");assert.equal(outcome(nonprogress.modified).kind,"limit");assert.ok(nonprogress.modified.steps.length<100);
 const outOfBounds=checkCase("bubble-sort","overrun",{array:[1,2]})!;
 assert.equal(outOfBounds.kind,"exception");assert.equal(outcome(outOfBounds.modified).kind,"error");
});
test("inconclusive search never claims correctness and bounded cases honor preconditions",()=>{
 const answer=findCounterexample("binary-search","reference");
 assert.equal(answer.status,"inconclusive");assert.equal(answer.failure,null);
 for(const input of candidateInputs("binary-search"))assert.ok(input.array.every((v,i)=>i===0||v>=input.array[i-1]));
 for(const input of candidateInputs("sliding-window"))assert.ok(input.parameter!>=1&&input.parameter!<=input.array.length);
});
test("counterexample minimizer preserves failure and reduces removable elements",()=>{
 const original=checkCase("binary-search","low-mid",{array:[1,2,3,4,5,6],parameter:8})!;
 const minimal=minimizeCase("binary-search","low-mid",original);assert.ok(minimal.input.array.length<original.input.array.length);assert.equal(minimal.kind,original.kind);
 const short=minimal.input.array;
 for(let i=0;i<short.length;i++)assert.equal(checkCase("binary-search","low-mid",{array:short.filter((_,j)=>j!==i),parameter:minimal.input.parameter}),null);
});
test("same-input reference traces agree and first divergence is meaningful",()=>{
 const a=execute("binary-search",{array:[1,3],parameter:3}),b=execute("binary-search",{array:[1,3],parameter:3},"low-mid");
 assert.equal(a.status,"ok");assert.equal(b.status,"ok");if(a.status!=="ok"||b.status!=="ok")return;
 assert.equal(firstDivergence(a.trace,a.trace),null);
 const diff=firstDivergence(a.trace,b.trace)!;assert.ok(diff.index>0);assert.equal(diff.reference.lineId,"right");assert.equal(diff.modified.lineId,"right");assert.notEqual(diff.reference.variables.low,diff.modified.variables.low);
 assert.equal(execute("binary-search",{array:[3,1],parameter:1}).status,"invalid");assert.equal(execute("sliding-window",{array:[1],parameter:2}).status,"invalid");
});
test("duplicate target matches compare by semantic equivalence rather than index",()=>{
 const ref=execute("binary-search",{array:[1,1,1],parameter:1});assert.equal(ref.status,"ok");if(ref.status!=="ok")return;
 const t=ref.trace;const alternative={...t,steps:[...t.steps.slice(0,-1),{...t.steps.at(-1)!,result:{...outcome(t),value:2}}]};assert.equal(outputMatches(t,alternative),true);
});
test("sliding and bubble mutations return actual incorrect output",()=>{
 const a=checkCase("sliding-window","no-subtract",{array:[1,2,3],parameter:2})!;assert.equal(outcome(a.reference).value,5);assert.equal(outcome(a.modified).value,6);
 const b=checkCase("bubble-sort","short-inner",{array:[2,1]})!;assert.deepEqual(outcome(b.reference).value,[1,2]);assert.deepEqual(outcome(b.modified).value,[2,1]);
 const c=checkCase("sliding-window","zero-max",{array:[-3,-2],parameter:2})!;assert.equal(outcome(c.reference).value,-5);assert.equal(outcome(c.modified).value,0);
});
function e(n:number,outcome:LearningEvent["outcome"],source:LearningEvent["source"]="prediction",concepts:ConceptId[]=["pointer-updates"]){
 return makeEvent({sessionId:"s"+n,questionId:"q"+n,source,algorithm:"binary-search",concepts,outcome,detail:"Question "+n},n);
}
test("concept map unattempted -> developing -> recurring -> demonstrated with recovery",()=>{
 let events:LearningEvent[]=[];assert.equal(conceptProgress(events,"pointer-updates").status,"unattempted");
 events=[e(1,"incorrect"),e(2,"incorrect"),e(3,"observed","experiment")];const gap=conceptProgress(events,"pointer-updates");assert.equal(gap.status,"developing");assert.equal(gap.repeated,true);assert.equal(gap.attempts,2);assert.equal(gap.accuracy,0);
 events.push(e(4,"correct"),e(5,"correct"),e(6,"correct"),e(7,"correct"),e(8,"correct","mastery"));
 const improved=conceptProgress(events,"pointer-updates");assert.equal(improved.status,"demonstrated");assert.equal(improved.recentAccuracy,100);assert.equal(improved.repeated,false);assert.equal(improved.independent.attempts,1);
});
test("one answer or repeated same question cannot demonstrate concept understanding",()=>{
 assert.equal(conceptProgress([e(1,"correct")],"pointer-updates").status,"developing");
 const events=[1,2,3,4].map(n=>({...e(n,"correct"),questionId:"same"}));assert.equal(conceptProgress(events,"pointer-updates").status,"developing");
});
test("challenge bank covers 25 scenarios including valid alternatives and efficient sorting",()=>{
 assert.equal(challenges.length,25);assert.ok(challenges.some(c=>c.valid.length>1));
 for(const c of challenges){
  for(const v of c.valid){assert.ok(c.approaches.includes(v.strategy));assert.ok(c.reasons.some(r=>r.id===v.reason));assert.equal(gradeChallenge(c,v.strategy,v.reason).correct,true);assert.equal(gradeChallenge(c,v.strategy,"wrong").correct,false);}
 }
 const large=challenges.find(c=>c.id==="large-sort")!;assert.equal(gradeChallenge(large,"bubble","bubble").correct,false);assert.equal(gradeChallenge(large,"efficient-sort","nlogn").correct,true);
});
test("mastery assessments vary by seed and cover all five independent dimensions",()=>{
 for(const a of algorithms){const one=generateAssessment(a.id,1),two=generateAssessment(a.id,2);assert.equal(one.length,5);assert.deepEqual(new Set(one.map(q=>q.dimension)),new Set(dimensions));assert.notDeepEqual(one,two);assert.deepEqual(one,generateAssessment(a.id,1));const answers=Object.fromEntries(one.map(q=>[q.id,q.answer]));const report=scoreAssessment(one,answers);assert.equal(report.percent,100);assert.equal(scoreAssessment(one,{}).percent,0);assert.ok(assessmentEvents(a.id,"assessment",one,answers).every(e=>e.source==="mastery"&&e.outcome==="correct"));}
});
test("mastery requires two independent passing sessions and latest pass",()=>{
 const id:AlgorithmId="binary-search",one=generateAssessment(id,1),two=generateAssessment(id,2);
 const good=(qs:ReturnType<typeof generateAssessment>)=>Object.fromEntries(qs.map(q=>[q.id,q.answer]));
 const first=assessmentEvents(id,"s1",one,good(one));assert.equal(masteryProgress(first,id).demonstrated,false);
 const both=[...first,...assessmentEvents(id,"s2",two,good(two))];assert.equal(masteryProgress(both,id).demonstrated,true);
 const latest=assessmentEvents(id,"s3",one,{}).map(e=>({...e,timestamp:Date.now()+100}));
 assert.equal(masteryProgress([...both,...latest],id).demonstrated,false);assert.equal(masteryProgress(both,"bubble-sort").sessions.length,0);
});
test("versioned local repository handles migration, dedupe, invalid JSON, reset",()=>{
 const db=new Map<string,string>();const storage={getItem:(k:string)=>db.get(k)??null,setItem:(k:string,v:string)=>{db.set(k,v);},removeItem:(k:string)=>{db.delete(k);}};
 const repo=new LearningRepository(storage);assert.deepEqual(repo.load(),emptyData());
 const event=e(1,"correct"),data=appendEvents(emptyData(),[event,event]);assert.equal(data.events.length,1);repo.save(data);assert.deepEqual(repo.load(),data);
 db.set(STORAGE_KEY,JSON.stringify({version:1,events:[{...event,outcome:undefined,correct:false}]}));assert.equal(repo.load().events[0].outcome,"incorrect");
 assert.deepEqual(decodeData("{invalid"),emptyData());assert.deepEqual(decodeData(JSON.stringify({version:2,events:[{},null]})),emptyData());
 assert.deepEqual(repo.reset(),emptyData());assert.deepEqual(repo.load(),emptyData());
});
test("integrated Binary Search journey: prediction -> experiment -> debug -> challenge -> mastery -> progress",()=>{
 const id="binary-search",algorithm=getAlgorithm(id)!,trace=algorithm.run([1,3],3),predictions=generatePredictions(trace);
 const q=predictions.find(q=>q.prompt.includes("new low"))!;
 let data=appendEvents(emptyData(),[questionEvent(q,"999","learner-prediction","prediction",id)]);
 assert.equal(conceptProgress(data.events,"pointer-updates").status,"developing");
 const varied=execute(id,{array:[1,3],parameter:3},"low-mid");assert.equal(varied.status,"ok");if(varied.status!=="ok")return;assert.equal(outcome(varied.trace).kind,"limit");
 const mutation=variantsFor(id)[0],experiment=makeEvent({sessionId:"experiment",questionId:"observation",source:"experiment",algorithm:id,concepts:mutation.concepts,outcome:"observed",detail:"Compared traces"});data=appendEvents(data,[experiment]);
 const failure=findCounterexample(id,"low-mid").failure!;assert.ok(failure.divergence);data=appendEvents(data,[questionEvent(mutation.diagnosis,mutation.diagnosis.answer,"debug","debug",id)]);
 const c=challenges[0],valid=c.valid[0];data=appendEvents(data,[challengeEvent(c,valid.strategy,valid.reason,"challenge")]);
 const assessment=generateAssessment(id,1),answers=Object.fromEntries(assessment.map(q=>[q.id,q.answer]));data=appendEvents(data,assessmentEvents(id,"mastery",assessment,answers));
 assert.equal(sourceSummary(data.events,"prediction").incorrect,1);assert.equal(sourceSummary(data.events,"experiment").observed,1);assert.equal(sourceSummary(data.events,"debug").correct,1);assert.equal(sourceSummary(data.events,"challenge").correct,1);assert.equal(sourceSummary(data.events,"mastery").attempts,5);assert.equal(masteryProgress(data.events,id).demonstrated,false);
 assert.deepEqual(decodeData(JSON.stringify(data)),data);
});
