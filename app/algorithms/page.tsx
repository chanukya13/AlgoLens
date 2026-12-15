import Link from "next/link";
import type { Metadata } from "next";
import { algorithms } from "@/lib/algorithms";
import { approachesFor } from "@/lib/algorithms/approaches";
import { LearningPath } from "@/components/learning/learning-path";
export const metadata:Metadata={title:"Problem library"};
export default function AlgorithmsPage(){
  const counts=Object.fromEntries(algorithms.map(a=>[a.id,approachesFor(a.id).length]));
  return <div className="page-width listing">
    <p className="eyebrow">LEARN DSA</p><h1 className="page-title">Problem library</h1>
    <p className="page-subtitle">Follow the topics in order or jump to a skill you want to practice. Each topic has five problems, from a first example to a new use of the same idea.</p>
    <div className="module-links text-primary font-semibold"><Link href="/problems/">Practice all 80 problems →</Link><Link href="/playground/">Open Playground →</Link></div>
    <LearningPath details counts={counts}/>
  </div>;
}
