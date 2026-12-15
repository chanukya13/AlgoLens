// Execute trusted reference snippets against the same fixtures using installed runtimes.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { foundationLessons } from "../lib/algorithms/foundations.ts";
import { sourceCode } from "../lib/algorithms/languages.ts";
const dir=mkdtempSync(join(tmpdir(),"algolens-foundations-"));
const source=lang=>foundationLessons.map(l=>sourceCode(l.id,lang).map(x=>x.text).join("\n")).join("\n\n");
let failed=false;
const expected="PASS";
function invoke(command,args,expect=expected){
 const r=spawnSync(command,args,{encoding:"utf8",cwd:dir,timeout:30000});
 if(r.error?.code==="ENOENT"){console.log(command+": not checked — runtime unavailable");return false;}
 if(r.status!==0||(expect!==null&&r.stdout.trim()!==expect)){console.error(command+": FAILED",r.stderr,r.stdout);failed=true;return false;}
 return true;
}
try{
 writeFileSync(join(dir,"examples.mjs"),source("javascript")+`
import assert from "node:assert/strict";
const a=[3,1,3,-2],head={value:1,next:{value:2,next:null}};
assert.equal(arraySum(a),5);assert.equal(palindrome("abba"),true);assert.equal(palindrome("ab"),false);
assert.deepEqual([...frequencies(a)],[[3,2],[1,1],[-2,1]]);
assert.deepEqual(reverseWithStack(a),[-2,3,1,3]);assert.deepEqual(process(a),a);
const reversed=reverseList(head);assert.equal(reversed.value,2);assert.equal(reversed.next.value,1);assert.equal(reversed.next.next,null);
assert.equal(sum(a),5);assert.equal(hasPair([1,2,3],5),true);assert.equal(hasPair([1],2),false);
assert.deepEqual(prefixSum(a),[0,3,4,7,5]);console.log("PASS");`);
 if(invoke(process.execPath,["examples.mjs"]))console.log("JavaScript: nine foundation examples passed");
 writeFileSync(join(dir,"examples.py"),source("python")+`
class Node:
    def __init__(self, value, next=None): self.value, self.next = value, next
a=[3,1,3,-2]
assert array_sum(a)==5 and palindrome("abba") and not palindrome("ab")
assert frequencies(a)=={3:2,1:1,-2:1}
assert reverse_with_stack(a)==[-2,3,1,3] and process(a)==a
node=reverse_list(Node(1,Node(2)));assert node.value==2 and node.next.value==1 and node.next.next is None
assert recursive_sum(a)==5 and has_pair([1,2,3],5) and not has_pair([1],2)
assert prefix_sum(a)==[0,3,4,7,5]
print("PASS")`);
 if(invoke("python3",["examples.py"]))console.log("Python: nine foundation examples passed");
 writeFileSync(join(dir,"examples.cpp"),"#include <iostream>\n#include <cassert>\n"+source("cpp")+`
int main(){
std::vector<int> a={3,1,3,-2};
assert(arraySum(a)==5 && palindrome("abba") && !palindrome("ab"));
auto f=frequencies(a);assert(f.size()==3&&f[3]==2&&f[1]==1&&f[-2]==1);
assert((reverseWithStack(a)==std::vector<int>{-2,3,1,3}));assert(process(a)==a);
Node b{2,nullptr},h{1,&b};Node* rev=reverseList(&h);assert(rev==&b&&rev->next==&h&&h.next==nullptr);
assert(sum(a)==5&&hasPair({1,2,3},5)&&!hasPair({1},2));
assert((prefixSum(a)==std::vector<long long>{0,3,4,7,5}));std::cout<<"PASS";}
`);
 if(invoke("g++",["-std=c++17","examples.cpp","-o","examples-cpp"],null)&&invoke(join(dir,"examples-cpp"),[]))console.log("C++: nine foundation examples passed");
 writeFileSync(join(dir,"Foundations.java"),"import java.util.*;\nclass Foundations {\nstatic class Node { int value; Node next; Node(int v,Node n){value=v;next=n;} }\n"+source("java")+`
public static void main(String[] args){
Foundations f=new Foundations();int[] a={3,1,3,-2};
assert f.arraySum(a)==5 && f.palindrome("abba") && !f.palindrome("ab");
assert f.frequencies(a).equals(Map.of(3,2,1,1,-2,1));
assert f.reverseWithStack(a).equals(List.of(-2,3,1,3)) && f.process(a).equals(List.of(3,1,3,-2));
Node b=new Node(2,null),h=new Node(1,b); assert f.reverseList(h)==b && b.next==h && h.next==null;
assert f.sum(a,0)==5 && f.hasPair(new int[]{1,2,3},5) && !f.hasPair(new int[]{1},2);
assert Arrays.equals(f.prefixSum(a),new long[]{0,3,4,7,5});System.out.print("PASS");
}}
`);
 if(invoke("java",["-ea","Foundations.java"]))console.log("Java: nine foundation examples passed");
}finally{rmSync(dir,{recursive:true,force:true});}
if(failed)process.exitCode=1;
