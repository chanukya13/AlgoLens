"use client";
import { useState } from "react";
import { Target, CheckCircle2, AlertCircle, ChevronRight, RotateCcw, BrainCircuit } from "lucide-react";
import { useWorkspacePreferences } from "@/components/workspace-preferences";
import { topicFor } from "@/lib/algorithms/topics";
import { Button } from "@/components/ui/button";
import { challenges,strategies,gradeChallenge,challengeEvent,type Strategy } from "@/lib/learning/challenges";
import { createSessionId } from "@/lib/learning/models";
import { sourceSummary } from "@/lib/learning/progress";
import { useProgress } from "./progress-provider";
import { ModuleHeader,JourneyLink,ProgressNotice } from "./shared";
export function ChallengePage(){
 const {algorithm,ready}=useWorkspacePreferences();
 const exact=challenges.findIndex(c=>c.algorithm===algorithm);
 const related=challenges.findIndex(c=>c.algorithm&&topicFor(c.algorithm)===topicFor(algorithm));
 return <ChallengeContent key={ready?"ready":"loading"} initialIndex={Math.max(0,exact>=0?exact:related)}/>;
}
function ChallengeContent({initialIndex}:{initialIndex:number}){
 const [index,setIndex]=useState(initialIndex),[selection,setSelection]=useState<Strategy|"">(""),[reason,setReason]=useState(""),[submitted,setSubmitted]=useState(false);
 const c=challenges[index],{data,record}=useProgress();
 const summary=sourceSummary(data.events,"challenge");
 const grade=submitted&&selection?gradeChallenge(c,selection,reason):null;
 function choose(i:number){setIndex(i);setSelection("");setReason("");setSubmitted(false);}
 const orderedReasons=[...c.reasons.slice(index%c.reasons.length),...c.reasons.slice(0,index%c.reasons.length)];
 return <div className="page-width learning-page">
  <ModuleHeader kicker="STRATEGY CHALLENGES" title="Choose the right approach." description="Read constraints first. Select an algorithm and justify your choice. Some tasks have more than one valid approach."><div className="module-links"><JourneyLink to="/mastery/" label="Independent mastery"/><JourneyLink to="/misconceptions/" label="Learning progress"/></div></ModuleHeader>
  <div className="metric-grid"><div className="panel metric"><span>Scenarios available</span><strong>{challenges.length}</strong><small>Curated problem contexts</small></div><div className="panel metric"><span>Your attempts</span><strong>{summary.attempts}</strong><small>Graded selections + justifications</small></div><div className="panel metric"><span>Accuracy</span><strong>{summary.accuracy===null?"—":summary.accuracy+"%"}</strong><small>Both approach and reason must match</small></div></div>
  <div className="challenge-layout mt-5">
   <section className="panel"><div className="panel-heading"><span className="panel-title"><Target size={19}/> Scenario {index+1} of {challenges.length}</span><span className="difficulty" data-level={c.level}>{c.level}</span></div><div className="learn-body">
    <h2 className="module-h2">{c.title}</h2><p className="learn-muted mt-2">{c.description}</p><div className="constraint-box"><span className="field-label">CONSTRAINTS</span><strong>{c.constraints}</strong></div>
    <form onSubmit={e=>{e.preventDefault();if(!selection||!reason||submitted)return;record([challengeEvent(c,selection,reason,createSessionId("challenge"))]);setSubmitted(true);}}>
     <fieldset className="question-field" disabled={submitted}><legend className="question-legend">1. Which approach fits?</legend><div className="answer-options">{c.approaches.map(id=><label key={id} className={`answer-option ${selection===id?"answer-selected":""}`}><input name="strategy" type="radio" checked={selection===id} onChange={()=>setSelection(id)} value={id}/><span>{strategies.find(s=>s.id===id)?.label}</span></label>)}</div></fieldset>
     <fieldset className="question-field mt-5" disabled={submitted}><legend className="question-legend">2. Why does it fit?</legend><div className="answer-options">{orderedReasons.map(r=><label key={r.id} className={`answer-option ${reason===r.id?"answer-selected":""}`}><input name="reason" type="radio" value={r.id} checked={reason===r.id} onChange={()=>setReason(r.id)}/><span>{r.text}</span></label>)}</div></fieldset>
     {grade&&<div className={`learning-feedback ${grade.correct?"feedback-correct":"feedback-wrong"}`} role="status">{grade.correct?<CheckCircle2 size={21}/>:<AlertCircle size={21}/>}<div><strong>{grade.correct?"Well reasoned!":grade.strategyCorrect?"Correct strategy, but revise your reason":"Reconsider the constraints"}</strong><p>{grade.explanation}</p><ul className="accepted-list">{grade.accepted.map(a=><li key={a.strategy}><strong>{a.strategy}</strong> — {a.reason}</li>)}</ul></div></div>}
     <div className="learn-actions">{submitted?<><Button type="button" onClick={()=>choose((index+1)%challenges.length)}>Next challenge <ChevronRight size={17}/></Button><Button type="button" variant="outline" onClick={()=>choose(index)}><RotateCcw size={16}/> Retry</Button></>:<Button type="submit" disabled={!selection||!reason}>Submit reasoning</Button>}</div>
    </form>
   </div></section>
   <aside className="panel scenario-list"><div className="panel-heading"><span className="panel-title"><BrainCircuit size={18}/> Challenge library</span></div><div className="scenario-items">{challenges.map((c,i)=>{const attempts=data.events.filter(e=>e.source==="challenge"&&e.questionId===c.id);return <button className={`scenario-item ${i===index?"scenario-active":""}`} key={c.id} onClick={()=>choose(i)} aria-current={i===index?"step":undefined}><span className="scenario-number">{String(i+1).padStart(2,"0")}</span><div><strong>{c.title}</strong><small>{c.level} · {attempts.length?attempts.length+" attempt"+(attempts.length===1?"":"s"):"Not attempted"}</small></div>{attempts.at(-1)?.outcome==="correct"&&<CheckCircle2 size={15}/>}</button>;})}</div></aside>
  </div>
  <ProgressNotice/>
 </div>;
}
