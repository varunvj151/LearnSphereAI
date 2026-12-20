import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { getVisualByRouteId, visualExperiences } from '../frontend/src/data/visualRegistry.ts';

test('visual registry covers all 5 pathways with unique IDs and routes', () => {
  const ids = new Set(visualExperiences.map((v) => v.id));
  const routes = new Set(visualExperiences.map((v) => v.route));
  assert.equal(ids.size, visualExperiences.length);
  assert.equal(routes.size, visualExperiences.length);
  const paths = new Set(visualExperiences.map((v) => v.pathway));
  for (const p of ['children', 'school', 'college', 'adults', 'lifelong']) {
    assert.ok(paths.has(p as typeof visualExperiences[number]['pathway']), `Missing pathway ${p}`);
  }
});

test('AR-supported visuals actually have local GLB and marker files on disk', () => {
  const arItems = visualExperiences.filter((v) => v.arSupported);
  assert.ok(arItems.length >= 2);
  for (const item of arItems) {
    assert.ok(item.modelAsset && fs.existsSync(`frontend/public${item.modelAsset}`));
    assert.ok(item.arMarkerAsset && fs.existsSync(`frontend/public${item.arMarkerAsset}`));
  }
});

test('getVisualByRouteId resolves every /lab/:labId entry', () => {
  for (const id of ['solar-system', 'geometry', 'algorithms', 'finance', 'photosynthesis', 'memory']) {
    assert.ok(getVisualByRouteId(id), `Missing visual route for /lab/${id}`);
  }
  assert.equal(getVisualByRouteId('nonexistent'), undefined);
});
