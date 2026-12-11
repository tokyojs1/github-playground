import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('../check-pack.mjs', import.meta.url));

function run(...args) {
  const result = spawnSync(process.execPath, [checker, ...args], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

function preview(t, content) {
  const dir = mkdtempSync(join(tmpdir(), 'check-pack-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'preview.json');
  writeFileSync(file, content);
  return file;
}

test('succeeds when every required file ships', t => {
  const file = preview(t, '[{"files":[{"path":"README.md"},{"path":"dist/index.js"}]}]');
  const result = run(file, 'README.md', 'dist/index.js');

  assert.equal(result.status, 0);
  assert.match(result.stdout, /All required files/);
});

test('reports each missing file once and treats paths as exact matches', t => {
  const file = preview(t, '[{"files":[{"path":"dist/index.js.map"}]}]');
  const result = run(file, 'dist/index.js', 'dist/index.d.ts', 'dist/index.js');

  assert.equal(result.status, 1);
  assert.deepEqual(result.stderr.trim().split('\n'), [
    'Missing from package: dist/index.js',
    'Missing from package: dist/index.d.ts',
  ]);
});

test('rejects invalid JSON and previews for multiple packages', t => {
  const invalid = run(preview(t, '{'), 'README.md');
  const multiple = run(preview(t, '[{"files":[]},{"files":[]}]'), 'README.md');

  assert.equal(invalid.status, 2);
  assert.match(invalid.stderr, /invalid JSON/);
  assert.equal(multiple.status, 2);
  assert.match(multiple.stderr, /one package/);
});

test('reports usage when no required paths are supplied', () => {
  const result = run('preview.json');

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
});
