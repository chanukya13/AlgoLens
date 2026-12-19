import test from "node:test";
import assert from "node:assert/strict";
import {algorithms,getAlgorithm} from "../lib/algorithms/index.ts";
import {approachesFor} from "../lib/algorithms/approaches/index.ts";
import {collectionChange,bufferRows,outputRow} from "../lib/algorithms/collections.ts";
import {MAX_TRACE_STEPS} from "../lib/algorithms/trace.ts";

test("all sample frames have consistent buffer sizes and single-item collection changes",()=>{
  for(const a of algorithms)for(const method of approachesFor(a.id))for(const preset of a.presets){
    const trace=method.run(preset.array,preset.parameter);
    let last:readonly (number|string)[]|undefined;
    for(const step of trace.steps){
      const reason=[a.id,method.key,step.lineId,step.index].join(" / ");
      const output=outputRow(trace,step);
      for(const row of [...bufferRows(trace,step),...(output?[output]:[])]){
        assert.ok(row.values.length<=(row.size??row.values.length),reason);
        assert.ok(row.values.every(Number.isFinite),reason);
        if(row.write!=null)assert.ok(row.write>=0&&row.write<row.values.length,reason);
        for(const i of row.read??[])assert.ok(i>=0&&i<row.values.length,reason);
      }
      const change=collectionChange(trace,step);
      if(!change){last=undefined;continue;}
      if(last){
        assert.ok(Math.abs(last.length-change.values.length)<=1,reason);
        const expected=[...last];
        if(change.leaving)assert.equal(change.outgoing,change.kind==="queue"?expected.shift():expected.pop(),reason);
        if(change.entering)expected.push(change.incoming!);
        assert.deepEqual(change.values,expected,reason);
      }
      last=change.values;
    }
  }
});

test("duplicates leave the right end for stacks and the front for queues, one at a time",()=>{
  for(const id of ["queue","stack"] as const){
    const t=getAlgorithm(id)!.run([7,7,3]);
    const frames=t.steps.filter(step=>step.lineId==="pop");
    const expected=id==="stack"?[3,7,7]:[7,7,3];
    assert.deepEqual(frames.map(step=>collectionChange(t,step)?.outgoing),expected);
    assert.deepEqual(frames.map(step=>outputRow(t,step)?.write),[0,1,2]);
    assert.deepEqual(frames.map(step=>outputRow(t,step)?.values),expected.map((_,i)=>expected.slice(0,i+1)));
    assert.deepEqual(collectionChange(t,frames[0])?.values,id==="stack"?[7,7]:[7,3]);
  }
});

test("the linked-list copy and explicit tree stack grow without exposing future values",()=>{
  const t=getAlgorithm("list-palindrome")!.run([8,3,8]);
  assert.deepEqual(t.steps.slice(0,4).map(s=>bufferRows(t,s)[0].values),[[],[8],[8,3],[8,3,8]]);
  assert.deepEqual(bufferRows(t,t.steps[4])[0].read,[0,2]);
  const tree=approachesFor("tree-inorder").find(m=>m.key==="explicit-stack")!.run([2,1,3]);
  assert.deepEqual(tree.steps.filter(s=>s.lineId==="visit").map(s=>outputRow(tree,s)?.values),[[1],[1,2],[1,2,3]]);
  assert.equal(collectionChange(tree,tree.steps.at(-1)!)!.values.length,0);
});

test("ticket simulation allocates first, serves people in turn and stays bounded",()=>{
  const method=approachesFor("ticket-time").find(m=>m.key==="circular-queue")!;
  const t=method.run([2,1],0);
  assert.deepEqual(t.steps.slice(0,6).map(s=>s.lineId),["copy","allocate","value","enqueue","value","enqueue"]);
  assert.deepEqual(t.steps.filter(s=>s.lineId==="buy").map(s=>s.buffers?.[0].values),[[1,1],[1,0],[0,0]]);
  assert.deepEqual(t.steps.filter(s=>s.lineId==="first").map(s=>collectionChange(t,s)?.outgoing),[0,1,0]);
  const max=method.run(Array(24).fill(24),23);
  assert.ok(max.steps.length<=MAX_TRACE_STEPS);
  assert.equal(max.steps.at(-1)?.result?.value,576);
});
