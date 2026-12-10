import fs from 'fs';
import path from 'path';
import { buildSync } from 'esbuild';

const rootDir = process.cwd();
const distAssets = path.join(rootDir, 'dist', 'assets');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distAssets)) {
  throw new Error('dist/assets missing — run vite build first');
}

const cssFiles = fs.readdirSync(distAssets).filter((f) => f.endsWith('.css'));
const css = cssFiles.map((f) => fs.readFileSync(path.join(distAssets, f), 'utf8')).join('\n');

const result = buildSync({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  define: { 'process.env.NODE_ENV': '"production"' },
});

const rawJs = result.outputFiles[0].text;
const safeJs = rawJs
  .replace(/<\/script/gi, '<\\x2fscript')
  .replace(/<!--/g, '\\x3c!--');

const safeCss = css.replace(/<\/style/gi, '<\\x2fstyle');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <title>World Clash 2026 — International Cricket</title>
    <meta name="description" content="International cricket text broadcast game with T20 World Cup, World Test Championship, Pro Career 2027, IPL/PSL/BBL Leagues, and 1v1 online play." />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700;800&display=swap" />
    <style>${safeCss}</style>
    <script async src="https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js" onerror="void 0"><\/script>
  </head>
  <body class="on-menu">
    <div id="root"></div>
    <script id="wc-baked-save">window.__BAKED_SAVE__ = null;<\/script>
    <script id="wc-app-bundle">${safeJs}<\/script>
  </body>
</html>
`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'world-clash-2026.html'), html, 'utf8');
if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, 'world-clash-2026.html'), html, 'utf8');
}

console.log(`Generated standalone offline HTML (${(html.length / 1024).toFixed(1)} KB)`);
