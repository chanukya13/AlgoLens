import type {Language} from "../algorithms/languages.ts";
import {listProblems,type ModelId} from "../algorithms/topics.ts";
import {nodes} from "../coding/starters.ts";
import {buildProgram,grade} from "../coding/judge.ts";
import type {Case} from "../coding/cases.ts";
import {variantCode,variantsFor,type VariantId} from "./variants.ts";

export function labCode(id:ModelId,language:Language,variant:VariantId="reference"){
  return variantCode(id,variant,language).map(line=>line.text).join("\n");
}

// A custom edit must never accidentally play the last selected preset.
export function guidedVariant(id:ModelId,language:Language,code:string):VariantId|null{
  if(code===labCode(id,language))return "reference";
  return variantsFor(id).find(v=>code===labCode(id,language,v.id))?.id??null;
}

export function lessonProgram(id:ModelId,lang:Language,code:string,item:Case,nonce:string){
  if(!code.trim())throw Error("Enter a function or restore the original code.");
  if(code.length>32768)throw Error("Keep the edited code under 32,768 characters.");
  const node=listProblems.has(id)?nodes[lang]:"";
  // Leave the visible function intact, including helpers and recursive calls.
  // Supply the same enclosing types and imports used by the lesson examples.
  const header={
    java:"import java.util.*;\n"+(id==="linked-list"?node:"")+"class Solution {\n",
    cpp:"#include <bits/stdc++.h>\n",
    python:node,
    javascript:node
  }[lang];
  const source=header+code+(lang==="java"?"\n}":"");
  return {source:buildProgram(id,lang,source,[item],nonce,"lesson"),offset:header.split("\n").length-1};
}

export function readRun(id:ModelId,item:Case,stdout:string,nonce:string){
  const {checks,logs}=grade(id,[item],stdout,nonce);
  const {actual,passed}=checks[0];
  if(actual===undefined)throw Error("No readable result. Check the function name, parameters and return value.");
  return {actual,passed,logs};
}

export function editorError(message:string,offset:number,lines:number){
  // Runtime messages may also include the hidden driver. Only map locations
  // that actually fall in the student's editor.
  return message.replace(/((?:main\.js|main\.cpp|Main\.java):|\/main\.py", line |(?:[Ll]ine[: ]+))(\d+)/g,
    (full,location,n)=>Number(n)>offset&&Number(n)<=offset+lines?location+(Number(n)-offset):full);
}

// The original is a short, immutable lesson. Align rows across insertions
// and deletions for the phone editor as well as the desktop change count.
export function changedRows(original:string,modified:string){
  const a=original.split("\n"),b=modified.split("\n");
  const left=new Set(a.map((_,i)=>i+1)),right=new Set(b.map((_,i)=>i+1));
  const lengths=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--){
    lengths[i][j]=a[i]===b[j]?1+lengths[i+1][j+1]:Math.max(lengths[i+1][j],lengths[i][j+1]);
  }
  let i=0,j=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){left.delete(++i);right.delete(++j);}
    else if(lengths[i+1][j]>lengths[i][j+1])i++;
    else j++;
  }
  return {left,right};
}
