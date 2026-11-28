"use client";
import Link from "next/link";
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
 const at=list.findIndex(m=>m.id===moduleId), current=list[at];
 const previous=at>0?list[at-1]:null,next=at>=0?list[at+1]:null;
 const initial=list.find(x=>x.kind==="lessons");
 const [progress,setProgress]=useState<{key:string;done:string[];resume:string|null;guide:boolean}>({key:"",done:[],resume:null,guide:false});
 const [sections,setSections]=useState<{route:string;items:typeof dynamicSections}>({route:"",items:[]});
 const content=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(!slug||!courseHref)return;
   function update(){
     let resume:string|null=null,guide=false;
     try{
       const raw=localStorage.getItem(resumeKey(slug));
       if(raw&&/^\/courses\/[a-z0-9-]+\/visual\/module-\d{2}$/.test(raw)&&raw.startsWith(courseHref+"/visual/module-"))resume=raw;
       guide=localStorage.getItem(guideKey(slug))==="1";
     }catch{}
     setProgress({key:courseKey,done:readCompleted(courseKey),resume,guide});
   }
   if(moduleId&&p?.modules.some(m=>m.id===moduleId))try{localStorage.setItem(resumeKey(slug),pathname);}catch{}
   update();
   window.addEventListener("study-progress-change",update);window.addEventListener("storage",update);
   return()=>{window.removeEventListener("study-progress-change",update);window.removeEventListener("storage",update);};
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
 const resume=visited.resume&&list.some(m=>modulePath(courseHref,m)===visited.resume)?visited.resume:null;
 const learnHref=resume??(firstIncomplete?modulePath(courseHref,firstIncomplete):initial?modulePath(courseHref,initial):"#course-materials");
 const resources=providers.find(x=>x.key===course.cloud)?.links.find(([,url])=>!url.startsWith("/courses/"));
 const special=list.filter(m=>m.kind!=="lessons");
 function markGuide(){
   try{localStorage.setItem(guideKey(slug),visited.guide?"0":"1");}catch{}
   setProgress({...visited,key:courseKey,guide:!visited.guide});
 }
 return <div className={`ucs ${isRoot?"ucs-overview":"ucs-inner"} ${p?"ucs-visual-course":""}`}>
   <header className="ucs-frame ucs-header" id="course-overview">
    <nav className="ucs-crumbs" aria-label="Course breadcrumb">
      <Link href="/courses">All courses</Link><span aria-hidden="true">›</span><Link href={courseHref} aria-current={isRoot?"page":undefined}>{course.title}</Link>
      {current&&<><span aria-hidden="true">›</span><span aria-current="page">Module {current.id}</span></>}
    </nav>
    <nav className="ucs-tabs" aria-label="Course navigation">
      <Link href={courseHref+"#course-overview"} aria-current={isRoot?"page":undefined}>Overview</Link>
      <Link href={courseHref+"#course-learning"}>Learn</Link>
      {current?.kind==="lessons"&&!((sections.route===pathname)&&sections.items.some(s=>s.id==="visual-lessons"))&&<a href="#course-lessons">Visual lessons</a>}
      {sections.route===pathname&&sections.items.map(s=><a href={`#${s.id}`} key={s.id}>{s.label}</a>)}
      {special.map(m=><Link href={modulePath(courseHref,m)} key={m.id}>{m.kind==="labs"?"Labs":"Practice"}</Link>)}
      {(p?.sections??[]).map(x=><Link key={x.route} href={courseHref+"/"+x.route} aria-current={pathname===courseHref+"/"+x.route?"page":undefined}>{x.label}</Link>)}
      <Link href={courseHref+"#course-materials"}>{p?"Resources":"Study guide"}</Link>
      <a href="#course-completion">Progress</a>
    </nav>
    {isRoot&&<div className="ucs-hero">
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
   {isRoot&&<section className="ucs-frame ucs-learning" id="course-learning" aria-label="Learning path">
     {p?.key==="soa"&&<span id="cloudops-visual-course"/>}
     {p?.key==="aip"?<span id="module-path"/>:<span id="learning-path"/>}
     {p&&<span id="visual-course-modules"/>}
     <div className="ucs-heading"><h2>{p?"Learning modules":"Study materials"}</h2>{p&&<p>{list.length} modules and practice sections</p>}</div>
     {p?<div className="ucs-grid">{list.map(m=>{
       const doneOnModule=finished(m.lessons,done);
       return <Link className="ucs-card" href={modulePath(courseHref,m)} key={m.id}>
         <span className="ucs-kicker">MODULE {m.id}</span><strong>{m.title}</strong>
         <span>{m.kind==="labs"?"Open labs":m.kind==="practice"?"Open practice":`${doneOnModule} / ${m.lessons.length} studied`}</span>
         {m.pending? <span>{m.pending} additional lessons planned</span>:null}
       </Link>;
     })}</div>:<div className="ucs-grid"><a className="ucs-card" href="#course-materials"><strong>Course guide and study resources</strong><span>Open the materials on this page</span></a>{resources&&<Link className="ucs-card" href={resources[1]}><strong>{course.cloudName} service library</strong><span>Browse reference material</span></Link>}</div>}
   </section>}
   {isRoot&&<span id="course-existing-content"/>}
   <div ref={content} id={isRoot?"course-materials":"course-lessons"} className="ucs-native">{children}</div>
 </div>;
}
