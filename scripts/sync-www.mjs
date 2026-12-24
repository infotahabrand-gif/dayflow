import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const www = path.join(root, 'www');
const items = [
  'index.html',
  'manifest.json',
  'sw.js',
  'styles',
  'js',
  'icons'
];

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

for (const item of items) {
  const src = path.join(root, item);
  const dest = path.join(www, item);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
}

console.log('Synced web assets into www/ successfully.');
