import test from 'node:test';
import assert from 'node:assert';
import { getTranslation, translations } from '../frontend/src/i18n/translations.ts';
import { lessons } from '../frontend/src/data/lessons.ts';

test('english and tamil dictionaries have exact key parity', () => {
  const enKeys = Object.keys(translations.en).sort();
  const taKeys = Object.keys(translations.ta).sort();
  assert.deepEqual(taKeys, enKeys);
});

test('getTranslation returns tamil strings when ta is selected', () => {
  assert.equal(getTranslation('en', 'navDashboard'), 'Dashboard');
  assert.equal(getTranslation('ta', 'navDashboard'), 'முகப்புப் பலகை');
  assert.equal(getTranslation('ta', 'langTamil'), 'தமிழ்');
});

test('all 5 learning pathways have at least 3 meaningful quiz questions', () => {
  assert.ok(lessons.length >= 6);
  for (const lesson of lessons) {
    assert.ok(
      lesson.quiz.length >= 3,
      `Lesson ${lesson.id} has only ${lesson.quiz.length} quiz questions`,
    );
    assert.ok(lesson.objectives.length >= 2, `Lesson ${lesson.id} needs >= 2 objectives`);
  }
});
