import {flowForStep} from "../lib/algorithms/structure-flow.ts";
import {languages} from "../lib/algorithms/languages.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { getAlgorithm, algorithms } from "../lib/algorithms/index.ts";
import { getExercise } from "../lib/algorithms/exercises/index.ts";
import { approachesFor } from "../lib/algorithms/approaches/index.ts";
import { MAX_TRACE_STEPS } from "../lib/algorithms/trace.ts";
import { generatePredictions } from "../lib/learning/predictions.ts";
import {firstDivergence} from "../lib/learning/variants.ts";

const prime = getAlgorithm("is-prime")!;

test("29 checks the guard before each remainder and once more before returning",()=>{
  const trace=prime.run([29]), steps=trace.steps;
  assert.deepEqual(steps.map(s=>s.lineId),[
    "small","init", ...Array(4).fill(["loop","test","next"]).flat(), "loop","done"
  ]);
  assert.equal(steps[2].work?.expression,"2 × 2 ≤ 29");
  assert.equal(steps[2].work?.evaluation,"4 ≤ 29");
  assert.equal(steps[2].work?.decision?.value,true);
  assert.equal(steps[3].work?.expression,"29 % 2 = 1");
  assert.equal(steps[3].work?.evaluation,"1 == 0");
  assert.equal(steps[3].work?.decision?.value,false);
  assert.equal(steps[4].work?.expression,"d = 2 + 1");
  assert.equal(steps[4].work?.repeat,true);
  assert.equal(steps[5].work?.expression,"3 × 3 ≤ 29");
  assert.equal(steps.at(-2)?.work?.evaluation,"36 ≤ 29");
  assert.equal(steps.at(-2)?.work?.decision?.value,false);
  assert.deepEqual(steps.filter(s=>s.lineId==="test").map(s=>s.variables.remainder),[1,2,1,4]);
  assert.deepEqual(generatePredictions(trace).map(q=>[steps[q.at].lineId, q.answer]),[
    ["loop","1"], ["loop","2"], ["loop","1"], ["loop","4"]
  ]);
});

test("square factors, small inputs and the intentionally changed guard use the executed condition",()=>{
  const square=prime.run([49]).steps;
  assert.equal(square.at(-3)?.work?.expression,"7 × 7 ≤ 49");
  assert.equal(square.at(-3)?.work?.decision?.value,true);
  assert.equal(square.at(-2)?.work?.decision?.value,true);
  assert.equal(square.at(-1)?.lineId,"composite");
  const mutant=getExercise("is-prime")!.run([49],undefined,true).steps;
  assert.equal(mutant.at(-2)?.work?.expression,"7 × 7 < 49");
  assert.equal(mutant.at(-2)?.work?.decision?.value,false);
  assert.equal(mutant.at(-1)?.result?.value,"true");
  for(const n of [0,1])assert.deepEqual(prime.run([n]).steps.map(s=>s.lineId),["small","reject"]);
  for(const n of [2,3])assert.deepEqual(prime.run([n]).steps.map(s=>s.lineId),["small","init","loop","done"]);
  assert.deepEqual(prime.run([22]).steps.map(s=>s.lineId),["small","init","loop","test","composite"]);
});

test("both divisor strategies agree with a direct check, including the largest prime input",()=>{
  for(const m of approachesFor("is-prime")){
    for(const n of [...Array(180).keys(),997,1009,999983,1000000]){
      const {steps}=m.run([n]);
      let expected=n>=2;
      for(let divisor=2;divisor<n&&expected;divisor++)if(n%divisor===0)expected=false;
      assert.equal(steps.at(-1)?.result?.value,String(expected));
      assert.ok(steps.length<=MAX_TRACE_STEPS);
      for(const [i,s] of steps.entries()){
        assert.ok(s.work);
        if(s.lineId==="test"){
          assert.equal(steps[i-1].lineId,"loop");
          assert.equal(s.work.decision?.value,n%Number(s.variables.d)===0);
        }
      }
    }
  }
});

test("range totals are allocated separately and contain no future answers",()=>{
  const steps=getAlgorithm("range-sums")!.run([4,-2,5,1],2).steps;
  const alloc=steps.find(s=>s.lineId==="out")!.work!.rows![1];
  assert.equal(alloc.size,3);
  assert.equal(alloc.allocate,true);
  assert.deepEqual(alloc.values,[]);
  const queries=steps.filter(s=>s.lineId==="answer");
  assert.deepEqual(queries.map(s=>s.work?.rows?.[1].values),[[2],[2,3],[2,3,6]]);
  assert.deepEqual(queries[1].work?.rows?.[0].read,[1,3]);
  assert.equal(queries[1].work?.expression,"7 − 4");
  assert.equal(queries[1].work?.rows?.[1].write,1);
  assert.deepEqual(getAlgorithm("prefix-sum")!.run([]).steps.at(-1)?.work?.rows?.[1].values,[0]);
});

test("guided rows are frozen and read and write only valid indices",()=>{
  for(const lesson of algorithms)for(const method of approachesFor(lesson.id))for(const sample of lesson.presets){
    const {steps}=method.run(sample.array,sample.parameter);
    for(const step of steps){
      if(!step.work)continue;
      assert.ok(Object.isFrozen(step.work));
      assert.doesNotMatch(step.work.expression+" "+(step.work.evaluation??""),/undefined|NaN/);
      for(const row of step.work.rows??[]){
        assert.ok(Object.isFrozen(row.values));
        assert.ok(row.values.length<=(row.size??row.values.length));
        for(const i of [...row.read??[],...(row.write===undefined?[]:[row.write])]){
          assert.ok(i>=0&&i<row.values.length,lesson.id+" / "+step.lineId);
        }
      }
    }
  }
});

test("a buffer write and the index increment are separate source steps",()=>{
  const method=approachesFor("move-zeroes").find(m=>m.key==="temporary-array")!;
  const {steps}=method.run([0,7,0,3]);
  const put=steps.findIndex(s=>s.lineId==="put");
  assert.deepEqual(steps[0].work?.rows?.[1].values,[0,0,0,0]);
  assert.deepEqual(steps[put].work?.rows?.[1].values,[7,0,0,0]);
  assert.equal(steps[put].variables.write,0);
  assert.equal(steps[put+1].lineId,"inc");
  assert.equal(steps[put+1].variables.write,1);
  assert.deepEqual(steps[put].work?.rows?.[0].values,[0,7,0,3]);
  assert.deepEqual(steps.at(-1)?.work?.rows?.[0].values,[7,3,0,0]);
  const merge=getAlgorithm("merge-sort")!.run([4,1,3]).steps;
  assert.deepEqual(merge[0].work?.rows?.[1].values,[0,0,0]);
  assert.deepEqual(merge.find(s=>s.lineId==="takeR")?.work?.rows?.[1].values,[1,0,0]);
  assert.deepEqual(merge.at(-1)?.work?.rows?.[0].values,[1,3,4]);
});

test("the stack and queue output appear only when created, then grow with each removal",()=>{
  for(const id of ["stack","queue"] as const){
    const {steps}=getAlgorithm(id)!.run([7,4]);
    const at=steps.findIndex(s=>s.lineId==="output");
    assert.equal(steps[at-1].structure?.output,undefined);
    assert.deepEqual(steps[at].structure?.output,[]);
    assert.deepEqual(steps.filter(s=>s.lineId==="pop").map(s=>s.structure?.output),
      id==="stack"?[[4],[4,7]]:[[7],[7,4]]);
  }
});

test("the comparison stops on the first different decision, before the next source line",()=>{
  const original=prime.run([49]);
  const changed=getExercise("is-prime")!.run([49],undefined,true);
  const fork=firstDivergence(original,changed)!;
  assert.equal(fork.reference.lineId,"loop");
  assert.equal(fork.modified.lineId,"loop");
  assert.equal(fork.reference.work?.expression,"7 × 7 ≤ 49");
  assert.equal(fork.modified.work?.expression,"7 × 7 < 49");
  assert.equal(fork.reference.work?.decision?.value,true);
  assert.equal(fork.modified.work?.decision?.value,false);
  assert.equal(firstDivergence(prime.run([29]),getExercise("is-prime")!.run([29],undefined,true)),null);
});

test("all lessons and approaches show calculations and a path through each preset in each language",()=>{
  let methods=0;
  for(const lesson of algorithms)for(const method of approachesFor(lesson.id)){
    methods++;
    for(const preset of lesson.presets){
      const trace=method.run(preset.array,preset.parameter);
      for(const lang of languages){
        const source=method.source(lang.id);
        for(const step of trace.steps){
          const why=[lesson.id,method.key,preset.label,lang.id,step.lineId].join(" / ");
          const work=flowForStep(trace,step,source);
          assert.ok(work.expression.trim(),why);
          assert.doesNotMatch(JSON.stringify(work),/⌊|⌋|undefined|NaN|Infinity|\\u0000/,why);
          assert.ok(step.terminal||work.decision||work.next,why);
          if(work.decision)assert.ok(work.decision.yes&&work.decision.no,why);
          if(!step.work&&!step.terminal&&!work.decision){
            const next=source.findIndex(row=>row.id===trace.steps[step.index+1].lineId)+1;
            assert.ok(next>0&&work.next?.endsWith(String(next)),why);
          }
        }
      }
    }
  }
  assert.ok(algorithms.length>=80&&methods>=173);
});

test("palindromes show the exact digit, character and node pair being checked",()=>{
  const steps=getAlgorithm("number-palindrome")!.run([120]).steps;
  const writes=steps.filter(s=>s.lineId==="add");
  assert.deepEqual(writes.map(s=>s.work?.rows?.[1].values),[[0],[2],[2,1]]);
  assert.deepEqual(writes.map(s=>s.work?.rows?.[0].read),[[2],[1],[0]]);
  assert.equal(steps.at(-1)?.work?.expression,"21 == 120");
  for(const id of ["string","list-palindrome"] as const){
    const method=approachesFor(id).find(m=>m.key==="reference")!;
    const trace=method.run([97,98,99,97]);
    const tests=trace.steps.filter(s=>s.lineId===(id==="string"?"compare":"test"))
      .map(s=>flowForStep(trace,s,method.source("java")));
    assert.deepEqual(tests.map(w=>w.decision?.value),[false,true]);
    assert.equal(tests[1].expression,id==="string"?'"b" ≠ "c"':"98 ≠ 99");
  }
});

test("binary search shows substituted comparisons and an actual jump back to the loop",()=>{
  const method=approachesFor("binary-search").find(m=>m.key==="reference")!;
  const trace=method.run([2,5,8,12,16,23,38],23);
  const at=(id:string)=>flowForStep(trace,trace.steps.find(s=>s.lineId===id)!,method.source("java"));
  assert.equal(at("mid").evaluation,"mid = 3");
  assert.equal(at("compare").expression,"12 < 23");
  assert.equal(at("compare").decision?.value,true);
  assert.equal(at("right").repeat,true);
  assert.equal(at("right").evaluation,"low = 4");
});
