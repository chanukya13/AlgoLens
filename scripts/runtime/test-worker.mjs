// Run our packaged browser workers against local compiler assets in Node for CI.
// The only programs run by these checks are the repository's fixed test fixtures.
import {parentPort,workerData} from "node:worker_threads";
import {readFile} from "node:fs/promises";
const dir=new URL("../../public/runners/v1/",import.meta.url);
const {language,source,input=""}=workerData;
globalThis.self=globalThis;
self.location={href:dir.href};
self.fetch=async url=>{
  if(!String(url).startsWith(dir.href))throw Error("Blocked external download");
  return new Response(await readFile(new URL(url)));
};
const java=language==="java";
self.postMessage=message=>{
  if(message.type==="initialized")self.onmessage({data:{cmd:"run",source,input}});
  else if(["init-error","result"].includes(message.type))parentPort.postMessage(message);
};
if(java)globalThis.process=undefined; // select the browser TeaVM loader
await import(new URL(java?"java.js":"run-wasi.js",dir));
await self.onmessage({data:java?{cmd:"init",baseUrl:dir.href}:{language,source,input}});
