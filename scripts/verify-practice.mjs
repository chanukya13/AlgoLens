import { orderedModels } from "../lib/algorithms/topics.ts";
import { sourceCode, languages } from "../lib/algorithms/languages.ts";
import { testCases } from "../lib/coding/cases.ts";
import { buildProgram, grade } from "../lib/coding/judge.ts";
import { starter, playground,signature } from "../lib/coding/starters.ts";
import { runWorker } from "./runtime/fixture.mjs";
import { labCode,lessonProgram } from "../lib/learning/experiment.ts";
import assert from "node:assert/strict";

// Test with the independent, checked-in teaching examples. Group trusted
// programs only in CI so that each compiler can be started fewer times.
function example(id,language) {
  const lines=sourceCode(id,language);
  const {header,name}=signature(id,language);
  const template=starter(id,language);
  const snippet=lines.filter(l=>!/^((static )?class Node|struct Node|#include |using namespace )/.test(l.text))
    .map(l=>l.id==="signature"&&language!=="python"?header:l.text).join("\n");
  if(language==="python"){
    const args=header.split("self, ")[1].split(")")[0].replace("=0","");
    return snippet+"\n"+template.replace("        pass","        return "+name+"("+args+")");
  }
  if(language==="javascript")return template.slice(0,template.indexOf(header))+snippet;
  return template.slice(0,template.indexOf("    "+header))+snippet+"\n}"+(language==="cpp"?";":"");
}
function combine(lang,programs){
  if(programs.length===1)return programs[0];
  const calls=[];
  const groups=programs.map((source,i)=>{
    if(lang==="java"){
      calls.push("G"+i+".Driver.main(args);");
      return "static class G"+i+" {\n"+source.replace("class Main ","class Driver ").replace(/^import .+$/gm,"").replace(/^class /gm,"static class ")+"\n}";
    }
    if(lang==="cpp"){
      calls.push("if(G"+i+"::main())return 1;");
      return "namespace G"+i+" {\n"+source.replace(/^#include .+$/gm,"")+"\n}";
    }
    if(lang==="javascript")return "(function(){\n"+source+"\n})();";
    return source;
  }).join("\n");
  if(lang==="cpp")return "#include <bits/stdc++.h>\n"+groups+"\nint main(){"+calls.join("")+"return 0;}";
  if(lang==="java")return "import java.util.*;\nclass Main {\n"+groups+"\npublic static void main(String[] args)throws Exception{"+calls.join("")+"}}";
  return groups;
}
const lab=process.argv[2]==="--lab";
const args=process.argv.slice(lab?3:2);
async function check(lang,ids){
  const cases=id=>lab?testCases(id).slice(0,1):testCases(id);
  const programs=ids.map(id=>lab?lessonProgram(id,lang,labCode(id,lang),cases(id)[0],id).source:buildProgram(id,lang,example(id,lang),cases(id),id));
  const result=await runWorker(lang,combine(lang,programs));
  if(!result.ok)throw Error((result.stderr||result.error||"Runtime failed").slice(0,850));
  for(const id of ids){
    const v=grade(id,cases(id),result.stdout,id);
    const failure=v.checks.find(c=>!c.passed);
    if(failure)throw Error(id+": "+JSON.stringify(failure)+" "+v.logs.slice(0,100));
  }
}
async function suite(lang){
 const run=await runWorker(lang,playground[lang],"10 20\n-5\n");
 assert.equal(run.stdout?.trim(),"25",lang+" stdin: "+(run.stderr||run.error));
 const broken=await runWorker(lang,({java:"class Main { public static void main(String[] args) { int i = ; }}",python:"print(1/0)",cpp:"int main() { int v = ; }",javascript:"let n = ;"})[lang]);
 assert.ok(!broken.ok&&broken.stderr,lang+" must report errors");
 const models=args.length>1?args.slice(1):orderedModels;
 for(let i=0;i<models.length;i+=8){
   const ids=models.slice(i,i+8);
   try{await check(lang,ids);}
   catch(e){
     console.error(lang,ids[0],e.message);
     if(ids.length===1)throw e;
     for(const id of ids)try{await check(lang,[id]);}catch(error){console.error("FAILED",lang,id,error.message);process.exitCode=1;}
   }
 }
 console.log(lang,models.length+(lab?" lab programs checked.":" solutions checked against "+models.reduce((n,id)=>n+testCases(id).length,0)+" cases."));
}
const results=await Promise.allSettled((args[0]?[args[0]]:languages.map(l=>l.id)).map(suite));
for(const r of results)if(r.status==="rejected"){console.error(r.reason);process.exitCode=1;}
