import Link from "next/link";
import type { Metadata } from "next";
import "../../azure-az-305/az305-visual.css";

export const metadata: Metadata = {
  title: "AZ-104 Visual Lessons",
  description: "Study Azure administration in 18 modules with 440 core visual lessons and four lab walkthroughs.",
};

export default function Az104VisualIndex() {
  return (
    <section className="az305-index-resources" aria-labelledby="az104-resources">
      <h2 id="az104-resources">AZ-104 study resources</h2>
      <p>440 core slides, four additional lab walkthroughs and an introductory cover. The course groups topics in a different order from Microsoft Learn.</p>
      <Link href="/courses/azure-az-104#course-materials">Course guide and existing resources</Link>
      <a href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104">Microsoft exam study guide</a>
      <a href="https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/">Official Microsoft labs</a>
      <Link href="/azure-services">Azure service library</Link>
    </section>
  );
}
