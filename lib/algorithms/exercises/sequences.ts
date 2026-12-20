import {calculate,check,showArray} from "../working.ts";
import {exercise,fn,row,stmt,assign,ret,branch,times,close,length,stringLength,sample,sequence,fault} from "./kit.ts";

const max=exercise({
 id:"array-maximum",name:"Find the Largest Element",description:"Given a nonempty array of integers, return the largest value. A value can appear more than once. Scan from left to right without sorting the array.",
 constraints:["1 to 24 integers","Negative values and duplicates are allowed."],returns:"The maximum value in the array.",
 presets:[sample("Mixed values",[4,9,2,11,3]),sample("All negative",[-5,-2,-8]),sample("One value",[6])],
 intuition:"The best value after index i is the maximum of the first i + 1 values.",concept:"array-traversal",
 time:"O(n)",space:"O(1)",complexityNote:"One pass makes n − 1 comparisons. Only the current maximum and index are needed.",
 technique:"Track the largest value seen so far.",alternatives:["Return the final value of the unsorted array.","Stop after the first decrease."],
 rows:[fn("largest","int"),length,assign("init","best","a[0]"),times("loop","i","1","n"),branch("compare","a[i] > best"),stmt("update","best = a[i]"),close("ifEnd"),close("loopEnd"),ret("best"),close()],
 bug:fault("Start with a fictitious zero","init","a[0]","0","Zero is too large for an all-negative array. Start with an actual element.")
},(a,_,bug,emit,done)=>{
 let best=bug?0:a[0];
 const view=showArray(a);
 emit("init","Choose a starting maximum",bug?"The variant assumes zero is a candidate.":"The first value works even when every value is negative.",
  {best},{at:{i:0},work:view(calculate(bug?"best = 0":"best = a[0]","best = "+best),bug?undefined:0)});
 for(let i=1;;i++){
  const more=i<a.length;
  emit("loop","Can we read index "+i+"?",more?"This index is inside the array.":"We reached the array length. Stop here.",{i,best},
   {work:view(check("for",i+" < "+a.length,more,"Compare a[i]","Return best"))});
  if(!more)break;
  const larger=a[i]>best;
  emit("compare","Is "+a[i]+" larger than "+best+"?",larger?"Replace the previous maximum.":"Keep the current maximum and move on.",{i,best},
   {at:{i},kind:"compare",work:view(check("if",a[i]+" > "+best,larger,"Replace best","Keep best"),i),question:["Will best change? Enter 1 for yes, 0 for no.",Number(larger)]});
  if(larger){
   best=a[i];
   emit("update","Keep "+best,"It exceeds every earlier value.",{i,best},
    {at:{i},kind:"found",work:view(calculate("best = a["+i+"]","best = "+best),i)});
  }
 }
 done(best,"The scan has considered all "+a.length+" elements.",{best},{work:view(calculate("return best",String(best)))});
});

const search=exercise({
 id:"linear-search",name:"Linear Search",description:"Find the first position of the target in an unsorted array. Return −1 if the target is missing.",
 constraints:["0 to 24 integers, in any order","Indices start at 0. The target is an integer."],returns:"The first matching index, or −1 if absent.",
 parameterLabel:"Target",presets:[sample("First match",[8,2,6,2,9],2),sample("Not found",[4,6],1),sample("Empty array",[],3)],
 intuition:"Before each comparison, all earlier positions have been ruled out.",concept:"array-traversal",
 time:"O(n)",space:"O(1)",complexityNote:"A missing target requires n comparisons. Only the current index is stored.",
 technique:"Scan from index zero until the first match.",alternatives:["Always choose the midpoint of the unsorted array.","Sort the values and report the new index."],
 rows:[fn("findFirst","int","int[] a, int target"),length,times("loop","i","0","n"),branch("compare","a[i] == target"),ret("i","found"),close("ifEnd"),close("loopEnd"),ret("-1"),close()],
 bug:fault("Return a one-based position","found","return i","return i + 1","Adding one reports the next index. Array positions start at zero.")
},(a,target,bug,emit,done)=>{
 const view=showArray(a);
 emit("length","Start at the front","The values are unsorted. Any position could be the first match.",{target,n:a.length},
  {work:view(calculate("n = "+a.length,"target = "+target))});
 for(let i=0;;i++){
  const more=i<a.length;
  emit("loop","Is index "+i+" in range?",more?"This position exists. Check its value.":"All positions have been checked.",{i,target},
    {work:view(check("for",i+" < "+a.length,more,"Check a[i]","Return −1"))});
  if(!more)break;
  const hit=a[i]===target;
  emit("compare","Test index "+i,hit?"This is the first matching value.":"The value differs, so keep scanning.",{i,target},
    {at:{i},kind:"compare",work:view(check("if",a[i]+" == "+target,hit,bug?"Return i + 1":"Return i","Next index"),i),
     question:["Does this position match? Enter 1 for yes, 0 for no.",Number(hit)]});
  if(hit)return done(i+Number(bug),"Every earlier position was checked first.",{i,target},
    {at:{i},kind:"found",work:view(calculate(bug?"return i + 1":"return i",String(i+Number(bug))),i)},"found");
 }
 done(-1,"There are no unchecked positions left.",{target},{work:view(calculate("return −1","No match"))});
});

const reverseText=exercise({
 id:"reverse-string",name:"Reverse a String",description:"Read a string from its last character to its first and return a new string in that order. Keep every character, including spaces and punctuation.",
 constraints:["0 to 24 printable ASCII characters","Spaces and case are preserved."],returns:"A string in reverse character order.",
 presets:[sample("Word","lens"),sample("With spaces","Hi A"),sample("Empty string","")],
 intuition:"After each append, the output contains the reversed suffix already visited.",concept:"string-indexing",
 time:"O(n)",space:"O(n)",complexityNote:"A character buffer collects n characters in one pass. Joining it into a string also takes linear time.",
 technique:"Read the input backward into a character buffer.",alternatives:["Sort the characters alphabetically.","Read only the first half of the string."],
 rows:[fn("reverseText","String","String s"),stringLength,stmt("init","StringBuilder out = new StringBuilder()","out = []","string out","const out = []"),
 row("loop","for (int i = n - 1; i >= 0; i--) {","for i in range(n - 1, -1, -1):","for (int i = n - 1; i >= 0; i--) {","for (let i = n - 1; i >= 0; i--) {"),
 stmt("append","out.append(s.charAt(i))","out.append(s[i])","out.push_back(s[i])","out.push(s[i])"),close("loopEnd"),ret("out.toString()","done","''.join(out)","out","out.join('')"),close()],
 bug:fault("Skip the final character","loop","n - 1","n - 2","The last valid index is n − 1. Starting at n − 2 drops a character.")
},(a,_,bug,emit,done)=>{
 const out:string[]=[];const frame=()=>sequence("Reversed characters",out.map(v=>v===" "?"␣":v));
 emit("init","Prepare an empty buffer","Append from right to left to reverse the original order.",{n:a.length,written:0},{structure:frame()});
 for(let i=a.length-(bug?2:1);i>=0;i--){
  out.push(String.fromCharCode(a[i]));emit("append","Copy character "+JSON.stringify(out.at(-1)),"The last unvisited character becomes the next output character.",{i,written:out.length},{at:{i},structure:frame(),question:["Which input index is copied next?",i]});
 }
 done(out.join(""),"Joining the buffer gives the complete reversed string.",{written:out.length},{structure:frame()});
});
const vowels=exercise({
 id:"count-vowels",name:"Count Vowels",description:"Count the English vowels in a string. Both uppercase and lowercase a, e, i, o and u count. Ignore consonants, spaces, punctuation and digits.",
 constraints:["0 to 24 printable ASCII characters","The letter y does not count as a vowel."],returns:"The number of vowel occurrences, including repeats.",
 presets:[sample("Mixed case","UntilBase"),sample("No vowels","myth"),sample("Repeated","aAa"),sample("Empty string","")],
 intuition:"The counter equals the number of vowels in the part already scanned.",concept:"string-indexing",
 time:"O(n)",space:"O(1)",complexityNote:"Each character is checked against a fixed ten-character set, so the work per character is bounded.",
 technique:"Check each character against both cases of the vowel set.",alternatives:["Count unique letters only.","Assume that every letter is a vowel."],
 rows:[fn("countVowels","int","String s"),stringLength,assign("init","count","0"),times("loop","i","0","n"),
 branch("test",'"aeiouAEIOU".indexOf(s.charAt(i)) >= 0','s[i] in "aeiouAEIOU"','string("aeiouAEIOU").find(s[i]) != string::npos','"aeiouAEIOU".includes(s[i])'),
 stmt("add","count += 1"),close("ifEnd"),close("loopEnd"),ret("count"),close()],
 bug:fault("Ignore uppercase vowels","test","aeiouAEIOU","aeiou","Uppercase vowels must count too. Include both cases in the membership test.")
},(a,_,bug,emit,done)=>{
 let count=0;emit("init","Start at zero","No character has been inspected yet.",{count});
 a.forEach((v,i)=>{const c=String.fromCharCode(v),hit=(bug?"aeiou":"aeiouAEIOU").includes(c);
  emit("test","Check "+JSON.stringify(c),hit?"The character is in the vowel set.":"The character is outside the selected vowel set.",{i,count},{at:{i},kind:"compare",question:["How many vowels will have been counted after this character?",count+Number(hit)]});
  if(hit)emit("add","Count the vowel","Each matching occurrence contributes one.",{i,count:++count},{at:{i},kind:"found"});
 });
 done(count,"All characters have been checked once.",{count});
});

function sets(duplicate:boolean){
 const id=duplicate?"first-duplicate":"distinct-count";
 return exercise({
 id,name:duplicate?"Index of the First Repeat":"Count Distinct Values",
 description:duplicate?"Scan from left to right and return the index where you first see a value for the second time. If every value is unique, return −1.":"Count how many different integers appear in the array. Multiple occurrences of the same value contribute only once.",
 constraints:["0 to 24 signed integers","Values may repeat and do not need to be sorted."],
 returns:duplicate?"The earliest repeated occurrence’s zero-based index, or −1.":"The number of unique values.",
 presets:[sample("Repeats",[3,8,3,2,8]),sample("All different",[9,-2,1]),sample("Empty array",[])],
 intuition:"The set contains one key for each distinct value already processed.",concept:"hash-table",time:"O(n) expected",space:"O(n)",
 complexityNote:"A hash set performs expected constant-time lookups and insertions. At most n keys are stored.",
 technique:duplicate?"Check membership before inserting each value.":"Insert every value into a set and read its size.",alternatives:["Compare only adjacent values in the unsorted input.","Use the last array value as the count."],
 rows:[fn(duplicate?"repeatedIndex":"distinctCount","int"),length,
 stmt("init","Set<Integer> seen = new HashSet<>()","seen = set()","unordered_set<int> seen","const seen = new Set()"),
 times("loop","i","0","n"),
 ...duplicate?[branch("test","seen.contains(a[i])","a[i] in seen","seen.count(a[i]) > 0","seen.has(a[i])"),ret("i","found"),close("ifEnd")]:[],
 stmt("add","seen.add(a[i])","seen.add(a[i])","seen.insert(a[i])","seen.add(a[i])"),close("loopEnd"),
 duplicate?ret("-1"):ret("seen.size()","done","len(seen)","(int)seen.size()","seen.size"),close()],
 bug:duplicate?fault("Return the value instead of its index","found","return i","return a[i]","The problem asks where the repeat occurs. A value and an index are different."):fault("Skip the first key","loop","0","1","The first entry may be unique. Skipping it can undercount distinct keys.")
 },(a,_,bug,emit,done)=>{
  const set=new Set<number>();const frame=()=>sequence("Hash set · unique keys",[...set],"table");
  emit("init","Create an empty set","A set keeps at most one copy of each key.",{size:0},{structure:frame()});
  for(let i=bug&&!duplicate?1:0;i<a.length;i++){
   const seen=set.has(a[i]);const q:[string,number]=["How many distinct keys have appeared through index "+i+"?",set.size+Number(!seen)];
   if(duplicate){
    emit("test","Look up "+a[i],seen?"The key has appeared before.":"This key is new.",{i,size:set.size},{at:{i},structure:frame(),kind:"compare",question:["Is this a repeat? Enter 1 for yes, 0 for no.",Number(seen)]});
    if(seen)return done(bug?a[i]:i,"This is the first repeated occurrence encountered in order.",{i,size:set.size},{at:{i},kind:"found",structure:frame()},"found");
   }
   set.add(a[i]);emit("add",seen?"Keep one copy":"Store "+a[i],seen?"A duplicate does not increase the size of a set.":"This key now counts as a distinct value.",{i,size:set.size},{at:{i},structure:frame(),question:duplicate?undefined:q});
  }
  done(duplicate?-1:set.size,duplicate?"No repeated key was found.":"The size of the set is the number of unique keys.",{size:set.size},{structure:frame()});
 });
}
export const sequences=[max,search,vowels,reverseText,sets(false),sets(true)];
