import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizePlan, markdownReport } from './drift-report.mjs';
import { validateRelease } from './release-config.mjs';
test('clean plan is distinguished from a failed verification', () => {
  assert.equal(summarizePlan({ resource_changes: [] }, 0).status, 'clean');
  assert.equal(summarizePlan(null, 1).status, 'inconclusive');
  assert.equal(summarizePlan(null, 0).status, 'inconclusive');
});
test('drift report includes names and actions but never attribute values or state', () => {
  const plan = { resource_changes: [{ mode: 'managed', address: 'azurerm_container_app.lab', change: { actions: ['update'], before: { password: 'SECRET_BEFORE', tags: { owner: 'PRIVATE_OWNER' } }, after: { password: 'SECRET_AFTER', tags: { owner: 'OTHER_PRIVATE_OWNER' } } } }] };
  const report = summarizePlan(plan, 2);
  const text = JSON.stringify(report) + markdownReport(report);
  assert.equal(report.status, 'drift');
  assert.match(text, /password/);
  assert.match(text, /azurerm_container_app.lab/);
  for (const secret of ['SECRET_BEFORE', 'SECRET_AFTER', 'PRIVATE_OWNER', 'OTHER_PRIVATE_OWNER']) assert.ok(!text.includes(secret));
});
test('output changes expose names only and inconsistent status fails closed', () => {
  const plan = { resource_changes: [], output_changes: { endpoint: { actions: ['update'], before: 'PRIVATE_BEFORE', after: 'PRIVATE_AFTER' } } };
  assert.equal(summarizePlan(plan, 0).status, 'inconclusive');
  assert.deepEqual(summarizePlan(plan, 2).outputs, ['endpoint']);
  assert.ok(!JSON.stringify(summarizePlan(plan, 2)).includes('PRIVATE_'));
});
test('release metadata cannot inject Terraform settings or mismatch image and revision', () => {
  const sha = 'a'.repeat(40);
  const valid = { image: 'registry.azurecr.io/devops-lab:' + sha, revision: sha, app_port: 3000 };
  assert.deepEqual(validateRelease(valid), valid);
  assert.throws(() => validateRelease({ ...valid, subscription_id: 'injected' }));
  assert.throws(() => validateRelease({ ...valid, revision: 'b'.repeat(40) }));
  assert.throws(() => validateRelease({ ...valid, app_port: 80 }));
});
