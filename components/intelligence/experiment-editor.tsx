"use client";
import dynamic from "next/dynamic";
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type RefObject} from "react";
import {loader,type DiffOnMount} from "@monaco-editor/react";
import {LockKeyhole,PencilLine,Undo2} from "lucide-react";
import {useTheme} from "@/components/appearance";
import {Button} from "@/components/ui/button";
import {editorFont,editorTheme,registerIris} from "@/lib/appearance";
import {languageInfo,type Language} from "@/lib/algorithms/languages";
import {changedRows} from "@/lib/learning/experiment";

const Diff=dynamic(()=>import("@monaco-editor/react").then(m=>m.DiffEditor),{ssr:false});
if(typeof window!=="undefined")loader.config({paths:{vs:new URL("/monaco/vs",window.location.origin).href}});

type Props={original:string;modified:string;language:Language;edit:(code:string)=>void;restore:()=>void};
type Pane="both"|"original"|"modified";

function PlainPane({value,changes,edit,field,peer}:{
  value:string;changes:Set<number>;edit?:(text:string)=>void;
  field:RefObject<HTMLTextAreaElement|null>;peer:RefObject<HTMLTextAreaElement|null>;
}){
  const gutter=useRef<HTMLDivElement>(null);
  return <div className="plain-pane" data-side={edit?"modified":"original"}>
    <div aria-hidden="true" className="plain-gutter" ref={gutter}>
      {value.split("\n").map((_,i)=><span key={i} data-change={changes.has(i+1)}>{i+1}</span>)}
    </div>
    <textarea ref={field} aria-label={edit?"Edit modified code":"Read-only original code"} wrap="off" spellCheck={false}
      autoComplete="off" autoCorrect="off" autoCapitalize="off" readOnly={!edit} value={value} maxLength={32768}
      onChange={e=>edit?.(e.target.value)}
      onScroll={e=>{
        const {scrollTop}=e.currentTarget;
        if(gutter.current)gutter.current.style.transform="translateY("+(-scrollTop)+"px)";
        const other=peer.current;
        if(other&&Math.abs(other.scrollTop-scrollTop)>1&&scrollTop<=other.scrollHeight-other.clientHeight)other.scrollTop=scrollTop;
      }}
      onKeyDown={e=>{
        if(!edit||e.key!=="Enter"||e.ctrlKey||e.metaKey)return;
        const box=e.currentTarget;
        const line=value.slice(0,box.selectionStart).split("\n").at(-1)??"";
        const indent=(line.match(/^\s*/)?.[0]??"")+(/[{:]\s*$/.test(line)?"    ":"");
        if(!indent)return;
        e.preventDefault();
        box.setRangeText("\n"+indent,box.selectionStart,box.selectionEnd,"end");
        edit(box.value);
      }}/>
  </div>;
}

export function ExperimentEditor({original,modified,language,edit,restore}:Props){
  const theme=useTheme();
  const [pane,setPane]=useState<Pane>("both");
  const [plain,setPlain]=useState(false),[mounted,setMounted]=useState(false);
  const left=useRef<HTMLTextAreaElement>(null),right=useRef<HTMLTextAreaElement>(null);
  const changes=useMemo(()=>changedRows(original,modified.slice(0,32768)),[original,modified]);
  const current=useRef({edit,modified});
  useLayoutEffect(()=>{current.current={edit,modified};},[edit,modified]);
  useEffect(()=>{
    const media=matchMedia("(max-width: 800px), (pointer: coarse)");
    function resize(){setMounted(false);setPlain(media.matches);setPane("both");}
    resize();
    media.addEventListener("change",resize);
    return ()=>media.removeEventListener("change",resize);
  },[]);
  const mount:DiffOnMount=(instance,monaco)=>{
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({noSemanticValidation:true,noSyntaxValidation:true});
    const editor=instance.getModifiedEditor();
    // Monaco must detach the diff view before either model is disposed.
    // The React wrapper otherwise disposes the models first on a resize.
    const models=instance.getModel();
    // A one-line draft can cause Monaco to choose CRLF. Match lesson
    // sources so restoring or pasting a function doesn't change every row.
    models?.original.setEOL(monaco.editor.EndOfLineSequence.LF);
    models?.modified.setEOL(monaco.editor.EndOfLineSequence.LF);
    instance.onDidDispose(()=>queueMicrotask(()=>{
      models?.original.dispose();
      models?.modified.dispose();
    }));
    editor.getModel()?.updateOptions({tabSize:4,insertSpaces:true});
    editor.onDidChangeModelContent(()=>{
      const code=editor.getValue({lineEnding:"\n",preserveBOM:false});
      if(code!==current.current.modified)current.current.edit(code);
    });
    setMounted(true);
  };
  const different=modified!==original;
  return <div className="experiment-editor" data-pane={pane}>
    <div className="editor-tools">
      <div className="change-count" aria-label="Line changes">{different?<><span>−{changes.left.size}</span><span>+{changes.right.size}</span> lines</>:"Identical code"}</div>
      <div className="experiment-panes" role="group" aria-label="Code view">
        {(["original","both","modified"] as const).map(p=><button key={p} type="button" aria-pressed={pane===p} onClick={()=>{setPlain(true);setPane(p);}}>{p}</button>)}
      </div>
      <Button size="sm" variant="ghost" onClick={restore} disabled={!different} title="Restore original code" aria-label="Restore original code"><Undo2 size={15}/><span>Restore original</span></Button>
    </div>
    <div className="code-heads">
      <div data-side="original"><LockKeyhole size={15}/> Original <small>Read only</small></div>
      <div data-side="modified"><PencilLine size={15}/> Modified <small>Editable</small></div>
    </div>
    <div className="experiment-code" style={{"--lesson-height":(original.split("\n").length*23+35)+"px"} as CSSProperties}>
      {(plain||!mounted)&&<div className="editor-pair" onFocus={()=>setPlain(true)}>
        <PlainPane value={original} changes={changes.left} field={left} peer={right}/>
        <PlainPane value={modified} changes={changes.right} edit={edit} field={right} peer={left}/>
      </div>}
      {!plain&&<div className="live-diff" style={{visibility:mounted?"visible":"hidden"}}>
        <Diff original={original} modified={modified} language={languageInfo(language).monaco}
          keepCurrentOriginalModel keepCurrentModifiedModel
          height="100%" theme={editorTheme(theme)} beforeMount={registerIris} onMount={mount}
          options={{
            renderSideBySide:true,renderSideBySideInlineBreakpoint:0,useInlineViewWhenSpaceIsLimited:false,
            originalEditable:false,originalAriaLabel:"Read-only original code",modifiedAriaLabel:"Edit modified code",
            automaticLayout:true,enableSplitViewResizing:false,ignoreTrimWhitespace:false,diffWordWrap:"on",
            minimap:{enabled:false},fontFamily:editorFont,fontSize:14,lineHeight:23,wordWrap:"on",wrappingIndent:"same",
            lineNumbersMinChars:3,scrollBeyondLastLine:false,renderOverviewRuler:false,renderMarginRevertIcon:false,
            folding:false,quickSuggestions:false,stickyScroll:{enabled:false},padding:{top:12,bottom:12},
            scrollbar:{alwaysConsumeMouseWheel:false,verticalScrollbarSize:7,horizontalScrollbarSize:7}
          }}/>
      </div>}
    </div>
  </div>;
}
