const fs = require('node:fs');
const path = require('node:path');

const SHOT_CARD = path.join(__dirname, '../templates/SHOT-CARD.md');

function createShotWorkspace(destination) {
  if (typeof destination !== 'string' || !destination.trim()) {
    throw new Error('新しい作業フォルダのパスを1つ指定してください。');
  }
  const root = path.resolve(destination);
  const card = fs.readFileSync(SHOT_CARD);
  // No recursive mkdir: never reuse an existing directory (including a symlink).
  fs.mkdirSync(root, { mode: 0o700 });
  fs.writeFileSync(path.join(root, '.gitignore'), '*\n', { flag: 'wx' });
  for (const dir of ['assets', 'reference', 'output']) fs.mkdirSync(path.join(root, dir));
  fs.writeFileSync(path.join(root, 'SHOT-CARD.md'), card, { flag: 'wx' });
  return root;
}

if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw new Error('使い方: node scripts/new-shot-workspace.cjs <新しい作業フォルダ>');
    console.log(createShotWorkspace(process.argv[2]));
  } catch (error) {
    console.error(error.code === 'EEXIST' ? '既存フォルダは変更しません。新しいパスを指定してください。' : error.message);
    process.exitCode = 1;
  }
}

module.exports = { createShotWorkspace };
