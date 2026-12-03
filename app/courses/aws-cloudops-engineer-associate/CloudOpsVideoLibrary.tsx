"use client";
import { useEffect, useState } from "react";
type Video = { part: string; video: string; caption: string };

export function CloudOpsVideoLibrary({moduleId}:{moduleId:string}) {
  const [videos,setVideos]=useState<Video[]>([]);
  const [part,selectPart]=useState("");
  useEffect(()=>{
    const abort=new AbortController();
    fetch(`/api/cloudops-video?module=${moduleId}`,{signal:abort.signal})
      .then(response=>response.ok ? response.json() : { videos:[] })
      .then(result=>{ if (!abort.signal.aborted && Array.isArray(result.videos)) setVideos(result.videos); })
      .catch(()=>{});
    return ()=>abort.abort();
  },[moduleId]);
  if (!videos.length) return null;
  const active=videos.find(video=>video.part===part);
  const id=`cloudops-video-part-${moduleId}`;
  return <section aria-label="Module videos" style={{margin:"1.5rem 0"}}>
    <h2>Module videos</h2>
    <label htmlFor={id}>Choose a video: </label>
    <select id={id} value={part} onChange={event=>selectPart(event.target.value)}>
      <option value="">Select a part</option>
      {videos.map(({part})=><option key={part} value={part}>Part {part}</option>)}
    </select>
    {active && <video key={part} controls playsInline preload="metadata" src={active.video}
        aria-label={`Module ${moduleId}, Part ${part}`}
        style={{display:"block",width:"100%",maxWidth:"64rem",marginTop:"1rem",aspectRatio:"16 / 9",background:"#000"}}>
      <track kind="captions" label="English" srcLang="en" src={active.caption}/>
    </video>}
  </section>;
}
