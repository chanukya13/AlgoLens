import test from "node:test";
import assert from "node:assert/strict";
import { algorithms } from "../lib/algorithms/index.ts";
import { binarySearch } from "../lib/algorithms/binary-search.ts";
import { bubbleSort } from "../lib/algorithms/bubble-sort.ts";
import { slidingWindow } from "../lib/algorithms/sliding-window.ts";
import { parseArray,parseParameter } from "../lib/algorithms/trace.ts";
import type { AlgorithmDefinition,Trace } from "../lib/algorithms/types.ts";
const terminal=(t:Trace)=>t.steps.at(-1)!;
function validate(t:Trace,a:AlgorithmDefinition){
  assert.equal(t.algorithm,a.id);assert.ok(t.steps.length>0);assert.equal(terminal(t).terminal,true);
  assert.equal(t.steps.filter(s=>s.terminal).length,1);
  assert.ok(terminal(t).result);assert.ok(Object.isFrozen(t));assert.ok(Object.isFrozen(t.steps));
  t.steps.forEach((s,i)=>{
    assert.equal(s.index,i);assert.ok(a.code.some(l=>l.id===s.lineId));
    assert.equal(s.array.length,t.input.array.length);
    assert.ok(s.reasoning&&s.action);assert.ok(Object.isFrozen(s));assert.ok(Object.isFrozen(s.array));assert.ok(Object.isFrozen(s.variables));
    assert.ok(Object.isFrozen(s.pointers));assert.ok(Object.isFrozen(s.ranges));assert.ok(Object.isFrozen(s.highlights));
    s.pointers.forEach(p=>assert.ok(Number.isInteger(p.index)));
    s.highlights.forEach(h=>{assert.ok(Object.isFrozen(h.indices));h.indices.forEach(n=>assert.ok(n>=0&&n<s.array.length));});
    s.ranges.forEach(r=>assert.ok(r.start>=0&&r.start<=r.end&&r.end<s.array.length));
    assert.equal(!!s.result,s.terminal);
  });
  assert.deepEqual(t.steps[0].array,t.input.array);
}
for(const a of algorithms){
  test(a.name+" presets produce immutable, deterministic, mapped traces",()=>{
    for(const p of a.presets){const t=a.run(p.array,p.parameter);validate(t,a);assert.deepEqual(t,a.run(p.array,p.parameter));}
  });
}
test("binary search: empty, not found, duplicates, boundaries, single element",()=>{
  for(const xs of [[],[7],[1,2,2,4,8],[-10,-5,0,8],[-2147483648,2147483647]]){
    for(const target of [-2147483648,-10,-5,0,1,2,4,7,8,99,2147483647]){
      const t=binarySearch(xs,target),value=terminal(t).result!.value as number;
      if(xs.includes(target)){assert.ok(value>=0);assert.equal(xs[value],target);}else assert.equal(value,-1);
      for(const s of t.steps){if(xs.includes(target)&&s.ranges.length)assert.ok(xs.slice(s.ranges[0].start,s.ranges[0].end+1).includes(target));}
    }
  }
});
test("binary search: logarithmic midpoint count",()=>{const t=binarySearch(Array.from({length:24},(_,i)=>i),99);assert.ok(t.steps.filter(s=>s.lineId==="mid").length<=Math.floor(Math.log2(24))+1);});
test("binary search rejects unsorted, invalid and missing input",()=>{
  assert.throws(()=>binarySearch([2,1],1),/ascending/);
  assert.throws(()=>binarySearch([1,1.5],1),/integers/);
  assert.throws(()=>binarySearch([1]),/target/);assert.throws(()=>binarySearch([1],NaN),/target/);
});
test("bubble sort: sorted output with original input untouched",()=>{
  for(const values of [[],[1],[0,0],[-3,-5,2],[5,4,3,2,1],[4,1,2,4,1],[2147483647,-2147483648]]){
    const original=[...values],t=bubbleSort(values);
    assert.deepEqual(terminal(t).array,[...values].sort((x,y)=>x-y));assert.deepEqual(values,original);
    for(const s of t.steps){for(const r of s.ranges){assert.deepEqual(s.array.slice(r.start),[...original].sort((x,y)=>x-y).slice(r.start));}}
  }
});
test("bubble sort: correct instrumentation and early exit",()=>{
  const reverse=bubbleSort([5,4,3,2,1]);assert.equal(terminal(reverse).variables.comparisons,10);assert.equal(terminal(reverse).variables.swaps,10);
  const sorted=bubbleSort([1,2,3,4,5]);assert.equal(terminal(sorted).variables.comparisons,4);assert.equal(terminal(sorted).variables.swaps,0);
  const t=bubbleSort([2,1]);assert.deepEqual(t.steps.find(s=>s.lineId==="assign")!.array,[1,1]);assert.equal(t.steps.find(s=>s.lineId==="assign")!.variables.temp,2);assert.deepEqual(t.steps.find(s=>s.lineId==="swap")!.array,[1,2]);
});
test("sliding window: negative values, every k, Java int boundary sums",()=>{
  for(const values of [[-8,-2,-5,-1],[2,1,5,1,3,2],[9],[2147483647,2147483647,-2147483648]]){
    for(let k=1;k<=values.length;k++){
      const t=slidingWindow(values,k), sums=Array.from({length:values.length-k+1},(_,i)=>values.slice(i,i+k).reduce((a,b)=>a+b,0));
      assert.equal(terminal(t).result!.value,Math.max(...sums));
      for(const s of t.steps){const r=s.ranges[0];if(r){assert.equal(s.variables.sum,values.slice(r.start,r.end+1).reduce((a,b)=>a+b,0));assert.ok(r.end-r.start+1<=k);}}
    }
  }
});
test("sliding window rejects invalid size and empty input",()=>{for(const k of [-1,0,3,1.2,undefined])assert.throws(()=>slidingWindow([1,2],k));assert.throws(()=>slidingWindow([],1),/nonempty/);});
test("all algorithms reject unsafe input lengths and out-of-range integers",()=>{for(const a of algorithms){assert.throws(()=>a.run(new Array(25).fill(1),1),/24/);assert.throws(()=>a.run([2147483648],1),/Java int/);}});
test("array and parameter parser: supports brackets, negatives and empty",()=>{
 assert.deepEqual(parseArray(" [ 2, -5,+7 ] "),[2,-5,7]);assert.deepEqual(parseArray("[]"),[]);assert.deepEqual(parseArray(""),[]);assert.equal(parseParameter("-8","target"),-8);
 for(const x of ["1,","1,,2","NaN","0x2","1.5","[1,2","1e3","2147483648"])assert.throws(()=>parseArray(x));
 assert.throws(()=>parseParameter("","target"));assert.throws(()=>parseParameter("2.1","target"));
});
test("traces preserve old array, variables and metadata after later mutations",()=>{
 const original=[3,2,1],t=bubbleSort(original);original[0]=99;assert.deepEqual(t.input.array,[3,2,1]);assert.deepEqual(t.steps[0].array,[3,2,1]);
 assert.throws(()=>((t.steps[0].array as number[])[0]=8),TypeError);
 assert.throws(()=>((t.steps[0].variables as Record<string,unknown>).pass=99),TypeError);
});
test("bounded exhaustive inputs agree with independent algorithms",()=>{
  const options=[-1,0,1];
  for(let n=0;n<=5;n++){for(let mask=0;mask<3**n;mask++){let x=mask;const a=Array.from({length:n},()=>{const v=options[x%3];x=Math.floor(x/3);return v;});
    const sorted=[...a].sort((x,y)=>x-y);assert.deepEqual(terminal(bubbleSort(a)).array,sorted);
    for(const target of [-2,-1,0,1,2]){const index=terminal(binarySearch(sorted,target)).result!.value as number;assert.equal(index<0,!sorted.includes(target));if(index>=0)assert.equal(sorted[index],target);}
    for(let k=1;k<=n;k++){const expected=Math.max(...Array.from({length:n-k+1},(_,i)=>a.slice(i,i+k).reduce((sum,v)=>sum+v,0)));assert.equal(terminal(slidingWindow(a,k)).result!.value,expected);}
  }}
});
