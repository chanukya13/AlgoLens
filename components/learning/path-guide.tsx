"use client";
import Link from "next/link";
import {BookOpen,CheckCircle2,Circle,Play,Route} from "lucide-react";
import {useProgress} from "@/components/intelligence/progress-provider";
import {Button} from "@/components/ui/button";
import {learningStep,orderedModels,topics,type ModelId,type Topic} from "@/lib/algorithms/topics";
import {problemInfo} from "@/lib/algorithms/problem-info";

const transfers:Record<Topic["name"],string>={
 "Number Theory":"Two ribbons are 18 cm and 24 cm long. Which operation finds the longest equal pieces you can cut without waste?",
 "Sorting":"A nearly sorted roll list gets one new student. Which sort can put that student in place with the fewest moves?",
 "Searching":"A class register has several students with the same score. How could you use two boundary searches to count them?",
 "Arrays":"Think of daily gains and losses. Which two totals would you keep to find the best stretch without testing every possible start?",
 "Two Pointers":"A sorted attendance list contains repeated IDs. How could a read pointer and a write pointer keep just one of each?",
 "Prefix Sum":"You have a semester of daily attendance counts. Which two stored totals would you subtract to find the total for days 4 through 9?",
 "Sliding Window":"Find the busiest seven days in a month. When the window advances by one day, which two counts change the total?",
 "Strings":"How would you change the palindrome check to ignore spaces? Decide which pointer should advance when it meets a space.",
 "Hash Table":"Given student IDs in arrival order, how could you find the first ID that occurs only once? What would you store on the first pass?",
 "Linked List":"A playlist loses every unavailable song. How will you handle two missing songs in a row, including at the head?",
 "Stack":"A text editor undoes the last action first. What should you push for each edit, and what should you do if the stack is empty?",
 "Queue":"A printer accepts jobs in arrival order. If one job takes several turns, when should it return to the back of the line?",
 "Recursion":"How could you sum the digits of a number recursively? Name a stopping case and the smaller argument.",
 "Matrix":"Imagine reflecting a photo in a vertical mirror. Which column should replace column j in each row?",
 "Binary Tree":"How would you sum right leaves instead of left leaves? Check your rule on a tree with just a root.",
 "Bit Manipulation":"Each bit stores a club membership. How could you switch one membership off without changing the others?"
};

export function Prerequisites({topic}:{topic:Topic}){
 return <div className="topic-requires">{topic.requires.length===0?<span>Start here · Basic arithmetic</span>:<>
  <span>Builds on</span>
  {topic.requires.map(name=>{
   const required=topics.find(t=>t.name===name)!;
   return <Link key={name} prefetch={false} href={"/algorithms/"+required.models[0]+"/"}>{name}</Link>;
  })}
 </>}</div>;
}

export function PathResume(){
 const {data,ready,persistent}=useProgress();
 const next=orderedModels.find(m=>!data.completed.includes(m));
 const position=next&&learningStep(next);
 const done=data.completed.length;
 return <section className="path-resume panel" aria-label="Your learning path">
  <div className="path-message">
   <span className="path-kicker"><Route size={17}/>{!next?"Path complete":done?"Continue your path":"Start here"}</span>
   <h2>{position&&next?position.topic.name+" · "+problemInfo(next).name:"All topics complete"}</h2>
   <p>{!next?"Choose a topic and test your reasoning without hints.":!done?"Try the example, predict a step, then run it with your own number.":position?.topic.intro}</p>
  </div>
  <div className="path-resume-action">
   <span>{ready?done+" of "+orderedModels.length+" completed":"Loading progress…"}</span>
   <progress aria-label="Problems completed" value={done} max={orderedModels.length}/>
   <Button asChild><Link href={next?"/algorithms/"+next+"/":"/mastery/"}><Play size={16}/>{!next?"Check mastery":done?"Continue learning":"Start first problem"}</Link></Button>
   {!persistent&&<span>Progress lasts for this session.</span>}
  </div>
 </section>;
}

export function TopicPrimer({topic,first}:{topic:Topic;first:boolean}){
 return <details className="topic-primer" open={first}>
  <summary><BookOpen size={17}/> {topic.name} basics</summary>
  <p>{topic.primer}</p>
  <Prerequisites topic={topic}/>
 </details>;
}

export function LessonFooter({id}:{id:ModelId}){
 const {topic,next,nextTopic}=learningStep(id);
 const {data,ready,toggle,persistent}=useProgress();
 const checked=data.completed.includes(id);
 const count=topic.models.filter(m=>data.completed.includes(m)).length;
 const end=topic!==nextTopic;
 return <section className="lesson-check panel" aria-label="Learning path progress">
  <div className="path-message">
   <span className="path-kicker">{topic.name} · {count} of {topic.models.length} complete</span>
   <h2>{end?"Try a new example":"Can you explain the solution?"}</h2>
   <p>{end?transfers[topic.name]:"Change the input and predict the answer. Then try writing the key steps from memory before you check the code."}</p>
   <button className="check-lesson" type="button" disabled={!ready} aria-pressed={checked} onClick={()=>toggle(id)}>
    {checked?<CheckCircle2 size={19}/>:<Circle size={19}/>}{checked?"Completed · Undo":"Mark as complete"}
   </button>
   {!persistent&&<small>Progress lasts for this session.</small>}
  </div>
  <div className="next-lesson">
   <span>{next?end?"Next topic · "+nextTopic?.name:"Next problem":"After the last topic"}</span>
   <Link href={next?"/algorithms/"+next+"/":"/mastery/"}>{next?problemInfo(next).name:"Check your mastery"}</Link>
  </div>
 </section>;
}
