"use client";
import Link from "next/link";
import { Activity, BookOpen, ChartNoAxesCombined, Cloud, Compass, Database, GraduationCap, Layers, Network, Route, Scale, ShieldCheck } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { courseDirectory, providers } from "../courses/catalog";
import type { CoursePath, LearningModule } from "../courses/learning-paths";
import {readCompleted} from "./StudyProgress";
import "./UnifiedCourseShell.css";

const dynamicSections=[
 {id:"video-lectures",label:"Videos"},
 {id:"visual-lessons",label:"Visual lessons"}
];
const finished=(items:string[],done:Set<string>)=>items.filter(id=>done.has(id)).length;
const resumeKey=(slug:string)=>`course-resume:v1:${slug}`;
const guideKey=(slug:string)=>`course-guide-reviewed:v1:${slug}`;
const modulePath=(href:string,m:LearningModule)=>`${href}/visual/module-${m.id}`;
const available=(m:LearningModule)=>m.kind!=="lessons"||m.lessons.length>0;
function tileIcon(m:LearningModule){
 if(m.kind==="practice")return GraduationCap;
 if(m.kind==="labs")return Cloud;
 if(/orientation|roadmap|toolkit/i.test(m.title))return Compass;
 if(/platform bridge/i.test(m.title))return Cloud;
 if(/adoption|migration/i.test(m.title))return Route;
 if(/well.architected|trade.off/i.test(m.title))return Scale;
 if(/monitoring|observability/i.test(m.title))return Activity;
 if(/cost|budget/i.test(m.title))return ChartNoAxesCombined;
 if(/identity|governance|security|protection|compliance/i.test(m.title))return ShieldCheck;
 if(/data|storage|backup|recovery/i.test(m.title))return Database;
 if(/network|connectivity|edge|hybrid/i.test(m.title))return Network;
 if(/compute|container|application|infrastructure/i.test(m.title))return Layers;
 return BookOpen;
}
function checkedResume(raw:string|null,href:string,modules:LearningModule[],requireAvailable=false) {
 if(!raw||!raw.startsWith(href+"/visual/module-"))return null;
 const match=raw.match(/^([^?]+)(?:[?]lesson=([a-z0-9-]+))?$/i);
 if(!match)return null;
 const module=modules.find(m=>(!requireAvailable||available(m))&&modulePath(href,m)===match[1]);
 return module&&(!match[2]||module.lessons.includes(match[2]))?raw:null;
}
function ProgressMeter({count,total}:{count:number;total:number}){
 if(!total)return null;
 const rounded=Math.floor(100*count/total);
 return <><progress aria-label="Tracked course lessons studied" max={total} value={count}/><strong>{rounded}%</strong></>;
}
export default function UnifiedCourseShell({children,paths}:{children:ReactNode;paths:Record<string,CoursePath>}){
 const pathname=usePathname()??"/courses";
 const slug=pathname.split("/").filter(Boolean)[1]??"";
 const course=courseDirectory.find(c=>c.href===`/courses/${slug}`);
 const p=paths[slug], courseKey=p?.key??slug, courseHref=course?.href??"";
 const isRoot=!!course&&pathname===courseHref;
 const moduleId=pathname.match(/\/visual\/module-(\d{2})$/)?.[1];
 const list=p?.modules??[];
 const published=p?.moduleIndex?list.filter(available):list;
 const isIndex=!!p?.moduleIndex&&pathname===courseHref+"/visual";
 const at=published.findIndex(m=>m.id===moduleId),current=published[at];
 const previous=at>0?published[at-1]:null,next=at>=0?published[at+1]:null;
 const initial=published.find(x=>x.kind==="lessons");
 const [progress,setProgress]=useState<{key:string;done:string[];resume:string|null;guide:boolean}>({key:"",done:[],resume:null,guide:false});
 const [sections,setSections]=useState<{route:string;items:typeof dynamicSections}>({route:"",items:[]});
 const content=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(!slug||!courseHref)return;
   function update(){
     let resume:string|null=null,guide=false;
     try{
       resume=checkedResume(localStorage.getItem(resumeKey(slug)),courseHref,p?.modules??[],p?.moduleIndex);
       guide=localStorage.getItem(guideKey(slug))==="1";
     }catch{}
     setProgress({key:courseKey,done:readCompleted(courseKey),resume,guide});
   }
   function remember(){
     if(!moduleId)return;
     try{
       const lesson=p?.moduleIndex?new URLSearchParams(location.search).get("lesson"):null;
       const current=checkedResume(pathname+(lesson?"?lesson="+lesson:""),courseHref,p?.modules??[],p?.moduleIndex)
         ??checkedResume(pathname,courseHref,p?.modules??[],p?.moduleIndex);
       if(current)localStorage.setItem(resumeKey(slug),current);
     }catch{}
     update();
   }
   if(moduleId)remember();else update();
   window.addEventListener("study-progress-change",update);window.addEventListener("storage",update);
   window.addEventListener("course-lesson-change",remember);
   return()=>{window.removeEventListener("study-progress-change",update);window.removeEventListener("storage",update);window.removeEventListener("course-lesson-change",remember);};
 },[slug,courseKey,courseHref,moduleId,pathname,p]);
 useEffect(()=>{
   const node=content.current;if(!node)return;
   function scan(){
     const items=dynamicSections.filter(a=>document.getElementById(a.id));
     setSections(prev=>prev.route===pathname&&prev.items.map(x=>x.id).join()===items.map(x=>x.id).join()?prev:{route:pathname,items});
   }
   scan();const observer=new MutationObserver(scan);observer.observe(node,{subtree:true,childList:true});
   return()=>observer.disconnect();
 },[pathname]);
 if(!course)return <>{children}</>;
 const visited=progress.key===courseKey?progress:{done:[],resume:null,guide:false};
 const done=new Set(visited.done);
 const ids=(current?[current]:list).flatMap(m=>m.lessons);
 const total=ids.length, count=finished(ids,done);
 const firstIncomplete=list.find(m=>m.lessons.some(id=>!done.has(id)));
 const resume=checkedResume(visited.resume,courseHref,list,p?.moduleIndex);
 const learnHref=resume??(firstIncomplete?modulePath(courseHref,firstIncomplete):initial?modulePath(courseHref,initial):"#course-materials");
 const resources=providers.find(x=>x.key===course.cloud)?.links.find(([,url])=>!url.startsWith("/courses/"));
 const special=published.filter(m=>m.kind!=="lessons");
 function markGuide(){
   try{localStorage.setItem(guideKey(slug),visited.guide?"0":"1");}catch{}
   setProgress({...visited,key:courseKey,guide:!visited.guide});
 }
 return <div className={`ucs ${isRoot?"ucs-overview":"ucs-inner"} ${p?"ucs-visual-course":""}`} data-cloud={course.cloud}>
   <header className="ucs-frame ucs-header" id="course-overview">
    <nav className="ucs-crumbs" aria-label="Course breadcrumb">
      <Link href="/courses">All courses</Link><span aria-hidden="true">›</span><Link href={courseHref} aria-current={isRoot?"page":undefined}>{course.title}</Link>
      {current&&<><span aria-hidden="true">›</span><span aria-current="page">Module {current.id}</span></>}
    </nav>
    <nav className="ucs-tabs" aria-label="Course navigation">
      <Link href={courseHref+"#course-overview"} aria-current={isRoot?"page":undefined}>Overview</Link>
      <Link href={isIndex?"#course-learning":courseHref+"#course-learning"}>Learn</Link>
      {current?.kind==="lessons"&&!((sections.route===pathname)&&sections.items.some(s=>s.id==="visual-lessons"))&&<a href="#course-lessons">Visual lessons</a>}
      {isRoot&&p?.key==="soa"&&<a href="#video-lectures">Video lessons</a>}
      {sections.route===pathname&&sections.items.filter(s=>!(isRoot&&p?.key==="soa"&&s.id==="video-lectures")).map(s=><a href={`#${s.id}`} key={s.id}>{s.label}</a>)}
      {special.map(m=><Link href={modulePath(courseHref,m)} key={m.id}>{m.kind==="labs"?"Labs":"Practice"}</Link>)}
      {(p?.sections??[]).map(x=><Link key={x.route} href={courseHref+"/"+x.route} aria-current={pathname===courseHref+"/"+x.route?"page":undefined}>{x.label}</Link>)}
      <Link href={courseHref+"#course-materials"}>{p?"Resources":"Study guide"}</Link>
      <a href="#course-completion">Progress</a>
    </nav>
    {(isRoot||isIndex)&&<div className="ucs-hero">
      <div><span className="ucs-kicker">{course.cloudName} · {course.level}</span><h1>{course.title}</h1>
      <p>{p?"Study the lessons in order or open any module. Your progress is saved on this device.":"Study the exam guide and the course resources below. You can track your guide review on this device."}</p></div>
      <Link className="ucs-action" href={learnHref}>{resume?"Resume learning":initial?"Start learning":"Open study guide"} <span aria-hidden="true">→</span></Link>
    </div>}
   </header>
   {current&&<nav className="ucs-frame ucs-pager" aria-label="Browse modules">
       {previous&&<Link href={modulePath(courseHref,previous)}>← Module {previous.id}</Link>}
       <Link href={courseHref+"#course-learning"}>All modules</Link>
       {next&&<Link href={modulePath(courseHref,next)}>Module {next.id} →</Link>}
     </nav>}
   <section className="ucs-frame ucs-progress" id="course-completion" aria-label="Course progress">
    <div><h2>{current?`Module ${current.id} progress`:"My course progress"}</h2>
    <p>{p?(total?`${count} of ${total} tracked lessons studied`:"This section has its own practice or lab activity."):(visited.guide?"Study guide reviewed":"Study guide not yet marked reviewed")}</p></div>
    {p?<div className="ucs-meter"><ProgressMeter count={count} total={total}/></div>:<button type="button" onClick={markGuide} aria-pressed={visited.guide}>{visited.guide?"Undo guide review":"Mark guide reviewed"}</button>}
    {p&&isRoot&&p.key==="aif"&&<Link href={courseHref+"/progress"}>Detailed progress</Link>}
   </section>
   {(isRoot||isIndex)&&<section className="ucs-frame ucs-learning" id="course-learning" aria-label="Learning path">
     {p?.key==="soa"&&<span id="cloudops-visual-course"/>}
     {p?.key==="aip"?<span id="module-path"/>:<span id="learning-path"/>}
     {p&&<span id="visual-course-modules"/>}
     <div className="ucs-heading"><h2>{p?"Learning modules":"Study materials"}</h2>{p&&<p>{published.length} {published.length===1?"section":"sections"} available{list.length>published.length?` · ${list.length-published.length} in preparation`:""}</p>}</div>
     {p?<div className="ucs-grid">{list.map(m=>{
       const doneOnModule=finished(m.lessons,done), open=!p.moduleIndex||available(m), Icon=tileIcon(m);
       const card=<>
         <span className="ucs-card-top"><span className="ucs-card-icon"><Icon size={21} aria-hidden="true"/></span><span className="ucs-kicker">MODULE {m.id}</span></span>
         <strong>{m.title}</strong>
         <span className="ucs-card-status">{!open?"In preparation":m.kind==="labs"?"Open labs":m.kind==="practice"?"Open practice":`${doneOnModule} / ${m.lessons.length} studied`}</span>
         {open&&m.kind==="lessons"&&m.lessons.length>0&&<progress aria-label={`Module ${m.id} lessons studied`} max={m.lessons.length} value={doneOnModule}/>}
         {m.pending? <span>{m.pending} {open?"additional ":""}lessons planned</span>:null}
       </>;
       return open?<Link className="ucs-card" href={modulePath(courseHref,m)} key={m.id}>{card}</Link>
        :<article className="ucs-card ucs-card-pending" key={m.id}>{card}</article>;
     })}</div>:<div className="ucs-grid"><a className="ucs-card" href="#course-materials"><strong>Course guide and study resources</strong><span>Open the materials on this page</span></a>{resources&&<Link className="ucs-card" href={resources[1]}><strong>{course.cloudName} service library</strong><span>Browse reference material</span></Link>}</div>}
   </section>}
   {isRoot&&<span id="course-existing-content"/>}
   <div ref={content} id={isRoot?"course-materials":"course-lessons"} className="ucs-native">{children}</div>
 </div>;
}
