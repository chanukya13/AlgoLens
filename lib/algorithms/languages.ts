import { getExercise,exerciseSource } from "./exercises/index.ts";
import { foundationCode,foundationLesson } from "./foundations.ts";
import type { AlgorithmId,CoreAlgorithmId,CodeLine } from "./types.ts";
import { getAlgorithm } from "./index.ts";
import { codeLines } from "./trace.ts";
import type { VariantId } from "../learning/variants.ts";

export const languages=[
  {id:"java",label:"Java",extension:"java",monaco:"java"},
  {id:"python",label:"Python",extension:"py",monaco:"python"},
  {id:"cpp",label:"C++",extension:"cpp",monaco:"cpp"},
  {id:"javascript",label:"JavaScript",extension:"js",monaco:"javascript"},
] as const;
export type Language=typeof languages[number]["id"];
export const isLanguage=(value:unknown):value is Language=>languages.some(l=>l.id===value);
export const languageInfo=(language:Language)=>languages.find(l=>l.id===language)!;
const py:Record<CoreAlgorithmId,readonly CodeLine[]>={
 "binary-search":codeLines([
  ["signature","def binary_search(a, target):"],["low","    low = 0"],["high","    high = len(a) - 1"],["loop","    while low <= high:"],["mid","        mid = low + (high - low) // 2"],["equal","        if a[mid] == target:"],["found","            return mid"],["compare","        if a[mid] < target:"],["right","            low = mid + 1"],["else","        else:"],["left","            high = mid - 1"],["missing","    return -1"]
 ]),
 "bubble-sort":codeLines([
  ["signature","def bubble_sort(a):"],["outer","    for end in range(len(a) - 1, 0, -1):"],["flag","        swapped = False"],["inner","        for i in range(end):"],["compare","            if a[i] > a[i + 1]:"],["temp","                temp = a[i]"],["assign","                a[i] = a[i + 1]"],["swap","                a[i + 1] = temp"],["changed","                swapped = True"],["check","        if not swapped: break"],["done","    return"]
 ]),
 "sliding-window":codeLines([
  ["signature","def max_window_sum(a, k):"],["sum","    sum = 0"],["initial","    for i in range(k):"],["add","        sum += a[i]"],["max","    max = sum"],["slide","    for next in range(k, len(a)):"],["update","        sum += a[next] - a[next - k]"],["compare","        if sum > max:"],["newmax","            max = sum"],["done","    return max"]
 ])
};
const cpp:Record<CoreAlgorithmId,readonly CodeLine[]>={
 "binary-search":codeLines([
  ["include","#include <vector>"],["signature","int binarySearch(const std::vector<int>& a, int target) {"],["low","    int low = 0;"],["high","    int high = static_cast<int>(a.size()) - 1;"],["loop","    while (low <= high) {"],["mid","        int mid = low + (high - low) / 2;"],["equal","        if (a[mid] == target)"],["found","            return mid;"],["compare","        if (a[mid] < target)"],["right","            low = mid + 1;"],["else","        else"],["left","            high = mid - 1;"],["endloop","    }"],["missing","    return -1;"],["end","}"]
 ]),
 "bubble-sort":codeLines([
  ["include","#include <vector>"],["signature","void bubbleSort(std::vector<int>& a) {"],["outer","    for (int end = static_cast<int>(a.size()) - 1; end > 0; end--) {"],["flag","        bool swapped = false;"],["inner","        for (int i = 0; i < end; i++) {"],["compare","            if (a[i] > a.at(i + 1)) {"],["temp","                int temp = a[i];"],["assign","                a[i] = a[i + 1];"],["swap","                a[i + 1] = temp;"],["changed","                swapped = true;"],["endif","            }"],["endinner","        }"],["check","        if (!swapped) break;"],["endouter","    }"],["done","}"]
 ]),
 "sliding-window":codeLines([
  ["include","#include <vector>"],["signature","long long maxWindowSum(const std::vector<int>& a, int k) {"],["sum","    long long sum = 0;"],["initial","    for (int i = 0; i < k; i++) {"],["add","        sum += a[i];"],["endinitial","    }"],["max","    long long max = sum;"],["slide","    for (int next = k; next < static_cast<int>(a.size()); next++) {"],["update","        sum += static_cast<long long>(a[next]) - a[next - k];"],["compare","        if (sum > max)"],["newmax","            max = sum;"],["endslide","    }"],["done","    return max;"],["end","}"]
 ])
};
const js:Record<CoreAlgorithmId,readonly CodeLine[]>={
 "binary-search":codeLines([
  ["signature","function binarySearch(a, target) {"],["low","    let low = 0;"],["high","    let high = a.length - 1;"],["loop","    while (low <= high) {"],["mid","        const mid = low + Math.floor((high - low) / 2);"],["equal","        if (a[mid] === target)"],["found","            return mid;"],["compare","        if (a[mid] < target)"],["right","            low = mid + 1;"],["else","        else"],["left","            high = mid - 1;"],["endloop","    }"],["missing","    return -1;"],["end","}"]
 ]),
 "bubble-sort":codeLines([
  ["checked","function checkedAt(a, i) {"],["checked-guard","    if (i < 0 || i >= a.length) throw new RangeError(\"Index out of bounds\");"],["checked-return","    return a[i];"],["checked-end","}"],["signature","function bubbleSort(a) {"],["outer","    for (let end = a.length - 1; end > 0; end--) {"],["flag","        let swapped = false;"],["inner","        for (let i = 0; i < end; i++) {"],["compare","            if (a[i] > checkedAt(a, i + 1)) {"],["temp","                const temp = a[i];"],["assign","                a[i] = a[i + 1];"],["swap","                a[i + 1] = temp;"],["changed","                swapped = true;"],["endif","            }"],["endinner","        }"],["check","        if (!swapped) break;"],["endouter","    }"],["done","}"]
 ]),
 "sliding-window":codeLines([
  ["signature","function maxWindowSum(a, k) {"],["sum","    let sum = 0;"],["initial","    for (let i = 0; i < k; i++) {"],["add","        sum += a[i];"],["endinitial","    }"],["max","    let max = sum;"],["slide","    for (let next = k; next < a.length; next++) {"],["update","        sum += a[next] - a[next - k];"],["compare","        if (sum > max)"],["newmax","            max = sum;"],["endslide","    }"],["done","    return max;"],["end","}"]
 ])
};
export function sourceCode(id:AlgorithmId,language:Language="java"):readonly CodeLine[]{
 const e=getExercise(id); if(e)return exerciseSource(e.spec,language);
 const lesson=foundationLesson(id);if(lesson)return foundationCode(lesson.id,language);
 const core=id as CoreAlgorithmId;return language==="python"?py[core]:language==="cpp"?cpp[core]:language==="javascript"?js[core]:getAlgorithm(id)!.code;
}
const changes:Record<Exclude<Language,"java">,Partial<Record<VariantId,string>>>={
 python:{"low-mid":"            low = mid","strict-loop":"    while low < high:","short-inner":"        for i in range(end - 1):","overrun":"        for i in range(end + 1):","no-subtract":"        sum += a[next]","zero-max":"    max = 0"},
 cpp:{"low-mid":"            low = mid;","strict-loop":"    while (low < high) {","short-inner":"        for (int i = 0; i < end - 1; i++) {","overrun":"        for (int i = 0; i <= end; i++) {","no-subtract":"        sum += static_cast<long long>(a[next]);","zero-max":"    long long max = 0;"},
 javascript:{"low-mid":"            low = mid;","strict-loop":"    while (low < high) {","short-inner":"        for (let i = 0; i < end - 1; i++) {","overrun":"        for (let i = 0; i <= end; i++) {","no-subtract":"        sum += a[next];","zero-max":"    let max = 0;"}
};
export function translatedMutation(variant:Exclude<VariantId,"reference">,java:string,language:Language){return language==="java"?java:changes[language][variant]??java;}
