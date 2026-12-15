"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { editor } from "monaco-editor";
import type { Monaco, OnMount } from "@monaco-editor/react";
import { loader } from "@monaco-editor/react";
import { Code2, Lock, Copy, Check } from "lucide-react";
import type { AlgorithmDefinition, TraceStep } from "@/lib/algorithms/types";
import { useTheme } from "@/components/appearance";
import {editorFont,editorTheme,executionColor,registerIris} from "@/lib/appearance";
import { useWorkspacePreferences,LanguageSelector } from "@/components/workspace-preferences";
import type {Approach} from "@/lib/algorithms/approaches/kit";
import { languageInfo } from "@/lib/algorithms/languages";
import { Button } from "@/components/ui/button";
const Editor=dynamic(()=>import("@monaco-editor/react").then(m=>m.default),{ssr:false,loading:()=>null});
if(typeof window!=="undefined")loader.config({paths:{vs:new URL("/monaco/vs",window.location.origin).href}});
export function CodePanel({algorithm,step,solution}:{algorithm:AlgorithmDefinition;step:TraceStep;solution:Approach}){
  const theme=useTheme();
  const {language}=useWorkspacePreferences();
  const meta=languageInfo(language);
  const lines=solution.source(language);
  const [mounted,setMounted]=useState(false);
  const [copied,setCopied]=useState(false);
  const [copyError,setCopyError]=useState(false);
  const [fallback,setFallback]=useState(false);
  const fallbackRef=useRef<HTMLDivElement>(null);
  const editorRef=useRef<editor.IStandaloneCodeEditor|null>(null);
  const monacoRef=useRef<Monaco|null>(null);
  const decoration=useRef<editor.IEditorDecorationsCollection|null>(null);
  const copyTimeout=useRef<ReturnType<typeof setTimeout>|null>(null);
  const line=lines.findIndex(l=>l.id===step.lineId)+1;
  const code=lines.map(l=>l.text).join("\n");
  const onMount:OnMount=(instance,monaco)=>{monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({noSemanticValidation:true,noSyntaxValidation:true});editorRef.current=instance;monacoRef.current=monaco;decoration.current=instance.createDecorationsCollection();setMounted(true);};
  useEffect(()=>{
    if(!mounted||!monacoRef.current||!editorRef.current){
      const box=fallbackRef.current;
      const row=box?.querySelector<HTMLElement>(".fallback-active");
      if(box&&row)box.scrollTop=row.offsetTop-box.clientHeight/2+row.offsetHeight/2;
      return;
    }
    decoration.current?.set([{range:new monacoRef.current.Range(line,1,line,1),options:{isWholeLine:true,className:"execution-line",glyphMarginClassName:"execution-glyph",overviewRuler:{color:executionColor(theme),position:monacoRef.current.editor.OverviewRulerLane.Full}}}]);
    const instance=editorRef.current;
    const reveal=()=>instance.revealLineInCenterIfOutsideViewport(line,1);
    reveal();
    const changes=instance.onDidLayoutChange(reveal);
    return ()=>changes.dispose();
  },[mounted,line,language,theme]);
  useEffect(()=>{const timer=setTimeout(()=>{if(!mounted)setFallback(true);},12000);return()=>clearTimeout(timer);},[mounted]);
  useEffect(()=>()=>{if(copyTimeout.current)clearTimeout(copyTimeout.current);},[]);
  async function copy(){setCopyError(false);try{
    if(navigator.clipboard)await navigator.clipboard.writeText(code);
    else {const field=document.createElement("textarea");field.value=code;field.style.position="fixed";field.style.opacity="0";document.body.append(field);field.select();const ok=document.execCommand("copy");field.remove();if(!ok)throw new Error("Copy unavailable");}
    setCopied(true);if(copyTimeout.current)clearTimeout(copyTimeout.current);copyTimeout.current=setTimeout(()=>setCopied(false),1500);
  }catch{setCopyError(true);}}
  return <section id="source" className="panel code-panel" aria-label={meta.label+" source"}>
    <div className="panel-heading"><span className="panel-title"><Code2 size={18}/> {meta.label} source</span><div className="flex gap-2 items-center"><LanguageSelector compact/><span className="readonly"><Lock size={12}/> Read only</span><Button variant="ghost" size="icon" aria-label={copied?"Code copied":"Copy source code"} onClick={copy}>{copied?<Check size={17}/>:<Copy size={17}/>}</Button></div></div>
    <div className="editor-tabs"><span><span className="java-dot"/> {algorithm.id.split("-").map(x=>x[0].toUpperCase()+x.slice(1)).join("")}.{meta.extension}</span><span>Line {line}</span></div>
    <div className="editor-container">
      {!mounted&&<div ref={fallbackRef} className="fallback-code" aria-label={meta.label+" code with current line highlighted"}>{lines.map((l,i)=><div key={l.id} className={l.id===step.lineId?"fallback-active":""}><span>{i+1}</span><code>{l.text}</code></div>)}</div>}
      <div className={mounted?"editor-live":"editor-loading"}><Editor height="100%" language={meta.monaco} value={code} beforeMount={registerIris} theme={editorTheme(theme)} onMount={onMount} loading={<span/>} options={{readOnly:true,domReadOnly:true,minimap:{enabled:false},scrollBeyondLastLine:false,automaticLayout:true,fontFamily:editorFont,fontSize:13,lineHeight:20,glyphMargin:false,lineNumbersMinChars:2,folding:false,renderLineHighlight:"none",padding:{top:5,bottom:5},wordWrap:"on",wrappingIndent:"same",scrollbar:{alwaysConsumeMouseWheel:false,verticalScrollbarSize:6},overviewRulerBorder:false,contextmenu:false,stickyScroll:{enabled:false},ariaLabel:"Read-only "+meta.label+" algorithm source"}}/></div>
    </div>
    <div className="panel-foot"><span><span className="line-key"/> Active execution line</span><span>Trace-mapped example</span></div>
    {copyError&&<p role="status" className="text-muted-foreground text-xs px-4 pb-3">Copy permission unavailable. Select and copy the source directly.</p>}
    {fallback&&!mounted&&<p className="text-muted-foreground text-xs px-4 pb-3">The local editor is still loading. Showing readable source and exact line highlighting instead.</p>}
  </section>;
}
