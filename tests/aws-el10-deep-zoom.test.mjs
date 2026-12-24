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
  assert.match(upgrades, /"\/el10\/aws-config\.webp": "\/el10\/8k\/aws-config-original-v1\.webp"/);
  assert.match(page, /fallbackSource=\{original\}/);
  assert.match(viewer, /maxZoomPixelRatio: 1/);
  assert.match(viewer, /getContentSize\(\)/);
  assert.match(viewer, /showNavigator: true/);
  assert.match(viewer, /buildPyramid: false/);
  assert.match(viewer, /viewer\?\.destroy\(\)/);
  assert.match(viewer, /openImage\(candidates\[candidateIndex\]\)/);
  assert.match(viewer, /if \(tileSource\) viewer\.open\(\{tileSource\}\)/);
});
