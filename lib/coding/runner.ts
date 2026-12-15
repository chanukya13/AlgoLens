import type {Language} from "../algorithms/languages.ts";
export interface Execution {ok:boolean;stdout:string;stderr:string}
type Phase="loading"|"compiling"|"running";
type Request={source:string;input:string;language:Language};
const directory="/runners/v1/";
export function runCode(request:Request,signal:AbortSignal,progress:(phase:Phase)=>void){
  return new Promise<Execution>((resolve,reject)=>{
    if(signal.aborted)return reject(new Error("Run stopped."));
    const java=request.language==="java";
    const worker=java?new Worker(directory+"java.js"):new Worker(directory+"run-wasi.js",{type:"module"});
    let timeout:ReturnType<typeof setTimeout>;
    function finish(result:Execution){
      clearTimeout(timeout);
      worker.terminate();
      signal.removeEventListener("abort",stop);
      resolve(result);
    }
    const fail=(stderr:string)=>finish({ok:false,stdout:"",stderr});
    const stop=()=>fail("Run stopped.");
    function stage(phase:Phase){
      progress(phase);
      clearTimeout(timeout);
      const guest=phase==="running";
      timeout=setTimeout(()=>fail(guest?"Time limit reached. Check for a loop or recursive call that never stops.":"The runtime took too long to start. Check your connection and try again."),guest?8000:90000);
    }
    signal.addEventListener("abort",stop,{once:true});
    worker.onerror=()=>fail("Could not start the local compiler. Reload and try a recent version of Chrome, Edge or Firefox.");
    worker.onmessageerror=()=>fail("The worker could not return its output.");
    worker.onmessage=({data})=>{
      switch(data.type){
        case "initialized":stage("compiling");worker.postMessage({cmd:"run",...request,mainClass:"Main"});break;
        case "compiling":case "running":stage(data.type);break;
        case "init-error":fail("Java requires a browser with WebAssembly GC. Try an up-to-date browser. "+data.error);break;
        case "result":finish({ok:Boolean(data.ok),stdout:data.stdout??"",stderr:data.stderr||data.error||(data.ok?"":"The program could not run. Check the starter signature and try again.")});break;
      }
    };
    stage("loading");
    worker.postMessage(java?{cmd:"init",baseUrl:new URL(directory,window.location.href).href,persistFiles:false}:request);
  });
}
