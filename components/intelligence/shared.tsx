"use client";
import Link from "next/link";
import { Info, ArrowUpRight } from "lucide-react";
import type { AlgorithmId } from "@/lib/algorithms/types";
import { topics } from "@/lib/algorithms/topics";
import { problemInfo } from "@/lib/algorithms/problem-info";
import { Button } from "@/components/ui/button";
import { useProgress } from "./progress-provider";
export function ModuleHeader({kicker,title,description,children}:{kicker:string;title:string;description:string;children?:React.ReactNode}){
  return <div className="module-header"><p className="eyebrow">{kicker}</p><h1 className="page-title">{title}</h1><p className="page-subtitle">{description}</p>{children}</div>;
}
export function AlgorithmSelect({value,onChange,label="Algorithm"}:{value:AlgorithmId;onChange:(id:AlgorithmId)=>void;label?:string}){
 return <label className="field-block"><span className="field-label">{label}</span><select className="learn-input" value={value} onChange={e=>onChange(e.target.value as AlgorithmId)}>{topics.map(t=><optgroup key={t.name} label={t.name}>{t.models.map(id=><option value={id} key={id}>{problemInfo(id).name}</option>)}</optgroup>)}</select></label>;
}
export function Notice({children}:{children:React.ReactNode}){return <div className="info-banner"><Info size={20}/><div>{children}</div></div>}
export function ProgressNotice(){
 const {persistent}=useProgress();
 return <p className="local-progress-note"><Info size={15}/>{persistent?"Learning activity is saved on this browser only. Each account has a separate local profile. No cloud synchronization.":"Browser storage is unavailable; progress remains in memory until you close or refresh the app."}</p>;
}
export function JourneyLink({to,label}:{to:string;label:string}){return <Button asChild variant="outline"><Link href={to}>{label}<ArrowUpRight size={15}/></Link></Button>}
