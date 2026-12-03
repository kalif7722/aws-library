import Link from "next/link";
import { notFound } from "next/navigation";
import { CloudOpsGallery } from "../../CloudOpsGallery";
import { CloudOpsVideoLibrary } from "../../CloudOpsVideoLibrary";
import curriculum from "../../visual-course.json";
import "../../cloudops-visual.css";

const base="/courses/aws-cloudops-engineer-associate";
export default async function CloudOpsModule({params}:{params:Promise<{moduleId:string}>}) {
  const {moduleId}=await params;
  if (!/^module-\d{2}$/.test(moduleId)) notFound();
  const index=curriculum.modules.findIndex(m=>`module-${m.id}`===moduleId);
  const m=curriculum.modules[index]; if(!m) notFound();
  const previous=curriculum.modules[index-1], next=curriculum.modules[index+1];
  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="Course navigation"><Link href={base+"#cloudops-visual-course"}>← All CloudOps modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">AWS CLOUDOPS · MODULE {m.id}</p>
      <h1>{m.title}</h1>
      <p>{m.lessons.length} visual lessons available{m.pending ? ` · ${m.pending} further lessons planned` : ""}</p>
    </header>
    <CloudOpsVideoLibrary key={m.id} moduleId={m.id}/>
    <CloudOpsGallery module={m.id} lessons={m.lessons}/>
    <nav aria-label="Adjacent modules" className="cloudops-adjacent">{previous&&<Link href={`${base}/visual/module-${previous.id}`}>← Module {previous.id}: {previous.title}</Link>}{next&&<Link href={`${base}/visual/module-${next.id}`}>Module {next.id}: {next.title} →</Link>}</nav>
  </main>;
}
