// Compile or run the fixed teaching examples only. No student input is executed.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { algorithms } from "../lib/algorithms/index.ts";
import { approachesFor } from "../lib/algorithms/approaches/index.ts";
import { exercises,exerciseSource } from "../lib/algorithms/exercises/index.ts";
import { scalarProblems,textProblems,listProblems } from "../lib/algorithms/topics.ts";
const dir=mkdtempSync(join(tmpdir(),"algolens-exercises-"));
function run(cmd,...args){
 const r=spawnSync(cmd,args,{cwd:dir,encoding:"utf8",timeout:60000});
 if(r.error||r.status)throw Error(cmd+" failed\n"+(r.error||r.stderr||r.stdout));
}
let js="",py="from types import SimpleNamespace as Node\n",java="import java.util.*;\nclass Checks {\n",cpp="#include <cassert>\n",cases=0;
const javaCalls=[],cppCalls=[];
const programs=[...exercises,...algorithms.flatMap(a=>approachesFor(a.id)
 .filter(m=>m.key!=="reference"&&"rows" in m)
 .map(m=>({spec:{id:a.id,rows:m.rows},definition:{run:m.run,presets:a.presets}})))];
try{
 for(const [index,{spec,definition}] of programs.entries()){
  const code=lang=>exerciseSource(spec,lang).map(row=>row.text).join("\n")+"\n";
  const id=spec.id, name=spec.rows.find(row=>row.id==="signature").python.match(/^def (\w+)/)[1];
  const scope="P"+index;
  js+="{\n"+code("javascript");
  py+=code("python");
  java+="static class "+scope+" {\n"+code("java");
  const src=code("cpp");
  cpp+=src.split("\n").filter(l=>l.startsWith("#")).join("\n")+"\nnamespace "+scope+" {\n"+src.replace(/^#.*$/gm,"");
  const list=listProblems.has(id),scalar=scalarProblems.has(id),str=textProblems.has(id);
  if(list){
   java+="static Node list(int[] a){ Node h=null; for(int i=a.length-1;i>=0;--i){Node t=new Node();t.next=h;t.value=a[i];h=t;}return h;}\n";
   cpp+="Node* list(vector<Node>& v){Node* h=nullptr;for(auto it=v.rbegin();it!=v.rend();++it){it->next=h;h=&*it;}return h;}\n";
  }
  if(id==="linked-list"||id==="remove-list-value"){
   js+="function readList(node){const a=[];while(node){a.push(node.value);node=node.next;}return a;}\n";
   py+="def readList(node):\n    a=[]\n    while node:\n        a.append(node.value)\n        node=node.next\n    return a\n";
   java+="static int[] readList(Node node){List<Integer> a=new ArrayList<>();while(node!=null){a.add(node.value);node=node.next;}return a.stream().mapToInt(Integer::intValue).toArray();}\n";
   cpp+="vector<int> readList(Node* n){vector<int> a;while(n){a.push_back(n->value);n=n->next;}return a;}\n";
  }
  java+="static void check(){\n";
  cpp+="void check(){\n";
  for(const {array:a,parameter:p} of definition.presets){
   cases++;
   const out=definition.run(a,p).steps.at(-1).result.value;
   const values=a.join(","),text=JSON.stringify(String.fromCharCode(...a));
   const tail=(p===undefined?"":","+p)+(id==="recursive-count"&&spec.rows[0].java.includes("int i)")?",0":"");
   const fn=arg=>id==="linked-list"||id==="remove-list-value"?"readList("+name+"("+arg+tail+"))":name+"("+arg+tail+")";
   const linked=(lang)=>a.reduceRight((next,x)=>lang==="js"?"{value:"+x+",next:"+next+"}":"Node(value="+x+",next="+next+")",lang==="js"?"null":"None");
   const regular=scalar?String(a[0]):str?text:JSON.stringify(a);
   const expected=spec.rows.find(r=>r.id==="signature").java.includes("boolean")?out:JSON.stringify(out);
   if(id==="hash-table"){
    const entries=Object.entries(JSON.parse(out));
    const pairs=entries.map(([k,v])=>k+","+v);
    java+="if(!"+fn("new int[]{"+values+"}")+".equals(Map.of("+pairs.join(",")+")))throw new AssertionError();\n";
    cpp+="assert(("+fn("vector<int>{"+values+"}")+" == unordered_map<int,int>{"+pairs.map(x=>"{"+x+"}").join(",")+"}));\n";
    py+="assert "+fn(regular)+" == {"+entries.map(([k,v])=>k+":"+v).join(",")+"}\n";
    js+="if(JSON.stringify("+fn(regular)+")!==JSON.stringify("+out+"))throw Error('map');\n";
    continue;
   }
   js+="if(JSON.stringify("+fn(list?linked("js"):regular)+")!==JSON.stringify("+expected+"))throw Error('"+id+"');\n";
   py+="assert "+fn(list?linked("py"):regular)+" == "+(expected==="true"?"True":expected==="false"?"False":expected)+", '"+id+"'\n";
   const arg="new int[]{"+values+"}";
   const javaExpr=fn(str||scalar?regular:list?"list("+arg+")":arg);
   const wide=spec.rows.find(r=>r.id==="signature").java.includes("static long ")||id==="lcm"||id==="minimum-window"||id==="diagonal-sum";
   const equal=Array.isArray(out)?id.startsWith("tree-")?javaExpr+".equals(Arrays.asList("+out.join(",")+"))":
    "Arrays.equals("+javaExpr+",new "+((id.endsWith("-sums")||id==="prefix-sum")?"long":"int")+"[]{"+out.join(",")+"})":
    ["reverse-string","reverse-vowels","adjacent-pairs"].includes(id)?javaExpr+".equals("+expected+")":javaExpr+"=="+expected+(wide?"L":"");
   java+="if(!("+equal+")) throw new AssertionError(\""+id+"\");\n";
   const v=list?"vector<Node> v{"+a.map(x=>"{"+x+",nullptr}").join(",")+"};":str||scalar?"":"vector<int> v{"+values+"};";
   const cppOutput=Array.isArray(out)?"vector<"+((id.endsWith("-sums")||id==="prefix-sum")?"long long":"int")+">{"+out.join(",")+"}":expected;
   cpp+="{"+v+"assert(("+fn(list?"list(v)":str||scalar?regular:"v")+"=="+cppOutput+"));}\n";
  }
  cpp+="}}\n";java+="}}\n";js+="}\n";
  javaCalls.push(scope+".check();");cppCalls.push(scope+"::check();");
 }
 const all={"checks.js":js,"checks.py":py,"Checks.java":java+"public static void main(String[] args){"+javaCalls.join("")+"}}\n","checks.cpp":cpp+"int main(){"+cppCalls.join("")+"}\n"};
 for(const file in all)writeFileSync(join(dir,file),all[file]);
 for(const [cmd,...args] of [[process.execPath,"checks.js"],["python3","checks.py"],["java","Checks.java"],["g++","-std=c++17","checks.cpp","-o","checks"]]){
  try{
   run(cmd,...args);
   if(cmd==="g++")run("./checks");
   console.log(cmd+" matched "+cases+" presets across "+programs.length+" mapped solutions.");
  }catch(e){console.error(e.message);process.exitCode=1;}
 }
}finally{rmSync(dir,{recursive:true,force:true});}
