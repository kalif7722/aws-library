"use client";

import { useEffect, useRef, useState } from "react";
import { useStudyProgress, StudyStatus } from "../../components/StudyProgress";
import { CourseSlideViewer } from "../../components/CourseSlideViewer";

type Lesson = { id:string; number:number; title:string; src:string; width:number; height:number };
export function Az305Gallery({courseKey = "az305",module,lessons,showSourceNumbers=false}:{courseKey?:string;module:string;lessons:Lesson[];showSourceNumbers?:boolean}) {
  const openButton=useRef<HTMLButtonElement|null>(null);
  const [query,setQuery]=useState("");
  const [active,setActive]=useState<number|null>(null);
  const selection=active===null?null:lessons[active];
  const study=useStudyProgress(courseKey,selection?.id??null);
  useEffect(()=>{
    const url=new URL(window.location.href);
    const requested=url.searchParams.get("lesson");
    if(requested){
      const index=lessons.findIndex(lesson=>lesson.id===requested);
      if(index>=0)setActive(index);
    }
  },[lessons]);
  useEffect(()=>{
    if(!selection)return;
    const url=new URL(window.location.href);
    url.searchParams.set("lesson",selection.id);
    window.history.replaceState(window.history.state,"",url);
    window.dispatchEvent(new Event("course-lesson-change"));
  },[selection]);
  function clearSelection(){
    setActive(null);
    const url=new URL(window.location.href);
    url.searchParams.delete("lesson");
    window.history.replaceState(window.history.state,"",url);
    (openButton.current??document.querySelector<HTMLButtonElement>(
      `#visual-lessons [data-lesson-id="${selection?.id??""}"]`
    ))?.focus();
  }
  function navigate(delta:number){setActive(i=>i===null?i:Math.max(0,Math.min(lessons.length-1,i+delta)));}
  const term=query.trim().toLowerCase();
  const lessonNumber=(l:Lesson,index:number)=>showSourceNumbers?l.number:index+1;
  const matches=lessons.map((lesson,index)=>({lesson,index})).filter(({lesson,index})=>
    !term||lesson.title.toLowerCase().includes(term)||lesson.id===term||String(lessonNumber(lesson,index))===term||String(lessonNumber(lesson,index)).padStart(2,"0")===term);
  return <>
    <label className="cloudops-search">Find a lesson <input type="search" value={query} placeholder="Search this module" onChange={e=>setQuery(e.target.value)}/></label>
    <div className="cloudops-slides" id="visual-lessons">{matches.map(({lesson:l,index})=>
      <button type="button" className="cloudops-slide" key={l.id} data-lesson-id={l.id} onClick={e=>{openButton.current=e.currentTarget;setActive(index);}}>
        <img src={l.src} loading="lazy" decoding="async" alt="" width={l.width} height={l.height}/>
        <div><small>LESSON {String(lessonNumber(l,index)).padStart(2,"0")}</small><strong>{l.title}</strong><StudyStatus completed={study.completed.includes(l.id)}/></div>
      </button>)}</div>
    {term&&!matches.length&&<p>No lessons match your search.</p>}
    {selection && active !== null && <CourseSlideViewer
      src={selection.src} title={selection.title} width={selection.width} height={selection.height}
      position={showSourceNumbers
        ? `Module ${module} · Lesson ${String(selection.number).padStart(2,"0")} (${active+1} of ${lessons.length} available)`
        : `Module ${module} · Slide ${String(active+1).padStart(2,"0")} / ${lessons.length}`}
      onNavigate={navigate} canPrevious={active > 0} canNext={active < lessons.length - 1}
      status={<StudyStatus completed={study.completed.includes(selection.id)} />}
      onClose={clearSelection}
    />}
  </>;
}
