// Откат русификатора Kimi Code: возвращает оригинальные файлы из backup/.
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const resources = path.join(process.env.LOCALAPPDATA, 'Programs', 'Kimi Code', 'resources');
const backupDir = path.join(root, 'backup');
const manifest = JSON.parse(fs.readFileSync(path.join(backupDir, 'manifest.json'), 'utf8'));

const files = [
  [manifest.segName, path.join(resources, 'desktop-dist', 'assets', manifest.segName)],
  [manifest.mainFile, path.join(resources, 'desktop-dist', 'assets', manifest.mainFile)],
  ['index.html', path.join(resources, 'desktop-dist', 'index.html')],
];
for (const [name, destination] of files) {
  fs.copyFileSync(path.join(backupDir, name), destination);
  console.log('Восстановлен:', destination);
}
console.log('\nОригинальные файлы Kimi Code восстановлены.');
