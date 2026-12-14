// 建置：把 header.html / footer.html 在建置時內嵌進每個頁面，輸出到 dist/
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'dist';
const SKIP = new Set(['.git', '.vscode', 'node_modules', OUT, 'package.json', 'package-lock.json',
  'README.md', 'build.mjs', '.htaccess', '.gitignore', '.DS_Store', 'header.html', 'footer.html']);

fs.rmSync(OUT, { recursive: true, force: true });

function copy(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    if (SKIP.has(name)) continue;
    const s = path.join(src, name), d = path.join(dst, name);
    fs.statSync(s).isDirectory() ? copy(s, d) : fs.copyFileSync(s, d);
  }
}
copy('.', OUT);

const parts = { 'header.html': fs.readFileSync('header.html', 'utf8'), 'footer.html': fs.readFileSync('footer.html', 'utf8') };
for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.html'))) {
  const p = path.join(OUT, f);
  const html = fs.readFileSync(p, 'utf8').replace(/<!--#include ([\w.]+)-->/g, (_, n) => parts[n]);
  fs.writeFileSync(p, html);
}
console.log('built ->', OUT);
