import {test} from "node:test";
import assert from "node:assert/strict";
import {readColorMode,editorTheme} from "../lib/appearance.ts";
import {arrangements,dimensions,readSettings,defaults} from "../lib/coding/layout.ts";

test("Iris preserves the light or dark preference even after a previous design preview",()=>{
  for(const legacy of ["carbon","lagoon","iris"]){
    for(const mode of ["light","dark"]){
      const prefs=new Map([["algolens-design",legacy],["algolens-theme",mode]]);
      const restored=readColorMode(key=>prefs.get(key)??null);
      assert.equal(restored,mode);
      assert.equal(editorTheme(restored),"iris-"+mode);
    }
  }
});

test("missing, invalid and inaccessible preferences fall back to Iris dark",()=>{
  for(const read of [()=>null,()=>"unrecognized",()=>{throw new Error("Storage unavailable");}]){
    assert.equal(editorTheme(readColorMode(read)),"iris-dark");
  }
});

test("layout preferences recover from invalid JSON, inverted panels and invalid breakpoint choices",()=>{
  const basic=readSettings(null);
  assert.deepEqual(readSettings("{broken"),basic);
  assert.deepEqual(readSettings(JSON.stringify({large:"tabs",small:"bottom",sizes:{
    reverse:{first:101,second:1},stack:{first:60,second:40},split:{first:"x",second:null}
  }})),basic);
});

test("layout sizes round-trip independently for every breakpoint",()=>{
  const prefs=readSettings(JSON.stringify({large:"reverse",small:"stack",sizes:{bottom:{first:34,second:70},stack:{first:26,second:58}}}));
  assert.equal(prefs.large,"reverse");
  assert.equal(prefs.small,"stack");
  assert.deepEqual(prefs.sizes.bottom,{first:34,second:70});
  assert.deepEqual(prefs.sizes.stack,{first:26,second:58});
  assert.deepEqual(prefs.sizes.split,defaults.split);
  assert.deepEqual(readSettings(JSON.stringify(prefs)),prefs);
});

test("drag limits leave usable room for the description, editor and results after resizing",()=>{
  for(const mode of arrangements)for(const width of [650,899,1500])for(const height of [450,582,920]){
    for(const n of [0,15,35,74,95,120]){
      const {first,second}=dimensions(mode,{first:n,second:100-n},width,height);
      const px=(pct:number)=>height*pct/100;
      assert.ok(first.min<=first.value+1e-8&&first.value<=first.max+1e-8);
      assert.ok(second.min<=second.value+1e-8&&second.value<=second.max+1e-8);
      if(mode==="stack"){
        assert.ok(px(first.value)>=134.99);
        assert.ok(px(second.value-first.value)>=164.99);
        assert.ok(px(100-second.value)>=139.99);
      }else{
        const problem=mode==="reverse"?100-first.value:first.value;
        assert.ok(width*problem/100>=269.99&&width*(100-problem)/100>=349.99);
        assert.ok(px(second.value)>=177.99&&px(100-second.value)>=141.99);
      }
    }
  }
});
