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
      {module.id === "04" && <p role="status">29 rebuilt lessons available. Six additional authentication lessons are awaiting export recovery.</p>}
    </header>
    {module.id === "15" && <aside className="cloudops-path" aria-label="Microsoft Purview data governance transition">
      <p><strong>Product transition:</strong> Microsoft says existing Purview Data Map and Unified Catalog customers are supported through November 12, 2027. For new data governance work, Microsoft points to Fabric and OneLake catalog. This change does not affect Purview data security and compliance. <a href="https://learn.microsoft.com/en-us/partner-center/announcements/2026-november#update-on-the-microsoft-data-governance-strategy">Read Microsoft’s announcement</a>.</p>
    </aside>}
    <Az305Gallery courseKey="sc900" module={module.id} lessons={module.lessons} />
  </main>;
}
