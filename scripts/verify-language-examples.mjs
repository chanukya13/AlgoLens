import { spawnSync } from "node:child_process";
import { mkdtempSync,writeFileSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sourceCode } from "../lib/algorithms/languages.ts";
const ids=["binary-search","bubble-sort","sliding-window"];
const source=l=>ids.map(id=>sourceCode(id,l).map(x=>x.text).join("\n")).join("\n\n");
const folder=mkdtempSync(join(tmpdir(),"algolens-examples-"));
const expected="[5,-1,-1,0,[1,2,3,3],9,-6,4294967294]";
let failed=false;
function run(command,args,sourceName){
 const p=spawnSync(command,args,{encoding:"utf8",timeout:20000,cwd:folder});
 if(p.error?.code==="ENOENT"){console.log(sourceName+": not checked — compiler/interpreter unavailable");return;}
 if(p.status!==0||p.stdout.trim()!==expected){console.error(sourceName+": FAILED",p.stderr,p.stdout);failed=true;}
 else console.log(sourceName+": all 8 reference cases passed");
}
try{
 writeFileSync(join(folder,"examples.mjs"),source("javascript")+'\nconst a=[3,1,3,2];bubbleSort(a);console.log(JSON.stringify([binarySearch([2,5,8,12,16,23,38],23),binarySearch([],1),binarySearch([1,3],2),binarySearch([7],7),a,maxWindowSum([2,1,5,1,3,2],3),maxWindowSum([-8,-2,-5,-1],2),maxWindowSum([2147483647,2147483647],2)]));');
 run(process.execPath,["examples.mjs"],"JavaScript");
 writeFileSync(join(folder,"examples.py"),source("python")+'\nimport json\na=[3,1,3,2];bubble_sort(a)\nprint(json.dumps([binary_search([2,5,8,12,16,23,38],23),binary_search([],1),binary_search([1,3],2),binary_search([7],7),a,max_window_sum([2,1,5,1,3,2],3),max_window_sum([-8,-2,-5,-1],2),max_window_sum([2147483647,2147483647],2)],separators=(",",":")))');
 run("python3",["examples.py"],"Python");
 writeFileSync(join(folder,"examples.cpp"),'#include <iostream>\n'+source("cpp")+'\nint main(){std::vector<int> a={3,1,3,2};bubbleSort(a);std::cout<<"["<<binarySearch({2,5,8,12,16,23,38},23)<<","<<binarySearch({},1)<<","<<binarySearch({1,3},2)<<","<<binarySearch({7},7)<<",["<<a[0]<<","<<a[1]<<","<<a[2]<<","<<a[3]<<"],"<<maxWindowSum({2,1,5,1,3,2},3)<<","<<maxWindowSum({-8,-2,-5,-1},2)<<","<<maxWindowSum({2147483647,2147483647},2)<<"]";}');
 const cpp=spawnSync("g++",["-std=c++17","examples.cpp","-o","examples-cpp"],{cwd:folder,encoding:"utf8",timeout:20000});
 if(cpp.error?.code==="ENOENT")console.log("C++: not checked — compiler unavailable");
 else if(cpp.status!==0){console.error(cpp.stderr);failed=true;}else run(join(folder,"examples-cpp"),[],"C++");
 writeFileSync(join(folder,"Examples.java"),'class Examples {\n'+source("java")+'\npublic static void main(String[] args){int[] a={3,1,3,2};bubbleSort(a);System.out.print("["+binarySearch(new int[]{2,5,8,12,16,23,38},23)+","+binarySearch(new int[]{},1)+","+binarySearch(new int[]{1,3},2)+","+binarySearch(new int[]{7},7)+",["+a[0]+","+a[1]+","+a[2]+","+a[3]+"],"+maxWindowSum(new int[]{2,1,5,1,3,2},3)+","+maxWindowSum(new int[]{-8,-2,-5,-1},2)+","+maxWindowSum(new int[]{2147483647,2147483647},2)+"]");}}');
 const java=spawnSync("javac",["Examples.java"],{cwd:folder,encoding:"utf8",timeout:20000});
 if(java.error?.code==="ENOENT")run("java",["Examples.java"],"Java");
 else if(java.status!==0){console.error(java.stderr);failed=true;}else run("java",["Examples"],"Java");
}finally{rmSync(folder,{recursive:true,force:true});}
if(failed)process.exitCode=1;
