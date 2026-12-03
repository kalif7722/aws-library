import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read = name => JSON.parse(readFileSync(new URL(
  "../app/courses/aws-cloudops-engineer-associate/"+name, import.meta.url), "utf8"));
const release=read("video-release-index.json"), matches=read("video-lesson-index.json");
const curriculum=new Map(read("visual-course.json").modules.map(m=>[m.id,new Set(m.lessons.map(l=>l.id))]));

test("CloudOps video navigation references only published course modules",()=>{
  for(const [module,parts] of Object.entries(release)){
    assert.ok(curriculum.has(module));
    for(const [part,[videoBytes,captionBytes,captionHash]] of Object.entries(parts)){
      assert.match(part,/^\d{2}$/);
      assert.ok(videoBytes>0&&captionBytes>0);
      assert.match(captionHash,/^[a-f0-9]{64}$/);
    }
  }
});
test("Verified CloudOps lesson links never target missing parts or other modules",()=>{
  for(const [module,parts] of Object.entries(matches)){
    assert.ok(release[module]);
    for(const [part,{title,lessonIds}] of Object.entries(parts)){
      assert.ok(release[module][part],`Unreleased video ${module}/${part}`);
      assert.ok(title.trim()&&Array.isArray(lessonIds));
      assert.equal(new Set(lessonIds).size,lessonIds.length);
      for(const id of lessonIds)assert.ok(curriculum.get(module).has(id),id);
    }
  }
});

test("Video module grid does not reuse the class hidden by the shared course shell",()=>{
  const view=readFileSync(new URL("../app/courses/aws-cloudops-engineer-associate/CloudOpsVideoLibrary.tsx",import.meta.url),"utf8");
  const style=readFileSync(new URL("../app/courses/aws-cloudops-engineer-associate/cloudops-visual.css",import.meta.url),"utf8");
  assert.match(view, /className="cloudops-video-modules" aria-label="CloudOps video modules"/);
  assert.match(style, /\.cloudops-video-modules\{display:grid/);
});
