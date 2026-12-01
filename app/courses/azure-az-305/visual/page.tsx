import Link from "next/link";
import type { Metadata } from "next";
import "../az305-visual.css";

const base="/courses/azure-az-305";
export const metadata:Metadata={
 title:"AZ-305 Visual Lessons",
 description:"Design infrastructure solutions on Microsoft Azure through worked visual lessons.",
};

// The shared course shell supplies the exact same module tiles on this legacy index and the overview.
export default function Az305VisualCourse(){
 return <section className="az305-index-resources" aria-labelledby="az305-resources">
  <h2 id="az305-resources">AZ-305 study resources</h2>
  <Link href={base+"#course-materials"}>Exam objectives and course resources</Link>
  <Link href="/azure-services">Azure service library</Link>
 </section>;
}
