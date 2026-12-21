import test from "node:test";
import assert from "node:assert/strict";
import {getAlgorithm} from "../lib/algorithms/index.ts";
import {languages,sourceCode} from "../lib/algorithms/languages.ts";
import {orderedModels} from "../lib/algorithms/topics.ts";
import {approachesFor} from "../lib/algorithms/approaches/index.ts";
import {makeCase} from "../lib/coding/cases.ts";
import {describeStep,describePrediction,compareSpeech,spokenMath} from "../lib/learning/narration.ts";
import {generatePredictions} from "../lib/learning/predictions.ts";
import {gradeQuestion} from "../lib/learning/models.ts";
import {changedRows,editorError,guidedVariant,labCode,lessonProgram,readRun} from "../lib/learning/experiment.ts";
import {firstCheckpointDifference,probeCode,readCheckpoints} from "../lib/learning/checkpoints.ts";
import {variantsFor} from "../lib/learning/variants.ts";

test("narration reads the substituted condition, branch and explanation",()=>{
  const t=getAlgorithm("is-prime")!.run([29]);
  const read=(index:number)=>describeStep(t,t.steps.at(index)!,sourceCode(t.algorithm));
  assert.match(read(2),/2 times 2 is less than or equal to 29.*True.*[Tt]est/);
  assert.match(read(3),/29 modulo 2 equals 1.*False.*[Aa]dd 1/);
  assert.match(read(-1),/true.*29/);
  assert.equal(spokenMath("a[2] != 7 && n >= 0"),"a at index 2 does not equal 7 and n is greater than or equal to 0");
  assert.equal(compareSpeech("Keep going.","Keep going."),"Both runs. Keep going.");
});

test("every approach has a speakable explanation at every preset step",()=>{
  for(const id of orderedModels)for(const approach of approachesFor(id)){
    const source=approach.source("java");
    for(const preset of getAlgorithm(id)!.presets){
      const trace=approach.run(preset.array,preset.parameter);
      for(const step of trace.steps){
        const text=describeStep(trace,step,source);
        assert.ok(text.trim().length>2);
        assert.doesNotMatch(text.replace("Division by zero is undefined.",""),/\bNaN\b|\bundefined\b|\[object Object\]/,id+" "+approach.key+" "+text);
      }
    }
  }
});

test("prediction narration withholds the answer and reads correct, incorrect and skipped outcomes",()=>{
  const q=generatePredictions(getAlgorithm("binary-search")!.run([2,5,8,12,16,23,38],23))[0];
  assert.equal(describePrediction(q,null),"Predict the next step. What index will mid become?");
  assert.match(describePrediction(q,gradeQuestion(q,"3")),/^Correct prediction.*answer is 3/);
  assert.match(describePrediction(q,gradeQuestion(q,"9")),/^Incorrect prediction.*answer is 3/);
  assert.doesNotMatch(describePrediction(q,"skipped"),/correct|answer is/);
});

test("only exact examples can select a guided trace in every lesson and language",()=>{
  for(const id of orderedModels)for(const {id:lang} of languages){
    const original=labCode(id,lang);
    assert.equal(original,sourceCode(id,lang).map(l=>l.text).join("\n"));
    assert.equal(guidedVariant(id,lang,original),"reference");
    for(const variant of variantsFor(id)){
      const sample=labCode(id,lang,variant.id);
      assert.equal(guidedVariant(id,lang,sample),variant.id);
      assert.equal(guidedVariant(id,lang,sample+"\n " ),null);
    }
  }
});

test("added and deleted lines do not mark the entire following function as changed",()=>{
  const a=changedRows("a\nb\nc\nd","x\na\nb\ny\nd");
  assert.deepEqual([...a.left],[3]);
  assert.deepEqual([...a.right],[1,4]);
});

test("custom code runs unchanged in the driver and output is separated from logs",()=>{
  const item=makeCase("digit-sum",{array:[307]},"Custom");
  for(const {id:lang} of languages){
    const edit=labCode("digit-sum",lang).replace("n > 0","n > 50");
    const program=lessonProgram("digit-sum",lang,edit,item,"edit");
    assert.ok(program.source.includes(edit));
    assert.equal(guidedVariant("digit-sum",lang,edit),null);
    assert.throws(()=>lessonProgram("digit-sum",lang,"",item,"edit"));
  }
  assert.deepEqual(readRun("digit-sum",item,"debug\n@edit.0=7\n","edit"),{actual:7,passed:false,logs:"debug"});
  assert.throws(()=>readRun("digit-sum",item,"debug","edit"));
  assert.equal(editorError("main.cpp:4:5: error",1,9),"main.cpp:3:5: error");
});

test("replay compares recorded decisions, limits output and reports the first observed difference",()=>{
  const plan=probeCode("python","def run(n):\n    while n > 1:\n        n //= 10","edit");
  const a=readCheckpoints(plan,"log\n@other:1=true\n@edit:1=True\n@edit:2=3\n@edit:1=False");
  const b=readCheckpoints(plan,"@edit:1=true\n@edit:2=2\n@edit:1=false");
  assert.equal(firstCheckpointDifference(a.frames,b.frames),1);
  assert.equal(firstCheckpointDifference(a.frames,a.frames),-1);
  assert.equal(firstCheckpointDifference(a.frames,a.frames.slice(0,2)),2);
  assert.deepEqual(a.frames.map(f=>[f.line,f.value]),[[2,"true"],[3,"3"],[2,"false"]]);
  assert.equal(readCheckpoints(plan,"@edit:1=false\n".repeat(1000)).frames.length,240);
  assert.throws(()=>probeCode("java","code","a\nb"));
});
