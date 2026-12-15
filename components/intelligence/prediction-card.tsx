"use client";
import { useState } from "react";
import { BrainCircuit,CheckCircle2,AlertCircle,SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuestionInput,validResponse } from "./question-input";
import type { Prediction } from "@/lib/learning/predictions";
import type { Grade } from "@/lib/learning/models";
export function PredictionCard({question,feedback,onAnswer,onContinue}:{question:Prediction;feedback:Grade|"skipped"|null;onAnswer:(response:string|null)=>void;onContinue:()=>void}){
 const [value,setValue]=useState("");
 return <section className="panel prediction-panel">
  <div className="panel-heading"><span className="panel-title"><BrainCircuit size={19}/> Predict before execution</span><span className="pill accent-pill">Step paused</span></div>
  <div className="learn-body">
   <p className="learn-muted mb-4">Use the current array, source line, and variable values to reason about the next step. The trace stays here until you answer or skip.</p>
   <form onSubmit={e=>{e.preventDefault();if(!feedback&&validResponse(question,value))onAnswer(value);}}>
    <QuestionInput question={question} value={value} onChange={setValue} disabled={!!feedback}/>
    {feedback?<div className={`learning-feedback ${feedback==="skipped"?"feedback-neutral":feedback.correct?"feedback-correct":"feedback-wrong"}`} role="status">
      {feedback==="skipped"?<SkipForward size={20}/>:feedback.correct?<CheckCircle2 size={20}/>:<AlertCircle size={20}/>}
      <div><strong>{feedback==="skipped"?"Skipped — not counted as correct":feedback.correct?"Correct prediction":"Not quite"}</strong><p>{feedback==="skipped"?"Continue to observe the actual transition.":`Expected answer: ${feedback.answer}. ${feedback.explanation}`}</p></div>
    </div>:null}
    <div className="learn-actions">{feedback?<Button type="button" onClick={onContinue}>Continue execution <SkipForward size={16}/></Button>:<><Button type="submit" disabled={!validResponse(question,value)}>Submit prediction</Button><Button type="button" variant="outline" onClick={()=>onAnswer(null)}>Skip question</Button></>}</div>
   </form>
  </div>
 </section>;
}
