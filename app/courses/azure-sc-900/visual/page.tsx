import Link from "next/link";
import type { Metadata } from "next";
import "../../azure-az-305/az305-visual.css";

export const metadata: Metadata = {
  title: "SC-900 Visual Lessons",
  description: "Microsoft security, compliance, and identity fundamentals taught through visual lessons.",
};

export default function Sc900VisualCourse() {
  return <section className="az305-index-resources" aria-labelledby="sc900-resources">
    <h2 id="sc900-resources">SC-900 study resources</h2>
    <p>358 rebuilt visual lessons are available: modules 00–09 are complete against their current production plans, and module 10 has its first 10 rebuilt lessons. The remaining modules are still being rebuilt.</p>
    <Link href="/courses/azure-sc-900#course-materials">Exam objectives and course resources</Link>
    <Link href="/azure-services">Azure service library</Link>
  </section>;
}
