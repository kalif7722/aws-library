import Link from "next/link";
import { notFound } from "next/navigation";
import { Az305Gallery } from "../../../azure-az-305/Az305Gallery";
import "../../../azure-az-305/az305-visual.css";
import curriculum from "../../visual-course.json";
import { labDetails } from "../../lab-details";

const base = "/courses/azure-az-104/visual";

export function generateStaticParams() {
  return curriculum.modules.map(({ id }) => ({ moduleId: `module-${id}` }));
}

export default async function Az104Module({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const index = curriculum.modules.findIndex(({ id }) => `module-${id}` === moduleId);
  const module = curriculum.modules[index];
  if (!module) notFound();
  const previous = curriculum.modules[index - 1];
  const next = curriculum.modules[index + 1];
  const labs = module.lessons.filter(lesson => lesson.kind === "lab");
  return (
    <section className="cloudops-visual cloudops-module" aria-labelledby="az104-module-title">
      <header className="cloudops-header">
        <p className="cloudops-eyebrow">MICROSOFT AZURE · AZ-104 · MODULE {module.id}</p>
        <h2 id="az104-module-title">{module.title}</h2>
        <p>{module.lessons.filter(l => l.kind === "core").length} core visual lessons{labs.length ? ` · ${labs.length} lab walkthrough${labs.length === 1 ? "" : "s"}` : ""}</p>
      </header>
      <Az305Gallery courseKey="az104" module={module.id} lessons={module.lessons} />
      {labs.length > 0 && <section className="az305-index-resources" aria-label="Lab walkthrough notes">
        <h3>Lab walkthrough notes</h3>
        <p>Results shown in the course are simulated unless a screenshot is explicitly credited. Use Microsoft’s instructions for the live lab.</p>
        {labs.map(lab => {
          const details = labDetails[lab.id];
          return <details key={lab.id}><summary>{lab.title}</summary>
            {details.steps.map(step => <p key={step}>{step}</p>)}
            <ul>{details.sources.map(source => <li key={source.href}><a href={source.href}>{source.label}</a></li>)}</ul>
          </details>;
        })}
      </section>}
      <nav className="cloudops-adjacent" aria-label="Adjacent modules">
        {previous && <Link href={`${base}/module-${previous.id}`}>← Module {previous.id}: {previous.title}</Link>}
        <Link href={base}>All AZ-104 modules</Link>
        {next && <Link href={`${base}/module-${next.id}`}>Module {next.id}: {next.title} →</Link>}
      </nav>
    </section>
  );
}
