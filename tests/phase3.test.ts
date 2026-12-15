import test from "node:test";
import assert from "node:assert/strict";
import { algorithms } from "../lib/algorithms/index.ts";
import { languages,sourceCode } from "../lib/algorithms/languages.ts";
import { variants,variantCode,findCounterexample } from "../lib/learning/variants.ts";
import { generateAssessment } from "../lib/learning/mastery.ts";
import { isAuthConfigured } from "../lib/auth/config.ts";
import { validGmail,validPassword,signupErrors,evaluatePassword,normalizeGmail } from "../lib/auth/validation.ts";
import { decodePreferences,defaultPreferences } from "../lib/preferences.ts";
import { LearningRepository,STORAGE_KEY,emptyData,appendEvents } from "../lib/learning/repository.ts";
import { makeEvent } from "../lib/learning/models.ts";
import { MAX_TRACE_STEPS,parseArray } from "../lib/algorithms/trace.ts";

test("all canonical language examples map every emitted trace step exactly once",()=>{
 for(const a of algorithms)for(const l of languages){
   const code=sourceCode(a.id,l.id);
   assert.equal(new Set(code.map(line=>line.id)).size,code.length);
   for(const p of a.presets)for(const s of a.run(p.array,p.parameter).steps)assert.ok(code.some(line=>line.id===s.lineId),a.id+" "+l.id+" "+s.lineId);
 }
});
test("every supported mutation retains source-line mapping in all four languages",()=>{
 for(const variant of variants)for(const l of languages){
  const code=variantCode(variant.algorithm,variant.id,l.id),ref=sourceCode(variant.algorithm,l.id);
  const changed=code.filter((c,i)=>c.text!==ref[i].text);
  assert.equal(changed.length,1);assert.equal(changed[0].id,variant.lineId);
  const failure=findCounterexample(variant.algorithm,variant.id).failure!;
  for(const s of failure.modified.steps)assert.ok(code.some(line=>line.id===s.lineId));
 }
});
test("assessment context is translated while grading data remains identical",()=>{
 for(const algorithm of algorithms)for(const l of languages){
  const baseline=generateAssessment(algorithm.id,1,"java"),translated=generateAssessment(algorithm.id,1,l.id);
  assert.deepEqual(translated.map(q=>[q.id,q.answer]),baseline.map(q=>[q.id,q.answer]));
  assert.ok(translated.some(q=>q.context?.includes(l.label+" line")));
 }
});
test("maximum supported reverse sort remains under the explicit trace cap",()=>{
 const trace=algorithms.find(a=>a.id==="bubble-sort")!.run(Array.from({length:24},(_,i)=>24-i));
 assert.ok(trace.steps.length<MAX_TRACE_STEPS);assert.deepEqual(trace.steps.at(-1)?.result?.value,Array.from({length:24},(_,i)=>i+1));
 assert.throws(()=>parseArray("1".repeat(2049)),/too long/);
});
test("workspace preferences validate algorithm and language on refresh or corrupt storage",()=>{
 assert.deepEqual(decodePreferences(null),defaultPreferences);assert.deepEqual(decodePreferences("{bad"),defaultPreferences);
 assert.deepEqual(decodePreferences(JSON.stringify({algorithm:"bubble-sort",language:"python"})),{algorithm:"bubble-sort",language:"python"});
 assert.deepEqual(decodePreferences(JSON.stringify({algorithm:"unknown",language:"unknown"})),defaultPreferences);
});
test("Gmail syntax normalization rejects other domains and malformed addresses",()=>{
 assert.equal(normalizeGmail(" Test.User+school@GMAIL.COM "),"test.user+school@gmail.com");
 for(const x of ["user@gmail.com","test.user+school@gmail.com"])assert.equal(validGmail(x),true);
 for(const x of ["user@example.com","user@gmail.com.evil","user@@gmail.com","user..test@gmail.com","@gmail.com","user name@gmail.com",""])assert.equal(validGmail(x),false);
});
test("sign-up requires a Gmail address and the five password rules",()=>{
 const strong="LearningLab9!";
 assert.equal(validPassword(strong),true);
 assert.equal(evaluatePassword(strong).filter(r=>r.met).length,5);
 for(const weak of ["shortA1!","learninglab9!","LEARNINGLAB9!","LearningLab!!","LearningLab99","LearningLab99"+"x".repeat(128)])assert.equal(validPassword(weak),false);
 assert.deepEqual(signupErrors("student@gmail.com",strong),{});
 assert.ok(signupErrors("student@gmail.com","short").password);
 assert.ok(signupErrors("student@other.com",strong).email);
});
test("authentication cannot be marked configured by a partial web config",()=>{
 assert.equal(isAuthConfigured({apiKey:"",authDomain:"",projectId:"",appId:""}),false);
 assert.equal(isAuthConfigured({apiKey:"example",authDomain:"",projectId:"example",appId:"example"}),false);
 assert.equal(isAuthConfigured({apiKey:"example",authDomain:"example.firebaseapp.com",projectId:"example",appId:"example"}),true);
});
test("guest and signed-in local profile histories remain separate and reset is scoped",()=>{
 const store=new Map<string,string>(),storage={getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>{store.set(k,v);},removeItem:(k:string)=>{store.delete(k);}};
 const guest=new LearningRepository(storage),profile=new LearningRepository(storage,STORAGE_KEY+":profile:test-user");
 const event=makeEvent({sessionId:"test",questionId:"test-question",algorithm:"binary-search",source:"prediction",outcome:"correct",concepts:["pointer-updates"],detail:"Test"});
 const evidence=appendEvents(emptyData(),[event]);guest.save(evidence);assert.deepEqual(profile.load(),emptyData());profile.save(evidence);profile.reset();assert.deepEqual(profile.load(),emptyData());assert.deepEqual(guest.load(),evidence);
});
