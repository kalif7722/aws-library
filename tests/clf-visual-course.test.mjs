import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync, existsSync} from 'node:fs';
import clf from '../app/courses/aws-cloud-practitioner/visual-course.json' with {type:'json'};
import {resolveFoundationVisual} from '../app/courses/aws-cloud-practitioner/reuse-assets.mjs';
const root = new URL('../',import.meta.url);
const all = clf.modules.flatMap(m=>m.lessons);
test('course has ordered, stable placements and verified local assets',()=>{
  assert.deepEqual(clf.modules.map(m=>m.id),Array.from({length:18},(_,i)=>String(i).padStart(2,'0')));
  assert.equal(all.length,445);
  assert.equal(new Set(all.map(l=>l.id)).size,445);
  assert.equal(new Set(all.flatMap(l=>l.sourcePages)).size,481);
  for (const m of clf.modules) assert.deepEqual(m.lessons.map(l=>l.number), m.lessons.map((_,i)=>i+1));
  const original=all.filter(l=>l.origin==='original');
  assert.equal(original.length,441);
  for (const a of original) {
    assert.match(a.src,/^\/course-visuals\/clf-c02\/module-\d{2}\/slide-\d{2}-[a-f0-9]{10}\.webp$/);
    assert.match(a.sha256,/^[a-f0-9]{64}$/);
    assert.equal(existsSync(new URL('public'+a.src,root)),true,a.src);
  }
});
test('original course lesson, not ordinal or a copied URL, controls reused images',()=>{
  const reuse=all.filter(l=>l.origin==='reuse');
  assert.equal(reuse.length,4);
  for(const l of reuse){
    const {course,module,lessonId}=l.source;
    const newPath=`/course-visuals/${course}/module-${module}/reviewed-v2.webp`;
    const donor={id:lessonId,src:newPath,width:2048,height:1152};
    const fixture={[course]:[{id:module,lessons:[{...donor,id:'unrelated'},donor]}]};
    assert.equal(resolveFoundationVisual(l,fixture).src,newPath);
    assert.equal(resolveFoundationVisual(l,{}).src,l.src);
    assert.equal(resolveFoundationVisual(l,{[course]:[{id:module,lessons:[donor,donor]}]}).src,l.src);
    assert.equal(resolveFoundationVisual(l,{[course]:[{id:module,lessons:[{...donor,src:'https://not-a-source.invalid/wrong.webp'}]}]}).src,l.src);
  }
});
test('unified navigation uses the same id and includes the module viewer',()=>{
  const read=p=>readFileSync(new URL(p,root),'utf8');
  assert.match(read('app/courses/learning-paths.ts'), /"aws-cloud-practitioner":\{key:"clf"/);
  assert.match(read('app/courses/aws-cloud-practitioner/CloudPractitionerGallery.tsx'),/useStudyProgress\("clf"/);
  assert.match(read('app/courses/aws-cloud-practitioner/visual/[moduleId]/page.tsx'),/resolveFoundationVisual\(art\)/);
});
