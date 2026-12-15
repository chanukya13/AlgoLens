import { conceptIds, type ConceptId,type LearningEvent,type Source } from "./models.ts";
import type { AlgorithmId } from "../algorithms/types.ts";
const graded=(e:LearningEvent)=>e.outcome==="correct"||e.outcome==="incorrect";
export function summarize(events:readonly LearningEvent[]){
  const answers=events.filter(graded),correct=answers.filter(e=>e.outcome==="correct").length;
  return {attempts:answers.length,correct,incorrect:answers.length-correct,skipped:events.filter(e=>e.outcome==="skipped").length,observed:events.filter(e=>e.outcome==="observed").length,accuracy:answers.length?Math.round(correct/answers.length*100):null};
}
export function conceptProgress(events:readonly LearningEvent[],concept:ConceptId){
  const relevant=events.filter(e=>e.concepts.includes(concept)).sort((a,b)=>a.timestamp-b.timestamp);
  const answers=relevant.filter(graded),recent=answers.slice(-5),recentStats=summarize(recent),total=summarize(relevant);
  const distinct=new Set(answers.map(e=>e.questionId)).size;
  const independent=answers.filter(e=>e.source==="mastery");
  const repeated=recentStats.incorrect>=2;
  const status:"unattempted"|"developing"|"demonstrated"=answers.length===0?"unattempted":answers.length>=3&&distinct>=2&&(recentStats.accuracy??0)>=75?"demonstrated":"developing";
  const mistakes=recent.filter(e=>e.outcome==="incorrect").map(e=>e.detail);
  return {...total,concept,status,distinct,recentAccuracy:recentStats.accuracy,recentCount:recent.length,repeated,mistakes,independent:summarize(independent),events:relevant};
}
export function progressMap(events:readonly LearningEvent[]){return conceptIds.map(c=>conceptProgress(events,c));}
export function masteryProgress(events:readonly LearningEvent[],algorithm:AlgorithmId){
  const evidence=events.filter(e=>e.source==="mastery"&&e.algorithm===algorithm&&graded(e));
  const sessions=[...new Set(evidence.map(e=>e.sessionId))].map(id=>({id,...summarize(evidence.filter(e=>e.sessionId===id)),endedAt:Math.max(...evidence.filter(e=>e.sessionId===id).map(e=>e.timestamp))})).sort((a,b)=>a.endedAt-b.endedAt);
  const passing=sessions.filter(s=>s.attempts>=5&&(s.accuracy??0)>=80);
  const latest=sessions.at(-1);
  return {sessions,passing:passing.length,demonstrated:passing.length>=2&&!!latest&&passing.some(s=>s.id===latest.id),latest};
}
export function sourceSummary(events:readonly LearningEvent[],source:Source){return summarize(events.filter(e=>e.source===source));}
