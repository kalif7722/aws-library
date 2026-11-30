import Link from "next/link";
import { notFound } from "next/navigation";
import { DevOpsGallery } from "../../DevOpsGallery";
import curriculum from "../../visual-course.json";
import scenarioPractice from "../../scenario-practice.json";
import { DevOpsScenarioPractice } from "../../DevOpsScenarioPractice";
import "../../devops-practice.css";
import "../../../aws-cloudops-engineer-associate/cloudops-visual.css";

const base = "/courses/aws-devops-engineer-professional";

export default async function DevOpsModule({params}:{params:Promise<{moduleId:string}>}) {
  const {moduleId} = await params;
  if (!/^module-\d{2}$/.test(moduleId)) notFound();
  const index = curriculum.modules.findIndex(m => `module-${m.id}` === moduleId);
  const m = curriculum.modules[index];
  if (!m) notFound();
  const cases = scenarioPractice.cases.filter(c => c.module === m.id);
  const previous = curriculum.modules[index-1], next = curriculum.modules[index+1];
  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="Course navigation"><Link href={base+"#course-learning"}>← All DevOps modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">AWS DEVOPS ENGINEER · MODULE {m.id}</p>
      <h1>{m.title}</h1>
      <p>{m.lessons.length} visual lessons</p>
      {cases.length>0 && <p><a href="#dop-practice">Practice in this module</a></p>}
    </header>
    <DevOpsGallery key={m.id} module={m.id} caseIds={cases.map(c=>c.id)} lessons={m.lessons.map(({ id, number, title, src, width, height }) => ({ id, number, title, src, width, height }))}/>
    {cases.length>0 && <DevOpsScenarioPractice cases={cases}/>}
    {m.id===scenarioPractice.revisionModule && <aside className="dop-revision-links" aria-labelledby="dop-revision-title">
      <h2 id="dop-revision-title">Optional scenario review</h2>
      <ul>{scenarioPractice.targetIds.map(id=>{
        const exercise=scenarioPractice.cases.find(c=>c.id===id);
        return exercise ? <li key={id}><Link href={`${base}/visual/module-${exercise.module}#case-${id}`}>{exercise.title}</Link></li> : null;
      })}</ul>
    </aside>}
    <nav aria-label="Adjacent modules" className="cloudops-adjacent">
      {previous&&<Link href={`${base}/visual/module-${previous.id}`}>← Module {previous.id}: {previous.title}</Link>}
      {next&&<Link href={`${base}/visual/module-${next.id}`}>Module {next.id}: {next.title} →</Link>}
    </nav>
  </main>;
}
