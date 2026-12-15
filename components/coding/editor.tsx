"use client";
import dynamic from "next/dynamic";
import {loader} from "@monaco-editor/react";
import {useEffect,useState} from "react";
import {useTheme} from "@/components/appearance";
import {editorFont,editorTheme,registerIris} from "@/lib/appearance";
import {languageInfo,type Language} from "@/lib/algorithms/languages";
const Monaco=dynamic(()=>import("@monaco-editor/react").then(m=>m.default),{ssr:false,loading:()=>null});
if(typeof window!=="undefined")loader.config({paths:{vs:new URL("/monaco/vs",window.location.origin).href}});

type Props={language:Language;value:string;edit:(text:string)=>void;busy:boolean};
export function StudentEditor({language,value,edit,busy}:Props){
  const theme=useTheme();
  const [mounted,setMounted]=useState(false);
  const [plain,setPlain]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(max-width: 760px), (pointer: coarse)").matches);
  const label=languageInfo(language).label+" code editor";
  useEffect(()=>{
    if(!plain&&!mounted){
      const timer=setTimeout(()=>setPlain(true),10000);
      return ()=>clearTimeout(timer);
    }
  },[plain,mounted]);
  return <div className="student-editor">
    {!plain&&<div style={{visibility:mounted?"visible":"hidden",position:"absolute",inset:0}}>
      <Monaco language={languageInfo(language).monaco} value={value} beforeMount={registerIris} theme={editorTheme(theme)}
        height="100%" onMount={()=>setMounted(true)} onChange={v=>{if(v!==undefined)edit(v);}}
        options={{ariaLabel:label,automaticLayout:true,readOnly:busy,minimap:{enabled:false},fontFamily:editorFont,fontSize:14,lineHeight:24,
          scrollBeyondLastLine:false,tabSize:4,insertSpaces:true,wordWrap:"on",wrappingIndent:"indent",renderLineHighlight:"line",
          padding:{top:17,bottom:14},lineNumbersMinChars:3,folding:false,stickyScroll:{enabled:false},overviewRulerBorder:false,
          fixedOverflowWidgets:true,scrollbar:{verticalScrollbarSize:7,horizontalScrollbarSize:7},quickSuggestions:false}}/>
    </div>}
    {(plain||!mounted)&&<textarea aria-label={label} readOnly={busy} value={value} spellCheck={false} autoCorrect="off" autoCapitalize="off" autoComplete="off"
      onFocus={()=>setPlain(true)} onChange={e=>edit(e.target.value)}
      onKeyDown={e=>{
        if(busy||e.key!=="Enter"||e.ctrlKey||e.metaKey)return;
        const field=e.currentTarget;
        const before=value.slice(0,field.selectionStart);
        const line=before.split("\n").at(-1)??"";
        const indent=(line.match(/^\s*/)?.[0]??"")+(/[{:]\s*$/.test(line)?"    ":"");
        if(!indent)return;
        e.preventDefault();
        const pos=before.length+1+indent.length;
        edit(before+"\n"+indent+value.slice(field.selectionEnd));
        requestAnimationFrame(()=>field.setSelectionRange(pos,pos));
      }}/>}
  </div>;
}
