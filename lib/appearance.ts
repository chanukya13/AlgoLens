import type {Monaco} from "@monaco-editor/react";

export type ColorMode="light"|"dark";
export const colorModeKey="algolens-theme";

export function readColorMode(read:(key:string)=>string|null=key=>localStorage.getItem(key)):ColorMode{
  try{return read(colorModeKey)==="light"?"light":"dark";}
  catch{return "dark";}
}

const iris={
  dark:{bg:"#13151f",accent:"#b2a5ff",line:"#181b2b"},
  light:{bg:"#fcfcff",accent:"#6149d7",line:"#f0effd"}
};
export const editorFont="JetBrains Mono, monospace";
export const editorTheme=(mode:ColorMode)=>"iris-"+mode;
export const executionColor=(mode:ColorMode)=>iris[mode].accent;

// The read-only lesson viewer and editable workbenches share one Monaco palette.
export function registerIris(monaco:Monaco){
  for(const mode of ["dark","light"] as const){
    const dark=mode==="dark";
    const {bg,accent,line}=iris[mode];
    monaco.editor.defineTheme(editorTheme(mode),{
      base:dark?"vs-dark":"vs",inherit:true,
      rules:[
        {token:"keyword",foreground:accent.slice(1)},
        {token:"comment",foreground:dark?"a2acc0":"546478",fontStyle:"italic"},
        {token:"string",foreground:dark?"a4ddb2":"287146"},
        {token:"number",foreground:dark?"f0b483":"853b13"}
      ],
      colors:{
        "editor.background":bg,"editorGutter.background":bg,"editorCursor.foreground":accent,
        "editor.lineHighlightBackground":line,"editor.lineHighlightBorder":line,"editor.selectionBackground":accent+"44",
        "editorLineNumber.foreground":dark?"#949eb4":"#59657b","editorLineNumber.activeForeground":accent,
        "editor.foreground":dark?"#e0e4f2":"#1a2331","editorIndentGuide.background1":dark?"#333746":"#e1e4ec"
      }
    });
  }
}
