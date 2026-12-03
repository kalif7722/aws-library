import Link from "next/link";
import type { Metadata } from "next";
import "../../../azure-az-305/az305-visual.css";
import "./labs.css";

export const metadata: Metadata = { title: "AZ-900 Hands-on Labs" };

const exercises = "https://microsoftlearning.github.io/AZ-900-Microsoft-Azure-Fundamentals/Instructions/Labs/";
const portalQuickstart = "https://learn.microsoft.com/en-us/azure/virtual-machines/linux/quick-create-portal";
const screenshots = exercises + "Media/";
const course = "/courses/azure-az-900/visual";

const labs = [
  {
    title: "Create an Azure resource",
    source: "02-exercise-create-azure-resource.html",
    lessons: [{ module: "04", id: "az900-04-06", label: "Create and verify your first Azure resource" }],
    steps: [
      "Confirm the active directory and lab subscription. Create a dedicated resource group.",
      "In Azure Virtual Machines, create a VM in that group using the exercise settings. Review the configuration before deploying.",
      "Open the resource group and verify that the VM, disk, and network interface appear. Delete the lab group after verification.",
    ],
    figures: [{
      src: "https://learn.microsoft.com/en-us/azure/reusable-content/ce-skilling/azure/media/virtual-machines/project-details.png",
      caption: "Microsoft Learn portal example. Check the subscription and resource group under Project details.",
      source: portalQuickstart,
    }],
  },
  {
    title: "Configure a Linux VM as a web host",
    source: "03-exercise-create-azure-virtual-machine.html",
    lessons: [
      { module: "05", id: "az900-05-09", label: "A Linux VM becomes a web host" },
      { module: "06", id: "az900-06-07", label: "Prove the NSG rule changed the result" },
    ],
    steps: [
      "Deploy the disposable Linux VM and install Nginx with the Custom Script Extension as shown in Microsoft's exercise.",
      "Try the public IP over HTTP. Inspect the network security group before changing the inbound rule.",
      "Apply the lab rule for TCP 80. Retry the same public IP and confirm the Nginx welcome page loads. Delete the lab group.",
    ],
    figures: [
      { src: screenshots + "browser-request-timeout-d7cc0e02.png", caption: "Before the rule change. The browser cannot reach the server." },
      { src: screenshots + "browser-request-successful-df21c6f1.png", caption: "After the rule change. The browser shows the Nginx welcome page." },
    ],
  },
  {
    title: "Create a storage blob and test anonymous access",
    source: "05-exercise-create-storage-blob.html",
    lessons: [{ module: "07", id: "az900-07-08", label: "Test the same blob URL twice" }],
    steps: [
      "Use a disposable storage account and a dummy file. Start with a private container and upload the file.",
      "Open the blob URL without signing in. Confirm that an anonymous client cannot read the blob.",
      "Follow the exercise's account and container access settings to allow anonymous Blob read in the lab. Retry the same URL, then restore privacy or delete the lab resources.",
    ],
    figures: [{ src: screenshots + "blob-access-level.png", caption: "Microsoft's portal example highlights Change access level for the container." }],
  },
  {
    title: "Estimate a web workload",
    source: "06-exercise-estimate-workload-costs-use-pricing-calculator.html",
    lessons: [{ module: "09", id: "az900-09-06", label: "Estimate a web workload before deployment" }],
    steps: [
      "In the Pricing Calculator, model the sample site with Azure Virtual Machines, Application Gateway, and Azure SQL Database.",
      "Set the region, SKU, and usage assumptions from the exercise. Record the estimate with two VMs, then change the VM quantity to one and compare the compute line item and total.",
      "Save or export the estimate with its assumptions. Selecting services in the calculator does not provision resources.",
    ],
    figures: [{ src: screenshots + "price-calculator-menu-bar-4a43e988.png", caption: "Microsoft's calculator example shows the Products tab for adding services." }],
  },
  {
    title: "Configure and test resource locks",
    source: "08-exercise-configure-resource-lock.html",
    lessons: [
      { module: "10", id: "az900-10-05", label: "Prove what each resource lock blocks" },
      { module: "10", id: "az900-10-06", label: "Identify which operation a lock protects" },
    ],
    steps: [
      "Apply ReadOnly to the disposable storage account and attempt the portal container-creation step. Record the error.",
      "Change the lock to Delete. Repeat the container-creation step, then try to delete the storage account and confirm deletion is blocked.",
      "Remove the lock and delete the lab resources. Resource locks affect control-plane operations. Blob permissions and data protections govern blob operations.",
    ],
    figures: [
      { src: screenshots + "read-only-lock-e7777623.png", caption: "Microsoft's portal example shows the Read-only lock option." },
      { src: screenshots + "storage-delete-lock-warning-5ea6faa5.png", caption: "The portal reports that the delete lock blocks storage-account deletion." },
    ],
  },
];

export default function AzureFundamentalsLabs() {
  return <main className="cloudops-visual">
    <nav className="cloudops-path" aria-label="AZ-900 lab navigation"><Link href={course}>← All AZ-900 modules</Link></nav>
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">MICROSOFT · AZ-900</p>
      <h1>Hands-on lab walkthroughs</h1>
      <p>Open a visual lesson, follow the exercise in a lab environment, and check the result before cleaning up.</p>
    </header>
    <ol className="az900-labs">
      {labs.map((lab, index) => <li key={lab.source} id={`lab-${index + 1}`}>
        <h2>{lab.title}</h2>
        <p className="az900-lab-links">
          {lab.lessons.map(lesson => <Link key={lesson.id} href={`${course}/module-${lesson.module}?lesson=${lesson.id}`}>{lesson.label}</Link>)}
          <a href={exercises + lab.source}>Microsoft exercise instructions</a>
        </p>
        <ol>{lab.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <div className="az900-lab-evidence">
          {lab.figures.map(figure => <figure key={figure.src}>
            <a href={figure.src}><img src={figure.src} alt={figure.caption} loading="lazy" decoding="async" /></a>
            <figcaption>{figure.caption} <a href={"source" in figure ? figure.source : exercises + lab.source}>Microsoft source</a></figcaption>
          </figure>)}
        </div>
      </li>)}
    </ol>
  </main>;
}
