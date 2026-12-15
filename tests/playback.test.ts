import test from "node:test";
import assert from "node:assert/strict";
import { createPlayback,playbackReducer } from "../lib/playback.ts";
import { bubbleSort } from "../lib/algorithms/bubble-sort.ts";
test("previous and next restore exactly the same frozen states",()=>{
 const trace=bubbleSort([3,2,1]);let s=createPlayback(trace.steps.length);const first=trace.steps[s.index];
 s=playbackReducer(s,{type:"previous"});assert.equal(s.index,0);
 s=playbackReducer(s,{type:"next"});const second=trace.steps[s.index];assert.equal(s.index,1);
 s=playbackReducer(s,{type:"previous"});assert.strictEqual(trace.steps[s.index],first);
 s=playbackReducer(s,{type:"next"});assert.strictEqual(trace.steps[s.index],second);
});
test("play, tick, pause, tick (ignored), resume and final stop",()=>{
 let s=createPlayback(4);s=playbackReducer(s,{type:"play"});assert.equal(s.playing,true);
 s=playbackReducer(s,{type:"tick"});assert.equal(s.index,1);
 s=playbackReducer(s,{type:"pause"});const paused=s;assert.strictEqual(playbackReducer(s,{type:"tick"}),paused);
 s=playbackReducer(s,{type:"play"});s=playbackReducer(s,{type:"tick"});assert.equal(s.index,2);
 s=playbackReducer(s,{type:"tick"});assert.equal(s.index,3);assert.equal(s.playing,false);
 assert.strictEqual(playbackReducer(s,{type:"tick"}),s);s=playbackReducer(s,{type:"next"});assert.equal(s.index,3);
 s=playbackReducer(s,{type:"play"});assert.equal(s.index,0);assert.equal(s.playing,true);
});
test("manual navigation and seek pause playback and clamp index",()=>{
 let s=playbackReducer(createPlayback(3),{type:"play"});s=playbackReducer(s,{type:"seek",index:99});assert.equal(s.index,2);assert.equal(s.playing,false);
 s=playbackReducer(s,{type:"seek",index:-9});assert.equal(s.index,0);
 s=playbackReducer(s,{type:"play"});s=playbackReducer(s,{type:"next"});assert.equal(s.playing,false);assert.equal(s.index,1);
});
test("restart retains speed and trace length; reset loads new trace",()=>{
 let s=createPlayback(8);s=playbackReducer(s,{type:"speed",speed:2});s=playbackReducer(s,{type:"seek",index:7});
 s=playbackReducer(s,{type:"restart"});assert.deepEqual(s,{index:0,length:8,playing:false,speed:2});
 s=playbackReducer(s,{type:"play"});s=playbackReducer(s,{type:"reset",length:2});assert.deepEqual(s,{index:0,length:2,playing:false,speed:2});
 assert.equal(playbackReducer(s,{type:"speed",speed:0}).speed,2);
});
test("single step trace cannot play or navigate past bounds",()=>{let s=createPlayback(1);s=playbackReducer(s,{type:"play"});assert.equal(s.playing,false);s=playbackReducer(s,{type:"next"});assert.equal(s.index,0);});
