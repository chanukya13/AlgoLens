import test from "node:test";
import assert from "node:assert/strict";
import { algorithms,getAlgorithm } from "../lib/algorithms/index.ts";
import type { ModelId } from "../lib/algorithms/topics.ts";
import { topics,topicFor,displayResult } from "../lib/algorithms/topics.ts";
import { problemInfo } from "../lib/algorithms/problem-info.ts";
import { exercises } from "../lib/algorithms/exercises/index.ts";
import { formatLessonInput,parseLessonInput } from "../lib/algorithms/foundations.ts";
import { challenges } from "../lib/learning/challenges.ts";
import { variants,execute,outcome } from "../lib/learning/variants.ts";
import { generateAssessment } from "../lib/learning/mastery.ts";

function run(id:ModelId,a:readonly number[],p?:number){
 return getAlgorithm(id)!.run(a,p);
}
const answer=(id:ModelId,a:readonly number[],p?:number)=>outcome(run(id,a,p)).value;
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
function* arrays(n:number):Generator<number[]>{
 if(n===0){yield [];return;}
 for(const prefix of arrays(n-1))for(const x of [-2,0,3])yield [...prefix,x];
}
test("16 topics offer 80 different named problems, with working examples and a challenge per topic",()=>{
 assert.equal(topics.length,16);
 assert.equal(exercises.length,68);
 assert.equal(variants.length,83);
 assert.equal(new Set(algorithms.map(a=>a.id)).size,80);
 for(const t of topics){
  assert.equal(t.models.length,5);
  assert.equal(new Set(t.models.map(id=>problemInfo(id).name)).size,5);
  assert.ok(challenges.some(c=>c.algorithm&&topicFor(c.algorithm)===t),t.name);
  for(const id of t.models){
   const detail=problemInfo(id),a=getAlgorithm(id)!;
   assert.equal(topicFor(id),t);
   assert.ok(detail.description.length>30&&detail.constraints.length>=2&&detail.returns,id);
   assert.ok(a.presets.length>=2);
   for(const p of a.presets){
    assert.deepEqual(parseLessonInput(id,formatLessonInput(id,p.array)),p.array);
    const result=answer(id,p.array,p.parameter);
    assert.ok(displayResult(id,result).length>0,id);
   }
   for(const seed of [0,1,2,3])for(const q of generateAssessment(id,seed)){
    if(q.options)assert.equal(new Set(q.options.map(o=>o.label)).size,q.options.length,q.id);
   }
  }
 }
});
test("array, hash table, linked list, sorting and pointer exercises agree with independent short cases",()=>{
 for(let n=0;n<=4;n++)for(const a of arrays(n)){
  const sorted=[...a].sort((x,y)=>x-y);
  if(n){
   assert.equal(answer("array-maximum",a),Math.max(...a));
   assert.equal(answer("list-middle",a),a[Math.floor(n/2)]);
  }
  assert.equal(answer("list-length",a),n);
  assert.equal(answer("distinct-count",a),new Set(a).size);
  assert.equal(answer("first-duplicate",a),a.findIndex((v,i)=>a.indexOf(v)<i));
  assert.deepEqual(answer("next-greater",a),a.map((x,i)=>a.slice(i+1).find(v=>v>x)??-1));
  assert.deepEqual(answer("selection-sort",a),sorted);
  assert.deepEqual(answer("insertion-sort",a),sorted);
  assert.deepEqual(answer("reverse-array",a),[...a].reverse());
  assert.deepEqual(answer("move-zeroes",a),[...a.filter(v=>v!==0),...a.filter(v=>v===0)]);
  assert.equal(answer("pivot-index",a),a.findIndex((_,i)=>sum(a.slice(0,i))===sum(a.slice(i+1))));
  for(const target of [-2,0,1,3]){
   assert.equal(answer("linear-search",a,target),a.indexOf(target));
   assert.equal(answer("recursive-count",a,target),a.filter(x=>x===target).length);
   assert.equal(answer("first-occurrence",sorted,target),sorted.indexOf(target));
   assert.equal(answer("upper-bound",sorted,target),sorted.filter(x=>x<=target).length);
   let count=0;
   for(let i=0;i<n;i++)for(let j=i+1;j<=n;j++)if(sum(a.slice(i,j))===target)count++;
   assert.equal(answer("subarray-count",a,target),count);
  }
  for(let k=1;k<=n;k++){
   const windows=a.slice(k-1).map((_,i)=>a.slice(i,i+k));
   assert.equal(answer("minimum-window",a,k),Math.min(...windows.map(sum)));
   assert.equal(answer("window-evens",a,k),Math.max(...windows.map(w=>w.filter(x=>x%2===0).length)));
  }
 }
});
test("queue rotations and elimination wrap around without losing duplicates",()=>{
 assert.deepEqual(answer("rotate-queue",[],23),[]);
 for(let n=1;n<=8;n++)for(let k=1;k<=12;k++){
  const a=Array.from({length:n},(_,i)=>i+10);
  assert.deepEqual(answer("rotate-queue",a,k),[...a.slice(k%n),...a.slice(0,k%n)]);
  let survivor=0;
  for(let i=2;i<=n;i++)survivor=(survivor+k)%i;
  assert.equal(answer("last-remaining",a,k),a[survivor]);
 }
 assert.equal(answer("last-remaining",[1,1,1],2),1);
});
test("characters stay literal in text exercises, including spaces and quotes",()=>{
 for(const s of ["","Aa B","yYeE!","  ", 'a"b']){
  assert.equal(answer("count-vowels",parseLessonInput("count-vowels",s)),s.match(/[aeiou]/gi)?.length??0);
  const reversed=answer("reverse-string",parseLessonInput("reverse-string",s));
  assert.equal(reversed,[...s].reverse().join(""));
  assert.equal(displayResult("reverse-string",reversed),JSON.stringify(reversed));
 }
 for(const s of ["","()","(())()","()()"])assert.equal(answer("balanced-parentheses",parseLessonInput("balanced-parentheses",s)),"true");
 for(const s of [")(","())","(()"])assert.equal(answer("balanced-parentheses",parseLessonInput("balanced-parentheses",s)),"false");
});
test("rectangular grids keep coordinates and totals, and diagonal steps visit exactly the main diagonal",()=>{
 const grid=[1,-2,4,6,3,5];
 assert.deepEqual(answer("row-sums",grid,3),[3,14]);
 assert.deepEqual(answer("column-sums",grid,3),[7,1,9]);
 const t=run("diagonal-sum",[1,2,3,4,5,6,7,8,9],3);
 assert.equal(outcome(t).value,15);
 assert.deepEqual(t.steps.filter(s=>s.lineId==="cell").map(s=>s.highlights[0].indices[0]),[0,4,8]);
 assert.ok(t.steps.every(s=>s.gridColumns===3));
 assert.deepEqual(answer("row-sums",[2147483647,2147483647],2),[4294967294]);
});
test("binary tree traversals use node identity and freeze the visit history",()=>{
 const a=[8,4,12,2,4,10];
 for(const [id,indices] of [["tree-preorder",[0,1,3,4,2,5]],["tree-inorder",[3,1,4,0,5,2]],["tree-postorder",[3,4,1,5,2,0]]] as const){
  const t=run(id,a);
  assert.deepEqual(outcome(t).value,indices.map(i=>a[i]));
  assert.deepEqual(t.steps.at(-1)!.treeVisited,indices);
  assert.deepEqual(t.steps[0].treeVisited,[]);
  assert.ok(t.steps.every(s=>Object.isFrozen(s.treeVisited)));
  assert.deepEqual(answer(id,[]),[]);
 }
});
test("bit masks, GCD, LCM, prime and factorial handle boundaries",()=>{
 for(const n of [0,1,42,32768,65535]){
  const bits=n.toString(2).padStart(16,"0");
  assert.equal(answer("count-bits",[n]),bits.split("1").length-1);
  for(let k=0;k<16;k++){
   const bit=Number(bits[15-k]);
   assert.equal(answer("test-bit",[n],k),bit);
   assert.equal(answer("toggle-bit",[n],k),n+(bit?-1:1)*2**k);
  }
 }
 assert.equal(answer("gcd",[42,56]),14);
 assert.equal(answer("lcm",[999999,1000000]),999999000000);
 assert.equal(answer("factorial",[12]),479001600);
 assert.equal(answer("factorial",[0]),1);
 for(const n of [2,3,5,29,999983])assert.equal(answer("is-prime",[n]),"true");
 for(const n of [0,1,4,9,49,1000000])assert.equal(answer("is-prime",[n]),"false");
});
test("invalid input domains fail before a broken or stale output can be shown",()=>{
 const bad:[ModelId,number[],number?][]=[
  ["array-maximum",[]],["list-middle",[]],["rotate-queue",[1],25],["last-remaining",[],1],
  ["balanced-parentheses",[65]],["factorial",[13]],["is-prime",[-1]],["first-occurrence",[2,1],1],
  ["upper-bound",[1]],["row-sums",[1,2,3],2],["diagonal-sum",[1,2,3,4,5,6],2],
  ["test-bit",[65536],0],["toggle-bit",[2],16],["count-bits",[0,1]],["gcd",[12]],["lcm",[0,2]],
  ["window-evens",[2],2],["minimum-window",[],0]
 ];
 for(const [id,array,parameter] of bad)assert.equal(execute(id,{array,parameter}).status,"invalid",id);
});
