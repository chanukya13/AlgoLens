import {sourceCode,type Language} from "../algorithms/languages.ts";
import {listProblems,type ModelId} from "../algorithms/topics.ts";

export const playground:Record<Language,string>={
  java:'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int total = 0;\n        while (in.hasNextInt()) {\n            total += in.nextInt();\n        }\n        System.out.println(total);\n    }\n}\n',
  cpp:'#include <iostream>\nusing namespace std;\n\nint main() {\n    int value, total = 0;\n    while (cin >> value) {\n        total += value;\n    }\n    cout << total << "\\n";\n    return 0;\n}\n',
  python:'import sys\n\nvalues = sys.stdin.read().split()\ntotal = sum(int(value) for value in values)\nprint(total)\n',
  javascript:'// stdin contains all of the input. readLine() reads one line.\nconst values = stdin.trim().split(/\\s+/).map(Number);\nconst total = values.reduce((sum, value) => sum + value, 0);\nconsole.log(total);\n',
};
export const runtimeHelp:Record<Language,string>={
  java:"Use class Main with public static void main(String[] args). Read from System.in.",
  cpp:"Write a C++17 program with main(). Use cin and cout.",
  python:"Use Python 3 with input() or sys.stdin. Print the result with print().",
  javascript:"Use stdin for all input or readLine() for one line. Print with console.log(). QuickJS has no DOM or Node.js modules."
};
export const nodes:Record<Language,string>={
  java:"class Node {\n    int value;\n    Node next;\n    Node() {}\n    Node(int value) { this.value = value; }\n}\n\n",
  cpp:"struct Node {\n    int value;\n    Node* next = nullptr;\n};\n\n",
  python:"class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\n",
  javascript:"class Node {\n    constructor(value, next = null) {\n        this.value = value;\n        this.next = next;\n    }\n}\n\n"
};
// Pull the mapped signature, never the lesson's solution body, into the starter.
export function signature(id:ModelId,lang:Language){
  const line=sourceCode(id,lang).find(x=>x.id==="signature")!.text;
  const name=line.slice(0,line.indexOf("(")).trim().split(/\s+/).at(-1)!;
  const header=lang==="java"?line.replace(/^(?:static )?/,"public "):
    lang==="cpp"?line.replaceAll("std::","").replace(/^vector<int>& /,"vector<int> "):
    lang==="python"?line.replace("(","(self, "):line;
  return {name,header};
}
export function starter(id:ModelId,lang:Language){
  const {header}=signature(id,lang);
  const node=listProblems.has(id)?nodes[lang]:"";
  const comment=id==="bubble-sort"?"Sort a in place.":"Write your solution here.";
  switch(lang){
    case "java":return "import java.util.*;\n\n"+node+"class Solution {\n    "+header+"\n        // "+comment+"\n    }\n}\n";
    case "cpp":return "#include <bits/stdc++.h>\nusing namespace std;\n\n"+node+"class Solution {\npublic:\n    "+header+"\n        // "+comment+"\n    }\n};\n";
    case "python":return node+"class Solution:\n    "+header+"\n        # "+comment+"\n        pass\n";
    case "javascript":return node+header+"\n    // "+comment+"\n}\n";
  }
}
export function instructions(id:ModelId){
  if(id==="bubble-sort")return "Change a in place. The checker reads the final array and ignores your return value.";
  if(id==="remove-element")return "Return the count and update the first count values of a. The checker compares both.";
  if(id==="recursion"||id==="recursive-count")return "The checker supplies 0 as the starting index i.";
  if(id==="hash-table")return "Return a frequency map. JavaScript accepts either a Map or an object.";
  if(listProblems.has(id))return "The checker builds a chain of Node objects from the input. Use node.value and node.next. The empty head is null (None in Python).";
  return "Return the answer from the starter function. Printing is optional and only used for debugging.";
}
