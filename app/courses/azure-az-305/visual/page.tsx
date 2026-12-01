import Link from "next/link";
import type { Metadata } from "next";
import curriculum from "../visual-course.json";
import "../az305-visual.css";

const base = "/courses/azure-az-305";
const total = curriculum.modules.reduce((sum, module) => sum + module.lessons.length, 0);
export const metadata: Metadata = {
  title: "AZ-305 Visual Lessons",
  description: "Design infrastructure solutions on Microsoft Azure through worked visual lessons.",
};
export default function Az305VisualCourse() {
  return <main className="cloudops-visual cloudops-module">
    <nav className="cloudops-path" aria-label="Course navigation"><Link href={base}>← AZ-305 course overview</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">MICROSOFT AZURE · AZ-305</p>
      <h1>Azure Solutions Architect: Visual Lessons</h1>
      <p>{total} reviewed visual lessons available. More modules and lessons are in preparation.</p>
    </header>
    <ol className="az305-module-list" aria-label="AZ-305 modules">
      {curriculum.modules.map(module => <li key={module.id}>
        <span>MODULE {module.id}</span>
        {module.lessons.length
          ? <Link href={base + "/visual/module-" + module.id}>{module.title}</Link>
          : <strong>{module.title}</strong>}
        <small>{module.lessons.length ? module.lessons.length + " of " + module.planned + " lessons available" : "In preparation"}</small>
      </li>)}
    </ol>
  </main>;
}
