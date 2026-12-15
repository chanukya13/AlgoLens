"use client";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { groups,topics } from "@/lib/algorithms/topics";
import { problemInfo } from "@/lib/algorithms/problem-info";
import { PathResume } from "./path-guide";
import { TopicCard } from "./algorithm-card";

export function LearningPath({details=false,counts={}}:{details?:boolean;counts?:Record<string,number>}){
 const [query,setQuery]=useState(""),[group,setGroup]=useState("All topics");
 const needle=query.toLowerCase().trim();
 const list=(details?topics:topics.slice(0,6)).map((topic,index)=>{
   const ids=topic.models.filter(id=>[topic.name,problemInfo(id).name,id.replaceAll("-"," "),id==="two-sum"?"2sum 2 sum":""].some(t=>t.toLowerCase().includes(needle)));
   return {topic,order:index+1,ids};
 }).filter(({topic,ids})=>(group==="All topics"||topic.group===group)&&ids.length);
 const count=list.reduce((n,t)=>n+t.ids.length,0);
 const solutions=list.reduce((n,t)=>n+t.ids.reduce((sum,id)=>sum+(counts[id]??0),0),0);
 return <div className="problem-library">
  {details&&<PathResume/>}
  {details&&<div className="library-filter">
   <div role="group" aria-label="Filter by topic group">{["All topics",...groups].map(g=><button key={g} type="button" aria-pressed={group===g} onClick={()=>setGroup(g)}>{g}</button>)}</div>
   <div className="library-search"><Search size={17}/><input type="search" aria-label="Search topics or problems" placeholder="Search topics or problems" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery("")}><X size={16}/></button>}</div>
  </div>}
  {details&&<p className="library-count" role="status">{list.length} {list.length===1?"topic":"topics"} <span>·</span> {count} {count===1?"problem":"problems"} <span>·</span> {solutions} approaches <span>·</span> 4 languages</p>}
  {list.length?<div className="topic-grid">{list.map(t=><TopicCard key={t.topic.name} {...t} details={details} counts={counts}/>)}</div>:<div className="panel library-empty"><Search size={26}/><h2>No matching problems</h2><p>Search for a topic like “Linked List” or a problem like “Count Vowels”.</p><button type="button" onClick={()=>{setQuery("");setGroup("All topics");}}>Clear filters</button></div>}
 </div>;
}
