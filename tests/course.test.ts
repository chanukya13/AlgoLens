import test from "node:test";
import assert from "node:assert/strict";
import {topics,orderedModels,learningStep,type ModelId} from "../lib/algorithms/topics.ts";
import {getAlgorithm} from "../lib/algorithms/index.ts";
import {approachesFor} from "../lib/algorithms/approaches/index.ts";
import {course} from "../lib/algorithms/course/index.ts";
import {parseLessonInput} from "../lib/algorithms/foundations.ts";
import {appendEvents,decodeData,emptyData,toggleLesson} from "../lib/learning/repository.ts";

function check(id:ModelId,values:number[]|string,result:string|number|number[],p?:number){
 const a=typeof values==="string"?parseLessonInput(id,values):values;
 for(const m of approachesFor(id)){
  const t=m.run(a,p);
  assert.deepEqual(t.steps.at(-1)?.result?.value,result,id+" · "+m.title+" · "+JSON.stringify(a));
 }
}

test("the path is unique and every prerequisite precedes the topic it unlocks",()=>{
 assert.deepEqual(topics.slice(0,7).map(t=>t.name),["Number Theory","Sorting","Searching","Arrays","Two Pointers","Prefix Sum","Sliding Window"]);
 assert.equal(new Set(orderedModels).size,orderedModels.length);
 const previous=new Set<string>();
 for(const [i,t] of topics.entries()){
  assert.ok(t.primer.length>60);
  for(const name of t.requires)assert.ok(previous.has(name),name+" before "+t.name);
  previous.add(t.name);
  for(const [j,id] of t.models.entries()){
   const nav=learningStep(id);
   assert.equal(nav.order,i+1);
   assert.equal(nav.topic,t);
   assert.equal(nav.next,t.models[j+1]??topics[i+1]?.models[0]);
   assert.equal(nav.nextTopic,j===4?topics[i+1]:t);
   assert.ok(getAlgorithm(id));
  }
 }
 assert.equal(course.length,32);
});

test("lesson completion persists independently of graded history and preserves old browser data",()=>{
 const legacy=decodeData(JSON.stringify({version:2,events:[]}));
 assert.deepEqual(legacy.completed,[]);
 const marked=toggleLesson(toggleLesson(legacy,"bubble-sort"),"digit-sum");
 assert.deepEqual(marked.completed,["digit-sum","bubble-sort"]);
 assert.deepEqual(appendEvents(marked,[]),marked);
 assert.deepEqual(decodeData(JSON.stringify(marked)),marked);
 assert.deepEqual(toggleLesson(marked,"digit-sum").completed,["bubble-sort"]);
 assert.deepEqual(legacy,emptyData());
 assert.deepEqual(decodeData(JSON.stringify({...legacy,completed:[{},null,"deleted","gcd","gcd"]})).completed,["gcd"]);
 assert.equal(orderedModels.find(id=>!marked.completed.includes(id)),"number-palindrome");
});

test("numeric methods handle zero, mirrored digits, bit boundaries and recursive bases",()=>{
 for(const n of [0,1,2,7,10,11,37,101,1023,32768,65535]){
  const digits=[...String(n)];
  check("digit-sum",[n],digits.reduce((s,c)=>s+Number(c),0));
  check("number-palindrome",[n],String(digits.reverse().join("")===String(n)));
  check("power-of-two",[n],String(Number.isInteger(Math.log2(n))));
  check("bit-complement",[n],2**n.toString(2).length-1-n);
 }
 for(const [i,v] of [0,1,1,2,3,5,8,13,21,34,55,89,144].entries())check("fibonacci",[i],v);
 for(const n of [0,1,2,3,10,18,30])check("power-two-n",[n],2**n);
});

function* sequences(n:number):Generator<number[]>{
 if(!n){yield [];return;}
 for(const a of sequences(n-1))for(const v of [0,1,2])yield [...a,v];
}
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const ascending=(a:number,b:number)=>a-b;
test("short arrays, windows, linked lists and pair searches match independent enumerations",()=>{
 for(let n=0;n<=4;n++)for(const a of sequences(n)){
  const sorted=[...a].sort(ascending),signed=a.map(v=>v-1),bits=a.map(v=>v%2);
  check("sort-colors",a,sorted);
  check("merge-sort",a,sorted);
  check("search-insert",sorted,sorted.filter(x=>x<1).length,1);
  check("consecutive-ones",bits,Math.max(...bits.join("").split("0").map(s=>s.length)));
  const pairs=a.flatMap((v,j)=>a.slice(0,j).map((u,i)=>({v,u,i,j})));
  const two=pairs.find(({v,u})=>v+u===2);
  check("two-sum",a,two?[two.i,two.j]:[],2);
  check("stock-profit",a,Math.max(0,...pairs.map(({v,u})=>v-u)));
  check("water-container",a,Math.max(0,...pairs.map(({v,u,i,j})=>(j-i)*Math.min(v,u))));
  const survivors=a.filter(x=>x!==1);
  check("remove-element",a,survivors.length,1);
  for(const m of approachesFor("remove-element"))assert.deepEqual(m.run(a,1).steps.at(-1)?.array.slice(0,survivors.length),survivors);
  check("remove-list-value",a,survivors,1);
  check("list-palindrome",a,String(a.join("")===[...a].reverse().join("")));
  const blocks=signed.flatMap((_,i)=>signed.slice(i).map((_,j)=>[i,i+j+1]));
  if(n)check("max-subarray",signed,Math.max(...blocks.map(([i,j])=>sum(signed.slice(i,j)))));
  check("highest-altitude",signed,Math.max(0,...signed.map((_,i)=>sum(signed.slice(0,i+1)))));
  check("valid-splits",signed,signed.slice(1).filter((_,i)=>sum(signed.slice(0,i+1))>=sum(signed.slice(i+1))).length);
  const positive=a.map(x=>x+1);
  const options=blocks.filter(([i,j])=>sum(positive.slice(i,j))>=4).map(([i,j])=>j-i);
  check("shortest-window",positive,options.length?Math.min(...options):0,4);
  for(let k=0;k<=n;k++){
   if(k)check("range-sums",signed,signed.slice(k-1).map((_,i)=>sum(signed.slice(i,i+k))),k);
   const valid=blocks.filter(([i,j])=>bits.slice(i,j).filter(x=>x===0).length<=k);
   check("flip-ones",bits,Math.max(0,...valid.map(([i,j])=>j-i)),k);
  }
 }
 check("water-container",[2147483647,1,2147483647],4294967294);
 check("max-subarray",[-2147483648,-1],-1);
 check("max-subarray",[2147483647,2147483647],4294967294);
 check("two-sum",[-2147483648,2147483647],[0,1],-1);
});

test("strings keep ASCII, case, trailing spaces and cascades intact",()=>{
 for(const s of ["","  ","a","Aa","abbaca","aaabba","so  many WORDS   ","A B!eOu","a0a"]){
  check("last-word",s,s.trim().split(/ +/).at(-1)!.length);
  const vowels=s.match(/[aeiou]/gi)??[];
  check("reverse-vowels",s,s.replace(/[aeiou]/gi,()=>vowels.pop()!));
  let prev=s;
  while(/(.)\1/.test(prev))prev=prev.replace(/(.)\1/g,"");
  check("adjacent-pairs",s,prev);
 }
 check("minimum-add",")())((",4);
 check("minimum-add","",0);
 check("minimum-add","(())",0);
});

test("queue front expiration is inclusive and service ends on the selected turn",()=>{
 check("recent-calls",[],[]);
 check("recent-calls",[0,3000,3001,6000,9001],[1,2,2,3,1]);
 check("ticket-time",[2,3,2],6,2);
 check("ticket-time",[5,1,1,1],8,0);
 check("ticket-time",[9,2,3,8],6,1);
});
test("grid coordinates and complete trees preserve shape and node identity",()=>{
 check("transpose",[1,2,3,4,5,6],[1,4,2,5,3,6],3);
 check("rotate-image",[1,2,3,4,5,6,7,8,9],[7,4,1,8,5,2,9,6,3],3);
 for(let n=0;n<=24;n++){
  const a=Array.from({length:n},(_,i)=>i%2?i:-i);
  check("tree-depth",a,n?n.toString(2).length:0);
  check("tree-left-leaves",a,sum(a.slice(Math.floor(n/2)).filter(i=>i>0)));
 }
});
test("invalid domains are rejected before running either solution",()=>{
 const invalid:[ModelId,number[],number?][]=[
 ["sort-colors",[3]],["digit-sum",[-1]],["max-subarray",[]],["stock-profit",[-1]],["consecutive-ones",[2]],["search-insert",[2,1],1],
 ["shortest-window",[1,0],3],["shortest-window",[1],0],["flip-ones",[0,1],3],["range-sums",[2,0],0],
 ["ticket-time",[1,0],0],["ticket-time",[2],1],["recent-calls",[5,5]],["recent-calls",[-2]],
 ["rotate-image",[1,2],2],["transpose",[1,2,3],2],["power-two-n",[31]],["fibonacci",[13]],["minimum-add",[65]]
 ];
 for(const [id,a,k] of invalid)for(const m of approachesFor(id))assert.throws(()=>m.run(a,k),id);
});
test("a transpose creates a second, correctly shaped grid without replacing the input",()=>{
 const a=[1,2,3,4,5,6];
 for(const m of approachesFor("transpose")){
  const t=m.run(a,3),last=t.steps.at(-1)!;
  assert.equal(last.gridColumns,3);
  assert.deepEqual(last.array,a);
  assert.equal(last.structure?.columns,2);
  assert.deepEqual(last.structure?.items.map(item=>item.value),[1,4,2,5,3,6]);
  assert.ok(Object.isFrozen(last.structure));
 }
});
