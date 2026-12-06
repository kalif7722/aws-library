'use client';
import type {SapReuseAssets} from './SapReuseAssets';
import {Fragment,useEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import {ArrowRight,BookOpen,GraduationCap,Layers,ShieldCheck,Compass,KeyRound,Clock3,UsersRound,HardDrive,LockKeyhole,KeyRound as KmsKey,DatabaseBackup,FileKey2,Network,ShieldAlert,ServerCog,BrainCircuit,ScrollText,ScanEye,SearchCheck,Settings2,Siren,Building2,Workflow,ClipboardCheck} from 'lucide-react';
import plan from '../courses/aws-security-specialty/visual-plan.json';
import './AifVisualCourse.css';
import './SaaVisualCourse.css';
import './CourseStudyTools.css';
import { CourseSlideViewer } from './CourseSlideViewer';
import './SecurityModuleCards.css';
import CourseSearch from './CourseSearch';
import {CourseProgress,StudyStatus,useStudyProgress} from './StudyProgress';

type Lesson={id:string;title:string;summary:string;asset:string;status:string;terms:string};
type LearningStage={number:number;title:string;description:string;startLessonId:string;lessonCount:number};
type Module={id:string;title:string;scope:string;lessons:Lesson[];learningStages?:LearningStage[]};
const modules:Module[]=plan.modules.map(m=>({id:m.id,title:m.title,scope:m.description,lessons:m.slides.map(s=>({id:('lessonId' in s&&typeof s.lessonId==='string'?s.lessonId:`scs-${m.id}-${s.number}`),title:s.title,summary:('summary' in s&&typeof s.summary==='string'?s.summary:''),asset:s.src,status:s.status,terms:s.title}))}));
const securityIcons=[Compass,KeyRound,Clock3,UsersRound,HardDrive,LockKeyhole,KmsKey,DatabaseBackup,FileKey2,Network,ShieldAlert,ServerCog,BrainCircuit,ScrollText,ScanEye,SearchCheck,Settings2,Siren,Building2,Workflow,ClipboardCheck];
const securityAccents=['#71849a','#6f66eb','#169dc5','#9b54c9','#dd8535','#258e95','#8064df','#29977c','#b47827','#2f6fdd','#d45161','#4880a6','#9d5cc8','#327d95','#2da28b','#c05b50','#6080ac','#dc7841','#875cc2','#398c87','#c17d37'];
const base='/courses/aws-security-specialty/visual/module-';
const courseItems=modules.flatMap(m=>(m.lessons||[]).map(l=>({id:l.id,title:l.title,moduleTitle:`Module ${m.id} · ${m.title}`,href:`${base}${m.id}?lesson=${encodeURIComponent(l.id)}`,terms:`${l.summary} ${m.title}`})));
const progressItems=courseItems.map(x=>({id:x.id,moduleId:x.moduleTitle,title:x.title,href:x.href}));

export function SecurityOverview(){
 useEffect(()=>{const q=new URLSearchParams(window.location.search);if(q.has("slide")||q.has("module")){const id=q.get("module")||"01";if(modules.some(m=>m.id===id))window.location.replace(`/courses/aws-security-specialty/visual/module-${id}?${q.toString()}`);}},[]);
 const available=modules.reduce((n,m)=>n+(m.lessons?.length||0),0);
 return <main className="aif-course"><section className="aif-hero"><div><p className="aif-eyebrow">VISUAL LEARNING PATH · AWS SCS-C03</p><h1>Understand the control.<br/>Follow the security decision.</h1><p className="aif-hero-copy">Explore AWS security through visual lessons, architecture examples and practical permission decisions.</p><a className="aif-hero-action" href={`${base}00`}>Explore the learning path <ArrowRight size={17}/></a></div><div><img className="aif-hero-badge" src="https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-certification-badges/security-specialty.png" alt="AWS Certified Security Specialty badge"/><div className="aif-hero-stats"><div><Layers/><strong>{modules.length}</strong><span>learning modules</span></div><div><BookOpen/><strong>{available}</strong><span>visual lessons available</span></div><div><ShieldCheck/><strong>SCS-C03</strong><span>exam objectives</span></div><div><GraduationCap/><strong>Study</strong><span>track each slide</span></div></div></div></section>
 <nav className="aif-quicknav" aria-label="Course navigation"><a href="#learning-path">Learning modules</a><a href="https://docs.aws.amazon.com/pdfs/aws-certification/latest/security-specialty-03/security-specialty-03.pdf" target="_blank" rel="noreferrer">Official exam guide ↗</a><a href="/courses/aws-security-specialty/exam-objectives">Exam objectives</a><a href="/courses/aws-security-specialty/services">Services reference</a><CourseSearch items={courseItems}/><CourseProgress course="scs" lessons={progressItems}/></nav>
 <section className="aif-section-heading" id="native-learning-path-heading"><div><p className="aif-eyebrow">ONE CONNECTED ARCHITECTURE JOURNEY</p><h2>Your learning path</h2><p>Start with security fundamentals and IAM, then learn encryption, networking, detection, incident response and real AWS security architectures.</p></div><span className="aif-path-tag">Understand · Compare · Apply</span></section>
 <div className="aif-module-grid security-module-grid">{modules.map(m=>{const index=Number(m.id);const Icon=securityIcons[index]||ShieldCheck;const accent=securityAccents[index%securityAccents.length];return <a key={m.id} href={`${base}${m.id}`} className="aif-module-card security-module-card" style={{'--aif-accent':accent} as CSSProperties}><div className="aif-card-top"><span className="aif-module-icon"><Icon size={27} strokeWidth={1.7}/></span><span>MODULE {m.id}</span></div><h3>{m.title}</h3><p>{m.scope}</p><div className="aif-card-meta"><span>{m.lessons?.length?`${m.lessons.length} visuals available`:'Visuals in preparation'}</span></div><div className="aif-card-footer">Explore topics <ArrowRight size={16}/></div></a>})}</div>
</main>;
}

export function SecurityModule({id,sapReuse={}}:{id:string;sapReuse?:SapReuseAssets}){
 const m=modules.find(x=>x.id===id),index=modules.findIndex(x=>x.id===id);const lessons=m?.lessons||[];const stages=m?.learningStages||[];
 const [active,setActive]=useState<number|null>(null);const study=useStudyProgress('scs',active===null?null:lessons[active]?.id||null);const opener=useRef<HTMLElement|null>(null);
 useEffect(()=>{const q=new URLSearchParams(window.location.search);const lesson=q.get('lesson');const slide=Number(q.get('slide'));const found=lesson?lessons.findIndex(l=>l.id===lesson):slide>0?lessons.findIndex(l=>l.id===`scs-${id}-${slide}`):-1;if(found>=0)setActive(found)},[id]);
 if(!m)return null;
 return <main className="aif-course saa-module"><section className="aif-hero aif-module-hero"><div><nav className="aif-breadcrumb"><a href="/">Home</a> / <a href="/courses/aws-security-specialty">Security course</a> / <a href="/courses/aws-security-specialty#learning-path">Learning modules</a> / Module {id}</nav><p className="aif-eyebrow">MODULE {id} · SCS-C03 VISUAL LEARNING</p><h1>{m.title}</h1><p className="aif-hero-copy">{m.scope}</p><div className="aif-module-facts"><span>{lessons.length?`${lessons.length} available visuals`:"Visuals in preparation"}</span><span>Module {index+1} of {modules.length}</span></div></div></section>
 {lessons.length?<section className="saa-path"><div className="saa-heading"><h2>Visual lessons</h2><p>Explore the architecture concepts and decisions in this module.</p></div>{stages.length>0&&<nav aria-label="Module 10 learning stages" style={{display:'flex',gap:10,flexWrap:'wrap',margin:'0 0 24px'}}>{stages.map(s=><a key={s.number} href={`#dva10-stage-${s.number}`} style={{display:'inline-flex',gap:7,alignItems:'center',padding:'9px 13px',borderRadius:999,border:'1px solid rgba(45,197,238,.65)',background:'#09263b',color:'#b1edff',fontWeight:700,fontSize:13,textDecoration:'none'}}>{s.number}. {s.title}</a>)}</nav>}
 <div className="aif-lesson-toolbar"><h2>Explore the topics</h2><span>{lessons.length} mapped lessons · in teaching order</span></div><div className="saa-lesson-grid">{lessons.map((l,i)=>{const stage=stages.find(s=>s.startLessonId===l.id);return <Fragment key={l.id}>{stage&&<div id={`dva10-stage-${stage.number}`} style={{gridColumn:'1 / -1',padding:'18px 22px',marginTop:i===0?0:18,borderRadius:16,background:'linear-gradient(120deg,#072a42,#191a46)',border:'1px solid rgba(64,210,255,.55)',color:'#eefaff'}}><small style={{color:'#46dcff',fontWeight:800}}>STAGE {stage.number} / {stages.length} · {stage.lessonCount} LESSONS</small><h3 style={{fontSize:'1.25rem',lineHeight:1.3,margin:'6px 0'}}>{stage.title}</h3><p style={{margin:0,color:'#b9dbe8',maxWidth:900}}>{stage.description}</p></div>}<article className="saa-lesson"><button onClick={()=>{opener.current=document.activeElement as HTMLElement;setActive(i)}} aria-label={`Open ${l.title} fullscreen`}><img src={sapReuse[l.id]??l.asset} alt={l.title} loading="lazy"/></button><div><small>LESSON {String(i+1).padStart(2,'0')} {study.completed.includes(l.id)?'· ✓ Complete':''}{sapReuse[l.id]?' · Reused from SAP':''}</small><h3>{l.title}</h3><p>{l.summary}</p></div></article></Fragment>})}</div></section>:null}

<CourseProgress course="scs" lessons={progressItems.filter(l=>l.href.includes(`/module-${id}`))}/>
 {!lessons.length&&<section className="aif-empty" style={{marginTop:28}}><h2 style={{marginTop:0}}>Module learning outline</h2><p>{m.scope}</p><p>Visual lessons for this module are being prepared and verified. Use the previous and next module links to continue the learning path.</p></section>}
 <nav className="saa-pager"><span>{index>0&&<a href={`${base}${modules[index-1].id}`}>← {modules[index-1].title}</a>}</span><span>{index<modules.length-1&&<a href={`${base}${modules[index+1].id}`}>{modules[index+1].title} →</a>}</span></nav>
 {active !== null && lessons[active] && <CourseSlideViewer
   title={lessons[active].title} src={sapReuse[lessons[active].id]??lessons[active].asset}
   position={`Slide ${String(active + 1).padStart(2, '0')} / ${lessons.length}${sapReuse[lessons[active].id]?' · SAP reuse':''}`}
   onNavigate={delta => setActive(index => index === null ? index : Math.max(0, Math.min(lessons.length - 1, index + delta)))}
   canPrevious={active > 0} canNext={active < lessons.length - 1}
   onClose={() => { setActive(null); opener.current?.focus(); }}
   status={<StudyStatus completed={study.completed.includes(lessons[active].id)} seconds={study.seconds} onAcknowledge={study.acknowledge} />}

 />}</main>;
}
