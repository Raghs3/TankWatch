// Runs after `expo export`: lists the built files and writes them into dist/sw.js so the
// service worker caches the JS bundle, fonts and icons at install time (needed for offline start).
const fs = require('fs');
const path = require('path');

const DIST = path.join(__dirname, '..', 'dist');
// Only the font weights the app actually uses are precached; other weights load lazily if ever needed.
const USED_FONTS = ['Barlow_400Regular', 'Barlow_500Medium', 'Barlow_700Bold', 'BarlowCondensed_400Regular', 'BarlowCondensed_600SemiBold'];
const SKIP = new Set(['sw.js', 'metadata.json']);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

const files = walk(DIST)
  .map((f) => '/' + path.relative(DIST, f).split(path.sep).join('/'))
  .filter((u) => !SKIP.has(u.slice(1)))
  .filter((u) => !/\.ttf$/i.test(u) || USED_FONTS.some((n) => u.includes('/' + n + '.')));

const urls = ['/', ...files.filter((u) => u !== '/index.html')];
const swPath = path.join(DIST, 'sw.js');
const sw = fs.readFileSync(swPath, 'utf8');
if (!sw.includes('/*PRECACHE*/[]')) throw new Error('sw.js marker /*PRECACHE*/[] not found');
fs.writeFileSync(swPath, sw.replace('/*PRECACHE*/[]', JSON.stringify(urls)));
console.log(`Injected ${urls.length} files into dist/sw.js`);
