import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,stringLength,either,fixed,ascii,reverseLoop,swap} from "./kit.ts";

const word=lesson({
 id:"last-word",name:"Length of the Last Word",description:"A word is a group of non-space characters. Ignore trailing spaces and count the characters in the final word.",
 constraints:ascii,returns:"The final word length. Return 0 when there are only spaces or no characters.",concept:"string-indexing",
 presets:[sample("Trailing spaces","see the code  "),sample("Spaces","   "),sample("One letter","a")],
 alternatives:["Count the trailing spaces.","Count all characters including earlier words."],
 bug:fault("Start one character early","start","n - 1","n - 2","Index n − 1 might be the last letter. Skipping it can shorten or lose the word.")
},solution("Scan from the end","Skip spaces at the end, then count until another space or the beginning.",
 "O(n)","A long last word or an all-space input can require reading all n characters.","O(1)",fixed,
 [fn("lastWord","int","String s"),stringLength,assign("start","i","n - 1"),loop("space","i >= 0 && s.charAt(i) == ' '","i >= 0 and s[i] == ' '","i >= 0 && s[i] == ' '","i >= 0 && s[i] == ' '"),stmt("skip","i -= 1"),close("endSpace"),assign("init","size","0"),loop("word","i >= 0 && s.charAt(i) != ' '","i >= 0 and s[i] != ' '","i >= 0 && s[i] != ' '","i >= 0 && s[i] != ' '"),stmt("count","size += 1"),stmt("back","i -= 1"),close("endWord"),ret("size"),close()],
 (a,_,bug,step,done)=>{
  let i=a.length-(bug?2:1),size=0;step("start","Find the right edge","The last slot may contain a space.",{i,n:a.length});
  while(a[i]===32){i--;step("skip","Skip a space","No letter of the final word has been counted yet.",{i},{at:{i}});}
  while(i>=0&&a[i]!==32){size++;step("count","Include this character","The final word continues while the next character is not a space.",{i,size},{at:{i},question:["How many characters are counted now?",size]});i--;}
  done(size,"A separator or the start of the string ends the scan.",{size});
 }),
 method("Alternative","Track word endings","Save the last nonempty word length whenever you meet a space.","O(n)","A forward scan makes one decision per character.","O(1)",fixed,
 [fn("words","int","String s"),stringLength,assign("init","last","0"),assign("zero","size","0"),times("scan","i","0","n"),
 branch("letter","s.charAt(i) != ' '","s[i] != ' '","s[i] != ' '","s[i] != ' '"),stmt("add","size += 1"),stmt("skip","continue"),close("endLetter"),
 branch("word","size > 0"),stmt("save","last = size"),close("endWord"),stmt("reset","size = 0"),close("endScan"),ret("size > 0 ? size : last","done","size if size > 0 else last"),close()],
 (a,_,step,done)=>{let last=0,size=0;step("zero","Start outside a word","No letters have been counted.",{last,size});
  a.forEach((c,i)=>{if(c===32){if(size)last=size;size=0;}else size++;
   step(c===32?"reset":"add",c===32?"Finish the current word":"Count a character","Repeated spaces must preserve the last real word.",{i,last,size},{at:{i}});});
  done(size||last,"An unfinished word at the end takes priority.",{size,last});
 }));

const chars=stmt("copy","char[] a = s.toCharArray()","a = list(s)","string a = s","const a = [...s]");
const asText=ret("new String(a)","done","''.join(a)","a","a.join('')");
const vowels="aeiouAEIOU";
const isVowel=(i:string,yes:boolean)=>branch(i+"Test",'"'+vowels+'".indexOf(a['+i+']) '+(yes?'>=':'<')+' 0',"a["+i+"] "+(yes?"in":"not in")+" '"+vowels+"'",'string("'+vowels+'").find(a['+i+']) '+(yes?'!=':'==')+' string::npos',(yes?'':'!')+'"'+vowels+'".includes(a['+i+'])');
const vowel=(x:number)=>vowels.includes(String.fromCharCode(x));
const reverse=lesson({
 id:"reverse-vowels",name:"Reverse Only the Vowels",concept:"string-indexing",
 description:"Reverse the order of the vowels while keeping consonants, spaces and punctuation at their original indices. Both cases of a, e, i, o and u count.",
 constraints:ascii,returns:"The transformed string with its original length.",
 presets:[sample("Mixed case","UntilBase"),sample("Adjacent","ae"),sample("No vowels","rhythm")],
 alternatives:["Swap every character pair.","Swap only consonants and leave the vowels fixed."],
 bug:fault("Ignore adjacent vowels","loop","l < r","l + 1 < r","Adjacent vowels at distinct positions may still need a swap.")
},solution("Meet at vowel positions","Move each pointer until it reaches a vowel, then swap the two vowels.",
 "O(n)","Both pointers move inward, with at most n constant-size membership checks.","O(n)","The writable character copy has n slots. The pointer logic itself uses constant space.",
 [fn("reverseVowels","String","String s"),stringLength,chars,assign("left","l","0"),assign("right","r","n - 1"),loop("loop","l < r"),
 isVowel("l",false),stmt("inc","l += 1"),stmt("again","continue"),close("endLeft"),isVowel("r",false),stmt("dec","r -= 1"),stmt("next","continue"),close("endRight"),
 {...swap("a[l]","a[r]"),java:"char t = a[l]; a[l] = a[r]; a[r] = t;"},stmt("advance","l += 1"),stmt("back","r -= 1"),close("endLoop"),asText,close()],
 (a,_,bug,step,done)=>{
  let l=0,r=a.length-1;step("right","Start at the ends","Only vowel positions should change.",{l,r});
  while(l+Number(bug)<r){
   const left=vowel(a[l]),right=vowel(a[r]);
   step(left?"rTest":"lTest","Check for vowels","Skip a non-vowel without changing it.",{l,r},{at:{l,r},question:either("Are both characters vowels?",left&&right)});
   if(!left){l++;continue;}if(!right){r--;continue;}
   [a[l],a[r]]=[a[r],a[l]];step("swap","Exchange the vowels","These two positions now have their final letters.",{l,r},{mark:[l,r],kind:"swap"});l++;r--;
  }done(String.fromCharCode(...a),"Every vowel pair has been processed.",{l,r});
 }),
 method("Baseline","Collect and replace","List the vowels from right to left and put them back from left to right.","O(n)","Two full passes visit each position twice.","O(n)","The list may store n vowels in addition to the writable string.",
 [fn("collectVowels","String","String s"),stringLength,chars,stmt("init","StringBuilder v = new StringBuilder()","v = []","string v","const v = []"),reverseLoop("back","i","n - 1"),isVowel("i",true),stmt("add","v.append(a[i])","v.append(a[i])","v.push_back(a[i])","v.push(a[i])"),close("endTest"),close("endBack"),assign("start","p","0"),times("forward","j","0","n"),isVowel("j",true),stmt("write","a[j] = v.charAt(p)","a[j] = v[p]","a[j] = v[p]","a[j] = v[p]"),stmt("move","p += 1"),close("endCheck"),close("endLoop"),asText,close()],
 (a,_,step,done)=>{
  const v:number[]=[];const view=()=>({structure:sequence("Reversed vowels",v.map(c=>String.fromCharCode(c)))});
  step("init","Create a vowel buffer","The last vowel will fill the first vowel slot.",{},view());
  for(let i=a.length-1;i>=0;i--){if(vowel(a[i]))v.push(a[i]);step(vowel(a[i])?"add":"iTest","Read from the right","Only vowels join the buffer.",{i},{...view(),at:{i}});}
  let p=0;a.forEach((c,j)=>{if(vowel(c)){a[j]=v[p++];step("move","Restore a vowel","Use the next stored vowel.",{j,p},{...view(),at:{j}});}});
  done(String.fromCharCode(...a),"All non-vowels kept their positions.",{p});
 }));

const pairs=lesson({
 id:"adjacent-pairs",name:"Remove Adjacent Duplicates",description:"Repeatedly remove two matching neighboring characters. Removing one pair can bring another matching pair together.",
 constraints:ascii,returns:"The remaining string when no equal neighbors are left.",concept:"stack-lifo",
 presets:[sample("Chain reaction","abbaca"),sample("Pair","aa"),sample("Separate","ab"),sample("Empty","")],
 alternatives:["Discard just one letter from each pair.","Compare only with the original previous character."],
 bug:fault("Cancel different characters","match"," == "," != ","The top is the closest survivor. Only matching letters cancel.")
},solution("Stack of survivors","Compare each letter with the most recent survivor. Pop a match or push a new letter.",
 "O(n)","Each character is pushed or cancels one earlier character. Joining the survivors adds one final pass.","O(n)","With no matches, the stack holds n characters.",
 [fn("cancel","String","String s"),stringLength,stmt("init","StringBuilder st = new StringBuilder()","st = []","string st","const st = []"),times("scan","i","0","n"),
 branch("match","st.length() > 0 && st.charAt(st.length() - 1) == s.charAt(i)","st and st[-1] == s[i]","!st.empty() && st.back() == s[i]","st.length > 0 && st.at(-1) == s[i]"),
 stmt("pop","st.deleteCharAt(st.length() - 1)","st.pop()","st.pop_back()","st.pop()"),stmt("again","continue"),close("endMatch"),
 stmt("push","st.append(s.charAt(i))","st.append(s[i])","st.push_back(s[i])","st.push(s[i])"),close("endScan"),ret("st.toString()","done","''.join(st)","st","st.join('')"),close()],
 (a,_,bug,step,done)=>{
  const st:string[]=[];const view=()=>({structure:sequence("Surviving characters",st,"stack")});
  step("init","Prepare an empty stack","A new letter can interact only with the top survivor.",{},view());
  a.forEach((x,i)=>{const c=String.fromCharCode(x),match=!!st.length&&((st.at(-1)===c)!==bug);if(match)st.pop();else st.push(c);
   step(match?"pop":"push",match?"Cancel the pair":"Keep the character",match?"The next letter can now meet an earlier survivor.":"Keep this letter available for the next comparison.",{i,c,size:st.length},{...view(),at:{i},question:["How many letters remain on the stack?",st.length]});});
  done(st.join(""),"No neighboring pair in the stack matches.",{size:st.length},view());
 }),
 method("Brute force","Erase and restart","After each deletion restart the scan at the beginning.","O(n²)","Up to n/2 deletions each require up to n comparisons or copies.","O(n)","A working copy may hold the entire string.",
 [fn("erasePairs","String","String s"),stmt("copy","String a = s","a = s","string a = s","const a = [...s]"),assign("start","i","1"),loop("loop","i < a.length()","i < len(a)","i < (int)a.size()","i < a.length"),branch("test","a.charAt(i) == a.charAt(i - 1)","a[i] == a[i - 1]","a[i] == a[i - 1]","a[i] == a[i - 1]"),
 stmt("erase","a = a.substring(0, i - 1) + a.substring(i + 1)","a = a[:i - 1] + a[i + 1:]","a.erase(i - 1, 2)","a.splice(i - 1, 2)"),stmt("reset","i = 1"),stmt("skip","continue"),close("endTest"),stmt("move","i += 1"),close("endLoop"),ret("a","done","a","a","a.join('')"),close()],
 (a,_,step,done)=>{let i=1;step("start","Start with the first pair","Compare neighbors while a pair exists.",{i});
  while(i<a.length){const same=a[i]===a[i-1];step("test","Inspect neighbors","Both letters disappear when they agree.",{i},{mark:[i-1,i],kind:"compare"});
   if(same){a.splice(i-1,2);i=1;step("reset","Restart the scan","The deletion may have made a new pair.",{i});}else i++;
  }done(String.fromCharCode(...a),"No equal neighbors remain.",{i});
 }));

const open=branch("open","s.charAt(i) == '('","s[i] == '('","s[i] == '('","s[i] == '('");
const minimum=lesson({
 id:"minimum-add",name:"Minimum Parentheses to Add",concept:"stack-lifo",
 description:"Count the fewest opening or closing parentheses needed to make the input balanced. You may insert anywhere but cannot move an existing character.",
 constraints:["0 to 24 characters.","Use only ( and )."],returns:"The number of insertions needed.",
 presets:[sample("Both ends","())("),sample("Opens","(("),sample("Balanced","()")],
 alternatives:["Count only the unmatched openings.","Pair an early closing bracket with any later opening."],
 bug:fault("Cancel unmatched counts","done"," + "," - ","Each unmatched bracket needs its own partner. The two counts add together.")
},solution("Count unmatched brackets","Remember how many openings wait on the stack and count closings that lack a partner.",
 "O(n)","Every bracket updates exactly one counter.","O(1)","One bracket type allows a single depth counter instead of storing each opening.",
 [fn("insertions","int","String s"),stringLength,assign("depth","depth","0"),assign("init","missing","0"),times("scan","i","0","n"),open,stmt("push","depth += 1"),stmt("skip","continue"),close("endOpen"),branch("pair","depth > 0"),stmt("pop","depth -= 1"),stmt("again","continue"),close("endPair"),stmt("need","missing += 1"),close("endScan"),ret("missing + depth"),close()],
 (a,_,bug,step,done)=>{
  let depth=0,missing=0;step("init","Start balanced","Each closing bracket needs an earlier opening.",{depth,missing});
  a.forEach((c,i)=>{const id=c===40?"push":depth?"pop":"need";if(c===40)depth++;else if(depth)depth--;else missing++;
   step(id,id==="need"?"Add a missing opening":id==="push"?"Remember an opening":"Match a pair","An opening can match only a later closing bracket.",{i,depth,missing},{at:{i},question:["How many openings are still waiting?",depth]});});
  done(missing+(bug?-depth:depth),"Add one closing for each waiting opening and one opening for each unmatched closing.",{missing,depth});
 }),
 method("Baseline","Stack of indices","Store each unmatched opening and remove it when a closing appears.","O(n)","Each position enters or leaves the stack at most once.","O(n)","With only openings, every position is stored.",
 [fn("needed","int","String s"),stringLength,stmt("init","Deque<Integer> st = new ArrayDeque<>()","st = []","vector<int> st","const st = []"),assign("count","missing","0"),times("scan","i","0","n"),open,stmt("push","st.push(i)","st.append(i)","st.push_back(i)","st.push(i)"),stmt("again","continue"),close("endOpen"),branch("can","!st.isEmpty()","st","!st.empty()","st.length > 0"),stmt("pop","st.pop()","st.pop()","st.pop_back()","st.pop()"),stmt("skip","continue"),close("endCan"),stmt("need","missing += 1"),close("endScan"),ret("missing + st.size()","done","missing + len(st)","missing + (int)st.size()","missing + st.length"),close()],
 (a,_,step,done)=>{const st:number[]=[];let missing=0;const view=()=>({structure:sequence("Opening positions",st,"stack")});
  step("init","Create the stack","No opening positions have been saved yet.",{size:0},view());
  step("count","Start with no missing partners","The stack contains pending opening positions.",{missing},view());
  a.forEach((c,i)=>{const id=c===40?"push":st.length?"pop":"need";if(c===40)st.push(i);else if(st.length)st.pop();else missing++;step(id,"Process bracket "+i,"Match a closing with the most recent available opening.",{i,missing},{...view(),at:{i}});});
  done(missing+st.length,"Every unmatched position needs a partner.",{missing},view());
 }));
export const texts=[word,reverse,pairs,minimum];
