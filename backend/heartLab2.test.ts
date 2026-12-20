import test from 'node:test';
import assert from 'node:assert';
import {
  bloodFlowOrderItems,
  clinicalScenarios,
  depthExplanations,
  functionMatchItems,
  guidedHeartLessons,
  structureComparisons,
} from '../frontend/src/data/heartLab2.ts';
import { heartComponents } from '../frontend/src/data/heartAnatomy.ts';

test('every heart component has simple and advanced explanations', () => {
  for (const comp of heartComponents) {
    const depth = depthExplanations[comp.id];
    assert.ok(depth, `Missing depth explanation for ${comp.id}`);
    assert.ok(depth.simple.length > 20);
    assert.ok(depth.advanced.length > 20);
  }
});

test('guided heart learning contains 10 progressive lessons with checks', () => {
  assert.equal(guidedHeartLessons.length, 10);
  guidedHeartLessons.forEach((l, idx) => {
    assert.equal(l.order, idx + 1);
    assert.ok(l.checkQuestion.options.length >= 3);
    assert.ok(
      l.checkQuestion.answerIndex >= 0 &&
        l.checkQuestion.answerIndex < l.checkQuestion.options.length,
    );
  });
});

test('structure comparisons cover key anatomical contrasts', () => {
  assert.equal(structureComparisons.length, 5);
  for (const cmp of structureComparisons) {
    assert.ok(cmp.rows.length >= 3);
  }
});

test('clinical scenarios contain 5 valid educational cases', () => {
  assert.equal(clinicalScenarios.length, 5);
  for (const cs of clinicalScenarios) {
    assert.ok(cs.options.length >= 3);
    assert.ok(cs.answerIndex >= 0 && cs.answerIndex < cs.options.length);
  }
});

test('blood-flow ordering and function matching challenges are well-formed', () => {
  assert.equal(bloodFlowOrderItems.length, 6);
  const orders = bloodFlowOrderItems.map((i) => i.correctOrder).sort((a, b) => a - b);
  assert.deepEqual(orders, [1, 2, 3, 4, 5, 6]);
  assert.equal(functionMatchItems.length, 5);
  const uniqueFns = new Set(functionMatchItems.map((i) => i.correctFunction));
  assert.equal(uniqueFns.size, 5);
});
