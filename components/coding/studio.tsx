"use client";
import Link from "next/link";
import {useEffect,useMemo,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {Braces,ChevronLeft,ChevronRight,ChevronUp,ChevronDown,CheckCircle2,Code2,Maximize2,Minimize2,Play,RotateCcw,CloudUpload,Square,SquareTerminal,List,Trash2,FlaskConical} from "lucide-react";
import {usePracticeToolbar} from "@/components/app-shell";
import {hint} from "@/components/ui/tools";
import {usePanes,type Panes} from "./pane-layout";
import {useAuth} from "@/components/account/auth-provider";
import {useProgress} from "@/components/intelligence/progress-provider";
import {useWorkspacePreferences} from "@/components/workspace-preferences";
import {getAlgorithm} from "@/lib/algorithms";
import {formatLessonInput} from "@/lib/algorithms/foundations";
import {languages,languageInfo,type Language} from "@/lib/algorithms/languages";
import {inputLabel,orderedModels,type ModelId} from "@/lib/algorithms/topics";
import {problemInfo} from "@/lib/algorithms/problem-info";
import {customCase,testCases,type Case} from "@/lib/coding/cases";
import {buildProgram,grade} from "@/lib/coding/judge";
import {playground,runtimeHelp,starter} from "@/lib/coding/starters";
import {runCode} from "@/lib/coding/runner";
import {Description} from "./description";
import {StudentEditor} from "./editor";
import {CaseData,Results,type Report} from "./results";

function read(key:string,fallback:string) {
  try{return localStorage.getItem(key)??fallback;}catch{return fallback;}
}
export function CodingStudio({id}:{id?:ModelId}){
  const {language,ready}=useWorkspacePreferences();
  const {identity}=useAuth();
  const panes=usePanes();
  if(!ready||!identity)return <p role="status">Opening the editor…</p>;
  const storageKey=["algolens-code",identity.uid,id??"playground",language].join(":");
  return <Session key={storageKey} storageKey={storageKey} id={id} language={language} panes={panes}/>;
}
const stageNames={loading:"Preparing the runtime…",compiling:"Compiling your solution…",running:"Running your code…"};
function Session({id,language,storageKey,panes}:{id?:ModelId;language:Language;storageKey:string;panes:Panes}){
  const {setLanguage}=useWorkspacePreferences();
  const {data,solve,persistent}=useProgress();
  const saved=id&&data.solved?.includes(id);
  const algo=id?getAlgorithm(id):undefined;
  const suite=useMemo(()=>id?testCases(id):[],[id]);
  const examples=suite.slice(0,2);
  const template=useMemo(()=>id?starter(id,language):playground[language],[id,language]);
  const [source,setSource]=useState(()=>read(storageKey,template));
  const [input,setInput]=useState(()=>id?formatLessonInput(id,suite[0].array):read(storageKey+":input","4 8 15 16 23 42\n"));
  const [parameter,setParameter]=useState(String(suite[0]?.parameter??""));
  const [tab,selectTab]=useState<"Examples"|"Custom"|"Results">("Examples");
  const [useCustom,setUseCustom]=useState(false);
  const [sample,setSample]=useState(0);
  const [report,setReport]=useState<Report|null>(null);
  const [phase,setPhase]=useState("");
  const [resetting,setResetting]=useState(false);
  const toolbar=usePracticeToolbar();
  const [canSave,setCanSave]=useState(true);
  const ctrl=useRef<AbortController|null>(null);
  const output=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(report&&!id&&window.matchMedia("(max-width: 970px)").matches)output.current?.scrollIntoView({block:"nearest"});
  },[id,report]);
  const busy=!!phase;
  const index=id?orderedModels.indexOf(id):-1;
  const previous=orderedModels[index-1],next=orderedModels[index+1];
  useEffect(()=>()=>{ctrl.current?.abort();},[]);
  function persist(key:string,value:string){
    try{localStorage.setItem(key,value);}catch{setCanSave(false);}
  }
  function clearResults(){
    setReport(null);
    if(tab==="Results")selectTab(useCustom?"Custom":"Examples");
  }
  function edit(code:string){
    if(code===source||busy)return;
    setSource(code);persist(storageKey,code);clearResults();setResetting(false);
  }
  function choose(item:Case){
    if(!id||busy)return;
    setInput(formatLessonInput(id,item.array));setParameter(String(item.parameter??""));
    setUseCustom(true);selectTab("Custom");panes.showCode();setReport(null);
  }
  function stop(){
    ctrl.current?.abort();
    ctrl.current=null;setPhase("");setReport({error:"Run stopped. Your code is unchanged."});
  }
  async function execute(submit:boolean){
    if(ctrl.current)return;
    const controller=new AbortController();
    ctrl.current=controller;
    setReport(null);setResetting(false);selectTab("Results");panes.showCode();
    try{
      if(!source.trim())throw Error("Enter a program before running.");
      if(source.length>65536||input.length>32768)throw Error("Keep code under 65,536 characters and input under 32,768 characters.");
      if(id&&template.trim()===source.trim())throw Error("Add your solution inside the starter method, then run it again.");
      const tests=submit?suite:id&&useCustom?[customCase(id,input,parameter)]:examples;
      const nonce=Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-");
      const program=id?buildProgram(id,language,source,tests,nonce):source;
      const result=await runCode({language,source:program,input:id?"":input},controller.signal,stage=>setPhase(stageNames[stage]));
      if(controller.signal.aborted)return;
      if(!result.ok){
        const logs=id?result.stdout.split("\n").filter(line=>!line.startsWith("@"+nonce+".")).join("\n").trim():result.stdout;
        setReport({error:result.stderr,stdout:logs});return;
      }
      const verdict=id?grade(id,tests,result.stdout,nonce):undefined;
      if(id&&submit&&verdict?.accepted)solve(id);
      setReport({verdict,submitted:submit,stdout:verdict?verdict.logs:result.stdout,warning:result.stderr});
    }catch(error){if(!controller.signal.aborted)setReport({error:error instanceof Error?error.message:"The runtime could not start."});}
    finally{if(ctrl.current===controller){ctrl.current=null;setPhase("");}}
  }
  const runButtons=<div className="execution-actions">
    {busy?<button className="icon-action stop-action" onClick={stop} {...hint("Stop")}><Square size={15} fill="currentColor"/></button>:<>
      <button className="icon-action run-action" onClick={()=>execute(false)} {...hint(id&&useCustom?"Run custom":"Run")} aria-keyshortcuts="Control+Enter Meta+Enter"><Play size={16} fill="currentColor"/></button>
      {id&&<button className="icon-action submit-action" onClick={()=>execute(true)} {...hint("Submit")}><CloudUpload size={19}/></button>}
    </>}
  </div>;
  return <div className={"coding-studio "+(id?"solve-mode":"free-mode")}
    onKeyDownCapture={e=>{
      if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();e.stopPropagation();void execute(false);}
      if(e.key==="Escape")setResetting(false);
    }}>
    {id&&toolbar&&createPortal(<>
      <div className="question-step">
        <Link className="icon-action" href="/problems/" {...hint("Problem list")}><List size={19}/></Link>
        {previous&&<Link className="icon-action" href={"/problems/"+previous+"/"} {...hint("Previous problem")}><ChevronLeft size={19}/></Link>}
        {next&&<Link className="icon-action" href={"/problems/"+next+"/"} {...hint("Next problem")}><ChevronRight size={19}/></Link>}
        {saved&&<span className="coding-solved" {...hint("Solved")}><CheckCircle2 size={17}/></span>}
      </div>
      {runButtons}
      <div className="ide-tools">
        <Link className="icon-action open-playground" href="/playground/" {...hint("Playground")}><SquareTerminal size={18}/></Link>
        {panes.dropdown}
      </div>
    </>,toolbar)}
    {!id&&<h1 className="sr-only">Playground</h1>}
    {id&&panes.mode==="tabs"&&<div className="mobile-coding-tabs">
      <button aria-pressed={panes.view==="problem"} onClick={panes.showProblem}>Problem</button>
      <button aria-pressed={panes.view==="code"} onClick={panes.showCode}>Editor</button>
    </div>}
    <div className="coding-columns" {...(id?panes.props:{})}>
      {id&&<Description id={id} examples={examples} choose={choose} busy={busy} expanded={panes.focus==="problem"} expand={()=>panes.maximize("problem")}/>}
      {id&&panes.handles}
      <section className="panel workbench" aria-label="Code editor">
        <div className="editor-toolbar">
          <span className="code-label"><Code2 size={18}/>Code</span>
          <label className="coding-select">
            <select aria-label="Programming language" value={language} disabled={busy} onChange={e=>setLanguage(e.target.value as Language)}>
              {languages.map(l=><option value={l.id} key={l.id}>{l.label}</option>)}
            </select><ChevronDown size={14}/>
          </label>
          <button className="icon-action reset-tool" disabled={busy} {...hint("Reset starter code")} onClick={()=>setResetting(v=>!v)}><RotateCcw size={16}/></button>
          {id?<button className="icon-action" onClick={()=>panes.maximize("editor")} {...hint(panes.focus==="editor"?"Restore layout":"Expand editor")}>{panes.focus==="editor"?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>:runButtons}
        </div>
        {resetting&&<div className="editor-confirm">Replace this {languageInfo(language).label} draft?<button onClick={()=>setResetting(false)}>Cancel</button><button onClick={()=>{edit(template);setResetting(false);}}>Reset code</button></div>}
        <StudentEditor language={language} value={source} edit={edit} busy={busy}/>
        <div className="draft-info"><span>{canSave?(source===template?"Starter code":"Draft saved locally"):"Local storage unavailable"}</span><span>Ctrl / ⌘ + Enter to run</span></div>
      </section>
      {id&&<section className="panel test-console" aria-label="Tests and results">
          <div className="console-tabs">
            <FlaskConical className="test-icon" size={16}/>
            {(["Examples","Custom","Results"] as const).map(t=><button className="console-tab" key={t} aria-pressed={tab===t} disabled={busy&&t!=="Results"} onClick={()=>{
              if(panes.collapsed)panes.toggleTests();
              selectTab(t);if(t!=="Results")setUseCustom(t==="Custom");
            }}>{t}</button>)}
            <div className="test-tools">
              {panes.mode!=="stack"&&!panes.focus&&<button className="icon-action" {...hint(panes.collapsed?"Show tests":"Minimize tests")} onClick={panes.toggleTests}>{panes.collapsed?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button>}
              <button className="icon-action" {...hint(panes.focus==="tests"?"Restore layout":"Expand tests")} onClick={()=>panes.maximize("tests")}>{panes.focus==="tests"?<Minimize2 size={15}/>:<Maximize2 size={15}/>}</button>
            </div>
          </div>
          <div className="console-body" key={tab+phase}>
            {tab==="Examples"&&<>
              <div className="case-list">{examples.map((e,n)=><button key={n} onClick={()=>setSample(n)} aria-pressed={sample===n}>{e.label}</button>)}</div>
              <CaseData id={id} item={examples[sample]}/>
              <p>Run checks both examples. Submit also checks {suite.length-examples.length} additional cases.</p>
            </>}
            {tab==="Custom"&&<div className="custom-case">
              <label>{inputLabel(id)}<input className="learn-input" value={input} onChange={e=>{setInput(e.target.value);setReport(null);}}/></label>
              {algo?.parameterLabel&&<label>{algo.parameterLabel}<input inputMode="numeric" className="learn-input" value={parameter} onChange={e=>{setParameter(e.target.value);setReport(null);}}/></label>}
              <p>Run checks this input. Submit checks the full test set.</p>
            </div>}
            {tab==="Results"&&<><Results phase={phase} id={id} report={report}/>
              {report?.submitted&&report.verdict?.accepted&&<>
                {!persistent&&<p>Storage is unavailable. This result lasts for this session.</p>}
                <Link className="next-exercise" href={next?"/problems/"+next+"/":"/problems/"}>{next?"Next · "+problemInfo(next).name:"Back to practice"}</Link>
              </>}
            </>}
          </div>
        </section>}
      {!id&&<aside className="playground-io">
        <section className="panel playground-input">
          <div className="coding-strip"><span><Braces size={16}/>Standard input</span><button className="icon-action" {...hint("Clear input")} disabled={busy} onClick={()=>{setInput("");persist(storageKey+":input","");clearResults();}}><Trash2 size={16}/></button></div>
          <textarea aria-label="Standard input" spellCheck={false} disabled={busy} placeholder="Optional input for your program" value={input} onChange={e=>{setInput(e.target.value);persist(storageKey+":input",e.target.value);clearResults();}}/>
          <p>{runtimeHelp[language]}</p>
        </section>
        <section className="panel playground-output" ref={output}>
          <div className="coding-strip"><span><SquareTerminal size={16}/>Output</span>{report&&<button className="icon-action" {...hint("Clear output")} onClick={()=>setReport(null)}><Trash2 size={16}/></button>}</div>
          <div className="console-body" key={phase}><Results phase={phase} report={report}/></div>
        </section>
      </aside>}
    </div>
  </div>;
}
