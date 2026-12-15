import { spawn } from "node:child_process";
import { resolve } from "node:path";
// Accept standard Next flags and the shared preview runner's equivalent flags.
const args=process.argv.slice(2).filter(a=>a!=="--strictPort").map(a=>a==="--host"?"--hostname":a);
const child=spawn(process.execPath,[resolve("node_modules/next/dist/bin/next"),"dev",...args],{stdio:"inherit"});
for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>child.kill(signal));
child.on("exit",(code,signal)=>process.exit(code??(signal?1:0)));
