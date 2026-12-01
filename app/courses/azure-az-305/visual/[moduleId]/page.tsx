import Link from "next/link";
import { notFound } from "next/navigation";
import { Az305Gallery } from "../../Az305Gallery";
import curriculum from "../../visual-course.json";
import "../../az305-visual.css";

const base = "/courses/azure-az-305";
const available = curriculum.modules.filter(m => m.lessons.length > 0);

export default async function Az305Module({params}: {params: Promise<{moduleId: string}>}) {
  const {moduleId} = await params;
  const i = available.findIndex(m => "module-" + m.id === moduleId);
  const module = available[i];
  if (!module) notFound();
  const previous = available[i - 1], next = available[i + 1];
  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="Course navigation"><Link href={base + "/visual"}>← All AZ-305 modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">MICROSOFT AZURE · AZ-305 · MODULE {module.id}</p>
      <h1>{module.title}</h1>
      <p>{module.lessons.length} visual lessons available{module.lessons.length < module.planned ? " · More lessons planned" : ""}</p>
    </header>
    <Az305Gallery module={module.id} lessons={module.lessons}/>
    <nav className="cloudops-adjacent" aria-label="Adjacent modules">
      {previous && <Link href={base + "/visual/module-" + previous.id}>← Module {previous.id}: {previous.title}</Link>}
      {next && <Link href={base + "/visual/module-" + next.id}>Module {next.id}: {next.title} →</Link>}
    </nav>
  </main>;
}
