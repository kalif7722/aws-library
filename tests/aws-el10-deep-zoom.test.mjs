import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const page = read('app/services/page.tsx');
const viewer = read('app/services/AwsDeepZoomVisual.tsx');
const manifest = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));

test('Management and Governance is the first AWS deep-zoom rollout', () => {
  assert.match(page, /const branches = \[\s*\{ title: "Management & Governance"/);
  assert.match(page, /\.branches\.includes\(branches\[0\]\.title\)/);
  assert.match(page, /<AwsDeepZoomVisual source=\{assetUrl\(service\.file\)\} fallbackSource=\{service\.file\}/);
  assert.match(manifest.dependencies.openseadragon, /^6\.1\.1$/);
  assert.equal(lock.packages['node_modules/openseadragon'].version, '6.1.1');
});

test('Deep zoom retains the native resolution and original image fallback', () => {
  assert.match(viewer, /maxZoomPixelRatio: 1/);
  assert.match(viewer, /getContentSize\(\)/);
  assert.match(viewer, /showNavigator: true/);
  assert.match(viewer, /buildPyramid: false/);
  assert.match(viewer, /viewer\?\.destroy\(\)/);
  assert.match(viewer, /openImage\(fallbackSource\)/);
  assert.match(viewer, /if \(tileSource\) viewer\.open\(\{tileSource\}\)/);
});
