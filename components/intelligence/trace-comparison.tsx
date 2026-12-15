"use client";
import { useMemo,useState } from "react";
import { GitCompareArrows, SkipBack, SkipForward, RotateCcw, AlertTriangle, CheckCircle2, Code2 } from "lucide-react";
import { useWorkspacePreferences } from "@/components/workspace-preferences";
import { Button } from "@/components/ui/button";
import { Visualization } from "@/components/learning/visualization";
import { firstDivergence,operations,outcome,variantCode,type Execution,type VariantId } from "@/lib/learning/variants";
import type { Language } from "@/lib/algorithms/languages";
import type { AlgorithmId,TraceStep } from "@/lib/algorithms/types";
import { displayResult } from "@/lib/algorithms/topics";
function Side({title,id,execution,index,variant,differences,language}:{title:string;id:AlgorithmId;execution:Execution;index:number;variant:VariantId;differences:ReadonlySet<string>;language:Language}){
 if(execution.status==="invalid")return <div className="panel comparison-side"><div className="panel-heading"><strong>{title}</strong><span className="pill">Invalid input</span></div><div className="learn-body"><div className="learning-feedback feedback-wrong"><AlertTriangle size={20}/><div><strong>Execution not started</strong><p>{execution.message}</p></div></div></div></div>;
 const trace=execution.trace, step=trace.steps[Math.min(index,trace.steps.length-1)];
 const result=outcome(trace),counts=operations(trace);
 return <section className="comparison-side">
  <div className="panel comparison-top"><div className="panel-heading"><strong>{title}</strong><span className={`pill ${result.kind==="error"||result.kind==="limit"?"error-pill":"accent-pill"}`}>{result.kind==="error"?"Exception":result.kind==="limit"?"Stopped":"Returned"}</span></div><div className="learn-body">
   <div className="trace-overview"><div><span>Output</span><strong>{displayResult(id,result.value)}</strong><small>{result.label}</small></div><div><span>Recorded steps</span><strong>{counts.steps}</strong><small>{counts.comparisons!==null?counts.comparisons+" comparisons":"Trace length"}{counts.swaps!==null?` · ${counts.swaps} swaps`:""}{counts.windowShifts!==null?` · ${counts.windowShifts} shifts`:""}</small></div></div>
  </div></div>
  <Visualization id={id} step={step}/>
  <div className="panel"><div className="panel-heading"><span className="panel-title"><Code2 size={16}/> Step {step.index+1} / {trace.steps.length}</span><span className="pill">{step.terminal?"Terminal":"State"}</span></div><div className="learn-body"><pre className="template-line">{variantCode(id,variant,language).find(l=>l.id===step.lineId)?.text.trim()??step.lineId}</pre><h3 className="step-action">{step.action}</h3><p className="learn-muted">{step.reasoning}</p><StateMini step={step} differences={differences}/></div></div>
 </section>;
}
function StateMini({step,differences}:{step:TraceStep;differences:ReadonlySet<string>}){return <div className="mini-state">{Object.entries(step.variables).map(([key,value])=><div key={key} className={differences.has(key)?"state-different":""}><small>{key}{differences.has(key)?" · differs":""}</small><strong>{value===null?"—":String(value)}</strong></div>)}</div>;}
export function TraceComparison({id,left,right,variant,reason}:{id:AlgorithmId;left:Execution;right:Execution;variant:VariantId;reason:string}){
 const {language}=useWorkspacePreferences();
 const divergence=useMemo(()=>left.status==="ok"&&right.status==="ok"?firstDivergence(left.trace,right.trace):null,[left,right]);
 const size=Math.max(left.status==="ok"?left.trace.steps.length:1,right.status==="ok"?right.trace.steps.length:1);
 const [index,setIndex]=useState(divergence?.index??0);
 const leftStep=left.status==="ok"?left.trace.steps[Math.min(index,left.trace.steps.length-1)]:null;
 const rightStep=right.status==="ok"?right.trace.steps[Math.min(index,right.trace.steps.length-1)]:null;
 const differences=new Set<string>();
 if(leftStep&&rightStep)for(const name of new Set([...Object.keys(leftStep.variables),...Object.keys(rightStep.variables)]))if(leftStep.variables[name]!==rightStep.variables[name])differences.add(name);
 return <section className="comparison-region">
   <div className="panel comparison-controls"><div className="panel-heading"><span className="panel-title"><GitCompareArrows size={19}/> Synchronized execution</span><span className="pill">Step {index+1} / {size}</span></div><div className="learn-body">
    <div className="learn-actions compact"><Button variant="outline" size="icon" aria-label="Restart comparison" onClick={()=>setIndex(0)}><RotateCcw size={16}/></Button><Button variant="outline" size="icon" aria-label="Previous comparison step" disabled={index===0} onClick={()=>setIndex(i=>Math.max(0,i-1))}><SkipBack size={18}/></Button><Button variant="outline" size="icon" aria-label="Next comparison step" disabled={index===size-1} onClick={()=>setIndex(i=>Math.min(size-1,i+1))}><SkipForward size={18}/></Button>{divergence&&<Button variant="secondary" onClick={()=>setIndex(divergence.index)}>Jump to divergence · {divergence.index+1}</Button>}</div>
    <input className="comparison-slider" aria-label="Comparison step" type="range" min={0} max={size-1} value={index} onChange={e=>setIndex(Number(e.target.value))} disabled={size===1}/>
    <p className="learn-muted">Steps align by recorded ordinal. Amber marks differing variable values; a finished run retains its terminal state.</p>
   </div></div>
   <div className="comparison-grid"><Side title="Reference execution" id={id} execution={left} index={index} variant="reference" differences={differences} language={language}/><Side title={variant==="reference"?"Modified input execution":"Mutated execution"} id={id} execution={right} index={index} variant={variant} differences={differences} language={language}/></div>
   <div className="panel divergence-panel"><div className="panel-heading"><span className="panel-title">{divergence?<GitCompareArrows size={19}/>:<CheckCircle2 size={18}/>} First meaningful divergence</span>{divergence&&<span className="pill">Step {divergence.index+1}</span>}</div><div className="learn-body">
    <h3 className="step-action">{divergence?divergence.reason:left.status==="invalid"||right.status==="invalid"?"Cannot align invalid execution":"No state divergence in the recorded traces"}</h3><p className="learn-muted">{reason}</p>
    {divergence&&<p className="learn-muted mt-2">Reference line: <code>{divergence.reference.lineId}</code> · Modified line: <code>{divergence.modified.lineId}</code></p>}
   </div></div>
 </section>;
}
