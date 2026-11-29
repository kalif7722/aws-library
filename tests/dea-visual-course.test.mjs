import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { webpDimensions } from "../scripts/validate-aif-exam-assets.mjs";

const read = path => readFileSync(new URL(path, import.meta.url));
const course = JSON.parse(read("../app/courses/aws-data-engineer-associate/visual-course.json"));
const sizes = [8,33,55,41,30,16,40,20,25,33,35,27,57,43,24,45,15];

test("DEA has all 547 stable lessons, in the intended order across 17 modules", () => {
  assert.deepEqual(course.modules.map(m=>m.id),sizes.map((_,i)=>String(i).padStart(2,"0")));
  assert.deepEqual(course.modules.map(m=>m.lessons.length), sizes);
  const ids = new Set();
  for (const m of course.modules) m.lessons.forEach((l,index)=>{
    assert.equal(l.number,index+1);
    assert.equal(l.id,`dea-${m.id}-${String(l.number).padStart(3,"0")}`);
    assert.ok(l.title.trim().length>3,l.id);
    assert.ok(!ids.has(l.id),l.id);
    ids.add(l.id);
  });
  assert.equal(ids.size,547);
});

test("385 new slides match their exact release hashes; 162 reuse destinations are pinned", () => {
  const seen = new Set();
  let originals = 0, reuse = 0;
  for (const m of course.modules) for (const l of m.lessons) {
    assert.match(l.sha256,/^[a-f0-9]{64}$/);
    if (l.origin==="original") {
      originals++;
      assert.equal(l.src,`/course-visuals/dea-c01/module-${m.id}/slide-${String(l.number).padStart(2,"0")}-${l.sha256.slice(0,10)}.webp`);
      const bytes=read("../public"+l.src);
      assert.equal(createHash("sha256").update(bytes).digest("hex"),l.sha256,l.id);
      assert.deepEqual(webpDimensions(bytes),[2048,1152],l.id);
      assert.ok(!seen.has(l.src),l.id);
      seen.add(l.src);
    } else {
      assert.equal(l.origin,"reuse");
      assert.match(l.src,/^(\/course-visuals\/|https:\/\/pub-a5e11688cacf4195a0d3c6afe384eb56\.r2\.dev\/)/);
      reuse++;
    }
  }
  assert.deepEqual([originals,reuse],[385,162]);
});

test("DEA uses the same module navigation and its own study progress",()=>{
  const paths=read("../app/courses/learning-paths.ts").toString();
  const gallery=read("../app/courses/aws-data-engineer-associate/DataEngineerGallery.tsx").toString();
  const modulePage=read("../app/courses/aws-data-engineer-associate/visual/[moduleId]/page.tsx").toString();
  assert.match(paths,/"aws-data-engineer-associate":\{key:"dea"/);
  assert.match(gallery,/useStudyProgress\("dea"/);
  assert.match(gallery,/id="visual-lessons"/);
  assert.match(modulePage,/if \(!m\) notFound\(\)/);
});
