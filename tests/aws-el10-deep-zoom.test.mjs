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
  assert.match(azure, /fallbackSources=\{imageCandidates\.slice\(1\)\.map\(azureAssetUrl\)\}/);
  assert.match(gcp, /visual guide"\} discover deepZoom/);
  assert.match(gcp, /if \(deepZoom && available\)/);
  assert.match(manifest.dependencies.openseadragon, /^6\.1\.1$/);
  assert.equal(lock.packages['node_modules/openseadragon'].version, '6.1.1');
});

test('versioned upgraded images retain original path and native resolution', () => {
  assert.match(upgrades, /"\/el10\/aws-config\.webp": "\/el10\/8k\/aws-config-vector-v3\.webp"/);
  assert.match(page, /fallbackSource=\{typographyOnly \? assetUrl\(upgraded \?\? service\.file\) : original\}/);
  assert.match(viewer, /maxZoomPixelRatio: 1/);
  assert.match(viewer, /getContentSize\(\)/);
  assert.match(viewer, /showNavigator: true/);
  assert.match(viewer, /buildPyramid: false/);
  assert.match(viewer, /viewer\?\.destroy\(\)/);
  assert.match(viewer, /openImage\(candidates\[candidateIndex\]\)/);
  assert.match(viewer, /if \(tileSource\) viewer\.open\(\{tileSource\}\)/);
});


test('Cloud Financial Management native vector replacements never fall back to rejected artwork', () => {
  assert.match(page, /const typographyOnly = upgraded\?\.endsWith\("-typography-v2\.webp"\)/);
  assert.match(page, /fallbackSources=\{typographyOnly \? \[\] : \[service\.file\]\}/);
  assert.ok(upgrades.includes("\"/el10/compute-optimizer.webp\": \"/el10/8k/compute-optimizer-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/compute-optimizer-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/trusted-advisor.webp\": \"/el10/8k/trusted-advisor-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/trusted-advisor-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/billing-cost.webp\": \"/el10/8k/billing-cost-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/billing-cost-original-v1.webp"));
  assert.ok(!upgrades.includes("/el10/8k/billing-cost-typography-v2.webp"));
  assert.ok(page.includes('upgraded?.endsWith("-vector-v3.webp")'));
  assert.ok(upgrades.includes("\"/el10/budgets.webp\": \"/el10/8k/budgets-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/budgets-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/cost-explorer.webp\": \"/el10/8k/cost-explorer-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/cost-explorer-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/backlog/billing-conductor.webp\": \"/el10/8k/billing-conductor-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/billing-conductor-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/Cloud Financial Management/aws-cost-and-usage-reports.webp\": \"/el10/8k/aws-cost-and-usage-reports-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/aws-cost-and-usage-reports-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/Cloud Financial Management/aws-cost-anomaly-detection.webp\": \"/el10/8k/aws-cost-anomaly-detection-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/aws-cost-anomaly-detection-original-v1.webp"));
  assert.ok(upgrades.includes("\"/el10/savings-plans.webp\": \"/el10/8k/savings-plans-vector-v3.webp\""));
  assert.ok(!upgrades.includes("/el10/8k/savings-plans-original-v1.webp"));
  assert.ok(!upgrades.includes("/el10/8k/compute-optimizer-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/trusted-advisor-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/budgets-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/cost-explorer-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/billing-conductor-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/aws-cost-and-usage-reports-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/aws-cost-anomaly-detection-typography-v2.webp"));
  assert.ok(!upgrades.includes("/el10/8k/savings-plans-typography-v2.webp"));
});


test('Management and Governance first five native vector assets replace older versions', () => {
  for (const name of ["aws-config","systems-manager","audit-manager","organizations","control-tower"]) {
    assert.ok(upgrades.includes(`"/el10/${name}.webp": "/el10/8k/${name}-vector-v3.webp"`));
    assert.ok(!upgrades.includes(`/el10/8k/${name}-original-v1.webp`));
    assert.ok(!upgrades.includes(`/el10/8k/${name}-original-v2.webp`));
  }
});


test('Management and Governance second five native vector assets replace older versions', () => {
  for (const name of ["cloudformation","cloudformation-stacksets","cloudtrail","service-catalog","eventbridge-final"]) {
    assert.ok(upgrades.includes(`"/el10/${name}.webp": "/el10/8k/${name}-vector-v3.webp"`));
    assert.ok(!upgrades.includes(`/el10/8k/${name}-original-v1.webp`));
  }
});
