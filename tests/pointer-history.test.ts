import test from "node:test";
import assert from "node:assert/strict";
import { getAlgorithm } from "../lib/algorithms/index.ts";
import { pointerHistory } from "../lib/algorithms/pointer-history.ts";
import { binarySearch } from "../lib/algorithms/binary-search.ts";
import { flowForStep } from "../lib/algorithms/structure-flow.ts";
import type { Pointer } from "../lib/algorithms/types.ts";

function positions(pointers:readonly Pointer[]){
  return Object.fromEntries(pointers.map(p=>[p.name,p.index]));
}

test("binary search retains a complete earlier iteration across the update, guard, calculation and return",()=>{
  const trace=binarySearch([2,5,8,12,16,23,38],23);
  const frame=(i:number)=>pointerHistory(trace,trace.steps[i]);
  const first={low:0,mid:3,high:6};
  assert.deepEqual(positions(frame(3).current),first);
  assert.deepEqual(frame(5).previous,[]);
  for(const i of [6,7,8,9,10])assert.deepEqual(positions(frame(i).previous),first);
  assert.deepEqual(positions(frame(6).current),{low:4,high:6});
  assert.deepEqual(frame(6).moving,["low"]);
  assert.deepEqual(positions(frame(7).current),{low:4,high:6});
  assert.deepEqual(frame(7).moving,[]);
  assert.deepEqual(positions(frame(8).current),{low:4,mid:5,high:6});
  assert.deepEqual(frame(8).moving,["mid"]);
  assert.deepEqual(frame(9).moving,[]);
  assert.deepEqual(frame(0).previous,[]);
  assert.deepEqual(frame(4).previous,[]);
  assert.equal(trace.steps[6].variables.mid,3);
});

test("only one previous range survives successive left and right moves, including a miss",()=>{
  const trace=binarySearch([1,3,7,9,15],8);
  const ranges=trace.steps.filter(s=>s.lineId==="mid").map(s=>positions(pointerHistory(trace,s).previous));
  assert.deepEqual(ranges,[{},{low:0,mid:2,high:4}]);
  const end=pointerHistory(trace,trace.steps.at(-1)!);
  assert.deepEqual(positions(end.previous),{low:3,mid:3,high:4});
  assert.deepEqual(positions(end.current),{low:3,high:2});
  for(const input of [[],[1],[1,1,1]]){
    const run=binarySearch(input,1);
    assert.ok(run.steps.every(s=>!pointerHistory(run,s).previous.length));
  }
});

test("half-open searches keep the previous exclusive boundary, including an end insertion",()=>{
  for(const id of ["search-insert","first-occurrence","upper-bound"] as const){
    const trace=getAlgorithm(id)!.run([1,3,5,7,9,11],99);
    const last=pointerHistory(trace,trace.steps.at(-1)!);
    assert.deepEqual(positions(last.current),{low:6,high:6});
    assert.deepEqual(positions(last.previous),{low:4,mid:5,high:6});
  }
});

test("paired pointers move together and a new window replaces the old one",()=>{
  for(const id of ["reverse-array","string","sliding-window"] as const){
    const trace=getAlgorithm(id)!.run([97,98,99,98,97],id==="sliding-window"?3:undefined);
    const first=trace.steps.find(s=>s.lineId===(id==="sliding-window"?"update":"move"))!;
    const history=pointerHistory(trace,first);
    assert.deepEqual(positions(history.previous),id==="sliding-window"?{left:0,right:2}:{l:0,r:4});
    assert.deepEqual(positions(history.current),id==="sliding-window"?{left:1,right:3}:{l:1,r:3});
  }
});

test("integer division spells out a discarded remainder only when there is one",()=>{
  const search=getAlgorithm("binary-search")!;
  const t=search.run([1,2,3,4,5,6],5);
  const mid=flowForStep(t,t.steps[3],search.code);
  assert.equal(mid.expression,"0 + (5 ÷ 2)");
  assert.deepEqual(mid.division,{quotient:2,remainder:1});
  const exact=search.run([1,2,3],2);
  assert.equal(flowForStep(exact,exact.steps[3],search.code).division,undefined);
  const number=getAlgorithm("number-palindrome")!.run([1221]);
  assert.deepEqual(number.steps.find(s=>s.lineId==="remove")!.work?.division,{quotient:122,remainder:1});
});
