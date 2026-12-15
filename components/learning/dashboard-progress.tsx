"use client";
import Link from "next/link";
import { ArrowRight,Activity,Target,History,BrainCircuit } from "lucide-react";
import { useProgress } from "@/components/intelligence/progress-provider";
import { orderedModels } from "@/lib/algorithms/topics";
import { concepts } from "@/lib/learning/models";
import { progressMap,summarize } from "@/lib/learning/progress";
import { problemInfo } from "@/lib/algorithms/problem-info";
import { Button } from "@/components/ui/button";
export function DashboardProgress(){
 const {data,ready}=useProgress();
 const algorithm=orderedModels.find(id=>!data.completed.includes(id));
 const stats=summarize(data.events),map=progressMap(data.events);
 const next=map.filter(m=>m.attempts>0&&m.status!=="demonstrated").sort((a,b)=>Number(b.repeated)-Number(a.repeated)||(a.recentAccuracy??100)-(b.recentAccuracy??100))[0];
 const nextConcept=next?concepts[next.concept]:null;
 const destination=nextConcept?.algorithm?"/algorithms/"+nextConcept.algorithm+"/":nextConcept?"/practice/":algorithm?"/algorithms/"+algorithm+"/":"/mastery/";
 return <section className="dashboard-evidence">
  <div className="dashboard-stat"><Activity size={18}/><div><span>Graded attempts</span><strong>{ready?stats.attempts:"—"}</strong></div></div>
  <div className="dashboard-stat"><Target size={18}/><div><span>Response accuracy</span><strong>{ready&&stats.accuracy!==null?stats.accuracy+"%":"—"}</strong></div></div>
  <div className="dashboard-stat"><BrainCircuit size={18}/><div><span>Concept evidence</span><strong>{ready?map.filter(m=>m.status==="demonstrated").length+"/"+map.length:"—"}</strong></div></div>
  <div className="dashboard-next"><div><span><History size={15}/> {nextConcept?"Recommended next":"Continue learning"}</span><strong>{nextConcept?.name??(algorithm?problemInfo(algorithm).name:"Review your skills")}</strong><p>{!ready?"Reading saved evidence…":stats.attempts===0?"Predict a step before you press Play.":nextConcept?"Practice this concept, then check your understanding again.":"Revisit an algorithm or take an independent assessment."}</p></div><Button asChild variant="outline" size="sm"><Link href={destination} aria-label="Open recommended learning workspace"><ArrowRight size={17}/></Link></Button></div>
 </section>;
}
