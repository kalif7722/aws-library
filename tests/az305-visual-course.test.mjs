import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { webpDimensions } from "../scripts/validate-aif-exam-assets.mjs";

const root = new URL("../", import.meta.url);
const curriculum = JSON.parse(readFileSync(new URL("app/courses/azure-az-305/visual-course.json", root), "utf8"));
test("AZ-305 lesson assets stay in order, match their URL fingerprint, and decode from the public paths", () => {
  const ids = new Set(), urls = new Set(), modules = new Set();
  assert.ok(curriculum.modules.length > 0);
  for (const module of curriculum.modules) {
    assert.match(module.id, /^\d{2}$/);
    assert.ok(!modules.has(module.id));
    modules.add(module.id);
    assert.ok(module.lessons.length <= module.planned);
    for (const [i, lesson] of module.lessons.entries()) {
      assert.equal(lesson.number, i + 1);
      assert.equal(lesson.id, "az305-" + module.id + "-" + String(i + 1).padStart(2, "0"));
      assert.ok(lesson.title.trim() && !ids.has(lesson.id) && !urls.has(lesson.src));
      ids.add(lesson.id);
      urls.add(lesson.src);
      const prefix = "/course-visuals/az-305/module-" + module.id + "/slide-" + String(i + 1).padStart(2, "0") + "-";
      assert.ok(lesson.src.startsWith(prefix));
      const bytes = readFileSync(new URL("public" + lesson.src, root));
      const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 10);
      assert.equal(lesson.src, prefix + hash + ".webp");
      assert.deepEqual(webpDimensions(bytes), [lesson.width, lesson.height]);
    }
  }
  assert.ok(ids.size > 0);
});
