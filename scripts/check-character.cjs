'use strict';
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');
const repo = path.resolve(__dirname, '..');
const registry = path.join(repo, 'production', 'character.json');
const signature = Buffer.from('89504e470d0a1a0a', 'hex');

function inspect(config, root, kind) {
  if (kind !== 'preview' && kind !== 'release') throw new Error('Explicit --preview or --release is required.');
  if (!config || config.schema !== 1 || config.character !== 'birdman-a') {
    throw new Error('Expected the Birdman A character registry (schema 1).');
  }
  if (config.status === 'awaiting-master') {
    if (config.master !== null) throw new Error('Unverified master must not be registered.');
    if (kind === 'release') throw new Error('BLOCKED: approved Birdman A master not registered.');
    return 'PREVIEW ONLY: temporary artwork is not the official Birdman A.';
  }
  const m = config.master;
  if (config.status !== 'verified' || !m || !/^[0-9a-f]{64}$/.test(m.sha256) || m.path !== 'production/assets/birdman-a.png') {
    throw new Error('Expected a fixed master path and SHA-256 for a verified registry.');
  }
  const dir = fs.realpathSync(root);
  const file = path.join(dir, m.path);
  // Keep the file and its parents inside the intended workspace.
  for (const p of ['production', 'production/assets', m.path]) {
    if (fs.lstatSync(path.join(dir, p)).isSymbolicLink()) throw new Error('Asset path must not use links.');
  }
  if (path.relative(dir, fs.realpathSync(file)).split(path.sep).join('/') !== m.path) {
    throw new Error('Master file must resolve inside production assets.');
  }
  const stat = fs.statSync(file);
  if (!stat.isFile() || stat.size < 33 || stat.size > 16 * 1024 * 1024) throw new Error('Invalid master file size or type.');
  const bytes = fs.readFileSync(file);
  if (!bytes.subarray(0, 8).equals(signature) || bytes.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('Master is not a PNG file.');
  }
  if (createHash('sha256').update(bytes).digest('hex') !== m.sha256) throw new Error('Master SHA-256 mismatch.');
  return kind === 'release'
    ? 'SOURCE OK: verify the actual rendered character, output and publication scope before publishing.'
    : 'PREVIEW ONLY: Birdman A master bytes match the registry.';
}
if (require.main === module) {
  try {
    const [arg, ...rest] = process.argv.slice(2);
    if (rest.length || !['--preview', '--release'].includes(arg)) throw new Error('Usage: node scripts/check-character.cjs --preview|--release');
    console.log(inspect(JSON.parse(fs.readFileSync(registry, 'utf8')), repo, arg.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
module.exports = { inspect };
