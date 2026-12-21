"use client";
import {useEffect,useRef,useState,useReducer} from "react";
import {AlertTriangle,FlaskConical,Pause,Play,RotateCcw,SkipBack,SkipForward,Square} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useReadAloud,VoiceButton} from "@/components/learning/read-aloud";
import type {Language} from "@/lib/algorithms/languages";
import type {ModelId} from "@/lib/algorithms/topics";
import {createPlayback,playbackReducer} from "@/lib/playback";
import {runCode} from "@/lib/coding/runner";
import {inputText,outputText,type Case} from "@/lib/coding/cases";
import {createSessionId} from "@/lib/learning/models";
import {compareSpeech,spokenMath} from "@/lib/learning/narration";
import {editorError,lessonProgram,readRun} from "@/lib/learning/experiment";
import {firstCheckpointDifference,probeCode,readCheckpoints,type Checkpoint} from "@/lib/learning/checkpoints";

type Props={
  id:ModelId;language:Language;
  original:string;modified:string;left:Case;right:Case;
  onObservation:(heading:string)=>void;
};
type Replay=ReturnType<typeof readCheckpoints>;
type Result=ReturnType<typeof readRun>;
const phaseLabel={loading:"Loading runtime",compiling:"Compiling",running:"Running"};

function CheckpointCard({title,frame}:{title:string;frame?:Checkpoint}){
  return <div className="checkpoint-card">
    <div><strong>{title}</strong>{frame&&<span className="pill">Line {frame.line}</span>}</div>
    {frame?<><pre className="template-line">{frame.code}</pre>
      <p key={frame.line+"-"+frame.value} className="checkpoint-value" data-value={frame.value}>
        {["if","elif","else if","while","for"].includes(frame.name)?"Condition":frame.name} → {frame.value}
      </p></>:<p className="learn-muted">No more recorded steps</p>}
  </div>;
}

function ReplayPanel({left,right}:{left:Replay;right:Replay}){
  const size=Math.max(left.frames.length,right.frames.length);
  const first=firstCheckpointDifference(left.frames,right.frames);
  const [{index,playing},dispatch]=useReducer(playbackReducer,size,n=>({...createPlayback(n),index:Math.max(0,first)}));
  const a=left.frames[index],b=right.frames[index];
  function explain(frame?:Checkpoint){
    if(!frame)return "";
    const text=spokenMath(frame.code.replace(/[;:{}]\s*$/,""));
    const decision=["if","elif","else if","while","for"].includes(frame.name);
    return "Line "+frame.line+". "+text+". "+(decision?"":frame.name+" is now ")+frame.value+".";
  }
  const voice=useReadAloud({text:compareSpeech(explain(a),explain(b)),index,playing,duration:2300,advance:()=>dispatch({type:"tick"})});
  return <div className="checkpoint-panel">
    <div className="learn-actions compact">
      <strong>Step {index+1} / {size}</strong>
      <Button variant="outline" size="icon" aria-label="Restart replay" onClick={()=>dispatch({type:"restart"})}><RotateCcw size={16}/></Button>
      <Button variant="outline" size="icon" aria-label="Previous checkpoint" disabled={!index} onClick={()=>dispatch({type:"previous"})}><SkipBack size={16}/></Button>
      <Button disabled={size<2} aria-label={playing?"Pause replay":"Play replay"} onClick={()=>dispatch({type:playing?"pause":"play"})}>{playing?<Pause size={16}/>:<Play size={16}/>}{playing?"Pause":index===size-1?"Replay":"Play"}</Button>
      <Button variant="outline" size="icon" aria-label="Next checkpoint" disabled={index===size-1} onClick={()=>dispatch({type:"next"})}><SkipForward size={16}/></Button>
      {first>=0&&<Button variant="secondary" onClick={()=>dispatch({type:"seek",index:first})}>First difference · {first+1}</Button>}
      <VoiceButton voice={voice}/>
    </div>
    <input type="range" aria-label="Replay step" min={0} max={size-1} value={index} className="comparison-slider"
      onChange={e=>dispatch({type:"seek",index:Number(e.target.value)})}/>
    <div className="form-grid mt-2">
      <CheckpointCard title="Original" frame={a}/><CheckpointCard title="Modified" frame={b}/>
    </div>
    <p className="learn-muted mt-2">{first<0?"All recorded checks and values match. ":first===index?"This is the first difference in the recorded checks or values. ":""}
      Replay pairs simple conditions and numeric updates in execution order. {left.capped||right.capped?"Only the first 240 checkpoints are shown.":""}</p>
  </div>;
}

function SummaryVoice({text}:{text:string}){
  const voice=useReadAloud({text,index:0,playing:false,duration:0,advance:()=>{}});
  return <VoiceButton voice={voice}/>;
}

export function CustomComparison({id,language,original,modified,left,right,onObservation}:Props){
  const [result,setResult]=useState<Result>();
  const [phase,setPhase]=useState("Starting comparison");
  const [error,setError]=useState("");
  const [replay,setReplay]=useState<[Replay,Replay]>();
  const [traceRequested,setTraceRequested]=useState<Result>();
  const controller=useRef<AbortController|null>(null);
  const record=useRef(onObservation);
  const same=JSON.stringify([left.array,left.parameter])===JSON.stringify([right.array,right.parameter]);
  const answer=outputText(id,left.expected);
  const actual=result?outputText(id,result.actual):"";
  const heading=!same?"Different inputs":result?.passed?"Equivalent results on this input":"Different results on this input";

  useEffect(()=>{
    const ctrl=new AbortController();
    controller.current=ctrl;
    const signal=ctrl.signal;
    async function execute(code:string,item:Case,label:string){
      const tag=createSessionId("lab");
      const {source,offset}=lessonProgram(id,language,code,item,tag);
      const response=await runCode({source,language,input:""},signal,s=>{
        if(!signal.aborted)setPhase(label+" · "+phaseLabel[s]);
      });
      signal.throwIfAborted();
      if(!response.ok)throw Error(editorError(response.stderr,offset,code.split("\n").length));
      return readRun(id,item,response.stdout,tag);
    }
    async function trace(code:string,item:Case,expected:unknown,side:string){
      const plan=probeCode(language,code,createSessionId("lab"));
      const observed=await execute(plan.source,item,side);
      // Never present a replay with a different return from the plain run.
      if(JSON.stringify(observed.actual)!==JSON.stringify(expected))throw Error("The repeated run returned a different value.");
      return readCheckpoints(plan,observed.logs);
    }
    async function run(){
      if(traceRequested){
        const a=await trace(original,left,left.expected,"Tracing original");
        const b=await trace(modified,right,traceRequested.actual,"Tracing modified");
        if(!a.frames.length&&!b.frames.length)throw Error("No supported checks or updates were recorded.");
        if(!signal.aborted)setReplay([a,b]);
      }else{
        const output=await execute(modified,right,"Modified code");
        if(signal.aborted)return;
        setResult(output);
        record.current(output.passed?"Custom code matched the expected result":"Custom code changed the result");
      }
    }
    run().catch(e=>{
      if(!signal.aborted)setError(traceRequested?"This edit could not be replayed reliably. The original comparison is still available.":e instanceof Error?e.message:"The program could not run.");
    }).finally(()=>{if(!signal.aborted)setPhase("");});
    return ()=>ctrl.abort();
  },[traceRequested,id,language,left,right,modified,original]);

  function stop(){
    controller.current?.abort();
    setPhase("");
    setError("Run stopped.");
  }
  return <section className="panel custom-result" aria-label="Custom code comparison">
    <div className="panel-heading">
      <span className="panel-title" role="status"><FlaskConical size={17}/>{phase||(!result?"Comparison stopped":heading)}</span>
      {phase?<Button size="sm" variant="outline" onClick={stop}><Square size={14}/> Stop</Button>:
        result&&!replay?<SummaryVoice text={spokenMath(heading+". Original returned "+answer+". Modified returned "+actual+".")}/>:null}
    </div>
    <div className="learn-body">
      <div className="form-grid">
        <div className="lab-output"><strong>Original output</strong><small>{inputText(id,left)}</small><output>{answer}</output></div>
        <div className="lab-output" data-mismatch={result&&!result.passed}>
          <strong>Modified output</strong><small>{inputText(id,right)}</small><output>{result?actual:phase?"Running…":"No result"}</output>
          {result&&!same&&<small>Expected for this input · {outputText(id,right.expected)}</small>}
        </div>
      </div>
      {error&&<div className="learning-feedback feedback-wrong" role="alert"><AlertTriangle size={16}/><pre>{error}</pre></div>}
      {result&&<>
        <p className="learn-muted mt-2">{!same?"Use the same input on both sides to isolate the code change. ":result.passed?"Try a boundary case to see if the match holds. ":"Check the highlighted edits to find where the behavior changed. "}</p>
        {result.logs&&<details className="mt-2"><summary>Program output</summary><pre className="template-line">{result.logs}</pre></details>}
        {replay?<ReplayPanel left={replay[0]} right={replay[1]}/>:!traceRequested&&
          <div className="learn-actions"><Button variant="outline" onClick={()=>{setPhase("Preparing replay");setTraceRequested(result);}}><Play size={16}/> Trace my edits</Button>
            <span className="learn-muted">Run both functions again to compare conditions and numeric updates.</span>
          </div>}
      </>}
    </div>
  </section>;
}
