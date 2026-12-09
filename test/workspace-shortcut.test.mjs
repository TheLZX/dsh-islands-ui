import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('the workspace chord takeover is on by default', async () => {
  const source = await read('src/client.template.js');

  assert.match(source, /const WORKSPACE_SHORTCUT_KEY = 'dsh-islands-ui:workspace-shortcut';/u);
  const reader = source.slice(
    source.indexOf('function readWorkspaceShortcut()'),
    source.indexOf('function subscribeWorkspaceShortcut'),
  );
  // A profile that predates the switch keeps the historical behaviour: only an
  // explicit '0' hands the chord back to the host.
  assert.match(reader, /stored === null \? true : stored === '1'/u);
});

test('the fixed input listener stays inert while the switch is off', async () => {
  const source = await read('src/client.template.js');
  const listener = source.slice(
    source.indexOf('scope.shortcuts.observeFixedInput((input) => {'),
    source.indexOf("'dsh-islands-ui: workspace collapse shortcut'"),
  );

  // The guard sits before the chord is consumed, so the host command still
  // runs; the frame observer converts that native collapse afterwards.
  assert.match(listener, /if \(!workspaceShortcut\) return;/u);
  assert.ok(
    listener.indexOf('if (!workspaceShortcut) return;') < listener.indexOf('input.consume();'),
    'the switch is checked before the chord is consumed',
  );
});

test('the settings page exposes the takeover switch in both locales', async () => {
  const source = await read('src/client.template.js');

  assert.match(source, /workspaceShortcut: '接管 ⌘B \/ Ctrl\+B'/u);
  assert.match(source, /workspaceShortcut: 'Take over ⌘B \/ Ctrl\+B'/u);
  const page = source.slice(source.indexOf('function IslandsSettingsPage()'));
  assert.match(page, /const workspaceShortcutOn = useWorkspaceShortcut\(\);/u);
  assert.match(page, /'aria-label': copy\.workspaceShortcut/u);
  assert.match(page, /onClick: \(\) => setWorkspaceShortcut\(!workspaceShortcutOn\)/u);
});