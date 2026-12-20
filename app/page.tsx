import { BRAND_NAME, TAGLINE } from "@/lib/brand";
import Link from "next/link";
import Image from "next/image";
import { Play,ScanLine,Lightbulb,Braces,CheckCircle2,BrainCircuit,Bug,FlaskConical,Target,ShieldCheck,Activity,ArrowRight, Network } from "lucide-react";
import { topics,orderedModels } from "@/lib/algorithms/topics";
import { LearningPath } from "@/components/learning/learning-path";
import { DashboardProgress } from "@/components/learning/dashboard-progress";
import { Button } from "@/components/ui/button";
export default function Home(){
  return <div className="overview page-width">
    <div className="overview-heading"><div><p className="eyebrow"><span className="release-dot"/> THE REASONING STUDIO</p><span className="overview-label">Your learning path</span></div><Link href="/misconceptions/" className="overview-progress-link">My progress <ArrowRight size={16}/></Link></div>
    <section className="premium-hero">
      <div className="premium-hero-art"><Image src="/dsa-hero.webp" priority width={1440} height={810} alt="Glass binary tree, stack, array and linked list connected on a dark technical grid"/><div className="hero-art-fade"/></div>
      <div className="hero-copy">
        <span className="hero-kicker"><Network size={16}/> VISUAL DSA LEARNING</span>
        <h1>{TAGLINE[0]} <br/><span>{TAGLINE[1]}</span></h1>
        <p>Data structures organize information. Algorithms are the steps that work on it. Start with a single number and watch each line change the answer.</p>
        <div className="hero-actions"><Button size="lg" asChild><Link href="/algorithms/"><Play size={17} fill="currentColor"/> Start learning <ArrowRight size={17}/></Link></Button><Link href="/problems/" className="hero-secondary">Practice coding <ArrowRight size={15}/></Link></div>
        <div className="hero-foot"><CheckCircle2 size={16}/> Interactive playback <span>·</span> Real traces <span>·</span> 4 languages</div>
      </div>
      <div className="hero-art-label"><span className="hero-art-node"/> DATA STRUCTURES · VISUALIZED</div>
    </section>
    <DashboardProgress/>
    <div className="coding-entries">
      <Link href="/problems/" className="panel"><span><CheckCircle2 size={21}/></span><div><strong>Coding practice</strong><p>Write a solution and test it against examples and edge cases.</p></div><ArrowRight size={18}/></Link>
      <Link href="/playground/" className="panel"><span><Braces size={21}/></span><div><strong>Playground</strong><p>Run your own program with any input in four languages.</p></div><ArrowRight size={18}/></Link>
    </div>
    <section className="section-block">
      <div className="section-heading"><div><p className="eyebrow">THE FOUNDATIONS</p><h2>Your first six topics</h2><p>Start with Number Theory. Build up to {orderedModels.length} problems across {topics.length} topics in Java, Python, C++ or JavaScript.</p></div><Link href="/algorithms/" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">View all topics</Link></div>
      <LearningPath/>
    </section>
    <section className="section-block"><div className="section-heading"><div><p className="eyebrow">BUILD UNDERSTANDING</p><h2>One connected learning journey.</h2><p>Six ways to transform execution into evidence of understanding.</p></div></div><div className="algorithm-grid journey-grid">{[
      {icon:BrainCircuit,title:"Predict",text:"Pause before meaningful transitions and reason out the next state.",url:"/algorithms/"},
      {icon:FlaskConical,title:"Experiment",text:"Compare reference and modified inputs or conditions side by side.",url:"/what-if/"},
      {icon:Bug,title:"Debug",text:"Find an actual failing input for a supported code mutation.",url:"/debug/"},
      {icon:Target,title:"Challenges",text:"Select approaches and justify decisions from constraints.",url:"/practice/"},
      {icon:ShieldCheck,title:"Mastery",text:"Take an independent assessment with no hints before submission.",url:"/mastery/"},
      {icon:Activity,title:"Progress",text:"Review local evidence of concept gaps and recurring mistakes.",url:"/misconceptions/"}
    ].map(({icon:Icon,title,text,url},index)=><Link href={url} className="panel feature-link journey-card" key={title}><span className="journey-card-index">0{index+1}</span><span className="module-icon"><Icon size={23}/></span><h3>{title}</h3><p>{text}</p><span className="feature-action">Open module <ArrowRight size={15}/></span></Link>)}</div></section>
    <section className="how-section"><div className="eyebrow">THE {BRAND_NAME.toUpperCase()} METHOD</div><h2>Learn by following the execution.</h2><div className="how-grid">{[{icon:Braces,title:"Read in your language",text:"Follow the source line as the algorithm progresses."},{icon:ScanLine,title:"Watch the state",text:"See arrays, pointers, comparisons and values change."},{icon:Lightbulb,title:"Understand why",text:"Connect each operation to the reasoning behind it."}].map(({icon:Icon,title,text})=><div className="how-item" key={title}><Icon size={22}/><div><h3>{title}</h3><p>{text}</p></div></div>)}</div></section>
  </div>;
}
