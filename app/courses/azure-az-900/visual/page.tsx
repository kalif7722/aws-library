import Link from "next/link";
import type { Metadata } from "next";
import "../../azure-az-305/az305-visual.css";

export const metadata: Metadata = {
  title: "AZ-900 Visual Lessons",
  description: "Azure Fundamentals visual lessons, guided projects, and hands-on lab walkthroughs.",
};

export default function Az900VisualCourse() {
  return <section className="az305-index-resources" aria-labelledby="az900-resources">
    <h2 id="az900-resources">AZ-900 study resources</h2>
    <Link href="/courses/azure-az-900/visual/labs">Five hands-on lab walkthroughs</Link>
    <Link href="/courses/azure-az-900">Exam objectives and service mappings</Link>
    <a href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900">Official exam guide and practice assessment</a>
    <Link href="/azure-services">Azure service library</Link>
  </section>;
}
