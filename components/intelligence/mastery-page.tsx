"use client";
import { useState } from "react";
import { ShieldCheck, Layers, CheckCircle2, AlertCircle, Lock, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlgorithmSelect,ModuleHeader,Notice,JourneyLink,ProgressNotice } from "./shared";
import { QuestionInput,validResponse } from "./question-input";
import type { AlgorithmId } from "@/lib/algorithms/types";
import { useWorkspacePreferences,LanguageSelector } from "@/components/workspace-preferences";
import { getAlgorithm } from "@/lib/algorithms";
import { createSessionId,type Question } from "@/lib/learning/models";
import { generateAssessment,scoreAssessment,assessmentEvents } from "@/lib/learning/mastery";
import { masteryProgress } from "@/lib/learning/progress";
import { useProgress } from "./progress-provider";
const dimensionLabels={execution:"Execution reasoning",debugging:"Debugging understanding",selection:"Algorithm selection",complexity:"Complexity knowledge","edge-cases":"Edge-case reasoning"};
type Session={id:string;algorithm:AlgorithmId;questions:Question[]};
export function MasteryPage(){
 const {algorithm:id,language,setAlgorithm:setId,ready}=useWorkspacePreferences();
 const [session,setSession]=useState<Session|null>(null),[answers,setAnswers]=useState<Record<string,string>>({}),[submitted,setSubmitted]=useState(false);
 const {record,data}=useProgress();
 const progress=masteryProgress(data.events,id);
 const completed=session?session.questions.filter(q=>validResponse(q,answers[q.id]??"")).length:0;
 const report=submitted&&session?scoreAssessment(session.questions,answers):null;
 function begin(){const attempt=masteryProgress(data.events,id).sessions.length;setSession({id:createSessionId("mastery"),algorithm:id,questions:generateAssessment(id,attempt+1,language)});setAnswers({});setSubmitted(false);}
 function submit(){if(!session||submitted||completed!==session.questions.length)return;record(assessmentEvents(session.algorithm,session.id,session.questions,answers));setSubmitted(true);}
 function leave(){setSession(null);setAnswers({});setSubmitted(false);}
 return <div className="page-width learning-page">
  <ModuleHeader kicker="INDEPENDENT ASSESSMENT" title="Prove your understanding." description="Demonstrate execution reasoning, debugging, strategy selection, complexity and edge cases without guided feedback."><div className="module-links"><JourneyLink to="/misconceptions/" label="Learning evidence"/><JourneyLink to="/practice/" label="Guided challenges"/></div></ModuleHeader>
  <Notice><strong>No hints until submission.</strong><p>Five objectively scored questions per assessment. Reasoning questions use documented choices, not AI grading. A demonstrated result requires two distinct completed assessments at 80% or higher, including the latest attempt.</p></Notice>
  {!session?<section className="panel mt-5"><div className="panel-heading"><span className="panel-title"><ShieldCheck size={19}/> Assessment setup</span><span className="pill">5 questions</span></div><div className="learn-body">
    <div className="form-grid"><AlgorithmSelect value={id} onChange={setId}/><LanguageSelector/></div>
    <div className="metric-grid mt-4"><div className="panel metric"><span>Completed assessments</span><strong>{progress.sessions.length}</strong></div><div className="panel metric"><span>Passing attempts</span><strong>{progress.passing}/2+</strong></div><div className="panel metric"><span>Latest score</span><strong>{progress.latest?.accuracy===undefined||progress.latest?.accuracy===null?"—":progress.latest.accuracy+"%"}</strong></div></div>
    <div className="learning-feedback feedback-neutral"><Lock size={20}/><div><strong>{progress.demonstrated?"Repeated understanding demonstrated":"Independent evidence required"}</strong><p>{progress.demonstrated?"You passed at least two assessments and your latest attempt passed. Continue testing on varied questions.":"One correct answer or one passing assessment does not establish mastery."}</p></div></div>
    <div className="learn-actions"><Button onClick={begin} disabled={!ready}><Layers size={17}/> {progress.sessions.length?"Start a varied retake":"Begin assessment"}</Button></div>
  </div></section>:<div className="mt-5">
   <div className="panel assessment-summary"><div className="panel-heading"><span className="panel-title"><ShieldCheck size={18}/> {getAlgorithm(session.algorithm)?.name} assessment</span><span className="pill">{submitted?"Submitted":"Independent mode"}</span></div><div className="learn-body"><div className="flex justify-between items-center gap-3 flex-wrap"><strong>{submitted?"Results recorded":completed+" of "+session.questions.length+" answered"}</strong><span className="learn-muted">{submitted?"Feedback unlocked":"Answers stay hidden until you submit"}</span></div><div className="progress-track mt-3"><div style={{width:(completed/session.questions.length*100)+"%"}}/></div></div></div>
   {!submitted?<form onSubmit={e=>{e.preventDefault();submit();}} className="assessment-questions">{session.questions.map((q,i)=><section className="panel" key={q.id}><div className="panel-heading"><strong>Question {i+1}</strong><span className="pill">{dimensionLabels[q.dimension]}</span></div><div className="learn-body"><QuestionInput question={q} value={answers[q.id]??""} onChange={v=>setAnswers(old=>({...old,[q.id]:v}))}/></div></section>)}<div className="learn-actions"><Button type="submit" disabled={completed!==session.questions.length}>Submit assessment</Button><Button type="button" variant="outline" onClick={leave}>Cancel attempt</Button></div></form>:report&&<div className="assessment-questions">
    <section className="panel"><div className="panel-heading"><span className="panel-title"><CheckCircle2 size={19}/> Assessment report</span><span className="pill">{report.percent>=80?"Passing score":"Keep practicing"}</span></div><div className="learn-body">
     <div className="report-score"><strong>{report.percent}%</strong><div><h2>{report.correct} of {report.total} correct</h2><p className="learn-muted">{masteryProgress(data.events,session.algorithm).demonstrated?"Repeated independent understanding demonstrated.":"Evidence recorded. Two passing assessments are required for demonstrated mastery."}</p></div></div>
     <div className="dimension-grid">{report.dimensions.map(d=><div className="metric panel" key={d.dimension}><span>{dimensionLabels[d.dimension]}</span><strong>{d.correct}/{d.total}</strong></div>)}</div>
    </div></section>
    {report.rows.map((r,i)=><section className="panel" key={r.question.id}><div className="panel-heading"><strong>Question {i+1} · {dimensionLabels[r.question.dimension]}</strong><span className={`pill ${r.correct?"accent-pill":"error-pill"}`}>{r.correct?"Correct":"Incorrect"}</span></div><div className="learn-body"><h3 className="step-action">{r.question.prompt}</h3>{r.question.context&&<pre className="question-context">{r.question.context}</pre>}<div className={`learning-feedback ${r.correct?"feedback-correct":"feedback-wrong"}`}>{r.correct?<CheckCircle2 size={19}/>:<AlertCircle size={19}/>}<div><strong>Your answer: {r.question.options?.find(o=>o.value===r.response)?.label??r.response}</strong><p>Expected: {r.answer}. {r.explanation}</p></div></div></div></section>)}
    <div className="learn-actions"><Button onClick={begin}><RotateCcw size={17}/> Retake with varied questions</Button><JourneyLink to="/misconceptions/" label="Review misconception map"/><Button variant="outline" onClick={leave}>Choose another algorithm</Button></div>
   </div>}
  </div>}
  <ProgressNotice/>
 </div>;
}
