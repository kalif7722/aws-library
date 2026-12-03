export const labDetails: Record<string, { steps: string[]; sources: { label: string; href: string }[] }> = {
  "az104-lab04-t2-edited-vnet-template": {
    "steps": [
      "Take the exported lab template and parameters as separate files. Change CoreServicesVnet → ManufacturingVnet, and change the network's address space from 10.20.0.0/16 → 10.30.0.0/16. Change SharedServicesSubnet (10.20.10.0/24) → SensorSubnet1 (10.30.20.0/24) and DatabaseSubnet (10.20.20.0/24) → SensorSubnet2 (10.30.21.0/24). Make the VNet name consistent in parameters.json and review the complete template before loading it.",
      "In the course lab, choose Deploy a custom template, load the template and parameters in their respective screens, select az104-rg4, and review the request before Create. Verify the actual VNet prefix and both subnet names and ranges after deployment; deployment success alone does not establish those values."
    ],
    "sources": [
      {
        "label": "Microsoft Lab 04 Task 2",
        "href": "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_04-Implement_Virtual_Networking.html#task-2-create-a-virtual-network-and-subnets-using-a-template"
      }
    ]
  },
  "az104-lab04-t3-outbound-internet-deny": {
    "steps": [
      "In the official lab, myNSGSecure is associated with the SharedServicesSubnet. The separate inbound AllowASG example uses TCP 80/443; do not replace it with the outbound rule. Under outbound security rules, add DenyInternetOutbound: source Any, destination service tag Internet, ports *, protocol Any, action Deny, priority 4096. Lower numbers take priority; the built-in Internet allow at 65001 remains present.",
      "Safe simulated check: confirm the rule is applied. Compare a fresh outbound Internet test, denied by this rule, with an approved internal flow that remains permitted by the applicable rules. A previously established connection is not a valid fresh test. The simulated VM and outcomes are additional course practice; the Microsoft lab configures the rule rather than running this traffic test."
    ],
    "sources": [
      {
        "label": "Microsoft Lab 04 Task 3",
        "href": "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_04-Implement_Virtual_Networking.html#configure-an-outbound-nsg-rule-that-denies-internet-access"
      }
    ]
  },
  "az104-lab09a-t3-external-git-staging": {
    "steps": [
      "Stay on the staging slot in the lab. In Deployment Center → Settings, select External Git, use the official Azure-Samples/php-docs-hello-world repository and master branch for this example, and Save. Open the staging slot’s Overview → Default domain and verify Hello World. No production swap or live deployment was performed. The actual Microsoft portal capture shows the source picker in a *different example app*. It is not proof that this staging deploy happened.",
      "Microsoft’s exact lab method lists SCM Basic Auth publishing as a prerequisite for this isolated exercise. It is not a recommendation for production, and the walkthrough does not expose or ask for credentials. For real deployments follow your organization’s approved authentication and prefer a current method such as GitHub Actions with OIDC when supported."
    ],
    "sources": [
      {
        "label": "Microsoft Lab 09a Task 3",
        "href": "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_09a-Implement_Web_Apps.html#task-3-configure-web-app-deployment-settings"
      },
      {
        "label": "Source-picker example",
        "href": "https://learn.microsoft.com/en-us/azure/app-service/deploy-continuous-deployment"
      },
      {
        "label": "GitHub Actions deployment",
        "href": "https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions"
      }
    ]
  },
  "az104-lab09a-t5-automatic-scaling": {
    "steps": [
      "Set the eligible sandbox app to HTTP traffic-based Automatic scaling, not CPU-based Rules Based scaling. Use maximum burst 2 (plan ceiling) and always ready 1 (app floor). Follow Microsoft’s separately documented staging-slot lab prerequisite when applicable; do not infer that staging requests trigger automatic scaling. The genuine lab screenshot shows an older portal label and proves the *example settings*, not a successful load test.",
      "Use the approved lab app only for the task’s HTTP load test. Compare virtual users, response time and requests per second in Load Testing with time-aligned AutomaticScalingInstanceCount in App Service. Client metrics alone cannot establish a change in instance count; that App Service metric can include a prewarmed instance. A rise to two is not guaranteed. Stop the test, verify it has ended, and clean up disposable resources when authorized."
    ],
    "sources": [
      {
        "label": "Microsoft Lab 09a Task 5",
        "href": "https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/Instructions/Labs/LAB_09a-Implement_Web_Apps.html#task-5-configure-and-test-autoscaling-of-the-azure-web-app"
      },
      {
        "label": "Automatic scaling documentation",
        "href": "https://learn.microsoft.com/en-us/azure/app-service/manage-automatic-scaling"
      }
    ]
  }
};
