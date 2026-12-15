import { notFound } from "next/navigation";
import { algorithms, getAlgorithm } from "@/lib/algorithms";
import { AlgorithmWorkspace } from "@/components/learning/workspace";
import { problemInfo } from "@/lib/algorithms/problem-info";
import { topicFor } from "@/lib/algorithms/topics";
export const dynamicParams=false;
export function generateStaticParams(){return algorithms.map(a=>({id:a.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const a=getAlgorithm((await params).id);return {title:a?problemInfo(a.id).name+" · "+topicFor(a.id).name:"Problem"};}
export default async function AlgorithmPage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!getAlgorithm(id))notFound();
  return <AlgorithmWorkspace id={id} key={id}/>;
}
