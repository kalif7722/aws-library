'use client';
import {useEffect,useRef,useState} from 'react';
import planData from '../courses/aws-ai-practitioner/visual-lesson-map.json';
import './AifVisualCourse.css';
import './CourseStudyTools.css';
import { CourseSlideViewer } from './CourseSlideViewer';
import {StudyStatus,useStudyProgress} from './StudyProgress';
type Lesson={id:string;moduleId:string;sequence:number;title:string;status:string;asset:string|null;learningNotes?:string[]};
const lessons=planData.lessons as Lesson[];
export default function AifModuleLessons({moduleId}:{moduleId:string}){
 const own=lessons.filter(l=>l.moduleId===moduleId);const [availableOnly,setAvailableOnly]=useState(false),[query,setQuery]=useState(''),[active,setActive]=useState<number|null>(null);const opener=useRef<HTMLElement|null>(null);
 const visuals=own.filter(l=>l.asset).map(l=>({image:l.asset!,title:l.title,id:l.id}));const study=useStudyProgress('aif',active===null?null:visuals[active]?.id||null);
 useEffect(()=>{const lesson=new URLSearchParams(window.location.search).get('lesson');const index=visuals.findIndex(l=>l.id===lesson);if(index>=0)setActive(index)},[moduleId]);
 const open=(image:string)=>{opener.current=document.activeElement as HTMLElement;setActive(visuals.findIndex(v=>v.image===image))};
 const close=()=>{setActive(null);opener.current?.focus()};
 const shown=own.filter(l=>(!availableOnly||l.asset)&&`${l.title} ${(l.learningNotes||[]).join(' ')}`.toLowerCase().includes(query.toLowerCase()));
 return <><div className="aif-lesson-toolbar"><h2>Explore the topics</h2><input className="aif-lesson-search" aria-label="Search this module's topics" placeholder="Find a topic in this module…" value={query} onChange={e=>setQuery(e.target.value)}/><div><button aria-pressed={!availableOnly} onClick={()=>setAvailableOnly(false)}>All topics ({own.length})</button><button aria-pressed={availableOnly} onClick={()=>setAvailableOnly(true)}>Available visuals ({own.filter(l=>l.asset).length})</button></div></div>
 <div className={`aif-topics${['07','08','09','10','11','12','13','14'].includes(moduleId)?' aif-glossy-topics':''}`}>{shown.map(l=><article className="aif-topic" key={l.id}>{l.asset&&<button onClick={()=>open(l.asset!)} aria-label={`Open ${l.title} fullscreen`}><img loading="lazy" src={l.asset} alt={l.title}/></button>}<div className="aif-topic-body"><span className="aif-topic-number">LESSON {String(l.sequence).padStart(2,'0')}</span><h3>{l.title}</h3><small>{study.completed.includes(l.id)?'✓ Complete':l.asset?'Visual available':'Visual in preparation'}</small>{l.learningNotes?.length&&<details><summary>Learn more · important details</summary>{l.learningNotes.map((note,i)=><p key={i}>{note}</p>)}</details>}</div></article>)}</div>
 {!shown.length&&<p className="aif-empty">{query?'No topics match your search.':'This module’s dedicated visuals are in preparation. Browse All topics to see the complete lesson plan.'}</p>}
 {active !== null && visuals[active] && <CourseSlideViewer
   title={visuals[active].title} src={visuals[active].image}
   position={`Slide ${String(active + 1).padStart(2, '0')} / ${visuals.length}`}
   onNavigate={delta => setActive(index => index === null ? index : Math.max(0, Math.min(visuals.length - 1, index + delta)))}
   canPrevious={active > 0} canNext={active < visuals.length - 1}
   onClose={close}
   status={<StudyStatus completed={study.completed.includes(visuals[active].id)} seconds={study.seconds} onAcknowledge={study.acknowledge} />}

 />}
 </>;
}
