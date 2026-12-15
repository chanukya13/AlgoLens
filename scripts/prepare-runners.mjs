// Keep the compiler downloads out of the initial app bundle. These files are
// generated from the locked npm distributions and only fetched on first run.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const out = "public/runners/v1/";
mkdirSync(out, {recursive:true});
const java="node_modules/@live-codes/java-wasm/";
const sandbox="node_modules/@runno/sandbox/";
const wasi="node_modules/@runno/wasi/";
const copy=(from,to)=>cpSync(from,out+to);
for(const file of ["compiler.wasm","compiler.wasm-deobfuscator.wasm","compile-classlib-teavm.bin","runtime-classlib-teavm.bin"]){
  copy(java+"dist/teavm/"+file,file);
}
// The upstream worker includes the TeaVM loader. Add an output guard before
// buffering and signal the boundary between compilation and execution.
let worker=readFileSync(java+"dist/worker-java.js","utf8");
function patch(find,replacement){
  if(worker.split(find).length!==2)throw Error("Review the updated Java worker before shipping.");
  worker=worker.replace(find,replacement);
}
for(const name of ["c","i"])patch(name+"+=String.fromCharCode(T&65535)",
  'if(c.length+i.length>=65536){throw Error("Output exceeded 64 KiB")}'+name+"+=String.fromCharCode(T&65535)");
patch("for(l.main(", 'self.postMessage({type:"running"});for(l.main(');
writeFileSync(out+"java.js", readFileSync("scripts/runtime/java-guard.js","utf8")+"\n"+worker);
copy(java+"LICENSE","JAVA-LICENSE.txt");
copy(java+"THIRD-PARTY-NOTICES.md","JAVA-NOTICES.txt");
copy(wasi+"LICENSE","WASI-LICENSE.txt");
copy(sandbox+"LICENSE","SANDBOX-LICENSE.txt");
copy(wasi+"dist/main.js","wasi.js");
copy("scripts/runtime/run-wasi.js","run-wasi.js");
for(const [name,asset] of Object.entries({clang:"clang",link:"wasm-ld",python:"python-3.11.3",javascript:"wasmedge_quickjs"})) {
  writeFileSync(out+name+".bin",gzipSync(readFileSync(sandbox+"dist/langs/"+asset+".wasm"),{level:6}));
}
copy(sandbox+"dist/langs/clang-fs.tar.gz","headers.bin");
copy(sandbox+"dist/langs/python-3.11.3.tar.gz","stdlib.bin");
