import aib from "./aws-ai-business-strategist/visual-course.json";
import aif from "./aws-ai-practitioner/visual-lesson-map.json";
import aip from "./aws-generative-ai-developer-professional/visual-lesson-map.json";
import sap from "./aws-solutions-architect-professional/visual-lesson-map.json";
import saa from "./aws-solutions-architect-associate/visual-plan.json";
import dva from "./aws-developer-associate/visual-plan.json";
import scs from "./aws-security-specialty/visual-plan.json";
import soa from "./aws-cloudops-engineer-associate/visual-course.json";
import clf from "./aws-cloud-practitioner/visual-course.json";
import dea from "./aws-data-engineer-associate/visual-course.json";
import mla from "./aws-machine-learning-engineer-associate/visual-course.json";
import az900 from "./azure-az-900/visual-course.json";
import az104 from "./azure-az-104/visual-course.json";
import az305 from "./azure-az-305/visual-course.json";
import sc900 from "./azure-sc-900/visual-course.json";
import dop from "./aws-devops-engineer-professional/visual-course.json";
import {publishedModuleLessons} from "../components/SapPublishedLessons";

export type LearningModule = {id:string;title:string;lessons:string[];kind:"lessons"|"practice"|"labs";pending?:number};
export type CoursePath = { key:string; moduleIndex?:boolean; modules:LearningModule[]; sections:{route:string;label:string}[] };
type ModuleName = {id:string;title:string};
function modules(list:ModuleName[], ids:(id:string,index:number)=>string[],special:Record<string,{title:string;kind:"practice"|"labs"}>={}):LearningModule[]{
 return list.map<LearningModule>((m,i)=>{const extra=special[m.id];return {id:m.id,title:extra?.title??m.title,lessons:ids(m.id,i),kind:extra?.kind??"lessons" as const};})
  .filter(m=>m.lessons.length>0||m.kind!=="lessons");
}
const allExamSections=[{route:"exam-objectives",label:"Exam objectives"},{route:"services",label:"Course services"}];
const visuals:Record<string,CoursePath>={
 "azure-az-900":{key:"az900",moduleIndex:true,modules:modules(az900.modules,(_,i)=>az900.modules[i].lessons.map(l=>l.id)),sections:[{route:"visual/labs",label:"Azure labs"}]},
 "azure-sc-900":{key:"sc900",moduleIndex:true,modules:modules(sc900.modules,(_,i)=>sc900.modules[i].lessons.map(l=>l.id)),sections:[]},
 "aws-ai-business-strategist":{key:"aib",moduleIndex:true,modules:modules(aib.modules,(_,i)=>aib.modules[i].lessons.map(l=>l.id)),sections:allExamSections},
 "azure-az-104":{key:"az104",moduleIndex:true,modules:modules(az104.modules,(_,i)=>az104.modules[i].lessons.map(l=>l.id)),sections:[]},
 "azure-az-305":{key:"az305",moduleIndex:true,modules:az305.modules.map(m=>({
   id:m.id,title:m.title,kind:"lessons",lessons:m.lessons.map(l=>l.id),
   pending:Math.max(0,m.planned-m.lessons.length),
 })),sections:[]},
 "aws-ai-practitioner":{key:"aif",modules:modules(aif.modules,id=>aif.lessons.filter(l=>l.moduleId===id&&l.asset).map(l=>l.id),{"14":{title:"Practice exam",kind:"practice"}}),sections:allExamSections},
 "aws-generative-ai-developer-professional":{key:"aip",
   modules:modules(aip.modules.filter(m=>m.id!=="18").concat(aip.modules.filter(m=>m.id==="18")),
     id=>((aip.lessonsByModule as Record<string,unknown[]>)[id]??[]).map((_,i)=>`aip-${id}-${i+1}`),
     {"18":{title:"Exam preparation",kind:"practice"},"19":{title:"GenAI troubleshooting",kind:"labs"}}),sections:allExamSections},
 "aws-solutions-architect-professional":{key:"sap",modules:modules(sap.modules,id=>id==="26"||id==="27"?[]:publishedModuleLessons(id).filter(l=>l.asset&&l.status==="qa-passed").map(l=>l.id),{"26":{title:"Console walkthroughs and labs",kind:"labs"},"27":{title:"Integrated architecture cases and practice exam",kind:"practice"}}),sections:[]},
 "aws-solutions-architect-associate":{key:"saa",modules:modules(saa.modules,(_,i)=>saa.modules[i].lessons.map(l=>l.id)),sections:[]},
 "aws-developer-associate":{key:"dva",modules:modules(dva.modules,(_,i)=>dva.modules[i].lessons.map(l=>l.id)),sections:[]},
 "aws-security-specialty":{key:"scs",modules:modules(scs.modules,(id,i)=>scs.modules[i].slides.map(s=>"lessonId" in s&&typeof s.lessonId==="string"?s.lessonId:`scs-${id}-${s.number}`)),sections:allExamSections},
 "aws-cloud-practitioner":{key:"clf",modules:modules(clf.modules,(_,i)=>clf.modules[i].lessons.map(l=>l.id)),sections:[]},
 "aws-data-engineer-associate":{key:"dea",modules:modules(dea.modules,(_,i)=>dea.modules[i].lessons.map(l=>l.id)),sections:[]},
 "aws-machine-learning-engineer-associate":{key:"mla-c02",moduleIndex:true,modules:mla.modules.map(m=>({
   id:m.id,title:m.title,kind:"lessons",lessons:m.lessons.map(l=>l.id),
   pending:Math.max(0,m.planned-m.lessons.length),
 })),sections:[]},
 "aws-devops-engineer-professional":{key:"dop",modules:modules(dop.modules,(_,i)=>dop.modules[i].lessons.map(l=>l.id)),sections:[]},
 "aws-cloudops-engineer-associate":{key:"soa",modules:soa.modules.map(m=>({id:m.id,title:m.title,pending:m.pending,kind:"lessons",lessons:m.lessons.map(l=>l.id)})),sections:[]}
};
export function getCoursePaths(){return visuals;}
