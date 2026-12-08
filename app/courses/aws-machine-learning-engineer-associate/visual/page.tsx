import type { Metadata } from "next";
import Link from "next/link";
import { base, examGuide, totalLessons } from "../study-map";
import "../../azure-az-305/az305-visual.css";

export const metadata: Metadata = {
  title: "MLA-C02 Visual Lessons",
  description: "Explore the published AWS Machine Learning Engineer – Associate visual modules.",
};

export default function MlaVisualIndex() {
  return <section className="cloudops-visual" aria-labelledby="mla-visual-resources">
    <header className="cloudops-header">
      <h2 id="mla-visual-resources">MLA-C02 study resources</h2>
      <p>{totalLessons} visual lessons available. Use the module cards above to browse or resume.</p>
    </header>
    <nav className="cloudops-adjacent" aria-label="MLA-C02 resources">
      <Link href={base + "#course-materials"}>Course resources</Link>
      <a href={examGuide}>Official AWS MLA-C02 exam guide</a>
    </nav>
  </section>;
}
