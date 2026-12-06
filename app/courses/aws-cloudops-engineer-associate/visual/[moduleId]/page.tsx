import Link from "next/link";
import { notFound } from "next/navigation";
import { CloudOpsGallery } from "../../CloudOpsGallery";
import { CloudOpsVideoLibrary } from "../../CloudOpsVideoLibrary";
import { cloudOpsParts, cloudOpsPart, cloudOpsPartAlternates } from "../../cloudops-video-release";
import curriculum from "../../visual-course.json";
import "../../cloudops-visual.css";

const base="/courses/aws-cloudops-engineer-associate";
export default async function CloudOpsModule({params,searchParams}:{params:Promise<{moduleId:string}>;searchParams:Promise<{video?:string|string[]}>}) {
  const {moduleId}=await params;
  if (!/^module-\d{2}$/.test(moduleId)) notFound();
  const index=curriculum.modules.findIndex(m=>`module-${m.id}`===moduleId);
  const m=curriculum.modules[index]; if(!m) notFound();
  const videos=cloudOpsParts(m.id);
  const token=(await searchParams).video;
  const requestedPart=typeof token==="string" ? cloudOpsPart(m.id, token)?.part : undefined;
  const alternateParts=typeof token==="string" ? cloudOpsPartAlternates(m.id, token) : [];
  const videoByLesson: Record<string,string | {part:string;title:string}[]> =
    Object.fromEntries(videos.flatMap(v=>v.lessonIds.map(id=>[id,v.part])));
  if (m.id === "09" && videos[0]?.position) {
    for(const id of Object.keys(videoByLesson)) {
      videoByLesson[id] = videos.filter(v=>v.lessonIds.includes(id)).map(({part,title})=>({part,title}));
    }
  }
  const previous=curriculum.modules[index-1], next=curriculum.modules[index+1];
  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="Course navigation"><Link href={base+"#cloudops-visual-course"}>← All CloudOps modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">AWS CLOUDOPS · MODULE {m.id}</p>
      <h1>{m.title}</h1>
      <p>{m.lessons.length} visual lessons available{m.pending ? ` · ${m.pending} further lessons planned` : ""}</p>
    </header>
    <CloudOpsVideoLibrary moduleId={m.id} videos={videos} requestedPart={requestedPart} alternateParts={alternateParts}/>
    <CloudOpsGallery module={m.id} lessons={m.lessons} videoByLesson={videoByLesson}/>
    <nav aria-label="Adjacent modules" className="cloudops-adjacent">{previous&&<Link href={`${base}/visual/module-${previous.id}`}>← Module {previous.id}: {previous.title}</Link>}{next&&<Link href={`${base}/visual/module-${next.id}`}>Module {next.id}: {next.title} →</Link>}</nav>
  </main>;
}
