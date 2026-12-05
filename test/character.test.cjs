'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { inspect } = require('../scripts/check-character.cjs');
const root = path.resolve(__dirname, '..');
const pending = { schema: 1, character: 'birdman-a', status: 'awaiting-master', master: null };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ0YAAAAASUVORK5CYII=', 'base64');
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-character-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const filePath = 'production/assets/birdman-a.png';
  fs.mkdirSync(path.join(dir, 'production/assets'), { recursive: true });
  const file = path.join(dir, filePath);
  fs.writeFileSync(file, png);
  const config = { ...pending, status: 'verified', master: { path: filePath, sha256: createHash('sha256').update(png).digest('hex') } };
  return { config, dir, file };
}
test('real CLI requires explicit mode and follows checked-in registry', () => {
  const run = (...args) => spawnSync(process.execPath, ['scripts/check-character.cjs', ...args], { cwd: root, encoding: 'utf8' });
  assert.equal(run().status, 1);
  assert.equal(run('--release', '--preview').status, 1);
  assert.match(run('--preview').stdout, /^PREVIEW ONLY:/);
  const current = JSON.parse(fs.readFileSync(path.join(root, 'production/character.json')));
  const result = run('--release');
  if (current.status === 'awaiting-master') {
    assert.equal(result.status, 1);
    assert.match(result.stderr, /BLOCKED: approved Birdman A master/);
  } else {
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^SOURCE OK:/);
  }
});
test('pending release cannot claim the unknown master', () => {
  assert.throws(() => inspect(pending, root, 'release'), /BLOCKED/);
  assert.throws(() => inspect({ ...pending, master: {} }, root, 'preview'), /Unverified/);
});
test('another bird cannot be registered as Birdman A', () => {
  assert.throws(() => inspect({ ...pending, character: 'new-concept-v2' }, root, 'release'), /Birdman A/);
});
test('verified fixture passes the file gate, not publishing approval', t => {
  const { config, dir } = fixture(t);
  assert.match(inspect(config, dir, 'release'), /SOURCE OK: verify the actual rendered/);
});
test('changed or missing bytes fail closed', t => {
  const { config, dir, file } = fixture(t);
  fs.appendFileSync(file, Buffer.from([1]));
  assert.throws(() => inspect(config, dir, 'release'), /SHA-256 mismatch/);
  fs.unlinkSync(file);
  assert.throws(() => inspect(config, dir, 'release'), /ENOENT/);
});
test('non-PNG and arbitrary paths cannot serve as the master', t => {
  const { config, dir, file } = fixture(t);
  const junk = Buffer.alloc(64);
  fs.writeFileSync(file, junk);
  config.master.sha256 = createHash('sha256').update(junk).digest('hex');
  assert.throws(() => inspect(config, dir, 'release'), /not a PNG/);
  config.master.path = '../unrelated.png';
  assert.throws(() => inspect(config, dir, 'release'), /fixed master path/);
});
