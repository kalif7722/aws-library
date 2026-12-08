import Link from "next/link";
import { notFound } from "next/navigation";
import { Az305Gallery } from "../../../azure-az-305/Az305Gallery";
import "../../../azure-az-305/az305-visual.css";
import { availableModules, base } from "../../study-map";

export function generateStaticParams() {
  return availableModules.map(({ id }) => ({ moduleId: `module-${id}` }));
}

export default async function MlaModule({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const module = availableModules.find(({ id }) => `module-${id}` === moduleId);
  if (!module) notFound();
  const pending = Math.max(0, module.planned - module.lessons.length);
  return <main className="cloudops-visual cloudops-module" aria-labelledby="mla-module-title">
    <nav className="cloudops-path" aria-label="Visual module navigation"><Link href={base + "/visual"}>← All ML modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">AWS · MLA-C02 · MODULE {module.id}</p>
      <h1 id="mla-module-title">{module.title}</h1>
      <p>{module.lessons.length} visual lessons available{pending ? ` · ${pending} additional lessons planned` : ""}</p>
    </header>
    <Az305Gallery courseKey="mla-c02" module={module.id} lessons={module.lessons} showSourceNumbers/>
  </main>;
}
