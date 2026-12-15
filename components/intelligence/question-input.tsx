"use client";
import { useId } from "react";
import type { Question } from "@/lib/learning/models";
export function QuestionInput({question,value,onChange,disabled=false}:{question:Question;value:string;onChange:(s:string)=>void;disabled?:boolean}){
  const id=useId();
  return <fieldset className="question-field" disabled={disabled}>
    <legend className="question-legend">{question.prompt}</legend>
    {question.context&&<pre className="question-context">{question.context}</pre>}
    {question.kind==="number"?<><label htmlFor={id} className="field-label">Your answer (whole number)</label><input id={id} className="learn-input numeric-input" type="text" inputMode="numeric" value={value} onChange={e=>onChange(e.target.value)} placeholder="Enter an integer"/></>:<div className="answer-options">{question.options?.map((option,i)=><label className={"answer-option"+(value===option.value?" answer-selected":"")} key={option.value}><input type="radio" name={id} value={option.value} checked={value===option.value} onChange={()=>onChange(option.value)}/><span className="option-letter">{String.fromCharCode(65+i)}</span><span>{option.label}</span></label>)}</div>}
  </fieldset>;
}
export function validResponse(q:Question,value:string){return q.kind==="choice"?q.options?.some(o=>o.value===value)??false:/^[+-]?\d+$/.test(value.trim())&&Number.isSafeInteger(Number(value));}
