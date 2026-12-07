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
    <p>344 rebuilt visual lessons are available: modules 00–08 are complete against their current production plans, and module 09 has its first 20 rebuilt lessons. Modules 10–17 retain their earlier lessons while the rebuild continues.</p>
    <Link href="/courses/azure-sc-900#course-materials">Exam objectives and course resources</Link>
    <Link href="/azure-services">Azure service library</Link>
  </section>;
}


