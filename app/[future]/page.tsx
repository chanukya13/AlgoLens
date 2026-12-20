import { BRAND_NAME } from "@/lib/brand";
import { notFound } from "next/navigation";
import { futureModules } from "@/lib/future";
import { ComparisonLab } from "@/components/intelligence/comparison-lab";
import { ChallengePage } from "@/components/intelligence/challenge-page";
import { MasteryPage } from "@/components/intelligence/mastery-page";
import { ProgressPage } from "@/components/intelligence/progress-page";
export const dynamicParams=false;
export function generateStaticParams(){return futureModules.map(m=>({future:m.id}));}
export async function generateMetadata({params}:{params:Promise<{future:string}>}){const {future}=await params;return {title:futureModules.find(m=>m.id===future)?.name??BRAND_NAME};}
export default async function ModulePage({params}:{params:Promise<{future:string}>}){
 const {future}=await params;
 switch(future){
  case "practice":return <ChallengePage/>;
  case "debug":return <ComparisonLab key="debug" mode="debug"/>;
  case "what-if":return <ComparisonLab key="experiment" mode="experiment"/>;
  case "misconceptions":return <ProgressPage/>;
  case "mastery":return <MasteryPage/>;
  default:notFound();
 }
}
