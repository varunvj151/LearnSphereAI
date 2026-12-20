import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import {
  arExperiences,
  findARExperienceByPayload,
  getARExperienceById,
} from '../frontend/src/ar/registry.ts';
import {
  estimateMarkerPose,
  isTrackingFresh,
  mapFramePointToViewport,
  smoothPose,
  TRACKING_LOSS_MS,
} from '../frontend/src/ar/pose.ts';

test('ar registry includes ready Human Heart and Planet Earth experiences', () => {
  const heart = getARExperienceById('ar-human-heart');
  const earth = getARExperienceById('ar-planet-earth');
  assert.ok(heart && heart.status === 'ready');
  assert.ok(earth && earth.status === 'ready');
  assert.equal(heart.modelAsset, '/models/human-heart.glb');
  assert.equal(earth.modelAsset, '/models/earth.glb');
});

test('findARExperienceByPayload resolves registered markers case-insensitively', () => {
  assert.equal(findARExperienceByPayload('learnsphere:human-heart')?.lessonId, 'human-heart');
  assert.equal(findARExperienceByPayload('  LEARNSPHERE:PLANET-EARTH  ')?.lessonId, 'planet-earth');
  assert.equal(findARExperienceByPayload('learnsphere:unknown'), undefined);
  assert.equal(findARExperienceByPayload('learnsphere:solar-system'), undefined);
});

test('printable marker SVGs exist on disk', () => {
  for (const exp of arExperiences.filter((e) => e.status === 'ready')) {
    const filePath = `frontend/public${exp.markerAsset}`;
    assert.ok(fs.existsSync(filePath), `Missing marker file: ${filePath}`);
    const content = fs.readFileSync(filePath, 'utf8');
    assert.match(content, /<svg/);
  }
});

test('mapFramePointToViewport accounts for object-cover cropping', () => {
  // Center stays at center regardless of aspect ratio
  const center = mapFramePointToViewport({ x: 240, y: 180 }, 480, 360, 400, 600);
  assert.ok(Math.abs(center.x - 200) < 0.01);
  assert.ok(Math.abs(center.y - 300) < 0.01);
});

test('estimateMarkerPose tracks centroid shift, apparent scale, and roll', () => {
  const centered = estimateMarkerPose(
    {
      topLeftCorner: { x: 190, y: 130 },
      topRightCorner: { x: 290, y: 130 },
      bottomRightCorner: { x: 290, y: 230 },
      bottomLeftCorner: { x: 190, y: 230 },
    },
    480,
    360,
    480,
    360,
    1000,
  );
  assert.ok(Math.abs(centered.ndcX) < 0.01);
  assert.ok(Math.abs(centered.ndcY) < 0.01);
  assert.ok(Math.abs(centered.rollRad) < 0.01);

  const biggerRight = estimateMarkerPose(
    {
      topLeftCorner: { x: 260, y: 80 },
      topRightCorner: { x: 420, y: 120 },
      bottomRightCorner: { x: 380, y: 280 },
      bottomLeftCorner: { x: 220, y: 240 },
    },
    480,
    360,
    480,
    360,
    1100,
  );
  assert.ok(biggerRight.ndcX > 0.25);
  assert.ok(biggerRight.relativeSize > centered.relativeSize);
  assert.ok(Math.abs(biggerRight.rollRad) > 0.1);
});

test('smoothPose interpolates smoothly between samples', () => {
  const a = estimateMarkerPose(
    {
      topLeftCorner: { x: 100, y: 100 },
      topRightCorner: { x: 200, y: 100 },
      bottomRightCorner: { x: 200, y: 200 },
      bottomLeftCorner: { x: 100, y: 200 },
    },
    480,
    360,
    480,
    360,
    1000,
  );
  const b = estimateMarkerPose(
    {
      topLeftCorner: { x: 250, y: 100 },
      topRightCorner: { x: 350, y: 100 },
      bottomRightCorner: { x: 350, y: 200 },
      bottomLeftCorner: { x: 250, y: 200 },
    },
    480,
    360,
    480,
    360,
    1100,
  );
  const s = smoothPose(a, b, 0.5);
  assert.ok(s.ndcX > a.ndcX && s.ndcX < b.ndcX);
});

test('isTrackingFresh detects tracking loss after timeout', () => {
  assert.equal(isTrackingFresh(null, 1000), false);
  assert.equal(isTrackingFresh(1000, 1000 + TRACKING_LOSS_MS - 10), true);
  assert.equal(isTrackingFresh(1000, 1000 + TRACKING_LOSS_MS + 10), false);
});
