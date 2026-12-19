import {calculate,check,showBuffer} from "../working.ts";
import { method, fn, stmt, ret, branch, close, assign, length, stringLength, times, sequence, buffer, totals } from "./kit.ts";

export const maxAll=method("Brute force","Check each candidate","Test whether any other value is larger than the current candidate.",
 "O(n²)","There are n candidates. Each can require n checks before we know whether to keep it.",
 "O(1)","Two indices and a flag are sufficient.",
 [fn("maximum","int"),length,times("outer","i","0","n"),stmt("flag","boolean largest = true","largest = True","bool largest = true","let largest = true"),
 times("inner","j","0","n"),branch("test","a[j] > a[i]"),stmt("reject","largest = false","largest = False"),close("ifEnd"),close("innerEnd"),
 branch("check","largest"),ret("a[i]","found"),close("checkEnd"),close("outerEnd"),ret("a[0]"),close()],
 (a,_,step,done)=>{
  step("length","Look for an unbeaten value","At least one candidate must be a maximum.",{n:a.length});
  for(let i=0;i<a.length;i++){
   let largest=true;
   step("flag","Try "+a[i],"Assume it is largest until a greater value appears.",{i,largest},{at:{i}});
   for(let j=0;j<a.length;j++){
    step("test","Compare "+a[j]+" with "+a[i],"A strictly greater value rules out the candidate.",{i,j,largest},{at:{i,j},kind:"compare",question:["Is the other value larger? Enter 1 or 0.",Number(a[j]>a[i])]});
    if(a[j]>a[i]){largest=false;step("reject","Rule out "+a[i],"Keep checking the remaining values in this full scan.",{i,j,largest},{at:{i,j}});}
   }
   if(largest)return done(a[i],"No element is greater than this value.",{i,largest},{at:{i},kind:"found"},"found");
  }
 });
export const allMatches=method("Brute force","Collect matches","Save every matching position, then return the first one.",
 "O(n)","Every element is inspected even if the first one matches.","O(n)","If every value matches, all n indices are stored.",
 [fn("firstMatch","int","int[] a, int target"),length,buffer("init","matches","n"),assign("size","size","0"),times("loop","i","0","n"),branch("test","a[i] == target"),
 stmt("add","matches[size] = i"),stmt("inc","size += 1"),close("ifEnd"),close("loopEnd"),ret("size == 0 ? -1 : matches[0]","done","matches[0] if size else -1"),close()],
 (a,target,step,done)=>{
  const matches:number[]=[],show=showBuffer(a,"matches",matches);
  const view=(...args:Parameters<typeof show>)=>({...totals("Matching indices",matches),work:show(...args)});
  step("init","Reserve space for matches","There can be at most one match per input position.",{target},
    view(calculate("matches = "+a.length+" slots"),{allocate:true}));
  step("size","No matches yet","The count gives the next free slot.",{size:0},view(calculate("size = 0")));
  a.forEach((x,i)=>{
   const size=matches.length;
   step("test","Check index "+i,"Only equal elements supply an index.",{target,i,size},
    {...view(check("if",x+" == "+target,x===target,"Save index","Skip value"),{read:[i]}),at:{i},question:["Does this index match? Enter 1 or 0.",Number(x===target)]});
   if(x===target){
    matches.push(i);
    step("add","Keep index "+i,"Store the position of the match.",{i,size},
     {...view(calculate("i = "+i,"matches["+size+"] = "+i),{read:[i],writeBuffer:size}),at:{i},kind:"found"});
    step("inc","Count this match","Advance the next free slot.",{i,size:matches.length},
     view(calculate(size+" + 1","size = "+matches.length)));
   }
  });
  done(matches[0]??-1,"The first saved index gives the earliest match. Return −1 if none matched.",{size:matches.length},
   view(calculate(matches.length?"return matches[0]":"return −1",String(matches[0]??-1)),{readBuffer:matches.length?[0]:[]}));
 });
export const filterVowels=method("Baseline","Collect the vowels","Copy each vowel into a separate buffer and read its length.",
 "O(n)","Each of n characters is compared with a set of ten letters. Ten is constant.","O(n)","A string containing only vowels fills the entire extra buffer.",
 [fn("collectVowels","int","String s"),stringLength,stmt("init","StringBuilder out = new StringBuilder()","out = []","string out","const out = []"),
 times("loop","i","0","n"),branch("test",'"aeiouAEIOU".indexOf(s.charAt(i)) >= 0','s[i] in "aeiouAEIOU"','string("aeiouAEIOU").find(s[i]) != string::npos','"aeiouAEIOU".includes(s[i])'),
 stmt("add","out.append(s.charAt(i))","out.append(s[i])","out.push_back(s[i])","out.push(s[i])"),close("ifEnd"),close("loopEnd"),
 ret("out.length()","done","len(out)","(int)out.size()","out.length"),close()],
 (a,_,step,done)=>{
  const out:string[]=[];const view=()=>({structure:sequence("Collected vowels",out)});
  step("init","Prepare an empty buffer","Store each matching character, including repeats.",{size:0},view());
  a.forEach((v,i)=>{
   const ch=String.fromCharCode(v),hit=/[aeiou]/i.test(ch);
   step("test","Check "+JSON.stringify(ch),"Compare with both uppercase and lowercase vowels.",{i,size:out.length},{...view(),at:{i},question:["Will this character be saved? Enter 1 or 0.",Number(hit)]});
   if(hit){out.push(ch);step("add","Append "+ch,"One more vowel contributes to the result.",{i,size:out.length},{...view(),at:{i}});}
  });
  done(out.length,"The buffer contains exactly the vowels.",{size:out.length},view());
 });
export function buildReverse(check:boolean){
 const rows=check?[
  stmt("init","StringBuilder out = new StringBuilder()","out = []","string out","const out = []"),
  times("loop","i","0","n"),stmt("add","out.append(s.charAt(n - i - 1))","out.append(s[n - i - 1])","out.push_back(s[n - i - 1])","out.push(s[n - i - 1])"),close("loopEnd"),
  ret("out.toString().equals(s)","done","''.join(out) == s","out == s","out.join('') === s")]:[
  stmt("init",'String out = ""','out = ""','string out','let out = ""'),times("loop","i","0","n"),
  stmt("add","out = s.charAt(i) + out","out = s[i] + out","out = s[i] + out","out = s[i] + out"),close("loopEnd"),ret("out")];
 return method("Brute force",check?"Compare a reversed copy":"Prepend each character",check?"Build the reverse and compare it with the original.":"Read left to right, placing each new character in front of the result.",
 check?"O(n)":"O(n²)",check?"One pass builds the reversed string. One comparison scans at most n characters.":"With flat strings, each prepend copies the previous characters. The sum 1 + 2 + … + n grows quadratically. Some runtimes defer copying.",
 "O(n)",check?"The reversed buffer holds n characters.":"Only the old and new strings need to be live at once. Their combined size grows linearly.",
 [fn(check?"mirrorCopy":"prepend",check?"boolean":"String","String s"),stringLength,...rows,close()],
 (a,_,step,done)=>{
  const s=String.fromCharCode(...a);let out="";
  const view=()=>({structure:sequence("Reversed characters",[...out].map(x=>x===" "?"␣":x))});
  step("init","Start with an empty string","Build the reverse one character at a time.",{length:0},view());
  for(let i=0;i<a.length;i++){
   const pos=check?a.length-i-1:i;out=check?out+s[pos]:s[pos]+out;
   step("add","Copy "+JSON.stringify(s[pos]),check?"Walk backward to form the mirror image.":"Putting this character first shifts the old result to its right.",{i,length:out.length},{...view(),at:{pos},question:["Which input index supplies the next character?",pos]});
  }
  done(check?String(out===s):out,check?"Equal strings read the same in both directions.":"Each later character was placed before the earlier ones.",{length:out.length},view());
 });
}
export function duplicateScan(first:boolean){
 return method("Brute force","Compare earlier values",first?"At each position, search the earlier positions for the same value.":"Count a value only when no earlier position holds it.",
 "O(n²)","On a distinct array, 0 + 1 + … + (n − 1) earlier positions are checked.","O(1)","The two indices, a match flag and the count use fixed space.",
 [fn(first?"repeated":"uniqueCount","int"),length,assign("init","count","0"),times("outer","i","0","n"),
 stmt("flag","boolean seen = false","seen = False","bool seen = false","let seen = false"),
 times("inner","j","0","i"),branch("test","a[i] == a[j]"),stmt("hit","seen = true","seen = True"),stmt("break","break"),close("testEnd"),close("innerEnd"),
 branch("check",first?"seen":"!seen",first?"seen":"not seen"),first?ret("i","found"):stmt("add","count += 1"),close("ifEnd"),close("outerEnd"),ret(first?"-1":"count"),close()],
 (a,_,step,done)=>{
  let count=0;
  step("init","Start at the first position","The first position has no earlier match.",{count});
  for(let i=0;i<a.length;i++){
   let seen=false;
   step("flag","Inspect "+a[i],"Only indices below "+i+" could contain an earlier copy.",{i,seen,count},{at:{i},question:["How many earlier positions could match?",i]});
   for(let j=0;j<i;j++){
    step("test","Compare indices "+j+" and "+i,"An equal pair proves that this value repeats.",{i,j,count},{at:{j,i},kind:"compare"});
    if(a[i]===a[j]){seen=true;step("hit","Found an earlier copy","Stop checking this value.",{i,j,seen},{at:{j,i}});break;}
   }
   if(seen&&first)return done(i,"All earlier positions were first occurrences.",{i},{at:{i},kind:"found"},"found");
   if(!seen&&!first)step("add","Count a new value","No earlier value matched.",{i,count:++count},{at:{i}});
  }
  done(first?-1:count,first?"Every position was unique.":"Each value was counted on its first occurrence.",{count});
 });
}
export const frequency=method("Brute force","Rescan for each key","For each distinct key, scan the whole input and save its frequency.",
 "O(n²)","There can be n distinct keys, each requiring n comparisons.","O(n)","The result map can contain n keys. Beyond this output, only counters and indices are needed.",
 [{id:"signature",java:"static Map<Integer, Integer> frequencies(int[] a) {",python:"def frequencies(a):",cpp:"unordered_map<int,int> frequencies(const vector<int>& a) {",javascript:"function frequencies(a) {"},
 length,stmt("init","Map<Integer, Integer> out = new HashMap<>()","out = {}","unordered_map<int,int> out","const out = {}"),
 times("outer","i","0","n"),branch("known","out.containsKey(a[i])","a[i] in out","out.count(a[i])","Object.hasOwn(out, a[i])"),stmt("skip","continue"),close("skipEnd"),
 assign("zero","count","0"),times("inner","j","0","n"),branch("test","a[i] == a[j]"),stmt("add","count += 1"),close("testEnd"),close("innerEnd"),stmt("save","out.put(a[i], count)","out[a[i]] = count","out[a[i]] = count","out[a[i]] = count"),close("outerEnd"),ret("out"),close()],
 (a,_,step,done)=>{
  const out=new Map<number,number>();const view=()=>({structure:sequence("Frequencies",[...out.values()],"table",[...out.keys()].map(String))});
  step("init","Create an empty result","Each key will be stored once.",{keys:0},view());
  a.forEach((x,i)=>{
   if(out.has(x)){step("skip","Skip "+x,"This key already has a complete count.",{i,x},{...view(),at:{i}});return;}
   let count=0;
   a.forEach((v,j)=>{
    step("test","Compare "+v+" with "+x,"Count only exact matches, including the current position.",{i,j,count},{...view(),at:{i,j},kind:"compare",question:["What will the count be after this comparison?",count+Number(x===v)]});
    if(v===x)step("add","Increase the count","This position contains the same key.",{i,j,count:++count},{...view(),at:{j}});
   });
   out.set(x,count);step("save","Save the count for "+x,"No later occurrence needs another scan.",{i,x,count},view());
  });
  done(JSON.stringify(Object.fromEntries(out)),"All keys have a final frequency.",{keys:out.size},view());
 });
export const iterFactorial=method("Optimal","Running product","Multiply from 1 through n using one running product.",
 "O(n)","The loop performs one multiplication per integer through n.","O(1)","The counter and product fit fixed-width integers under the input limit.",
 [fn("product","int","int n"),assign("init","product","1"),times("loop","i","1","n + 1"),stmt("mul","product *= i"),close("loopEnd"),ret("product"),close()],
 ([n],_,step,done)=>{
  let product=1;step("init","Start at 1","An empty product is 1, including 0!.",{n,product},{work:calculate("product = 1",undefined,"Check i")});
  for(let i=1;;i++){
   step("loop","Check the factor","Use the factors from 1 through "+n+".",{i,n,product},
    {work:check("for",i+" < "+(n+1),i<=n,"Multiply by "+i,"Return product")});
   if(i>n)break;
   const before=product; product*=i;
   step("mul","Multiply by "+i,"The product now equals "+i+"!.",{i,product},{work:calculate(before+" × "+i,"product = "+product,"Next factor",true),question:["What will the product become?",product]});
  }
  done(product,"All factors have been included.",{n,product},{work:calculate("return "+product,n+"!")});
 });
export const itCount=method("Optimal","Iterative count","Scan the input once and increase a counter for each matching position.",
 "O(n)","Every value must be compared with the target once.","O(1)","One index and one count replace the recursive call stack.",
 [fn("countMatches","int","int[] a, int target"),length,assign("init","count","0"),times("loop","i","0","n"),branch("test","a[i] == target"),stmt("count","count += 1"),close("ifEnd"),close("loopEnd"),ret("count"),close()],
 (a,target,step,done)=>{
  let count=0;step("init","Start at zero","No values have been checked yet.",{count,target});
  a.forEach((v,i)=>{
   step("test","Compare "+v+" with "+target,"Each matching position adds exactly one.",{i,target,count},{at:{i},kind:"compare",question:["What count follows this check?",count+Number(v===target)]});
   if(v===target)step("count","Increment the count","This value matches the target.",{i,count:++count},{at:{i},kind:"found"});
  });
  done(count,"The count covers all positions.",{count});
 });
