"use client";

import { useEffect, useRef, useState } from "react";
import { useStudyProgress, StudyStatus } from "../../components/StudyProgress";
type Lesson = { id:string; number:number; title:string; src:string; width:number; height:number };
export function CloudOpsGallery({module,lessons}:{module:string;lessons:Lesson[]}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const openButton=useRef<HTMLButtonElement|null>(null);
  const [query,setQuery]=useState("");
  const [active,setActive]=useState<number|null>(null);
  const selection=active===null?null:lessons[active];
  const study=useStudyProgress("soa",selection?.id??null);
  function close(){dialog.current?.close();}
  function navigate(delta:number){setActive(i=>i===null?i:Math.max(0,Math.min(lessons.length-1,i+delta)));}
  useEffect(()=>{
    if(active!==null&&!dialog.current?.open)dialog.current?.showModal();
  },[active]);
  return <>
    <label className="cloudops-search">Find a lesson <input type="search" value={query} placeholder="Search this module" onChange={e=>setQuery(e.target.value)}/></label>
    <div className="cloudops-slides" id="visual-lessons">{lessons.filter(l=>!query.trim()||l.title.toLowerCase().includes(query.trim().toLowerCase())||String(l.number)===query.trim()).map(l=>
      <button type="button" className="cloudops-slide" key={l.id} onClick={e=>{openButton.current=e.currentTarget;setActive(lessons.findIndex(x=>x.id===l.id));}}>
        <img src={l.src} loading="lazy" decoding="async" alt="" width={l.width} height={l.height}/>
        <div><small>LESSON {String(l.number).padStart(2,"0")}</small><strong>{l.title}</strong><StudyStatus completed={study.completed.includes(l.id)}/></div>
      </button>)}</div>
    {query.trim()&&!lessons.some(l=>l.title.toLowerCase().includes(query.trim().toLowerCase())||String(l.number)===query.trim())&&<p>No lessons match your search.</p>}
    <dialog ref={dialog} className="cloudops-dialog" aria-labelledby="cloudops-viewer-title" onClose={()=>{setActive(null);openButton.current?.focus();}} onKeyDown={e=>{
      if(e.key==="ArrowLeft"){e.preventDefault();navigate(-1);}
      if(e.key==="ArrowRight"){e.preventDefault();navigate(1);}
    }}>
      {selection&&<><header><div><small>MODULE {module} · LESSON {selection.number} OF {lessons.length}</small><h2 id="cloudops-viewer-title">{selection.title}</h2></div>
        <nav aria-label="Slide controls"><button type="button" onClick={()=>navigate(-1)} disabled={active===0} aria-label="Previous slide">←</button><button type="button" onClick={()=>navigate(1)} disabled={active===lessons.length-1} aria-label="Next slide">→</button><button type="button" aria-label="Close slide" onClick={close}>✕</button></nav>
      </header><img src={selection.src} alt={selection.title} width={selection.width} height={selection.height}/></>}
    </dialog>
  </>;
}
