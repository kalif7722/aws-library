'use client';
import {Fragment,useEffect,useRef,useState} from 'react';
import './AifVisualCourse.css';
import './SapLessonEnhancement.css';
import './CourseStudyTools.css';
import { CourseSlideViewer } from './CourseSlideViewer';
import {StudyStatus,useStudyProgress} from './StudyProgress';

import {publishedModuleLessons, publishedSapImageUrl} from './SapPublishedLessons';

export default function SapModuleLessons({moduleId}:{moduleId:string}){
 const own=publishedModuleLessons(moduleId);
 const [availableOnly,setAvailableOnly]=useState(false),[query,setQuery]=useState(''),[active,setActive]=useState<number|null>(null);
 const opener=useRef<HTMLElement|null>(null);
 const visuals=own.filter(l=>l.asset&&l.status==='qa-passed');const study=useStudyProgress('sap',active===null?null:visuals[active]?.id||null);
 useEffect(()=>{const lesson=new URLSearchParams(window.location.search).get('lesson');const index=visuals.findIndex(l=>l.id===lesson);if(index>=0)setActive(index)},[moduleId]);
 const shown=own.filter(l=>(!availableOnly||l.asset)&&`${l.title} ${(l.learningNotes||[]).join(' ')} ${l.decisionCue||''}`.toLowerCase().includes(query.toLowerCase()));
 const close=()=>{setActive(null);opener.current?.focus()};
 return <>{moduleId==='04'&&<section className="course-study-progress" id="network-security"><h2>Network and edge security</h2><p>Inspection VPC and symmetric routing → Gateway Load Balancer → AWS Network Firewall → AWS WAF → Shield Standard and Shield Advanced → layered segmentation. The detection and response path continues in Module 17.</p><a href="/courses/aws-solutions-architect-professional/visual/module-17">Continue to security visibility →</a></section>}<div className="aif-lesson-toolbar"><h2>Explore the topics</h2><input className="aif-lesson-search" aria-label="Search this module's topics" placeholder="Find a topic in this module…" value={query} onChange={e=>setQuery(e.target.value)}/><div><button aria-pressed={!availableOnly} onClick={()=>setAvailableOnly(false)}>All topics ({own.length})</button><button aria-pressed={availableOnly} onClick={()=>setAvailableOnly(true)}>Available visuals ({visuals.length})</button></div></div>
 <div className="aif-topics aif-glossy-topics sap-lesson-grid">{shown.map((l,i)=><Fragment key={l.id}>{moduleId==='04'&&l.sequence>=25&&(i===0||shown[i-1].sequence<25)&&<h2 className="sap-section-heading">Network and edge security · inspection, WAF and Shield</h2>}{moduleId==='04'&&l.sequence>=31&&(i===0||shown[i-1].sequence<31)&&<h2 className="sap-section-heading">IPv6 and architecture decisions</h2>}<article className="aif-topic sap-lesson-card">{l.asset&&l.status==='qa-passed'&&<button onClick={()=>{opener.current=document.activeElement as HTMLElement;setActive(visuals.findIndex(v=>v.id===l.id))}} aria-label={`Open ${l.title} fullscreen`}><img loading="lazy" src={publishedSapImageUrl(moduleId, l.asset)} alt={l.title}/></button>}<div className="aif-topic-body sap-lesson-body"><div className="sap-lesson-kicker"><span className="aif-topic-number">{l.id.includes('-foundation-')?'FOUNDATION':`LESSON ${String(l.sequence).padStart(2,'0')}`}</span><span className={`sap-lesson-status ${l.asset&&l.status==='qa-passed'?'ready':'pending'}`}>{l.asset&&l.status==='qa-passed'?(study.completed.includes(l.id)?'✓ Complete':'Visual ready'):'In preparation'}</span></div><h3>{l.title}</h3>{l.asset&&(l.learningNotes?.length>0||l.examSkills.length>0)&&<details className="sap-lesson-details"><summary><span>View lesson details <em>(optional)</em></span><span className="sap-details-chevron" aria-hidden="true">⌄</span></summary>{l.examSkills.length>0&&<p className="sap-lesson-skills">SAP-C03 exam skill {l.examSkills.join(' · ')}</p>}{l.learningNotes?.length>0&&<ul>{l.learningNotes.map((note,i)=><li key={i}>{note}</li>)}</ul>}{l.decisionCue&&<div className="sap-decision"><strong>Architecture decision</strong><p>{l.decisionCue}</p></div>}</details>}</div></article></Fragment>)}</div>
 {!shown.length&&<p className="aif-empty">{query?'No topics match your search.':'This module’s visuals are in preparation.'}</p>}
 {active !== null && visuals[active] && <CourseSlideViewer
   title={visuals[active].title} src={publishedSapImageUrl(moduleId, visuals[active].asset!)}
   position={`Slide ${String(active + 1).padStart(2, '0')} / ${visuals.length}`}
   onNavigate={delta => setActive(index => index === null ? index : Math.max(0, Math.min(visuals.length - 1, index + delta)))}
   canPrevious={active > 0} canNext={active < visuals.length - 1}
   onClose={close}
   status={<StudyStatus completed={study.completed.includes(visuals[active].id)} seconds={study.seconds} onAcknowledge={study.acknowledge} />}

 />}
 </>;
}
