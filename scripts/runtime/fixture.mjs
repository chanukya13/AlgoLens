import { Worker } from "node:worker_threads";
export function runWorker(language,source,input=""){
  const worker=new Worker(new URL("./test-worker.mjs",import.meta.url),{workerData:{language,source,input},execArgv:[]});
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error("Worker timed out")),60000);
    worker.once('message',resolve);worker.once('error',reject);
    worker.once('exit',()=>{clearTimeout(timeout);reject(Error("Worker exited before responding."));});
  }).finally(()=>worker.terminate());
}
