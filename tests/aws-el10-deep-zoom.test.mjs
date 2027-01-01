import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const page = read('app/services/page.tsx');
const azure = read('app/azure-services/page.tsx');
const gcp = read('app/gcp-services/page.tsx');
const viewer = read('app/services/AwsDeepZoomVisual.tsx');
const upgrades = read('app/lib/el10-upgrades.ts');
const manifest = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));

test('EL10 zoom viewer is shared across AWS, Azure, and Google Cloud', () => {
  assert.match(page, /<AwsDeepZoomVisual source=\{assetUrl\(upgraded \?\? service\.file\)\}/);
  assert.doesNotMatch(page, /branches\.includes\(branches\[0\]\.title\)/);
  assert.match(azure, /<AwsDeepZoomVisual key=\{selected\.slug\}/);
  assert.match(azure, /fallbackSource=\{exclusiveUpgrade \? currentImage : azureAssetUrl\(imagePath\)\}/);
  assert.match(azure, /fallbackSources=\{exclusiveUpgrade \? \[\] : imageCandidates\.slice\(1\)\.map\(azureAssetUrl\)\}/);
  assert.match(gcp, /visual guide"\} discover deepZoom/);
  assert.match(gcp, /if \(deepZoom && available\)/);
  assert.match(manifest.dependencies.openseadragon, /^6\.1\.1$/);
  assert.equal(lock.packages['node_modules/openseadragon'].version, '6.1.1');
});

const map = Object.fromEntries([...upgrades.matchAll(/"([^"]+)":\s*"([^"]+)"/g)].map(([, source, upgrade]) => [source, upgrade]));

test('versioned upgraded images retain original path and native resolution', () => {
  assert.match(map['/el10/aws-config.webp'], /^\/el10\/8k\/aws-config-fidelity-v\d+\.webp$/);
  assert.match(page, /fallbackSource=\{exclusiveUpgrade \? assetUrl\(upgraded \?\? service\.file\) : original\}/);
  assert.match(page, /fallbackSources=\{exclusiveUpgrade \? \[\] : \[service\.file\]\}/);
  assert.match(viewer, /maxZoomPixelRatio: 1/);
  assert.match(viewer, /getContentSize\(\)/);
  assert.match(viewer, /showNavigator: true/);
  assert.match(viewer, /buildPyramid: false/);
  assert.match(viewer, /viewer\?\.destroy\(\)/);
  assert.match(viewer, /openImage\(candidates\[candidateIndex\]\)/);
  assert.match(viewer, /if \(tileSource\) viewer\.open\(\{tileSource\}\)/);
});

test('every fidelity version and exclusive vector replacement is the sole viewer candidate', () => {
  const policy = page.match(/const exclusiveUpgrade = (\/.*\/)\.test\(upgraded \?\? ""\);/);
  assert.ok(policy, 'expected explicit exclusive-upgrade matching rule');
  const matcher = new RegExp(policy[1].slice(1, -1));
  for (const name of ['aws-config-fidelity-v4.webp', 'billing-cost-fidelity-v7.webp', 'compute-optimizer-fidelity-v8.webp', 'resource-explorer-final-fidelity-v10.webp', 'billing-conductor-fidelity-v11.webp', 'future-fidelity-v20.webp', 'savings-plans-vector-v3.webp', 'legacy-typography-v2.webp']) {
    assert.ok(matcher.test('/el10/8k/' + name), name);
  }
  assert.ok(!matcher.test('/el10/8k/artifact-original-v1.webp'));
  assert.ok(!matcher.test(''));
  for (const upgrade of Object.values(map).filter(path => path.includes('-fidelity-'))) {
    assert.ok(matcher.test(upgrade), upgrade);
  }
});

test('Cloud Financial Management approved fidelity replacements retain their exact source keys', () => {
  const approved = {
    '/el10/compute-optimizer.webp': 'compute-optimizer',
    '/el10/trusted-advisor.webp': 'trusted-advisor',
    '/el10/billing-cost.webp': 'billing-cost',
    '/el10/budgets.webp': 'budgets',
    '/el10/cost-explorer.webp': 'cost-explorer',
    '/el10/backlog/billing-conductor.webp': 'billing-conductor',
    '/el10/Cloud Financial Management/aws-cost-and-usage-reports.webp': 'aws-cost-and-usage-reports',
  };
  for (const [source, name] of Object.entries(approved)) {
    assert.match(map[source], new RegExp('^/el10/8k/' + name + '-fidelity-v\\d+\\.webp$'));
  }
  // The two remaining services have not passed fidelity QA yet. Do not claim they have.
  for (const [source, name] of [
    ['/el10/Cloud Financial Management/aws-cost-anomaly-detection.webp', 'aws-cost-anomaly-detection'],
    ['/el10/savings-plans.webp', 'savings-plans'],
  ]) {
    assert.match(map[source], new RegExp('^/el10/8k/' + name + '-(?:vector-v3|fidelity-v\\d+)\\.webp$'));
  }
});

test('Management and Governance completed source-fidelity assets cannot regress to older versions', () => {
  for (const name of ['aws-config','systems-manager','audit-manager','organizations','control-tower','cloudformation','cloudformation-stacksets','cloudtrail','service-catalog','eventbridge-final','resource-explorer-final','auto-scaling']) {
    assert.match(map['/el10/' + name + '.webp'], new RegExp('^/el10/8k/' + name + '-fidelity-v\\d+\\.webp$'));
  }
});


test('minimap is hidden by default, can be toggled without recreating viewer, and does not intercept image gestures', () => {
  const css = read('app/services/DeepZoomVisual.css');
  assert.match(viewer, /const \[navigatorVisible, setNavigatorVisible\] = useState\(false\)/);
  assert.match(viewer, /setNavigatorVisible\(visible => !visible\)/);
  assert.match(viewer, /aria-expanded=\{navigatorVisible\}/);
  assert.match(viewer, /navigatorVisible \? "Hide minimap" : "Show minimap"/);
  assert.match(viewer, /data-navigator-visible=\{navigatorVisible\}/);
  assert.doesNotMatch(viewer, /\[source, candidateKey, tileSource, expanded, navigatorVisible\]/);
  assert.match(css, /\[data-navigator-visible="false"\] \.navigator \{[^}]*visibility: hidden !important;[^}]*pointer-events: none !important;/);
});

test('Azure QA-approved first subset maps exact service sources to versioned 8K assets', () => {
  for (const slug of ['microsoft-foundry','azure-ai-bot-service','azure-ai-search','azure-databricks','azure-machine-learning','azure-open-datasets','foundry-tools','azure-ai-video-indexer','azure-ai-custom-vision','data-science-virtual-machines','azure-language-in-foundry-tools','azure-translator-in-foundry-tools','azure-openai-in-foundry-models','content-safety-in-foundry-control-plane','health-bot','azure-document-intelligence-in-foundry-tools','ai-anomaly-detector','foundry-models','microsoft-security-copilot','azure-ai-immersive-reader','phi-open-models','azure-speech-in-foundry-tools','azure-content-understanding-in-foundry-tools','foundry-agent-service','microsoft-planetary-computer-pro','observability-in-foundry-control-plane','azure-sre-agent','azure-vision-in-foundry-tools','foundry-iq','foundry-control-plane']) {
    assert.equal(map['/azure/ai-machine-learning/' + slug + '.webp'], '/azure/8k/' + slug + '-fidelity-v1.webp');
  }
  assert.match(azure, /const exclusiveUpgrade = Boolean\(upgradedImagePath\)/);
});

test('Azure Analytics reviewed assets have exclusive 8K mappings', () => {
  for (const slug of ["azure-analysis-services","azure-data-explorer","azure-data-factory","azure-data-lake-storage","azure-stream-analytics","azure-data-share","azure-data-catalog","azure-synapse-analytics","azure-event-hubs","data-lake-analytics","power-bi-embedded","azure-hdinsight","microsoft-graph-data-connect","azure-chaos-studio","microsoft-fabric","microsoft-purview","power-bi"]) {
    assert.equal(map['/azure/analytics/' + slug + '.webp'], '/azure/8k/' + slug + '-fidelity-v1.webp');
  }
});

test('Azure service deep links open the selected branch for review', () => {
  assert.match(azure, /setOpenedBranches\(\(current\) => current\.includes\(requestedBranch\) \? current : \[\.\.\.current, requestedBranch\]\)/);
});


test('Azure Compute reviewed first assets have exclusive 8K mappings', () => {
  for (const slug of ["azure-app-service","azure-compute-fleet","azure-spot-virtual-machines","azure-quantum","azure-spring-apps","azure-cloud-services"]) {
    assert.equal(map['/azure/compute/' + slug + '.webp'], '/azure/8k/' + slug + '-fidelity-v1.webp');
  }
});


test('Azure Compute reviewed VMware, Linux and SQL assets use exclusive 8K paths', () => {
  for (const slug of ["azure-vmware-solution","linux-virtual-machines","sql-server-on-azure-virtual-machines"]) {
    assert.equal(map['/azure/compute/' + slug + '.webp'], '/azure/8k/' + slug + '-fidelity-v1.webp');
  }
});


test('Azure checks each source alias for a verified exclusive EL10 upgrade', () => {
  assert.match(azure, /imageCandidates\.map\(\(path\) => el10UpgradeAssets\[path\]\)\.find\(Boolean\)/);
  assert.equal(map['/azure/compute/azure-linux-virtual-machines.webp'], map['/azure/compute/linux-virtual-machines.webp']);
});


test('Azure Batch uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/azure-batch.webp'], '/azure/8k/azure-batch-fidelity-v1.webp'); });


test('Azure Static Web Apps and VMSS use reviewed exclusive 8K paths', () => {
  assert.equal(map['/azure/compute/static-web-apps.webp'], '/azure/8k/static-web-apps-fidelity-v1.webp');
  assert.equal(map['/azure/compute/azure-virtual-machine-scale-sets.webp'], '/azure/8k/azure-virtual-machine-scale-sets-fidelity-v1.webp');
});


test('Azure Virtual Machines uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/virtual-machines.webp'], '/azure/8k/virtual-machines-fidelity-v1.webp'); });


test('Azure Virtual Desktop uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/azure-virtual-desktop.webp'], '/azure/8k/azure-virtual-desktop-fidelity-v1.webp'); });


test('Windows Server on Azure uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/windows-server.webp'], '/azure/8k/windows-server-fidelity-v1.webp'); });


test('Azure Dedicated Host uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/azure-dedicated-host.webp'], '/azure/8k/azure-dedicated-host-fidelity-v1.webp'); });


test('Azure VM Image Builder uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/azure-vm-image-builder.webp'], '/azure/8k/azure-vm-image-builder-fidelity-v1.webp'); });


test('Azure Kubernetes Service uses the reviewed exclusive 8K path', () => { assert.equal(map['/azure/compute/azure-kubernetes-service.webp'], '/azure/8k/azure-kubernetes-service-fidelity-v1.webp'); });


test('Azure Functions uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/compute/azure-functions.webp'], '/azure/8k/azure-functions-fidelity-v1.webp');
});


test('Azure Container Apps uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/compute/azure-container-apps.webp'], '/azure/8k/azure-container-apps-fidelity-v1.webp');
});


test('Azure Container Instances uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/compute/azure-container-instances.webp'], '/azure/8k/azure-container-instances-fidelity-v1.webp');
});


test('Nutanix Cloud Clusters uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/compute/nutanix-cloud-clusters.webp'], '/azure/8k/nutanix-cloud-clusters-fidelity-v1.webp');
});


test('Azure Linux uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/containers/azure-linux.webp'], '/azure/8k/azure-linux-fidelity-v1.webp');
});


test('Azure Container Storage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/containers/azure-container-storage.webp'], '/azure/8k/azure-container-storage-fidelity-v1.webp');
});


test('Azure Container Registry uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/containers/azure-container-registry.webp'], '/azure/8k/azure-container-registry-fidelity-v1.webp');
});


test('Azure Red Hat OpenShift uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/containers/azure-red-hat-openshift.webp'], '/azure/8k/azure-red-hat-openshift-fidelity-v1.webp');
});


test('Azure Service Fabric uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/containers/azure-service-fabric.webp'], '/azure/8k/azure-service-fabric-fidelity-v1.webp');
});


test('Azure Kubernetes Fleet Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/containers/azure-kubernetes-fleet-manager.webp'], '/azure/8k/azure-kubernetes-fleet-manager-fidelity-v1.webp');
});


test('Azure Cosmos DB uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-cosmos-db.webp'], '/azure/8k/azure-cosmos-db-fidelity-v1.webp');
});


test('Azure Database for PostgreSQL uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-database-for-postgresql.webp'], '/azure/8k/azure-database-for-postgresql-fidelity-v1.webp');
});


test('Azure Database for MySQL uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-database-for-mysql.webp'], '/azure/8k/azure-database-for-mysql-fidelity-v1.webp');
});


test('Azure SQL Database uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-sql-database.webp'], '/azure/8k/azure-sql-database-fidelity-v1.webp');
});


test('Azure SQL Managed Instance uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-sql-managed-instance.webp'], '/azure/8k/azure-sql-managed-instance-fidelity-v1.webp');
});


test('Azure Cache for Redis uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-cache-for-redis.webp'], '/azure/8k/azure-cache-for-redis-fidelity-v1.webp');
});


test('Azure Managed Redis uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-managed-redis.webp'], '/azure/8k/azure-managed-redis-fidelity-v1.webp');
});


test('Azure Database for MariaDB uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-database-for-mariadb.webp'], '/azure/8k/azure-database-for-mariadb-fidelity-v1.webp');
});


test('Azure Database Migration Service uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-database-migration-service.webp'], '/azure/8k/azure-database-migration-service-fidelity-v1.webp');
});


test('Azure Table Storage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-table-storage.webp'], '/azure/8k/azure-table-storage-fidelity-v1.webp');
});


test('Azure Confidential Ledger uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-confidential-ledger.webp'], '/azure/8k/azure-confidential-ledger-fidelity-v1.webp');
});


test('Azure Database for PostgreSQL Flexible Server uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-database-for-postgresql-flexible-server.webp'], '/azure/8k/azure-database-for-postgresql-flexible-server-fidelity-v1.webp');
});


test('Azure Database for MySQL Flexible Server uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/databases/azure-database-for-mysql-flexible-server.webp'], '/azure/8k/azure-database-for-mysql-flexible-server-fidelity-v1.webp');
});


test('App Configuration uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/app-configuration.webp'], '/azure/8k/app-configuration-fidelity-v1.webp');
});


test('Azure DevOps uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/azure-devops.webp'], '/azure/8k/azure-devops-fidelity-v1.webp');
});


test('Azure DevTest Labs uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/azure-devtest-labs.webp'], '/azure/8k/azure-devtest-labs-fidelity-v1.webp');
});


test('SDKs uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/sdks.webp'], '/azure/8k/sdks-fidelity-v1.webp');
});


test('Azure Pipelines uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/azure-pipelines.webp'], '/azure/8k/azure-pipelines-fidelity-v1.webp');
});


test('Visual Studio uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/visual-studio.webp'], '/azure/8k/visual-studio-fidelity-v1.webp');
});


test('Visual Studio Code uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/visual-studio-code.webp'], '/azure/8k/visual-studio-code-fidelity-v1.webp');
});


test('Azure App Testing uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/azure-app-testing.webp'], '/azure/8k/azure-app-testing-fidelity-v1.webp');
});


test('Microsoft Dev Box uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/microsoft-dev-box.webp'], '/azure/8k/microsoft-dev-box-fidelity-v1.webp');
});


test('Azure Deployment Environments uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/azure-deployment-environments.webp'], '/azure/8k/azure-deployment-environments-fidelity-v1.webp');
});


test('Microsoft Playwright Testing uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/microsoft-playwright-testing.webp'], '/azure/8k/microsoft-playwright-testing-fidelity-v1.webp');
});


test('Artifact Signing uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/developer-tools/artifact-signing.webp'], '/azure/8k/artifact-signing-fidelity-v1.webp');
});


test('Azure Boards uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/azure-boards.webp'], '/azure/8k/azure-boards-fidelity-v1.webp');
});


test('Azure Artifacts uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/azure-artifacts.webp'], '/azure/8k/azure-artifacts-fidelity-v1.webp');
});


test('Azure Monitor uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/azure-monitor.webp'], '/azure/8k/azure-monitor-fidelity-v1.webp');
});


test('Azure Repos uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/azure-repos.webp'], '/azure/8k/azure-repos-fidelity-v1.webp');
});


test('DevOps tool integrations uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/devops-tool-integrations.webp'], '/azure/8k/devops-tool-integrations-fidelity-v1.webp');
});


test('Azure Managed Grafana uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/azure-managed-grafana.webp'], '/azure/8k/azure-managed-grafana-fidelity-v1.webp');
});


test('Azure Test Plans uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/azure-test-plans.webp'], '/azure/8k/azure-test-plans-fidelity-v1.webp');
});


test('GitHub Advanced Security for Azure DevOps uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/github-advanced-security-for-azure-devops.webp'], '/azure/8k/github-advanced-security-for-azure-devops-fidelity-v1.webp');
});


test('Github Enterprise uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/github-enterprise.webp'], '/azure/8k/github-enterprise-fidelity-v1.webp');
});


test('GitHub Advanced Security uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/github-advanced-security.webp'], '/azure/8k/github-advanced-security-fidelity-v1.webp');
});


test('GitHub Copilot uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/devops/github-copilot.webp'], '/azure/8k/github-copilot-fidelity-v1.webp');
});


test('Azure Arc uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-arc.webp'], '/azure/8k/azure-arc-fidelity-v1.webp');
});


test('Azure IoT Edge uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-iot-edge.webp'], '/azure/8k/azure-iot-edge-fidelity-v1.webp');
});


test('Microsoft Sentinel uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/microsoft-sentinel.webp'], '/azure/8k/microsoft-sentinel-fidelity-v1.webp');
});


test('Microsoft Defender for Cloud uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/microsoft-defender-for-cloud.webp'], '/azure/8k/microsoft-defender-for-cloud-fidelity-v1.webp');
});


test('Azure ExpressRoute uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-expressroute.webp'], '/azure/8k/azure-expressroute-fidelity-v1.webp');
});


test('Azure Local uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-local.webp'], '/azure/8k/azure-local-fidelity-v1.webp');
});


test('Azure Stack Hub uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-stack-hub.webp'], '/azure/8k/azure-stack-hub-fidelity-v1.webp');
});


test('Azure Operator Service Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-operator-service-manager.webp'], '/azure/8k/azure-operator-service-manager-fidelity-v1.webp');
});


test('Azure Stack Edge uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-stack-edge.webp'], '/azure/8k/azure-stack-edge-fidelity-v1.webp');
});


test('Azure Operator Nexus uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-operator-nexus.webp'], '/azure/8k/azure-operator-nexus-fidelity-v1.webp');
});


test('Azure Storage Mover uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/hybrid-multicloud/azure-storage-mover.webp'], '/azure/8k/azure-storage-mover-fidelity-v1.webp');
});


test('Microsoft Entra ID (formerly Azure AD) uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/identity/microsoft-entra-id.webp'], '/azure/8k/microsoft-entra-id-fidelity-v1.webp');
});


test('Microsoft Entra Domain Services uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/identity/microsoft-entra-domain-services.webp'], '/azure/8k/microsoft-entra-domain-services-fidelity-v1.webp');
});


test('Microsoft Entra Verified ID uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/identity/microsoft-entra-verified-id.webp'], '/azure/8k/microsoft-entra-verified-id-fidelity-v1.webp');
});


test('Microsoft Entra External ID uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/identity/microsoft-entra-external-id.webp'], '/azure/8k/microsoft-entra-external-id-fidelity-v1.webp');
});


test('API Management uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/api-management.webp'], '/azure/8k/api-management-fidelity-v1.webp');
});


test('Azure Health Data Services uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/azure-health-data-services.webp'], '/azure/8k/azure-health-data-services-fidelity-v1.webp');
});


test('Event Grid uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/event-grid.webp'], '/azure/8k/event-grid-fidelity-v1.webp');
});


test('Logic Apps uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/logic-apps.webp'], '/azure/8k/logic-apps-fidelity-v1.webp');
});


test('Service Bus uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/service-bus.webp'], '/azure/8k/service-bus-fidelity-v1.webp');
});


test('Azure Web PubSub uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/azure-web-pubsub.webp'], '/azure/8k/azure-web-pubsub-fidelity-v1.webp');
});


test('Microsoft Energy Data Services uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/integration/microsoft-energy-data-services.webp'], '/azure/8k/microsoft-energy-data-services-fidelity-v1.webp');
});


test('Azure Digital Twins uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/azure-digital-twins.webp'], '/azure/8k/azure-digital-twins-fidelity-v1.webp');
});


test('Azure IoT Hub uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/azure-iot-hub.webp'], '/azure/8k/azure-iot-hub-fidelity-v1.webp');
});


test('Azure IoT Central uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/azure-iot-central.webp'], '/azure/8k/azure-iot-central-fidelity-v1.webp');
});


test('Azure IoT Operations uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/azure-iot-operations.webp'], '/azure/8k/azure-iot-operations-fidelity-v1.webp');
});


test('Notification Hubs uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/notification-hubs.webp'], '/azure/8k/notification-hubs-fidelity-v1.webp');
});


test('Windows for IoT uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/windows-for-iot.webp'], '/azure/8k/windows-for-iot-fidelity-v1.webp');
});


test('Azure Maps uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/azure-maps.webp'], '/azure/8k/azure-maps-fidelity-v1.webp');
});


test('Azure Sphere uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/internet-of-things/azure-sphere.webp'], '/azure/8k/azure-sphere-fidelity-v1.webp');
});


test('Automation uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/automation.webp'], '/azure/8k/automation-fidelity-v1.webp');
});


test('Azure Advisor uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-advisor.webp'], '/azure/8k/azure-advisor-fidelity-v1.webp');
});


test('Defender External Attack Surface Management uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/defender-external-attack-surface-management.webp'], '/azure/8k/defender-external-attack-surface-management-fidelity-v1.webp');
});


test('Azure Copilot uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-copilot.webp'], '/azure/8k/azure-copilot-fidelity-v1.webp');
});


test('Azure Backup uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-backup.webp'], '/azure/8k/azure-backup-fidelity-v1.webp');
});


test('Azure Blueprints uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-blueprints.webp'], '/azure/8k/azure-blueprints-fidelity-v1.webp');
});


test('Azure Lighthouse uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-lighthouse.webp'], '/azure/8k/azure-lighthouse-fidelity-v1.webp');
});


test('Azure Managed Applications uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-managed-applications.webp'], '/azure/8k/azure-managed-applications-fidelity-v1.webp');
});


test('Azure Migrate uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-migrate.webp'], '/azure/8k/azure-migrate-fidelity-v1.webp');
});


test('Azure Policy uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-policy.webp'], '/azure/8k/azure-policy-fidelity-v1.webp');
});


test('Azure Resource Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-resource-manager.webp'], '/azure/8k/azure-resource-manager-fidelity-v1.webp');
});


test('Azure Resource Manager templates uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-resource-manager-templates.webp'], '/azure/8k/azure-resource-manager-templates-fidelity-v1.webp');
});


test('Azure Site Recovery uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-site-recovery.webp'], '/azure/8k/azure-site-recovery-fidelity-v1.webp');
});


test('Cloud Shell uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-cloud-shell.webp'], '/azure/8k/cloud-shell-fidelity-v1.webp');
});


test('Microsoft Cost Management uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/microsoft-cost-management.webp'], '/azure/8k/microsoft-cost-management-fidelity-v1.webp');
});


test('Azure Network Watcher uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-network-watcher.webp'], '/azure/8k/azure-network-watcher-fidelity-v1.webp');
});


test('Azure Traffic Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-traffic-manager.webp'], '/azure/8k/azure-traffic-manager-fidelity-v1.webp');
});


test('Azure Automanage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-automanage.webp'], '/azure/8k/azure-automanage-fidelity-v1.webp');
});


test('Azure Resource Mover uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-resource-mover.webp'], '/azure/8k/azure-resource-mover-fidelity-v1.webp');
});


test('Update management center uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/management-and-governance/azure-update-management-center.webp'], '/azure/8k/update-management-center-fidelity-v1.webp');
});


test('Azure Content Delivery Network uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/media/azure-content-delivery-network.webp'], '/azure/8k/azure-content-delivery-network-fidelity-v1.webp');
});


test('Azure Communication Services uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/mobile/azure-communication-services.webp'], '/azure/8k/azure-communication-services-fidelity-v1.webp');
});


test('Azure Application Gateway uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-application-gateway.webp'], '/azure/8k/azure-application-gateway-fidelity-v1.webp');
});


test('Azure Data Box uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/migration/azure-data-box.webp'], '/azure/8k/azure-data-box-fidelity-v1.webp');
});


test('Azure Bastion uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-bastion.webp'], '/azure/8k/azure-bastion-fidelity-v1.webp');
});


test('Azure DDoS Protection uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-ddos-protection.webp'], '/azure/8k/azure-ddos-protection-fidelity-v1.webp');
});


test('Azure DNS uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-dns.webp'], '/azure/8k/azure-dns-fidelity-v1.webp');
});


test('Azure Firewall uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-firewall.webp'], '/azure/8k/azure-firewall-fidelity-v1.webp');
});


test('Azure Route Server uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-route-server.webp'], '/azure/8k/azure-route-server-fidelity-v1.webp');
});


test('Azure Web Application Firewall uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-web-application-firewall.webp'], '/azure/8k/azure-web-application-firewall-fidelity-v1.webp');
});


test('Azure Network Function Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-network-function-manager.webp'], '/azure/8k/azure-network-function-manager-fidelity-v1.webp');
});


test('Azure Front Door uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-front-door.webp'], '/azure/8k/azure-front-door-fidelity-v1.webp');
});


test('Azure Virtual Network Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-virtual-network-manager.webp'], '/azure/8k/azure-virtual-network-manager-fidelity-v1.webp');
});


test('Azure NAT Gateway uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-nat-gateway.webp'], '/azure/8k/azure-nat-gateway-fidelity-v1.webp');
});


test('Azure Load Balancer uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-load-balancer.webp'], '/azure/8k/azure-load-balancer-fidelity-v1.webp');
});


test('Azure Firewall Manager uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-firewall-manager.webp'], '/azure/8k/azure-firewall-manager-fidelity-v1.webp');
});


test('Azure Private Link uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-private-link.webp'], '/azure/8k/azure-private-link-fidelity-v1.webp');
});


test('Azure Virtual Network uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-virtual-network.webp'], '/azure/8k/azure-virtual-network-fidelity-v1.webp');
});


test('Azure Virtual WAN uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-virtual-wan.webp'], '/azure/8k/azure-virtual-wan-fidelity-v1.webp');
});


test('Azure VPN Gateway uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-vpn-gateway.webp'], '/azure/8k/azure-vpn-gateway-fidelity-v1.webp');
});


test('Azure Enclave uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-enclave.webp'], '/azure/8k/azure-enclave-fidelity-v1.webp');
});


test('Azure Multicloud Interconnect uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/networking/azure-multicloud-interconnect.webp'], '/azure/8k/azure-multicloud-interconnect-fidelity-v1.webp');
});


test('Azure App Configuration uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/security/azure-app-configuration.webp'], '/azure/8k/azure-app-configuration-fidelity-v1.webp');
});


test('Microsoft Defender External Attack Surface Management uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/security/microsoft-defender-external-attack-surface-management.webp'], '/azure/8k/microsoft-defender-external-attack-surface-management-fidelity-v1.webp');
});


test('Azure Cloud HSM uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/security/azure-cloud-hsm.webp'], '/azure/8k/azure-cloud-hsm-fidelity-v1.webp');
});


test('Azure Information Protection uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/security/azure-information-protection.webp'], '/azure/8k/azure-information-protection-fidelity-v1.webp');
});


test('Microsoft Azure Attestation uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/security/microsoft-azure-attestation.webp'], '/azure/8k/microsoft-azure-attestation-fidelity-v1.webp');
});


test('Azure Key Vault uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/security/azure-key-vault.webp'], '/azure/8k/azure-key-vault-fidelity-v1.webp');
});


test('Archive Storage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/archive-storage.webp'], '/azure/8k/archive-storage-fidelity-v1.webp');
});


test('Azure Managed Lustre uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-managed-lustre.webp'], '/azure/8k/azure-managed-lustre-fidelity-v1.webp');
});


test('Azure Storage Actions uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-storage-actions.webp'], '/azure/8k/azure-storage-actions-fidelity-v1.webp');
});


test('Azure Files uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-files.webp'], '/azure/8k/azure-files-fidelity-v1.webp');
});


test('Azure Blob Storage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-blob-storage.webp'], '/azure/8k/azure-blob-storage-fidelity-v1.webp');
});


test('Azure NetApp Files uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-netapp-files.webp'], '/azure/8k/azure-netapp-files-fidelity-v1.webp');
});


test('Azure Disk Storage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-disk-storage.webp'], '/azure/8k/azure-disk-storage-fidelity-v1.webp');
});


test('Azure Elastic SAN uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-elastic-san.webp'], '/azure/8k/azure-elastic-san-fidelity-v1.webp');
});


test('Storage Accounts uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/storage-accounts.webp'], '/azure/8k/storage-accounts-fidelity-v1.webp');
});


test('Queue Storage uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/queue-storage.webp'], '/azure/8k/queue-storage-fidelity-v1.webp');
});


test('Storage Explorer uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/storage-explorer.webp'], '/azure/8k/storage-explorer-fidelity-v1.webp');
});


test('Azure Lab Services uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/virtual-desktop-infrastructure/azure-lab-services.webp'], '/azure/8k/azure-lab-services-fidelity-v1.webp');
});


test('Azure Storage Discovery uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/storage/azure-storage-discovery.webp'], '/azure/8k/azure-storage-discovery-fidelity-v1.webp');
});


test('Azure SignalR Service uses exclusive verified 8K mapping', () => {
  assert.equal(map['/azure/web/azure-signalr-service.webp'], '/azure/8k/azure-signalr-service-fidelity-v1.webp');
});
