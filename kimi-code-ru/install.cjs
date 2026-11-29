// Установщик русского языка для Kimi Code (Windows).
// Запуск: install.cmd (или ELECTRON_RUN_AS_NODE=1 "Kimi Code.exe" install.cjs)
// Патчит установленные файлы приложения, оригиналы сохраняет в backup/ рядом со скриптом.
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const resources = path.join(process.env.LOCALAPPDATA, 'Programs', 'Kimi Code', 'resources');
const assets = path.join(resources, 'desktop-dist', 'assets');
const russian = JSON.parse(fs.readFileSync(path.join(root, 'ru.json'), 'utf8'));
const backupDir = path.join(root, 'backup');

function replaceOnce(source, search, replacement, label) {
  const index = source.indexOf(search);
  if (index < 0) throw new Error(`Не найдено: ${label}. Версия приложения может быть несовместима.`);
  if (source.indexOf(search, index + search.length) >= 0) throw new Error(`Неоднозначно: ${label}`);
  return source.slice(0, index) + replacement + source.slice(index + search.length);
}

// --- главный бандл: имя зависит от версии ---
const mainFile = fs.readdirSync(assets).find((f) => /^main-[\w-]+\.js$/.test(f));
if (!mainFile) throw new Error('Главный бандл main-*.js не найден');
const segName = 'SegmentedControl-CLyZnjyf.js';
const segPath = path.join(assets, segName);
const mainPath = path.join(assets, mainFile);
const htmlPath = path.join(resources, 'desktop-dist', 'index.html');

let dictionary = fs.readFileSync(segPath, 'utf8');
dictionary = replaceOnce(
  dictionary,
  'Je={en:re,zh:Xe},Ze="kimi-locale";',
  `RUSSIAN_MESSAGES=${JSON.stringify(russian)},Je={en:re,zh:Xe,ru:RUSSIAN_MESSAGES},Ze="kimi-locale";`,
  'словарь локалей',
);
const oldLocaleFunction = 'function et(){let e=null;try{e=globalThis.localStorage?.getItem(Ze)??null}catch{e=null}return e==="en"||e==="zh"?e:globalThis.navigator?.language?.toLowerCase().startsWith("zh")?"zh":"en"}';
const newLocaleFunction = 'function et(){let e=null,t=null;try{e=globalThis.localStorage?.getItem(Ze)??null,t=globalThis.localStorage?.getItem("kimi-ru-migrated-v1")}catch{e=null}if(e!=="zh"&&e!=="ru"&&t!=="1"){try{globalThis.localStorage?.setItem(Ze,"ru"),globalThis.localStorage?.setItem("kimi-ru-migrated-v1","1")}catch{}return"ru"}return e==="en"||e==="zh"||e==="ru"?e:globalThis.navigator?.language?.toLowerCase().startsWith("zh")?"zh":"ru"}';
dictionary = replaceOnce(dictionary, oldLocaleFunction, newLocaleFunction, 'выбор локали');

let renderer = fs.readFileSync(mainPath, 'utf8');
renderer = replaceOnce(
  renderer,
  'bS=[{code:"en",label:"English"},{code:"zh",label:"简体中文"}]',
  'bS=[{code:"en",label:"English"},{code:"zh",label:"简体中文"},{code:"ru",label:"Русский"}]',
  'переключатель языков',
);

const html = replaceOnce(fs.readFileSync(htmlPath, 'utf8'), '<html lang="en">', '<html lang="ru">', 'html lang');

fs.mkdirSync(backupDir, { recursive: true });
fs.copyFileSync(segPath, path.join(backupDir, segName));
fs.copyFileSync(mainPath, path.join(backupDir, mainFile));
fs.copyFileSync(htmlPath, path.join(backupDir, 'index.html'));
fs.writeFileSync(path.join(backupDir, 'manifest.json'), JSON.stringify({ mainFile, segName, backedUpAt: new Date().toISOString() }, null, 2));

for (const [file, content] of [[segPath, dictionary], [mainPath, renderer], [htmlPath, html]]) {
  fs.writeFileSync(file, content, 'utf8');
  console.log('Пропатчен:', file);
}
console.log('\nРусификатор установлен. Полностью перезапустите Kimi Code.');
