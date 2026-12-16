const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createShotWorkspace } = require('../scripts/new-shot-workspace.cjs');

function fixture(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-workspace-test-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  return temp;
}

test('creates three empty folders and a shot card, including for a Unicode path', (t) => {
  const target = path.join(fixture(t), '散歩 ショット');
  assert.equal(createShotWorkspace(target), target);
  for (const name of ['assets', 'reference', 'output']) {
    assert.deepEqual(fs.readdirSync(path.join(target, name)), []);
  }
  assert.match(fs.readFileSync(path.join(target, 'SHOT-CARD.md'), 'utf8'), /合格条件/);
  assert.equal(fs.readFileSync(path.join(target, '.gitignore'), 'utf8'), '*\n');
});

test('never mutates an existing folder even if it has valuable assets', (t) => {
  const target = fixture(t);
  fs.writeFileSync(path.join(target, 'original.txt'), 'keep');
  assert.throws(() => createShotWorkspace(target), { code: 'EEXIST' });
  assert.deepEqual(fs.readdirSync(target), ['original.txt']);
  assert.equal(fs.readFileSync(path.join(target, 'original.txt'), 'utf8'), 'keep');
});

test('does not create missing parent directories', (t) => {
  const root = fixture(t);
  assert.throws(() => createShotWorkspace(path.join(root, 'no-parent', 'shot')), { code: 'ENOENT' });
  assert.deepEqual(fs.readdirSync(root), []);
});

test('CLI rejects ambiguous paths and leaves both untouched', (t) => {
  const root = fixture(t);
  const result = spawnSync(process.execPath, [require.resolve('../scripts/new-shot-workspace.cjs'), path.join(root, 'a'), path.join(root, 'b')]);
  assert.equal(result.status, 1);
  assert.deepEqual(fs.readdirSync(root), []);
});
