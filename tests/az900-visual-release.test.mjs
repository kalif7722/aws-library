import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const at = path => new URL(`../${path}`, import.meta.url);
const json = path => JSON.parse(readFileSync(at(path), "utf8"));
const curriculum = json("app/courses/azure-az-900/visual-course.json");
const digests = json("app/courses/azure-az-900/asset-sha256.json");
const counts = [17,49,54,23,39,27,28,21,25,15,77,27,28,33,41,12,44,8];

test("all 18 AZ-900 modules contain exactly their reviewed, ordered lessons", () => {
  assert.deepEqual(curriculum.modules.map(m => m.lessons.length), counts);
  const lessons = curriculum.modules.flatMap(m => m.lessons);
  assert.equal(lessons.length, 568);
  assert.equal(new Set(lessons.map(l => l.id)).size, 568);
  assert.equal(new Set(lessons.map(l => l.src)).size, 568);
  for (const [index, m] of curriculum.modules.entries()) {
    assert.equal(m.id, String(index).padStart(2, "0"));
    for (const [j, l] of m.lessons.entries()) {
      assert.equal(l.number, j + 1);
      assert.ok(l.title.trim(), l.id);
      assert.ok(l.src.startsWith(`/course-visuals/az-900/module-${m.id}/`), l.id);
      assert.equal(l.width, 2048, l.id);
      assert.equal(l.height, 1152, l.id);
    }
  }
});

test("published assets are exact WebPs, including unchanged intro and corrected examples", () => {
  assert.equal(Object.keys(digests).length, 568);
  for (const l of curriculum.modules.flatMap(m => m.lessons)) {
    const bytes = readFileSync(at("public" + l.src));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    const sha = createHash("sha256").update(bytes).digest("hex");
    assert.equal(sha, digests[l.src], l.id);
  }
  const intro = curriculum.modules[0].lessons[0];
  assert.equal(intro.id, "az900-00-01");
  assert.equal(digests[intro.src], "b938fccccbf631c4bf6c4c6e874b8900ebe64db742b2b1f2920848d718e83fa7");
  assert.equal(digests[curriculum.modules[2].lessons[53].src], "a522cd859d2f449a8922f551a9a834ed3bf18e9e3f3efeb8f6f46008c0db6dba");
  assert.deepEqual([35,37,38].map(i => digests[curriculum.modules[4].lessons[i].src]), [
    "6d3e40a91e93624ed9239172f837419752e9fe41c1313231d8269721084b8d96",
    "25a7af811156f52aafce038bfeb111dd68cf922bd2eef1e42dc958b3036afaf0",
    "7bb7f1d3cc543b8db001ce412dc36789802e73abfdef6387ff8f7dc7808f028d",
  ]);
});
