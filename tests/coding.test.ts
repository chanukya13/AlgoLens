import {test} from "node:test";
import assert from "node:assert/strict";
import {orderedModels,listProblems} from "../lib/algorithms/topics.ts";
import {languages} from "../lib/algorithms/languages.ts";
import {matches,customCase,testCases,makeCase} from "../lib/coding/cases.ts";
import {starter,signature} from "../lib/coding/starters.ts";
import {buildProgram,grade} from "../lib/coding/judge.ts";
import {decodeData,emptyData,recordSolve,toggleLesson} from "../lib/learning/repository.ts";
import {leetcode} from "../lib/coding/related.ts";

test("all 80 practice routes have distinct examples, extra valid tests and four callable starters",()=>{
  let count=0;
  for(const id of orderedModels){
    assert.match(leetcode(id),/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/);
    const suite=testCases(id);
    assert.ok(suite.length>=6,id);
    const keys=suite.map(c=>JSON.stringify([c.array,c.parameter]));
    assert.equal(new Set(keys).size,keys.length);
    assert.deepEqual(suite.slice(0,2).map(c=>c.label),["Example 1","Example 2"]);
    for(const item of suite)assert.ok(matches(id,item,item.expected),id);
    for(const {id:lang} of languages){
      const template=starter(id,lang);
      assert.ok(template.includes(signature(id,lang).header));
      if(listProblems.has(id))assert.ok(template.includes("Node"));
      if(lang==="cpp")assert.match(template,/class Solution \{\npublic:/);
      if(lang==="java")assert.match(template,/class Solution \{\n    public /);
      const program=buildProgram(id,lang,template,suite,"attempt");
      assert.ok(program.startsWith(template));
      assert.equal(program.split("@attempt.").length,suite.length+1);
      count++;
    }
  }
  assert.equal(count,320);
});
test("drafts, test output and normal debug prints remain distinct",()=>{
  const cases=testCases("digit-sum").slice(0,2);
  const result=grade("digit-sum",cases,"@previous.0=10\nhello\n@abc.0=10\n@abc.1=3\n","abc");
  assert.equal(result.logs,"@previous.0=10\nhello");
  assert.equal(result.passed,2);
  assert.equal(result.accepted,true);
  for(const stdout of ["10\n3\n","@abc.0=10\n","@abc.0=10\n@abc.1=undefined\n","@abc.0=10\n@abc.1=\"3\"\n"]){
    assert.equal(grade("digit-sum",cases,stdout,"abc").accepted,false);
  }
  assert.throws(()=>grade("digit-sum",cases,"@abc.0=10\n@abc.0=10","abc"));
});
test("a submission passing only the two visible examples cannot be accepted",()=>{
  const cases=testCases("digit-sum");
  const stdout=cases.map((c,i)=>"@trial."+i+"="+(i<2?c.expected:99)).join("\n");
  assert.equal(grade("digit-sum",cases,stdout,"trial").accepted,false);
});
test("search duplicates, stable removal, text and unordered maps use their actual contracts",()=>{
  const search=customCase("binary-search","-2, 5, 5, 8","5");
  for(const index of [1,2])assert.ok(matches("binary-search",search,index));
  for(const index of [0,3,"1",false])assert.ok(!matches("binary-search",search,index));
  const compact=customCase("remove-element","[2,0,1,2]","2");
  assert.ok(matches("remove-element",compact,[2,[0,1]]));
  assert.ok(!matches("remove-element",compact,[2,[2,0]]));
  const table=customCase("hash-table","-2,4,-2","");
  assert.ok(matches("hash-table",table,{"4":1,"-2":2}));
  assert.ok(!matches("hash-table",table,{"-2":2}));
  assert.equal(makeCase("reverse-string",{array:[]}, "Empty").expected,"");
  assert.equal(customCase("reverse-string",'a"\\b',"").expected,'b\\"a');
  assert.equal(customCase("string","","").expected,true);
  assert.deepEqual(customCase("linked-list","1, -2, 3","").expected,[3,-2,1]);
});
test("invalid input is rejected before generating a student program",()=>{
  assert.throws(()=>customCase("binary-search","[3,1]","0"));
  assert.throws(()=>customCase("factorial","13",""));
  assert.throws(()=>customCase("sliding-window","[1,2]","3"));
  assert.throws(()=>customCase("row-sums","[1,2,3]","2"));
  assert.throws(()=>customCase("test-bit","4","-1"));
  assert.throws(()=>customCase("array","4,undefined",""));
  assert.throws(()=>customCase("list-middle","[]",""));
  assert.throws(()=>customCase("count-vowels","ok\nx",""));
});
test("a solve is separate from a watched lesson, survives reload and does not duplicate",()=>{
  const data=toggleLesson(emptyData(),"count-bits");
  const updated=recordSolve(recordSolve(data,"array"),"array");
  assert.deepEqual(updated.completed,["count-bits"]);
  assert.deepEqual(updated.solved,["array"]);
  assert.deepEqual(decodeData(JSON.stringify(updated)),updated);
  assert.deepEqual(decodeData(JSON.stringify({...updated,solved:["array","fake","array"]})).solved,["array"]);
  assert.deepEqual(decodeData(JSON.stringify(data)),data);
});
