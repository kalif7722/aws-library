import Link from "next/link";
import { notFound } from "next/navigation";
import { Az305Gallery } from "../../../azure-az-305/Az305Gallery";
import "../../../azure-az-305/az305-visual.css";
import curriculum from "../../visual-course.json";

const coursePath = "/courses/azure-sc-900";

export default async function Sc900Module({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const module = curriculum.modules.find(entry => `module-${entry.id}` === moduleId);
  if (!module) notFound();

  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="SC-900 visual lesson navigation">
      <Link href={coursePath + "/visual"}>← All SC-900 modules</Link>
    </nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">MICROSOFT · SC-900 · MODULE {module.id}</p>
      <h1>{module.title}</h1>
      <p>{module.lessons.length} visual lessons available</p>
    </header>
    <Az305Gallery courseKey="sc900" module={module.id} lessons={module.lessons} />
  </main>;
}
