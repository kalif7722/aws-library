import Link from "next/link";
import { notFound } from "next/navigation";
import { Az305Gallery } from "../../../azure-az-305/Az305Gallery";
import "../../../azure-az-305/az305-visual.css";
import { base, tasks } from "../../study-map";
import curriculum from "../../visual-course.json";

export function generateStaticParams() {
  return curriculum.modules.map(({ id }) => ({ moduleId: `module-${id}` }));
}

export default async function AiBusinessStrategistModule({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const module = curriculum.modules.find(({ id }) => `module-${id}` === moduleId);
  if (!module) notFound();
  const task = tasks.find(item => item.module === module.id);

  return (
    <section className="cloudops-visual cloudops-module" aria-labelledby="aib-module-title">
      <header className="cloudops-header">
        <p className="cloudops-eyebrow">AWS · AIB-C01 · MODULE {module.id}</p>
        <h2 id="aib-module-title">{module.title}</h2>
        <p>{module.lessons.length} visual lessons</p>
        {task && <nav className="cloudops-adjacent" aria-label="Related exam objective">
          <Link href={`${base}/exam-objectives#task-${task.id}`}>Task {task.id} · Exam objective and walkthroughs</Link>
        </nav>}
      </header>
      <Az305Gallery courseKey="aib" module={module.id} lessons={module.lessons} />
    </section>
  );
}
