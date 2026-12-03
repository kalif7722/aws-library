import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("app/courses/azure-az-104/visual-course.json", root)));
const modules = manifest.modules;
const labAnchors = {
  "az104-lab04-t2-edited-vnet-template": "az104-04-22",
  "az104-lab04-t3-outbound-internet-deny": "az104-05-10",
  "az104-lab09a-t3-external-git-staging": "az104-13-05",
  "az104-lab09a-t5-automatic-scaling": "az104-13-08",
};

test("AZ-104 course preserves 440 core positions and companion order", () => {
  assert.equal(manifest.course, "AZ-104");
  assert.deepEqual(modules.map(m => m.id), Array.from({ length: 18 }, (_, n) => String(n).padStart(2,"0")));
  const all = modules.flatMap(m => m.lessons);
  assert.equal(all.filter(l => l.kind === "core").length, 440);
  assert.equal(all.filter(l => l.kind === "lab").length, 4);
  assert.equal(all.filter(l => l.kind === "cover").length, 1);
  assert.equal(all[0].id, "az104-cover");
  assert.equal(new Set(all.map(l => l.id)).size, 445);
  assert.equal(new Set(all.map(l => l.src)).size, 445);
  for (const m of modules) {
    const core = m.lessons.filter(l => l.kind === "core");
    assert.deepEqual(core.map(l => l.number), Array.from({ length: core.length }, (_, n) => n + 1));
    for (const [i,l] of m.lessons.entries()) {
      assert.ok(l.title.trim().length > 5);
      assert.ok(l.src.startsWith(`/course-visuals/az-104/module-${m.id}/`));
      assert.deepEqual([l.width,l.height],[2048,1152]);
      if (l.kind === "lab") assert.equal(m.lessons[i-1].id, labAnchors[l.id]);
    }
  }
});

test("All tracked AZ-104 art has its expected published SHA-256", () => {
  const checks = JSON.parse(readFileSync(new URL("app/courses/azure-az-104/asset-sha256.json", root)));
  const all = modules.flatMap(m => m.lessons);
  assert.equal(Object.keys(checks).length, all.length);
  for (const l of all) {
    const bytes = readFileSync(new URL("public" + l.src, root));
    assert.equal(bytes.subarray(8,12).toString(), "WEBP", l.src);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), checks[l.id], l.src);
  }
});
