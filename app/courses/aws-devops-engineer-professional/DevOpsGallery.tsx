"use client";

import { useRef, useState } from "react";
import { useStudyProgress, StudyStatus } from "../../components/StudyProgress";
import { CourseSlideViewer } from "../../components/CourseSlideViewer";

type Lesson = { id:string; number:number; title:string; src:string; width:number; height:number };
export function DevOpsGallery({module,lessons,caseIds=[]}:{module:string;lessons:Lesson[];caseIds?:string[]}) {
  const openButton=useRef<HTMLButtonElement|null>(null);
  const [query,setQuery]=useState("");
  const [active,setActive]=useState<number|null>(null);
  const selection=active===null?null:lessons[active];
  const study=useStudyProgress("dop",selection?.id??null);
  function navigate(delta:number){setActive(i=>i===null?i:Math.max(0,Math.min(lessons.length-1,i+delta)));}
  const term=query.trim().toLowerCase();
  const matches=lessons.map((lesson,index)=>({lesson,index})).filter(({lesson,index})=>
    !term||lesson.title.toLowerCase().includes(term)||lesson.id===term||String(index+1)===term||String(index+1).padStart(2,"0")===term);
  return <>
    <label className="cloudops-search">Find a lesson <input type="search" value={query} placeholder="Search this module" onChange={e=>setQuery(e.target.value)}/></label>
    <div className="cloudops-slides" id="visual-lessons">{matches.map(({lesson:l,index})=>
      <button type="button" className="cloudops-slide" key={l.id} data-lesson-id={l.id} onClick={e=>{openButton.current=e.currentTarget;setActive(index);}}>
        <img src={l.src} loading="lazy" decoding="async" alt="" width={l.width} height={l.height}/>
        <div><small>LESSON {String(index+1).padStart(2,"0")}</small><strong>{l.title}</strong><StudyStatus completed={study.completed.includes(l.id)}/></div>
      </button>)}</div>
    {term&&!matches.length&&<p>No lessons match your search.</p>}
    {selection && active !== null && <CourseSlideViewer
      src={selection.src} title={selection.title} width={selection.width} height={selection.height}
      position={`Module ${module} · Slide ${String(active + 1).padStart(2, "0")} / ${lessons.length}`}
      onNavigate={navigate} canPrevious={active > 0} canNext={active < lessons.length - 1}
      status={<StudyStatus completed={study.completed.includes(selection.id)} />}
      onClose={() => { setActive(null); openButton.current?.focus(); }}
      action={caseIds.includes(selection.id) && <a href={`#case-${selection.id}`} onClick={event => {
        const target = document.getElementById(`case-${selection.id}`);
        if (!target) return;
        event.preventDefault();
        openButton.current = null;
        setActive(null);
        window.history.replaceState(window.history.state, "", `#case-${selection.id}`);
        // Let the modal unmount before attempting to focus the scenario below it.
        requestAnimationFrame(() => { target.focus({ preventScroll: true }); target.scrollIntoView(); });
      }}>Work through the scenario →</a>}
    />}
  </>;
}
