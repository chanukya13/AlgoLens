// One short-lived module worker per run. No host bindings or native eval for
// student programs. The WASI filesystem exists only in this worker.
import { WASI } from "./wasi.js";
const decoder = new TextDecoder();
const timestamps={access:new Date(),change:new Date(),modification:new Date()};
const file=(path,content)=>({path,content,timestamps,mode:typeof content==="string"?"string":"binary"});
async function asset(name){
  const response=await fetch(new URL(name+".bin",import.meta.url),{credentials:"omit"});
  if(!response.ok||!response.body)throw new Error("Could not download the runtime. Check your connection and retry.");
  return new Response(response.body.pipeThrough(new DecompressionStream("gzip")));
}
function wasm(response){
  return new Response(response.body,{headers:{"Content-Type":"application/wasm"}});
}
// Both pinned sysroots are regular files in short-path tar archives.
async function filesystem(name){
  const data=new Uint8Array(await (await asset(name)).arrayBuffer()),fs=Object.create(null);
  for(let i=0;i<data.length&&data[i];){
    const path="/"+decoder.decode(data.subarray(i,i+100)).split("\0")[0];
    const size=parseInt(decoder.decode(data.subarray(i+124,i+136)),8);
    if(!Number.isFinite(size)||size<0||size>data.length-i-512) throw Error("Could not read the runtime files.");
    if(data[i+156]===48)fs[path]=file(path,data.slice(i+512,i+512+size));
    i+=512+Math.ceil(size/512)*512;
  }
  return fs;
}
const headers="algorithm array bitset cctype climits cmath cstdint cstdio cstdlib cstring deque functional iomanip iostream limits list map numeric queue set sstream stack string tuple unordered_map unordered_set utility vector";
const cppArgs=["clang","-cc1","-std=c++17","-emit-obj","-disable-free","-isysroot","/sys",
  "-internal-isystem","/sys/include/c++/v1","-internal-isystem","/sys/include","-internal-isystem","/sys/lib/clang/8.0.1/include",
  "-ferror-limit","4","-Werror=return-type","-O0","-o","/program.o","-x","c++","/main.cpp"];
const linkArgs=["wasm-ld","--no-threads","--export-dynamic","-z","stack-size=1048576","-L/sys/lib/wasm32-wasi",
  "/sys/lib/wasm32-wasi/crt1.o","/program.o","-lc","-lc++","-lc++abi","-o","/program.wasm"];
export async function run({language,source,input},progress=()=>{}){
  let stdout="",stderr="",running=false;
  function check(message){
    if(stdout.length+stderr.length+message.length>65536) throw new Error("Output exceeded 64 KiB. Check your loops and print fewer values.");
  }
  const context={
    stdin(max){
      if(!input)return null;
      let length=Math.min(max,input.length);
      if(length<input.length) {
        const encoder=new TextEncoder();
        while(length>0&&encoder.encode(input.slice(0,length)).length>max)length=Math.floor(length/2);
      }
      const value=input.slice(0,length);input=input.slice(length);return value;
    },
    stdout(text){check(text);stdout+=text;},
    stderr(text){check(text);stderr+=text;}
  };
  let program,fs=Object.create(null),args;
  try{
    if(language==="cpp"){
      const [compiler,linker,headersFS]=await Promise.all([asset("clang"),asset("link"),filesystem("headers")]);
      headersFS["/main.cpp"]=file("/main.cpp",source);
      const bits="/sys/include/c++/v1/bits/stdc++.h";
      headersFS[bits]=file(bits,headers.split(" ").map(name=>"#include <"+name+">").join("\n")+"\n");
      progress("compiling");
      const compiled=await WASI.start(wasm(compiler),{...context,fs:headersFS,args:cppArgs});
      if(compiled.exitCode||!compiled.fs["/program.o"])return {ok:false,stdout,stderr:stderr||"C++ compilation failed."};
      const linked=await WASI.start(wasm(linker),{...context,fs:compiled.fs,args:linkArgs});
      if(linked.exitCode||!linked.fs["/program.wasm"])return {ok:false,stdout,stderr:stderr||"Linking failed. Check your main function."};
      program=new Response(linked.fs["/program.wasm"].content);
      args=["program"];
    }else if(language==="python"){
      [program,fs]=await Promise.all([asset("python"),filesystem("stdlib")]);
      fs["/main.py"]=file("/main.py",source);
      args=["python","/main.py"];
    }else{
      program=await asset("javascript");
      // QuickJS runs in Wasm, with no DOM, Node modules or browser storage.
      const helpers = [
        "for(const p of [Array.prototype,String.prototype])if(!p.at)Object.defineProperty(p,'at',{value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]}});",
        "(()=>{const write=console.log;console.error=console.warn=console.info=console.log=(...args)=>write(args.map(v=>{if(v&&typeof v==='object')try{return JSON.stringify(v)}catch{}return String(v)}).join(' '))})();"
      ].join("");
      const preamble=helpers+"globalThis.stdin="+JSON.stringify(input)+";globalThis.readLine=(()=>{const lines=globalThis.stdin.split(/\\r?\\n/);return ()=>lines.shift()})();\n";
      fs["/main.js"]=file("/main.js",preamble+source);
      args=["quickjs","/main.js"];
    }
    running=true;progress("running");
    const result=await WASI.start(wasm(program),{...context,fs,args});
    if(language==="javascript"){
      stderr=stderr.replace(/\/main\.js:(\d+)/g,(_,n)=>"main.js:"+Math.max(1,Number(n)-1));
    }
    return {ok:result.exitCode===0&&!(language==="javascript"&&stderr),stdout,stderr:stderr||(result.exitCode?"Program exited with code "+result.exitCode:"")};
  }catch(error){
    return {ok:false,stdout,stderr:stderr+"\n"+(running?"Execution stopped. ":"")+(error?.message||String(error))};
  }
}
if(typeof self!=="undefined"){
  self.onmessage=async ({data})=>self.postMessage({type:"result",...await run(data,type=>self.postMessage({type}))});
}
