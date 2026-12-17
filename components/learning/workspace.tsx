"use client";
import Link from "next/link";
import { useEffect,useMemo,useReducer,useState,type CSSProperties } from "react";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Lightbulb, Terminal, CheckCircle2, AlertCircle, Braces, SlidersHorizontal, Clock3, Layers, Info, ChevronDown, BookOpen, ListChecks, CircleCheck } from "lucide-react";
import { useWorkspacePreferences } from "@/components/workspace-preferences";
import { displayInput,displayResult,inputLabel,topicFor } from "@/lib/algorithms/topics";
import { problemInfo } from "@/lib/algorithms/problem-info";
import { useRouter } from "next/navigation";
import {approachesFor} from "@/lib/algorithms/approaches";
import type {Approach} from "@/lib/algorithms/approaches/kit";
import {TopicPrimer,LessonFooter} from "./path-guide";
import {ApproachPicker} from "./approach-picker";
import {LayoutTools,usePlayerLayout} from "./player-layout";
import { getAlgorithm } from "@/lib/algorithms";
import { parseLessonInput,formatLessonInput } from "@/lib/algorithms/foundations";
import { parseParameter } from "@/lib/algorithms/trace";
import { createPlayback,playbackReducer } from "@/lib/playback";
import type { Preset, TraceStep } from "@/lib/algorithms/types";
import { Button } from "@/components/ui/button";
import { CodePanel } from "./code-panel";
import { WorkingPanel } from "./working-panel";
import { Visualization } from "./visualization";
import { PredictionCard } from "@/components/intelligence/prediction-card";
import { useProgress } from "@/components/intelligence/progress-provider";
import { generatePredictions,pendingPrediction } from "@/lib/learning/predictions";
import { createSessionId,gradeQuestion,questionEvent,type Grade } from "@/lib/learning/models";
import { summarize } from "@/lib/learning/progress";
export function AlgorithmWorkspace({id}:{id:string}){
  const algorithm=getAlgorithm(id)!;
  const {ready,setAlgorithm,language}=useWorkspacePreferences();
  useEffect(()=>{if(ready)setAlgorithm(algorithm.id);},[algorithm.id,ready,setAlgorithm]);
  const topic=topicFor(id),problem=problemInfo(algorithm.id);
  const methods=useMemo(()=>approachesFor(algorithm.id),[algorithm.id]);
  const [methodKey,setMethodKey]=useState("reference");
  const method=methods.find(m=>m.key===methodKey)!;
  const {player,layout,expanded,choose,button,toggle,focusPlayback,paused}=usePlayerLayout();
  const router=useRouter();
  const initial=algorithm.presets[0];
  const [raw,setRaw]=useState(formatLessonInput(id,initial.array)),[parameter,setParameter]=useState(String(initial.parameter??""));
  const [trace,setTrace]=useState(()=>algorithm.run(initial.array,initial.parameter));
  const [playback,dispatch]=useReducer(playbackReducer,trace.steps.length,createPlayback);
  const [error,setError]=useState(""),[dirty,setDirty]=useState(false);
  useEffect(()=>{paused.current=()=>dispatch({type:"pause"});},[paused]);
  const step=trace.steps[playback.index]??trace.steps[0],last=trace.steps.length-1;
  const [manualWrite,setManualWrite]=useState(false);
  const source=useMemo(()=>method.source(language),[method,language]);
  const line=source.findIndex(row=>row.id===step.lineId)+1;
  const duration=step.work ? (step.work.decision ? 2900 : 2400) : 950;
  const inkTime=Math.min(duration*.48,1250)/playback.speed;
  function nextStep(){setManualWrite(true);dispatch({type:"next"});}
  const [predictionMode,setPredictionMode]=useState(false);
  const [session,setSession]=useState(()=>createSessionId("prediction"));
  const [resolved,setResolved]=useState<Set<string>>(()=>new Set());
  const [feedback,setFeedback]=useState<Grade|"skipped"|null>(null);
  const {record,data}=useProgress();
  const predictions=useMemo(()=>generatePredictions(trace),[trace]);
  const currentQuestion=predictionMode&&!dirty?predictions.find(q=>q.at===step.index):undefined;
  const pending=predictionMode&&!dirty?pendingPrediction(predictions,step.index,resolved):undefined;
  const visibleQuestion=pending??(feedback?currentQuestion:undefined);
  const [collapsedQuestion,setCollapsedQuestion]=useState<string>();
  const hideQuestion=visibleQuestion&&visibleQuestion.id===collapsedQuestion;
  const blocked=!!visibleQuestion||dirty;
  const sessionResults=summarize(data.events.filter(e=>e.sessionId===session));
  function resetPrediction(){setCollapsedQuestion(undefined);setResolved(new Set());setFeedback(null);setSession(createSessionId("prediction"));}
  function restart(){setManualWrite(false);dispatch({type:"restart"});resetPrediction();}
  function togglePrediction(){restart();setPredictionMode(v=>!v);}
  function answerPrediction(response:string|null){
    if(!pending||dirty)return;
    record([questionEvent(pending,response,session,"prediction",algorithm.id)]);
    setResolved(old=>new Set([...old,pending.id]));
    setFeedback(response===null?"skipped":gradeQuestion(pending,response));
    dispatch({type:"pause"});
  }
  useEffect(()=>{
    if(!playback.playing)return;
    if(blocked){dispatch({type:"pause"});return;}
    const timer=setTimeout(()=>{
      // The reducer stops on the last step. Still write out its return value.
      if(playback.index+1===last)setManualWrite(true);
      dispatch({type:"tick"});
    },duration/playback.speed);
    return()=>clearTimeout(timer);
  },[playback.playing,playback.speed,playback.index,last,blocked,duration]);
  function run(arrayText:string,paramText:string,selected:Approach=method){
    setManualWrite(false);
    dispatch({type:"pause"});
    try{
      const parsed=parseLessonInput(id,arrayText);
      const p=algorithm.parameterLabel?parseParameter(paramText,algorithm.parameterLabel):undefined;
      const next=selected.run(parsed,p);
      setMethodKey(selected.key);
      setTrace(next);
      resetPrediction();
      dispatch({type:"reset",length:next.steps.length});
      setError("");
      setDirty(false);
    }catch(e){setError(e instanceof Error?e.message:"Check the input and try again.");setDirty(true);requestAnimationFrame(()=>document.getElementById("input-error")?.scrollIntoView({block:"center"}));}
  }
  function changeMethod(selected:Approach){
    if(method.key===selected.key)return;
    run(raw,parameter,selected);
  }
  function play(){
    setManualWrite(false);
    if(playback.playing){dispatch({type:"pause"});return;}
    focusPlayback();
    if(step.terminal&&predictionMode)restart();
    dispatch({type:"play"});
  }
  function preset(p:Preset){const a=formatLessonInput(id,p.array),v=String(p.parameter??"");setRaw(a);setParameter(v);run(a,v);}
  const updateDraft=(setter:(s:string)=>void,value:string)=>{setter(value);setDirty(true);setError("");dispatch({type:"pause"});};
  return <div className="workspace page-width">
    <nav className="problem-nav" aria-label="Topic navigation">
      <div><Link href="/algorithms/">All topics</Link><span>/</span><strong>{topic.name}</strong></div>
      <label className="model-picker">
        <span>Problem {topic.models.findIndex(m=>m===id)+1} of {topic.models.length}</span><ChevronDown size={15}/>
        <select aria-label={"Choose a problem in "+topic.name} value={id} onChange={e=>router.push("/algorithms/"+e.target.value+"/")}>
          {topic.models.map((m,i)=><option key={m} value={m}>{i+1}. {problemInfo(m).name}</option>)}
        </select>
      </label>
    </nav>
    <div className="problem-title">
     <div><h1>{problem.name}</h1><span className="difficulty" data-level={algorithm.difficulty}>{algorithm.difficulty}</span></div>
     <div className="workspace-complexity"><Button asChild size="sm"><Link href={"/problems/"+id+"/"}><Braces size={16}/> Practice</Link></Button><span><Clock3 size={14}/> Time <strong>{method.time}</strong></span><span><Layers size={14}/> Space <strong>{method.space}</strong></span></div>
    </div>
    <TopicPrimer topic={topic} first={topic.models[0]===id}/>
    <section className="panel problem-brief" aria-label="Problem overview">
      <div className="problem-summary">
        <div><h2 className="panel-title"><BookOpen size={17}/> Problem description</h2><p>{problem.description}</p></div>
        <div><h2 className="panel-title"><ListChecks size={18}/> Constraints</h2><ul>{problem.constraints.map(c=><li key={c}>{c}</li>)}</ul></div>
      </div>
      <div className="worked-example">
        <div className="example-entry">
          <div className="preset-row"><h2 className="panel-title"><SlidersHorizontal size={16}/> Input</h2>{algorithm.presets.map(p=><button key={p.label} type="button" className="preset" aria-pressed={!dirty&&raw===formatLessonInput(id,p.array)&&parameter===String(p.parameter??"")} onClick={()=>preset(p)}>{p.label}</button>)}</div>
          <form className="input-form" onSubmit={e=>{e.preventDefault();run(raw,parameter);}}>
            <div className="input-array"><label htmlFor="array-input">{inputLabel(id)}</label><input id="array-input" maxLength={512} value={raw} onChange={e=>updateDraft(setRaw,e.target.value)} placeholder={algorithm.inputKind==="text"?"Empty string":"Enter values"} aria-invalid={!!error} aria-describedby={error?"input-error":undefined}/></div>
            {algorithm.parameterLabel&&<div className="input-parameter"><label htmlFor="parameter-input">{algorithm.parameterLabel}</label><input id="parameter-input" maxLength={13} inputMode="numeric" value={parameter} onChange={e=>updateDraft(setParameter,e.target.value)} aria-invalid={!!error} aria-describedby={error?"input-error":undefined}/></div>}
            <Button variant="outline" type="submit" className="run-button">Run trace</Button>
          </form>
          {error&&<div className="input-message error-message" role="alert" id="input-error"><AlertCircle size={17}/><span>{error} Playback is paused on your last valid input.</span></div>}
        </div>
        <div className="expected" aria-live="polite">
          <h2 className="panel-title"><CircleCheck size={17}/> Expected output</h2>
          {dirty?<p>{error?"Correct the input to calculate the expected output.":"Select Run trace to update the output and restart playback."}</p>:<>
            <output htmlFor="array-input">{displayResult(id,trace.steps[last].result!.value)}</output>
            <p>{problem.returns}</p>
          </>}
        </div>
      </div>
    </section>
    <ApproachPicker methods={methods} active={method} onChange={changeMethod}/>
    <div className="trace-options">
      <span className="panel-title"><Terminal size={17}/> Code &amp; execution</span>
      <label className="mode-toggle" title="Start a new run and pause at key decisions to predict the next step."><span>Prediction mode</span><input type="checkbox" role="switch" aria-label="Prediction mode" checked={predictionMode} disabled={dirty} onChange={togglePrediction}/><span className="switch-track"/></label>
    </div>
    {predictionMode&&<div className="prediction-summary" aria-label="Session prediction summary"><span>Session <strong>{resolved.size}/{predictions.length}</strong> questions</span><span><strong>{sessionResults.correct}</strong> correct · {sessionResults.incorrect} incorrect · {sessionResults.skipped} skipped</span><span>{sessionResults.accuracy===null?"No scored answers":sessionResults.accuracy+"% accuracy"}</span></div>}
    <div className="execution-area">
      <div ref={player} className="trace-studio" data-layout={layout}
        data-guided={!!step.work} data-writing={!blocked&&(manualWrite||playback.playing)}
        style={{"--ink-time":inkTime+"ms"} as CSSProperties} data-expanded={expanded} role={expanded?"dialog":"region"} aria-modal={expanded||undefined} aria-label={problem.name+" playback"}>
      <LayoutTools layout={layout} choose={choose} button={button} expanded={expanded} toggle={toggle} title={method.title}/>
      <section className="panel playback-panel" aria-label="Execution playback">
        <div className="playback-top"><span className="small-count" aria-label={"Step "+(step.index+1)+" of "+trace.steps.length}>{step.index+1}<span>/{trace.steps.length}</span></span><span className="step-status"><span className={`release-dot ${step.terminal?"completed-dot":""}`}/>{dirty?"Input pending":step.terminal?"Completed":playback.playing?"Playing":"Paused"}<span className="text-muted-foreground font-normal"> · Step <strong className="text-foreground">{step.index+1}</strong> / {trace.steps.length}</span></span>
        <div className="playback-buttons">
          <Button variant="outline" size="icon" aria-label="Restart" title="Restart" onClick={restart} disabled={dirty}><RotateCcw size={17}/></Button>
          <Button variant="outline" size="icon" aria-label="Previous step" title="Previous step" disabled={dirty||step.index===0||!!feedback} onClick={()=>{setManualWrite(false);dispatch({type:"previous"});}}><SkipBack size={18}/></Button>
          <Button className="play-main" disabled={last===0||blocked} onClick={play}>{playback.playing?<><Pause size={18} fill="currentColor"/> Pause</>:<><Play size={18} fill="currentColor"/> {step.terminal?"Replay":"Play"}</>}</Button>
          <Button variant="outline" size="icon" aria-label="Next step" title="Next step" disabled={step.index===last||blocked} onClick={nextStep}><SkipForward size={18}/></Button>
        </div>
        <div className="flex items-center gap-2"><label htmlFor="speed-select" className="text-sm text-muted-foreground">Speed</label><select aria-label="Speed" id="speed-select" className="speed-select" value={playback.speed} onChange={e=>dispatch({type:"speed",speed:Number(e.target.value)})}>{[0.5,1,1.5,2,3].map(v=><option key={v} value={v}>{v}×</option>)}</select></div></div>
        <div className="timeline"><input aria-label="Execution step" type="range" min="0" max={last} value={step.index} onChange={e=>{setManualWrite(false);dispatch({type:"seek",index:Number(e.target.value)});}} disabled={dirty||last===0||predictionMode}/></div>
        <span className="trace-input">Input · {displayInput(id,trace.input.array)}{trace.input.parameter!==undefined?" · "+algorithm.parameterLabel+" "+trace.input.parameter:""}</span>
      </section>
      {visibleQuestion&&<div className="studio-question" data-collapsed={!!hideQuestion}>
       <button type="button" className="question-toggle" aria-expanded={!hideQuestion} onClick={()=>setCollapsedQuestion(hideQuestion?undefined:visibleQuestion.id)}>{hideQuestion?"Show prediction":"Inspect state"}</button>
       <div hidden={!!hideQuestion}><PredictionCard key={visibleQuestion.id} question={visibleQuestion} feedback={feedback} onAnswer={answerPrediction} onContinue={()=>{setFeedback(null);nextStep();}}/></div>
      </div>}
      <div className="trace-deck">
       <CodePanel key={method.key} algorithm={algorithm} step={step} solution={method}/>
       {step.work?<WorkingPanel work={step.work} step={step} trace={trace} line={line} language={language}/>:
        <Visualization id={algorithm.id} step={step} previous={trace.steps[step.index-1]}/>}
       <StatePanel step={step} previous={trace.steps[step.index-1]}/>
       <section id="explanation" className="panel explanation-panel" aria-label="Step explanation">
        <div className="panel-heading"><span className="panel-title"><Lightbulb size={17}/> Step explanation</span><span className="pill">Step {step.index+1}</span></div>
        <div className="explanation-body" key={step.index}>
         {step.result?<div className="result-banner" role="status"><CheckCircle2 size={18}/><div>
          <strong>{step.result.label} · {displayResult(id,step.result.value)}</strong>
          <p>{step.result.detail}</p></div></div>:<>
          <h2>{step.action}</h2><p className="reasoning">{step.reasoning}</p>
         </>}
        </div>
       </section>
      </div>
      </div>
    <div className="explanation-grid concept-only">
      <section className="panel concept-panel"><div className="panel-heading"><span className="panel-title"><Braces size={18}/> Concept lens</span></div><div className="concept-body"><div className="concept-label"><Lightbulb size={16}/> INVARIANT</div><p>{step.invariant??method.idea}</p><hr/><div className="concept-label"><Clock3 size={16}/> COMPLEXITY</div><div className="flex gap-2 mt-2 flex-wrap"><span className="pill">Time · {method.time}</span><span className="pill">Space · {method.space}</span></div><p className="mt-3">{method.timeWhy} {method.spaceWhy}</p><div className="trace-note"><Info size={15}/><span>Complexity measures the algorithm itself. The visualizer stores separate snapshots for playback.</span></div></div></section>
    </div>
    </div>
    <LessonFooter id={algorithm.id}/>
    <nav className="sibling-problems" aria-label={"Problems in "+topic.name}>
      <h2>More in {topic.name}</h2>
      <div>{topic.models.map((m,i)=><Link aria-current={m===id?"page":undefined} href={"/algorithms/"+m+"/"} key={m}><span className="problem-number">{i+1}</span>{problemInfo(m).name}</Link>)}</div>
    </nav>
    <div className="journey-links"><strong>Continue the learning journey</strong>
    {method.key!=="reference"&&<p className="text-sm text-muted-foreground">The labs and assessment use the original lesson approach, {methods.find(m=>m.key==="reference")!.title}.</p>}<div><Button asChild><Link href={"/problems/"+id+"/"}>Practice this problem</Link></Button><Button asChild variant="outline"><Link href="/playground/">Playground</Link></Button><Button asChild variant="outline"><Link href="/what-if/">What-If Lab</Link></Button><Button asChild variant="outline"><Link href="/debug/">Debug a mutation</Link></Button><Button asChild variant="outline"><Link href="/practice/">Selection challenges</Link></Button><Button asChild variant="outline"><Link href="/mastery/">Mastery assessment</Link></Button><Button asChild variant="ghost"><Link href="/misconceptions/">View progress</Link></Button></div></div>
    <div className="workspace-footer"><Terminal size={16}/> Deterministic TypeScript trace · Source examples are read-only references · Rules-based learning feedback</div>
  </div>;
}
function StatePanel({step,previous}:{step:TraceStep;previous?:TraceStep}){
  return <section className="panel state-panel" aria-label="Current state"><div className="panel-heading"><span className="panel-title"><Braces size={18}/> Current state</span><span className="text-xs text-muted-foreground">Variables &amp; counters</span></div><div className="state-grid">{Object.entries(step.variables).map(([key,value])=><div className="state-cell" key={key}><span>{key}</span><strong key={String(value)} className={value===null?"unset":previous&&previous.variables[key]!==value?"state-update":""}>{value===null?"—":String(value)}</strong></div>)}</div></section>;
}
