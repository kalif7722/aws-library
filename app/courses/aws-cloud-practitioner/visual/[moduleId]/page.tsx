import Link from "next/link";
import { notFound } from "next/navigation";
import { CloudPractitionerGallery } from "../../CloudPractitionerGallery";
import curriculum from "../../visual-course.json";
import {resolveFoundationVisual} from "../../reuse-assets.mjs";
import "../../../aws-cloudops-engineer-associate/cloudops-visual.css";

const base = "/courses/aws-cloud-practitioner";

export default async function CloudPractitionerModule({params}:{params:Promise<{moduleId:string}>}) {
  const {moduleId} = await params;
  if (!/^module-\d{2}$/.test(moduleId)) notFound();
  const index = curriculum.modules.findIndex(m => `module-${m.id}` === moduleId);
  const m = curriculum.modules[index];
  if (!m) notFound();
  const previous = curriculum.modules[index-1], next = curriculum.modules[index+1];
  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="Course navigation"><Link href={base+"#course-learning"}>← All Cloud Practitioner modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">AWS CLOUD PRACTITIONER · MODULE {m.id}</p>
      <h1>{m.title}</h1>
      <p>{m.lessons.length} visual lessons</p>
    </header>
    <CloudPractitionerGallery key={m.id} module={m.id} lessons={m.lessons.map(({id, number, title, ...art}) => ({id, number, title, ...resolveFoundationVisual(art)}))}/>
    <nav aria-label="Adjacent modules" className="cloudops-adjacent">
      {previous&&<Link href={`${base}/visual/module-${previous.id}`}>← Module {previous.id}: {previous.title}</Link>}
      {next&&<Link href={`${base}/visual/module-${next.id}`}>Module {next.id}: {next.title} →</Link>}
    </nav>
  </main>;
}
