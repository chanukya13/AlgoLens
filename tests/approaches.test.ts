import test from "node:test";
import assert from "node:assert/strict";
import { algorithms, getAlgorithm } from "../lib/algorithms/index.ts";
import { approachesFor } from "../lib/algorithms/approaches/index.ts";
import { languages } from "../lib/algorithms/languages.ts";
import { sortedProblems, matrixProblems, textProblems, windowProblems, type ModelId } from "../lib/algorithms/topics.ts";
import { MAX_TRACE_STEPS } from "../lib/algorithms/trace.ts";
import { createPlayback, playbackReducer } from "../lib/playback.ts";
import { generatePredictions } from "../lib/learning/predictions.ts";
import type {Trace} from "../lib/algorithms/types.ts";

function verifyAnswer(trace:Trace,reference:Trace){
 const result=trace.steps.at(-1)!.result!.value;
 const expected=reference.steps.at(-1)!.result!.value;
 // Searching for any match can return a different occurrence.
 if(trace.algorithm==="binary-search"&&expected!==-1){
  assert.equal(typeof result,"number");
  assert.equal(trace.input.array[Number(result)],trace.input.parameter);
 }else assert.deepEqual(result,expected,trace.algorithm+" / "+trace.approach);
}

for(const lesson of algorithms){
 test(lesson.id+" offers multiple executable, source-mapped approaches",()=>{
  const methods=approachesFor(lesson.id);
  assert.ok(methods.length>=2);
  assert.equal(methods.filter(m=>m.key==="reference").length,1);
  assert.equal(new Set(methods.map(m=>m.key)).size,methods.length);
  for(const {id:lang} of languages){
   const sources=methods.map(m=>m.source(lang).map(line=>line.text).join("\n"));
   assert.equal(new Set(sources).size,methods.length,lang);
  }
  for(const method of methods){
   assert.ok(method.title&&method.idea&&method.time&&method.space);
   assert.ok(method.timeWhy.length>20&&method.spaceWhy.length>20);
   const ids=languages.map(({id})=>{
    const lines=method.source(id);
    const keys=new Set(lines.map(l=>l.id));
    assert.equal(keys.size,lines.length,method.title+" "+id);
    return keys;
   });
   for(const {array,parameter} of lesson.presets){
    const trace=method.run(Object.freeze([...array]),parameter);
    assert.ok(Object.isFrozen(trace)&&Object.isFrozen(trace.steps));
    assert.equal(trace.algorithm,lesson.id);
    if(method.key!=="reference")assert.equal(trace.approach,method.key);
    assert.deepEqual(trace.input.array,array);
    assert.deepEqual(trace,method.run(array,parameter));
    verifyAnswer(trace,lesson.run(array,parameter));
    for(const [index,step] of trace.steps.entries()){
     assert.equal(step.index,index);
     assert.ok(Object.isFrozen(step)&&Object.isFrozen(step.array)&&Object.isFrozen(step.variables)&&Object.isFrozen(step.highlights));
     assert.equal(step.terminal,index===trace.steps.length-1);
     assert.ok(step.action&&step.reasoning);
     assert.ok(ids.every(set=>set.has(step.lineId)),method.title+" / "+step.lineId);
     for(const h of step.highlights)assert.ok(h.indices.every(i=>i>=0&&i<step.array.length),method.title);
    }
    for(const q of generatePredictions(trace))assert.ok(q.at>=0&&q.at<trace.steps.length-1);
   }
  }
 });
}

function stress(id:ModelId):[number[],number?]{
 const a=Array.from({length:24},(_,i)=>[2147483647,-2147483648,0,-1,1,0][i%6]);
 if(id==="digit-sum"||id==="number-palindrome")return [[1000000]];
 if(id==="bit-complement"||id==="power-of-two")return [[65535]];
 if(id==="fibonacci")return [[12]];
 if(id==="power-two-n")return [[30]];
 if(id==="stock-profit"||id==="water-container")return [a.map(v=>Math.max(0,v))];
 if(id==="shortest-window")return [a.map(v=>Math.max(1,v)),2147483647];
 if(id==="flip-ones"||id==="consecutive-ones")return [a.map((_,i)=>i%2),id==="flip-ones"?4:undefined];
 if(id==="sort-colors")return [a.map((_,i)=>i%3)];
 if(id==="recent-calls")return [a.map((_,i)=>i*1000)];
 if(id==="ticket-time")return [a.map(()=>24),23];
 if(id==="factorial")return [[12]];
 if(id==="is-prime")return [[999983]];
 if(id==="gcd"||id==="lcm")return [[999983,999979]];
 if(id==="toggle-bit"||id==="test-bit")return [[65535],15];
 if(id==="count-bits")return [[65535]];
 if(matrixProblems.has(id))return id==="diagonal-sum"||id==="rotate-image"?[a.slice(0,16),4]:[a,6];
 if(textProblems.has(id))return [Array.from((id==="balanced-parentheses"||id==="minimum-add"?"()":"zA").repeat(12),s=>s.charCodeAt(0))];
 if(sortedProblems.has(id))return [a.sort((a,b)=>a-b),0];
 if(id==="rotate-queue"||id==="last-remaining")return [a,24];
 if(windowProblems.has(id))return [a,12];
 if(id.endsWith("-sort"))return [a.map((_,i)=>24-i)];
 return [a,getAlgorithm(id)!.parameterLabel?0:undefined];
}

test("maximum-length and wide-integer inputs agree with the lesson within the playback budget",()=>{
 for(const lesson of algorithms){
  const args=stress(lesson.id);
  const reference=lesson.run(...args);
  for(const m of approachesFor(lesson.id)){
   const trace=m.run(...args);
   assert.ok(trace.steps.length<=MAX_TRACE_STEPS);
   verifyAnswer(trace,reference);
  }
 }
});

test("invalid domains stay invalid across methods",()=>{
 const bad:[ModelId,number[],number?][]=[
  ["binary-search",[4,1],1],["first-occurrence",[3,0],3],["two-pointers",[1,0],1],
  ["array-maximum",[]],["list-middle",[]],["list-length",Array(25).fill(0)],
  ["minimum-window",[1],2],["sliding-window",[],0],["window-evens",[1,2],-1],
  ["gcd",[0,30]],["diagonal-sum",[1,2,3,4],1],["factorial",[13]],["test-bit",[1],16],
  ["balanced-parentheses",[65]],["rotate-queue",[1],25],["last-remaining",[],2]
 ];
 for(const [id,array,p] of bad)for(const m of approachesFor(id))assert.throws(()=>m.run(array,p),m.title);
});

test("node reversal traces keep every intermediate link acyclic",()=>{
 for(const m of approachesFor("linked-list"))for(const step of m.run([8,8,2,4]).steps){
  const chain=new Map(step.structure!.items.map(i=>[i.label,i.next]));
  for(const label of chain.keys()){
   const seen=new Set<string>();
   for(let i:string|undefined=label;i&&i!=="null";i=chain.get(i)){
    assert.ok(!seen.has(i),m.title+" "+step.lineId);
    seen.add(i);
   }
  }
 }
});

test("switch to a longer trace resets position and keeps speed, previous restores the same snapshot",()=>{
 const runs=approachesFor("list-length").map(m=>m.run([6,6,6,7]));
 const first=runs.at(-1)!.steps,second=runs[1].steps;
 assert.ok(second.length>first.length);
 let state=playbackReducer(createPlayback(first.length),{type:"speed",speed:2});
 state=playbackReducer(state,{type:"play"});
 state=playbackReducer(state,{type:"tick"});
 state=playbackReducer(state,{type:"reset",length:second.length});
 assert.deepEqual(state,{index:0,playing:false,length:second.length,speed:2});
 const frame=second[state.index];
 state=playbackReducer(state,{type:"next"});
 state=playbackReducer(state,{type:"previous"});
 assert.equal(second[state.index],frame);
});
