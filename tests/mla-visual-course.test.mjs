import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const read = p => readFileSync(new URL(p, import.meta.url), "utf8");
const base = "../app/courses/aws-machine-learning-engineer-associate";

test("MLA has a 24-module roadmap and exactly 313 unique, ordered, approved lesson mappings", () => {
  const course = JSON.parse(read(base + "/visual-course.json"));
  assert.equal(course.exam, "MLA-C02");
  assert.deepEqual(course.modules.map(m => m.id), Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")));
  const totals = Object.fromEntries(course.modules.filter(m => m.lessons.length).map(m => [m.id, m.lessons.length]));
  assert.deepEqual(totals, { "00": 3, "04": 39, "05": 55, "06": 29, "07": 118, "08": 56, "09": 13 });
  const lessons = course.modules.flatMap(m => m.lessons);
  assert.equal(lessons.length, 313);
  assert.equal(new Set(lessons.map(l => l.id)).size, 313);
  assert.equal(new Set(lessons.map(l => l.src)).size, 313);
  assert.equal(course.modules[4].lessons[0].number, 22);
  for (const m of course.modules) {
    let previous = 0;
    for (const l of m.lessons) {
      assert.ok(l.number > previous);
      assert.equal(l.id, `mla-c02-m${m.id}-l${String(l.number).padStart(3, "0")}`);
      assert.match(l.src, new RegExp(`^/course-visuals/mla-c02/module-${m.id}/[^/]+\\.webp$`));
      assert.match(l.sha256, /^[a-f0-9]{64}$/);
      assert.deepEqual([l.width,l.height], [2048,1152]);
      previous=l.number;
    }
    assert.ok(m.planned >= m.lessons.length);
  }
});
test("MLA uses the shared course shell and viewer without opening empty modules", () => {
  assert.match(read("../app/courses/learning-paths.ts"), /"aws-machine-learning-engineer-associate":\{key:"mla-c02",moduleIndex:true/);
  assert.match(read(base + "/study-map.ts"), /filter\(module => module.lessons.length > 0\)/);
  const p=read(base + "/visual/[moduleId]/page.tsx");
  assert.match(p,/if \(!module\) notFound\(\)/);
  assert.match(p,/Az305Gallery courseKey="mla-c02"[^\n]*showSourceNumbers/);
  assert.match(read("../app/courses/azure-az-305/Az305Gallery.tsx"), /showSourceNumbers=false/);
});
