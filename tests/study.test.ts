import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Q } from '../src/data/catalog';
import { studyLessons } from '../src/data/studyLessons';

test('56 aulas cobrem todas as 175 questões sem duplicar índices',()=>{
  assert.deepEqual(Object.keys(studyLessons).sort(),Object.keys(Q).sort());
  let count=0,total=0;
  for(const [tech,levels] of Object.entries(Q)){
    assert.equal(studyLessons[tech].length,levels.length);
    for(const [level,questions] of levels.entries()){
      const lessons=studyLessons[tech][level];
      assert.equal(lessons.length,4);
      count+=lessons.length;
      const indexes=lessons.flatMap(lesson=>lesson.exercises).sort((a,b)=>a-b);
      assert.deepEqual(indexes,questions.map((_,index)=>index),tech+':'+level);
      total+=indexes.length;
    }
  }
  assert.equal(count,56);
  assert.equal(total,175);
});
test('todas as aulas têm teoria, exemplo, etapas, analogia, erro comum e aplicação',()=>{
  for(const lesson of Object.values(studyLessons).flat(2)){
    assert(lesson.title.trim().length>0);
    assert(lesson.goal.trim().length>0);
    assert(lesson.theory.length>100);
    assert(lesson.analogy.length>20);
    assert(lesson.code.includes('\n'));
    assert(lesson.steps.length>=3);
    assert(lesson.mistake.length>20);
    assert(lesson.application.length>20);
    assert(lesson.exercises.length>0);
  }
});
