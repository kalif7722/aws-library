"use client";

import { useEffect, useRef, useState } from "react";
import { useStudyProgress, StudyStatus } from "../../components/StudyProgress";
type Lesson = { id:string; number:number; title:string; src:string; width:number; height:number };
export function Az305Gallery({courseKey = "az305",module,lessons}:{courseKey?:string;module:string;lessons:Lesson[]}) {
  const dialog=useRef<HTMLDialogElement>(null);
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
  function close(){dialog.current?.close();}
  function navigate(delta:number){setActive(i=>i===null?i:Math.max(0,Math.min(lessons.length-1,i+delta)));}
  useEffect(()=>{
    if(active!==null&&!dialog.current?.open)dialog.current?.showModal();
  },[active]);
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
    <dialog ref={dialog} className="cloudops-dialog az305-dialog" aria-labelledby="cloudops-viewer-title" onClose={clearSelection} onKeyDown={e=>{
      if(e.key==="ArrowLeft"){e.preventDefault();navigate(-1);}
      if(e.key==="ArrowRight"){e.preventDefault();navigate(1);}
    }}>
      {selection&&<><header><div><small>MODULE {module} · LESSON {(active??0)+1} OF {lessons.length}</small><h2 id="cloudops-viewer-title">{selection.title}</h2><StudyStatus completed={study.completed.includes(selection.id)}/></div>
        <nav aria-label="Slide controls"><button type="button" onClick={()=>navigate(-1)} disabled={active===0} aria-label="Previous slide">←</button><button type="button" onClick={()=>navigate(1)} disabled={active===lessons.length-1} aria-label="Next slide">→</button><button type="button" aria-label="Close slide" onClick={close}>✕</button></nav>
      </header><img src={selection.src} alt={selection.title} width={selection.width} height={selection.height}/></>}
    </dialog>
  </>;
}
