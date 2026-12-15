import {notFound} from "next/navigation";
import {orderedModels} from "@/lib/algorithms/topics";
import {getAlgorithm} from "@/lib/algorithms";
import {problemInfo} from "@/lib/algorithms/problem-info";
import {CodingStudio} from "@/components/coding/studio";
export const dynamicParams=false;
export function generateStaticParams(){return orderedModels.map(id=>({id}));}
type Props={params:Promise<{id:string}>};
export async function generateMetadata({params}:Props){
  const algorithm=getAlgorithm((await params).id);
  return {title:algorithm?"Practice · "+problemInfo(algorithm.id).name:"Practice"};
}
export default async function Page({params}:Props){
  const model=getAlgorithm((await params).id);
  if(!model)notFound();
  return <CodingStudio key={model.id} id={model.id}/>;
}
