import { test } from 'node:test';
import assert from 'node:assert/strict';
import { callCli, catalog } from '../lib/cli-client.js';

test('real CLI offline query returns clinic data', async () => {
  assert.ok(process.env.LUOTOPIA_TEST_CLI, 'set LUOTOPIA_TEST_CLI to a compiled binary');
  const data = await callCli(process.env.LUOTOPIA_TEST_CLI, 'clinic_hours', {});
  assert.equal(data.clinics.length, 4);
  assert.equal(data.clinics[0].campus, '文理学部');
});

test('catalog includes public coordinate tools without widening writes', () => {
  assert.deepEqual(catalog.map(tool => tool.name), ['clinic_hours', 'campus_unread', 'dining_search', 'weather', 'pollen', 'campus_map_search', 'notification_list', 'notification_unread']);
  assert.equal(catalog.some(tool => tool.name.includes('send')), false);
});

test('unknown write is rejected before process dispatch', async () => {
  await assert.rejects(callCli('not-an-executable', 'email_send', {}), { code: 'tool_not_allowed' });
});

test('unknown argument cannot inject confirmation', async () => {
  await assert.rejects(callCli('not-an-executable', 'dining_search', {query:'food',yes:true}), {code:'invalid_arguments'});
});

test('aborted invocation never dispatches', async () => {
  const controller = new AbortController();
  const reason = new Error('cancelled');
  controller.abort(reason);
  await assert.rejects(callCli('not-an-executable', 'clinic_hours', {}, {signal:controller.signal}), reason);
});
