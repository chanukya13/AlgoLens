import {calculate,check,showArray,showBuffer,rowOf,withRows,type Working} from "../working.ts";
import {lesson,solution,method,fn,stmt,assign,branch,ret,times,close,loop,sample,sequence,fault,length,buffer,either,fixed,vector,extreme,binary,interval,row} from "./kit.ts";

const run=lesson({
 id:"consecutive-ones",name:"Max Consecutive Ones",concept:"array-traversal",
 description:"Find the longest uninterrupted run of ones in a binary array. A zero breaks a run, even if more ones follow it.",
 constraints:binary,returns:"The length of the longest run, or 0 if there are no ones.",
 presets:[sample("Two runs",[1,1,0,1,1,1]),sample("Separated",[1,0,1]),sample("Empty",[])],
 alternatives:["Count every one regardless of position.","Return the length of just the last run."],
 bug:fault("Carry the previous run forward","reset","= 0","= streak","A zero separates two runs. Reset the current length without resetting the best length.")
},solution("Current and best streak","Reset the current streak on a zero and remember the largest streak seen.",
 "O(n)","Each bit updates at most two counters once.","O(1)",fixed,
 [fn("ones","int"),length,assign("init","streak","0"),assign("best","best","0"),times("scan","i","0","n"),branch("zero","a[i] == 0"),stmt("reset","streak = 0"),stmt("skip","continue"),close("endZero"),stmt("add","streak += 1"),extreme("update","best","streak"),close("endScan"),ret("best"),close()],
 (a,_,bug,step,done)=>{
  const view=showArray(a);
  let streak=0,best=0;
  step("best","Start both lengths at zero","No ones have been read yet.",{streak,best},
   {work:view(calculate("streak = 0, best = 0"))});
  a.forEach((v,i)=>{
   step("zero","Is this entry zero?","A zero separates two runs of ones.",{i,streak,best},
    {at:{i},work:view(check("if",v+" == 0",v===0,bug?"Keep streak":"Reset streak","Add 1"),i)});
   const previous=streak;
   streak=v?streak+1:bug?streak:0;
   const update=calculate(v?previous+" + 1":bug?"streak = streak":"streak = 0",v?"streak = "+streak:undefined);
   step(v?"add":"reset",v?"Extend the run":"Meet a zero",v?"Include this one in the current run.":"A run of ones cannot include zero.",{i,streak,best},
    {at:{i},range:interval(i-streak+1,i),work:view(update,i,v?i-streak+1:i),question:["What is the new streak length?",streak]});
   if(v){
    const previousBest=best;
    best=Math.max(streak,best);
    step("update","Keep the longer run","The best may belong to an earlier part of the array.",{i,streak,best},
     {at:{i},range:interval(i-streak+1,i),work:view(calculate("max("+previousBest+", "+streak+")","best = "+best),i,i-streak+1)});
   }
  });
  done(best,"The longest run can end anywhere in the array.",{streak,best},{work:view(calculate("return best",String(best)))});
 }),
 method("Brute force","Try each starting point","Count ones from each index up to the next zero.","O(n²)","On all ones the scans visit n + (n − 1) + … + 1 positions.","O(1)",fixed,
 [fn("scanOnes","int"),length,assign("init","best","0"),times("outer","i","0","n"),assign("j","j","i"),loop("loop","j < n && a[j] == 1","j < n and a[j] == 1"),stmt("advance","j += 1"),close("endLoop"),extreme("update","best","j - i"),close("endOuter"),ret("best"),close()],
 (a,_,step,done)=>{
  let best=0;step("init","Try every starting point","The best length starts at zero.",{best});
  for(let i=0;i<a.length;i++){let j=i;while(a[j]===1){j++;step("advance","Include one more position","Stop at the next zero or the end.",{i,j,best},{range:interval(i,j-1),at:{i}});}
   best=Math.max(best,j-i);step("update","Compare run lengths","The exclusive end minus the start gives this length.",{i,j,best},{at:{i},question:["How long is this run?",j-i]});}
  done(best,"Every possible start was checked.",{best});
 }));

const pairCost="The left position pairs with n − 1, then n − 2, down to 0 later positions. That makes n(n − 1)/2 pairs.";
const area=stmt("measure","long area = (long) Math.min(a[l], a[r]) * (r - l)","area = min(a[l], a[r]) * (r - l)","long long area = (long long) min(a[l], a[r]) * (r - l)","const area = Math.min(a[l], a[r]) * (r - l)");
function allPairs(water:boolean){
 return method("Brute force","Try every pair",water?"Compare the capacity of each pair of walls.":"Try each purchase followed by each later sale.",
 "O(n²)",pairCost,"O(1)",fixed,
 [fn("pairs",water?"long":"int"),length,assign("start","best","0",water?"long":"int"),times("left","l","0","n"),times("right","r","l + 1","n"),
 ...(water?[area]:[]),extreme("check","best",water?"area":"a[r] - a[l]"),close("endRight"),close("endLeft"),ret("best"),close()],
 (a,_,step,done)=>{
  let best=0;step("start","Begin with zero",water?"We need two walls.":"Doing nothing earns zero.",{best});
  for(let l=0;l<a.length;l++)for(let r=l+1;r<a.length;r++){
   const value=water?Math.min(a[l],a[r])*(r-l):a[r]-a[l];best=Math.max(best,value);
   step("check","Check positions "+l+" and "+r,water?"The shorter wall limits height. Multiply by distance.":"Subtract the earlier price from the later one.",{l,r,value,best},{at:{l,r},kind:"compare",question:["What is the best result after this pair?",best]});
  }done(best,"No remaining pair can improve the result.",{best});
 });
}
const stock=lesson({
 id:"stock-profit",name:"Best Time to Buy and Sell",concept:"array-traversal",description:"Given prices in day order, choose one day to buy and a later day to sell. You can skip the trade if every choice loses money.",
 constraints:["0 to 24 nonnegative integer prices.","You may complete at most one trade."],returns:"Maximum profit, or 0 when no profit is possible.",
 presets:[sample("Rises and falls",[7,1,5,3,6,4]),sample("Only losses",[5,4,1]),sample("Short rise",[0,1]),sample("Empty",[])],
 alternatives:["Buy at the highest earlier price.","Sell before the day of purchase."],
 bug:fault("Subtract in reverse","profit","a[i] - low","low - a[i]","Profit is the sale price minus the purchase price. A falling price is a loss.")
},solution("Cheapest earlier price","Remember the lowest price so far and compare the profit from selling today.",
 "O(n)","Each day needs one profit check and one minimum update.","O(1)",fixed,
 [fn("profit","int"),length,branch("empty","n == 0"),ret("0","early"),close("endEmpty"),assign("first","low","a[0]"),assign("best","best","0"),times("visit","i","1","n"),extreme("profit","best","a[i] - low"),extreme("buy","low","a[i]","min"),close("endVisit"),ret("best"),close()],
 (a,_,bug,step,done)=>{
  const view=showArray(a);
  step("empty","Is the price list empty?","An empty array leaves no chance to trade.",{n:a.length},
    {work:view(check("if",a.length+" == 0",!a.length,"Return 0","Read a[0]"))});
  if(!a.length)return done(0,"No days are available.",{n:0},{work:view(calculate("return 0"))},"early");
  let low=a[0],best=0;
  step("first","Remember the first price","A sale needs an earlier purchase.",{low},{at:{i:0},work:view(calculate("low = a[0]",String(low)),0)});
  step("best","Start with no trade","Skipping the trade gives a profit of zero.",{low,best},{work:view(calculate("best = 0"))});
  for(let i=1;i<a.length;i++){
   const profit=bug?low-a[i]:a[i]-low;
   const comparison="max("+best+", "+profit+")";
   best=Math.max(best,profit);
   step("profit","Consider selling for "+a[i],"The cheapest earlier purchase cost "+low+". This pair gives "+profit+".",{i,low,profit,best},
    {at:{i},work:view(calculate((bug?low+" − "+a[i]:a[i]+" − "+low)+" = "+profit,comparison+" = "+best),i),
     question:["How much profit would this sale give?",profit]});
   const before=low;
   low=Math.min(low,a[i]);
   step("buy","Remember the cheaper purchase","Today's price can now be used on a future day.",{i,low,best},
    {at:{i},work:view(calculate("min("+before+", "+a[i]+")","low = "+low),i)});
  }
  done(best,"The best sale used an earlier purchase, or no trade was needed.",{best},{work:view(calculate("return best",String(best)))});
 }),allPairs(false));

const sub=lesson({
 id:"max-subarray",name:"Maximum Subarray",concept:"array-traversal",difficulty:"Intermediate",
 description:"Find the largest sum of a nonempty block of adjacent values. A loss between two gains may still be worth keeping.",
 constraints:["1 to 24 signed 32-bit integers.","You must choose at least one element, even when all are negative."],returns:"The greatest sum of any contiguous block.",
 presets:[sample("Start again",[-2,1,-3,4,-1,2,1,-5,4]),sample("All losses",[-4,-1,-5]),sample("Single",[-2])],
 alternatives:["Take only positive elements, leaving gaps.","Use zero as the answer for every negative array."],
 bug:fault("Allow an empty answer","init","a[0]","0","An empty block is forbidden. Seed the best sum with the first real value.")
},solution("Kadane’s algorithm","At each position, either start a new block or extend the best block ending just before it.",
 "O(n)","Every element after the first needs two comparisons and one addition.","O(1)",fixed,
 [fn("bestBlock","long"),length,assign("seed","ending","a[0]","long"),assign("init","best","a[0]","long"),times("scan","i","1","n"),
 stmt("pick","ending = Math.max((long) a[i], ending + a[i])","ending = max(a[i], ending + a[i])","ending = max((long long) a[i], ending + a[i])","ending = Math.max(a[i], ending + a[i])"),
 extreme("save","best","ending"),close("endScan"),ret("best"),close()],
 (a,_,bug,step,done)=>{
  const show=showArray(a);
  let ending=a[0],best=bug?0:a[0],start=0;
  step("init","Use a real element","A valid block must contain a value.",{ending,best},
   {at:{i:0},work:show(calculate("ending = "+ending,"best = "+best),0)});
  for(let i=1;i<a.length;i++){
   const extended=ending+a[i],reset=ending<0;
   if(reset)start=i;
   ending=Math.max(a[i],extended);
   const view={range:interval(start,i),at:{i}};
   step("pick",reset?"Start a new block":"Extend the block",reset?"The previous total was negative. Including it would lower this sum.":"Keeping the earlier block helps or ties a fresh start.",{i,ending,best},
    {...view,work:show(calculate("max("+a[i]+", "+extended+")","ending = "+ending),i,start),question:["What is the best sum ending here?",ending]});
   const before=best;
   best=Math.max(best,ending);
   step("save","Compare with the overall best","The best block may have ended earlier.",{i,ending,best},
    {...view,work:show(calculate("max("+before+", "+ending+")","best = "+best),i,start)});
  }
  done(best,"We considered the best block ending at every position.",{best},{work:show(calculate("return best",String(best)))});
 }),
 method("Brute force","Extend every start","Grow a running total separately from each possible start.","O(n²)","There are n(n + 1)/2 distinct nonempty blocks and each extension costs one addition.","O(1)",fixed,
 [fn("allBlocks","long"),length,assign("init","best","a[0]","long"),times("outer","i","0","n"),assign("zero","total","0","long"),times("inner","j","i","n"),stmt("add","total += a[j]"),extreme("save","best","total"),close("endInner"),close("endOuter"),ret("best"),close()],
 (a,_,step,done)=>{
  let best=a[0];step("init","Start with the first value","This works even when all values are negative.",{best});
  for(let i=0;i<a.length;i++){let total=0;for(let j=i;j<a.length;j++){
   total+=a[j];best=Math.max(best,total);step("save","Compare the block from "+i+" to "+j,"Add the new right edge and remember the largest total.",{i,j,total,best},{range:interval(i,j),question:["What is the sum of this block?",total]});
  }}done(best,"Every contiguous block was considered.",{best});
 }));

const remove=lesson({
 id:"remove-element",name:"Remove Element",concept:"pointer-updates",parameterLabel:"Value to remove",
 description:"Keep every value except the chosen one, in the same order. Write the survivors into the start of the array and return their count.",
 constraints:vector,returns:"The length of the kept prefix. Ignore everything after that prefix.",
 presets:[sample("Some matches",[3,2,2,3],3),sample("All match",[1,1],1),sample("Empty",[],0)],
 alternatives:["Copy the target into the prefix.","Advance the write position for discarded items."],
 bug:fault("Keep only the target","test"," != "," == ","The filter must keep nonmatching values only.")
},solution("Read and write pointers","Read every value but advance the write index only when you keep one.",
 "O(n)","There are n reads and at most n writes.","O(1)",fixed,
 [row("signature","static int removeValue(int[] a, int target) {","def removeValue(a, target):","int removeValue(vector<int>& a, int target) {","function removeValue(a, target) {"),length,assign("start","write","0"),times("scan","read","0","n"),branch("test","a[read] != target"),stmt("copy","a[write] = a[read]"),stmt("move","write += 1"),close("endTest"),close("endScan"),ret("write"),close()],
 (a,target,bug,step,done)=>{
  let write=0;
  const show=(w:Working,read?:number,slot?:number)=>withRows(w,rowOf("a",a,{read:read===undefined?[]:[read],write:slot}));
  step("start","Start an empty prefix","The write index is also the number kept.",{write,target},{work:show(calculate("write = 0"))});
  for(let read=0;read<a.length;read++){
   const keep=bug?a[read]===target:a[read]!==target;
   step("test","Inspect "+a[read],keep?"Copy this value into the next free slot.":"Skip it without opening a gap.",{read,write,target},
    {at:{read,write},work:show(check("if",a[read]+(bug?" == ":" != ")+target,keep,"Keep value","Skip value"),read),question:either("Should this value be kept?",keep)});
   if(keep){
    a[write]=a[read];
    step("copy","Keep "+a[read],"Read index "+read+" and write to index "+write+".",{read,write},
     {at:{read,write},work:show(calculate("a["+read+"]","a["+write+"] = "+a[write]),read,write)});
    write++;
    step("move","Grow the kept prefix","The write index now points just past the last kept value.",{read,write},
     {at:{read,write},range:interval(0,write-1),work:show(calculate((write-1)+" + 1","write = "+write))});
   }
  }
  done(write,"Only the first "+write+" entries matter.",{write},
   {structure:sequence("Kept values",a.slice(0,write)),work:withRows(calculate("return write",String(write)),rowOf("a",a,{read:a.slice(0,write).map((_,i)=>i)}))});
 }),
 method("Baseline","Copy through a buffer","Collect the survivors separately and then copy them back.","O(n)","One pass filters values and a second copies at most n back.","O(n)","The temporary buffer reserves one entry per input value.",
 [row("signature","static int filterValues(int[] a, int target) {","def filterValues(a, target):","int filterValues(vector<int>& a, int target) {","function filterValues(a, target) {"),length,buffer("init","kept","n"),assign("count","size","0"),times("scan","i","0","n"),branch("keep","a[i] != target"),stmt("add","kept[size] = a[i]"),stmt("grow","size += 1"),close("endKeep"),close("endScan"),times("copy","j","0","size"),stmt("write","a[j] = kept[j]"),close("endCopy"),ret("size"),close()],
 (a,target,step,done)=>{
  const kept:number[]=[];
  const show=showBuffer(a,"kept",kept);
  const view=(...args:Parameters<typeof show>)=>({structure:sequence("Survivors",kept),work:show(...args)});
  step("init","Reserve a buffer","Reserve one zero-filled slot for each input value.",{target},view(calculate("kept = "+a.length+" slots"),{allocate:true}));
  step("count","Begin with no survivors","The count is the next free slot.",{size:0},view(calculate("size = 0")));
  a.forEach((v,i)=>{
   const size=kept.length;
   step("keep","Filter "+v,"Only nonmatching entries go into the buffer.",{i,target,size},
     {...view(check("if",v+" != "+target,v!==target,"Keep value","Skip value"),{read:[i]}),at:{i}});
   if(v===target)return;
   kept.push(v);
   step("add","Keep "+v,"Copy the current value into slot "+size+".",{i,size},view(calculate("a["+i+"]","kept["+size+"] = "+v),{read:[i],writeBuffer:size}));
   step("grow","Count the survivor","The size increases only when we keep a value.",{i,size:kept.length},view(calculate(size+" + 1","size = "+kept.length)));
  });
  kept.forEach((v,j)=>{
   a[j]=v;
   step("write","Copy to slot "+j,"Restore the original order of the kept items.",{j,size:kept.length},
     {...view(calculate("kept["+j+"]","a["+j+"] = "+v),{readBuffer:[j],write:j}),at:{j}});
  });
  done(kept.length,"The count gives the number of survivors.",{size:kept.length},view(calculate("return size",String(kept.length))));
 }));

const water=lesson({
 id:"water-container",name:"Container With Most Water",concept:"pointer-updates",difficulty:"Intermediate",
 description:"Two vertical walls hold water up to the shorter wall. Choose the pair with the largest area, calculated as distance times the shorter height.",
 constraints:["0 to 24 nonnegative integer heights.","Adjacent walls are one unit apart."],returns:"The largest possible area, or zero with fewer than two walls.",
 presets:[sample("Wide or tall",[1,8,6,2,5,4,8,3,7]),sample("Tall pair",[1,2,2]),sample("Empty",[])],
 alternatives:["Move the taller wall inward first.","Use the taller height as the water level."],
 bug:fault("Discard the taller wall","pick"," <= "," >= ","Keeping the shorter wall while reducing width cannot improve its area. Discard the shorter side.")
},solution("Narrow the container","Measure the current pair and discard the shorter wall because a narrower pair with it cannot do better.",
 "O(n)","Each measurement moves one pointer inward. At most n − 1 pairs need measuring.","O(1)",fixed,
 [fn("container","long"),length,assign("left","l","0"),assign("right","r","n - 1"),assign("init","best","0","long"),loop("loop","l < r"),area,extreme("save","best","area"),branch("pick","a[l] <= a[r]"),stmt("inc","l += 1"),stmt("skip","continue"),close("endPick"),stmt("dec","r -= 1"),close("endLoop"),ret("best"),close()],
 (a,_,bug,step,done)=>{
  let l=0,r=a.length-1,best=0;step("init","Begin at maximum width","The outermost walls give the largest distance.",{l,r,best});
  while(l<r){
   const area=Math.min(a[l],a[r])*(r-l);best=Math.max(best,area);
   step("save","Compare area "+area,"Multiply width "+(r-l)+" by the shorter height "+Math.min(a[l],a[r])+".",{l,r,area,best},{at:{l,r},kind:"compare",question:["How much water fits between these walls?",area]});
   const left=bug?a[l]>=a[r]:a[l]<=a[r];if(left)l++;else r--;
   step(left?"inc":"dec","Move the "+(left?"left":"right")+" wall","A narrower container needs a taller limiting wall to improve.",{l,r,best},{at:{l,r}});
  }done(best,"All remaining pairs were ruled out by the height limit.",{best});
 }),allPairs(true));

export const arrays=[run,stock,sub,remove,water];
