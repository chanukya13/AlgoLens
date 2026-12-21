"use client";
import { BRAND_NAME } from "@/lib/brand";
import { useRef,useState } from "react";
import { ExperimentEditor } from "./experiment-editor";
import { CustomComparison } from "./custom-comparison";
import { makeCase,type Case } from "@/lib/coding/cases";
import { labCode,guidedVariant } from "@/lib/learning/experiment";
import { Bug, Search, AlertCircle, CheckCircle2, Play, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspacePreferences,LanguageSelector } from "@/components/workspace-preferences";
import { sourceCode,languageInfo } from "@/lib/algorithms/languages";
import { getExercise } from "@/lib/algorithms/exercises";
import { inputLabel } from "@/lib/algorithms/topics";
import { getAlgorithm } from "@/lib/algorithms";
import { foundationLesson,formatLessonInput,parseLessonInput } from "@/lib/algorithms/foundations";
import { parseParameter } from "@/lib/algorithms/trace";
import type { AlgorithmId } from "@/lib/algorithms/types";
import { variantsFor,getVariant,variantCode,execute,findCounterexample,checkCase,minimizeCase,outputMatches,type VariantId,type Input,type Execution,type Counterexample } from "@/lib/learning/variants";
import { createSessionId,makeEvent,gradeQuestion,questionEvent,type Grade,type ConceptId } from "@/lib/learning/models";
import { AlgorithmSelect,ModuleHeader,Notice,JourneyLink,ProgressNotice } from "./shared";
import { useProgress } from "./progress-provider";
import { TraceComparison } from "./trace-comparison";
import { QuestionInput,validResponse } from "./question-input";
interface Draft {array:string;parameter:string}
interface Run {left:Execution;right:Execution;variant:VariantId;reason:string;headline:string;kind:"found"|"match"|"experiment"|"invalid"|"inconclusive";checked?:number;failure?:Counterexample;id:string}
const draft=(input:Input,id:AlgorithmId):Draft=>({array:formatLessonInput(id,input.array),parameter:input.parameter===undefined?"":String(input.parameter)});
const examples:Partial<Record<AlgorithmId,Input>>={"binary-search":{array:[1,3],parameter:3},"bubble-sort":{array:[4,2,3,1]},"sliding-window":{array:[2,1,5,1,3,2],parameter:3}};
const alternate:Partial<Record<AlgorithmId,Input>>={"binary-search":{array:[3,1],parameter:3},"bubble-sort":{array:[1,2,3,4]},"sliding-window":{array:[2,1,5,1,3,2],parameter:2}};
const example=(id:AlgorithmId,other=false):Input=>(other?alternate[id]:examples[id])??getAlgorithm(id)!.presets[other?1:0];
function DraftInput({label,value,onChange,parameterLabel,id}:{label:string;value:Draft;onChange:(draft:Draft)=>void;parameterLabel?:string;id:AlgorithmId}){
 return <div className="draft-block"><h3>{label}</h3><label className="field-block"><span className="field-label">{label} {inputLabel(id).toLowerCase()}</span><input className="learn-input mono" value={value.array} maxLength={512} onChange={e=>onChange({...value,array:e.target.value})}/></label>{parameterLabel&&<label className="field-block"><span className="field-label">{label} {parameterLabel.toLowerCase()}</span><input className="learn-input mono" inputMode="numeric" value={value.parameter} maxLength={13} onChange={e=>onChange({...value,parameter:e.target.value})}/></label>}</div>;
}
function parseDraft(d:Draft,id:AlgorithmId):Input{
 const a=getAlgorithm(id)!;return {array:parseLessonInput(id,d.array),parameter:a.parameterLabel?parseParameter(d.parameter,a.parameterLabel):undefined};
}
export function ComparisonLab({mode}:{mode:"debug"|"experiment"}){
 const {algorithm,language,ready}=useWorkspacePreferences();
 // Per-language drafts only live for this visit, outside the progress store.
 const [drafts,setDrafts]=useState<Record<string,string>>({});
 const key=mode+":"+algorithm+":"+language;
 return <Lab key={key} mode={mode} initialId={algorithm} ready={ready}
   saved={drafts[key]} save={text=>setDrafts(prev=>({...prev,[key]:text}))}/>;
}
function Lab({mode,initialId,ready,saved,save}:{
 mode:"debug"|"experiment";initialId:AlgorithmId;ready:boolean;saved?:string;save:(text:string)=>void;
}){
 const debug=mode==="debug";
 const {language,setAlgorithm}=useWorkspacePreferences();
 const id=initialId;
 const [choice,setChoice]=useState<VariantId|"custom">(saved!==undefined?"custom":variantsFor(id)[0].id);
 const original=labCode(id,language);
 const edited=choice==="custom"?saved??original:labCode(id,language,choice);
 const guided=choice==="custom"?guidedVariant(id,language,edited):choice;
 const variant=guided??"reference";
 const [custom,setCustom]=useState<{id:string;left:Case;right:Case}|null>(null);
 const results=useRef<HTMLDivElement>(null);
 const [leftDraft,setLeftDraft]=useState(draft(example(id),id));
 const [rightDraft,setRightDraft]=useState(draft(example(id),id));
 const [run,setRun]=useState<Run|null>(null),[error,setError]=useState("");
 const [diagnosis,setDiagnosis]=useState(""),[grade,setGrade]=useState<Grade|null>(null);
 const {record}=useProgress();
 const algorithm=getAlgorithm(id)!,mutation=getVariant(variant);
 const lines=sourceCode(id,language);
 const mutationLine=mutation?variantCode(id,variant,language).find(l=>l.id===mutation.lineId):undefined;
 function reset(next:AlgorithmId=id){
  setAlgorithm(next);
  setChoice(variantsFor(next)[0].id);
  setLeftDraft(draft(example(next),next));setRightDraft(draft(example(next),next));clearRun();
 }
 function clearRun(){setRun(null);setCustom(null);setGrade(null);setDiagnosis("");setError("");}
 function showResults(){
  if(!debug)requestAnimationFrame(()=>results.current?.scrollIntoView({block:"start"}));
 }
 function observe(sessionId:string,headline:string,change:VariantId){
  const concepts:readonly ConceptId[]=getVariant(change)?.concepts??(id==="binary-search"?["search-invariants"]:id==="bubble-sort"?["sorting-logic"]:id==="sliding-window"?["window-updates"]:[(foundationLesson(id)?.concept??getExercise(id)!.spec.concept) as ConceptId]);
  record([makeEvent({sessionId,questionId:"execution-observation",algorithm:id,source:debug?"debug":"experiment",outcome:"observed",concepts,detail:headline})]);
 }
 function recordObservation(r:Run){
  if(r.kind!=="invalid"&&r.kind!=="inconclusive")observe(r.id,r.headline,r.variant);
 }
 function presentFailure(failure:Counterexample,checked?:number){
  const r:Run={id:createSessionId("debug"),left:{status:"ok",trace:failure.reference},right:{status:"ok",trace:failure.modified},variant,reason:mutation?.explanation??"The outputs differ.",headline:failure.kind==="nontermination"?"Counterexample: nontermination detected":failure.kind==="exception"?"Counterexample: exception detected":"Counterexample: incorrect output",kind:"found",checked,failure};
  setLeftDraft(draft(failure.input,id));setRightDraft(draft(failure.input,id));setRun(r);recordObservation(r);setGrade(null);setDiagnosis("");
 }
 function search(){
  setError("");setGrade(null);setDiagnosis("");
  const result=findCounterexample(id,variant);
  if(result.failure)presentFailure(result.failure,result.checked);
  else setRun({id:createSessionId("debug"),left:{status:"invalid",message:"No failing trace was found."},right:{status:"invalid",message:"No failing trace was found."},variant,reason:"The search covered a limited set of small inputs. Larger inputs may expose a difference.",headline:"Search inconclusive — no counterexample found",kind:"inconclusive",checked:result.checked});
 }
 function compare(){
  clearRun();
  try{
   const input=parseDraft(leftDraft,id),modified=debug?input:parseDraft(rightDraft,id);
   if(!debug&&guided===null){
    if(!edited.trim())throw Error("Enter a function or restore the original code.");
    setCustom({id:createSessionId("experiment"),left:makeCase(id,input,"Original"),right:makeCase(id,modified,"Modified")});
    showResults();
    return;
   }
   const left=execute(id,input),right=execute(id,modified,variant);
   const same=JSON.stringify(input)===JSON.stringify(modified);
   if(debug&&left.status==="ok"&&right.status==="ok"){
    const failure=checkCase(id,variant,input);
    if(failure){presentFailure(failure);return;}
   }
   const invalid=left.status==="invalid"||right.status==="invalid";
   const matches=left.status==="ok"&&right.status==="ok"&&same&&outputMatches(left.trace,right.trace);
   const r:Run={id:createSessionId(debug?"debug":"experiment"),left,right,variant,kind:invalid?"invalid":debug?"match":"experiment",headline:invalid?"Precondition or input validation failed":debug?"No failure on this input":same?(matches?"Both runs return equivalent results":"The runs do not return equivalent results"):"Compare behavior on different inputs",reason:invalid?"Invalid inputs are not executed. Check each run for its precondition or validation error.":mutation?mutation.explanation:!same?"Different data or parameters change the decisions, work, and results. The reference algorithm is unchanged.":"Identical code and input yield identical deterministic traces."};
   setRun(r);recordObservation(r);showResults();
  }catch(e){setError(e instanceof Error?e.message:"Check the inputs.");setRun(null);}
 }
 const diagnosisQuestion=run?.kind==="found"?getVariant(run.variant)?.diagnosis:undefined;
 // Move the correct option away from a fixed position without changing its stable value.
 const displayedDiagnosis=diagnosisQuestion?{...diagnosisQuestion,options:diagnosisQuestion.options?[...diagnosisQuestion.options.slice(1),diagnosisQuestion.options[0]]:undefined}:undefined;
 return <div className={"page-width learning-page"+(debug?"":" experiment-page")}>
  <ModuleHeader kicker={debug?"DEBUGGING STUDIO":"EXPERIMENTATION LAB"} title={debug?"Break the algorithm. Find out why.":"What-If Lab"} description={debug?"Select a supported code mutation. "+BRAND_NAME+" compares the two runs and looks for an input that shows where the rule breaks.":"Edit the function on the right, then compare both results. Keep the function name and parameters so the same inputs work."}><div className="module-links"><JourneyLink to="/algorithms/" label="Back to Learn"/><JourneyLink to={debug?"/practice/":"/debug/"} label={debug?"Selection challenges":"Counterexample debugger"}/></div></ModuleHeader>
  {debug&&<Notice><strong>Guided mutations</strong><p>This debugger checks predefined changes against small inputs. Open What-If Lab to edit the full function.</p></Notice>}
  <section className="panel lab-config mt-5">
   {debug&&<div className="panel-heading"><span className="panel-title"><Bug size={19}/> Configure mutation</span><Button variant="ghost" size="sm" onClick={()=>reset()}>Reset</Button></div>}
   <div className="learn-body">
   <div className="form-grid lab-selectors">
    <AlgorithmSelect value={id} onChange={reset}/>
    <LanguageSelector/>
    <label className="field-block"><span className="field-label">{debug?"Supported mutation":"Starting code"}</span>
     <select className="learn-input" value={choice} onChange={e=>{setChoice(e.target.value as VariantId|"custom");clearRun();}}>
      <option value="reference">Original code</option>
      {variantsFor(id).map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
      {!debug&&saved!==undefined&&<option value="custom">My edits</option>}
     </select>
    </label>
   </div>
   {debug?<div className="code-change"><div><span className="field-label"><Code2 size={14}/> Reference · {languageInfo(language).label}</span><pre>{lines.find(l=>l.id===(mutation?.lineId??lines[1].id))?.text.trim()}</pre></div><div><span className="field-label"><Code2 size={14}/> Modified line</span><pre className={mutation?"changed-line":""}>{mutationLine?.text.trim()??"No code mutation"}</pre></div></div>:
     <ExperimentEditor original={original} modified={edited} language={language}
       restore={()=>{setChoice("reference");clearRun();}}
       edit={text=>{save(text);setChoice("custom");clearRun();}}/>}
   <div className="learn-actions lab-examples">
    <Button variant="outline" size="sm" onClick={()=>{setLeftDraft(draft(example(id),id));setRightDraft(draft(example(id),id));clearRun();}}>Load example</Button>
    {!debug&&<Button variant="outline" size="sm" onClick={()=>{setChoice("reference");setLeftDraft(draft(example(id),id));setRightDraft(draft(example(id,true),id));clearRun();}}>{id==="binary-search"?"Sorted vs unsorted":id==="bubble-sort"?"Unsorted vs sorted":id==="sliding-window"?"Compare k values":"Compare two examples"}</Button>}
    {!debug&&<Button size="sm" variant="ghost" disabled={leftDraft.array===rightDraft.array&&leftDraft.parameter===rightDraft.parameter} onClick={()=>{setRightDraft(leftDraft);clearRun();}}>Use same input</Button>}
   </div>
   <div className={debug?"mt-4":"form-grid mt-4 lab-inputs"}>
    <DraftInput label={debug?"Test input":"Original"} value={leftDraft} onChange={v=>{
      if(!debug&&leftDraft.array===rightDraft.array&&leftDraft.parameter===rightDraft.parameter)setRightDraft(v);
      setLeftDraft(v);clearRun();
    }} parameterLabel={algorithm.parameterLabel} id={id}/>
    {!debug&&<DraftInput label="Modified" value={rightDraft} onChange={v=>{setRightDraft(v);clearRun();}} parameterLabel={algorithm.parameterLabel} id={id}/>}
   </div>
   {error&&<div className="learning-feedback feedback-wrong" role="alert"><AlertCircle size={18}/>{error}</div>}
   <div className="learn-actions">{debug&&<Button onClick={search} disabled={!ready}><Search size={18}/> Find counterexample</Button>}<Button variant={debug?"outline":"default"} onClick={compare} disabled={!ready}><Play size={16}/>{debug?"Test this input":"Compare executions"}</Button>
     {!debug&&<Button variant="ghost" size="sm" onClick={()=>reset()}>Reset</Button>}
     {!debug&&<span className="learn-muted">{guided===null?"Custom edit · Runs in your browser. The first run downloads the language runtime.":"Guided example · Edit any line to try your own version."}</span>}</div>
  </div></section>
  <div ref={results} className="lab-results">
  {custom?<CustomComparison key={custom.id} id={id} language={language} original={original} modified={edited}
    left={custom.left} right={custom.right} onObservation={heading=>observe(custom.id,heading,"reference")}/>:
  run?<div className="mt-5">
   <div className={`run-result ${run.kind==="found"||run.kind==="invalid"||run.headline==="The runs do not return equivalent results"?"run-warning":""}`} role="status"><div><strong>{run.headline}</strong><p>{run.checked!==undefined?`${run.checked} bounded candidate inputs checked. `:""}{run.failure?`Failing input: ${formatLessonInput(id,run.failure.input.array)}${run.failure.input.parameter!==undefined?" · "+algorithm.parameterLabel+": "+run.failure.input.parameter:""}. `:""}{run.kind==="match"?"Passing this example does not establish correctness.":run.reason}</p></div>{run.failure&&<Button variant="outline" size="sm" onClick={()=>presentFailure(minimizeCase(id,variant,run.failure!))}>Minimize input</Button>}</div>
   {run.kind!=="inconclusive"&&<TraceComparison key={run.id} id={id} left={run.left} right={run.right} variant={run.variant} reason={run.reason}/>}
   {displayedDiagnosis&&<section className="panel mt-5"><div className="panel-heading"><span className="panel-title"><Bug size={19}/> Diagnose the invariant</span><span className="pill">Scored practice</span></div><div className="learn-body"><QuestionInput question={displayedDiagnosis} value={diagnosis} onChange={setDiagnosis} disabled={!!grade}/>{grade&&<div className={`learning-feedback ${grade.correct?"feedback-correct":"feedback-wrong"}`} role="status"><CheckCircle2 size={19}/><div><strong>{grade.correct?"Correct diagnosis":"Review this invariant"}</strong><p>{grade.explanation}</p></div></div>}<div className="learn-actions"><Button disabled={!!grade||!validResponse(displayedDiagnosis,diagnosis)} onClick={()=>{setGrade(gradeQuestion(displayedDiagnosis,diagnosis));record([questionEvent(displayedDiagnosis,diagnosis,run.id,"debug",id)]);}}>Submit diagnosis</Button><JourneyLink to="/misconceptions/" label="View learning progress"/></div></div></section>}
  </div>:debug?<div className="panel module-empty"><span className="empty-icon"><Search size={29}/></span><h2>Discover a real counterexample</h2><p>Search short arrays and edge cases, or test your own input. The first validated failure appears with both execution traces.</p></div>:null}
  </div>
  <ProgressNotice/>
 </div>;
}
