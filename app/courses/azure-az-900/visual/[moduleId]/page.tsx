import Link from "next/link";
import { notFound } from "next/navigation";
import { Az305Gallery } from "../../../azure-az-305/Az305Gallery";
import "../../../azure-az-305/az305-visual.css";
import curriculum from "../../visual-course.json";

const coursePath = "/courses/azure-az-900";

export default async function Az900Module({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const module = curriculum.modules.find(entry => `module-${entry.id}` === moduleId);
  if (!module) notFound();

  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="AZ-900 visual lesson navigation">
      <Link href={coursePath + "/visual"}>← All AZ-900 modules</Link>
    </nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">MICROSOFT · AZ-900 · MODULE {module.id}</p>
      <h1>{module.title}</h1>
      <p>{module.lessons.length} visual lessons available</p>
    </header>
    {module.id === "13" && <aside className="cloudops-path" aria-label="Microsoft Purview data governance transition">
      <p><strong>Product transition:</strong> Microsoft says existing Purview Data Map and Unified Catalog customers are supported through November 12, 2027. For new data governance work, Microsoft points to Fabric and OneLake catalog. This change does not affect Purview data security and compliance. <a href="https://learn.microsoft.com/en-us/partner-center/announcements/2026-november#update-on-the-microsoft-data-governance-strategy">Read Microsoft’s announcement</a>.</p>
    </aside>}
    {(module.id === "04" || module.id === "05" || module.id === "06" || module.id === "07" || module.id === "09" || module.id === "10" || module.id === "16") &&
      <p className="cloudops-path"><Link href={coursePath + "/visual/labs"}>Open the Azure lab walkthroughs</Link></p>}
    <Az305Gallery courseKey="az900" module={module.id} lessons={module.lessons} />
  </main>;
}
