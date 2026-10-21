// Builds the app into www/ (used by the Android app) and dist/awaaz-pay.html (single-file web version).
import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('www', { recursive: true }); mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['src/app.jsx'], bundle: true, minify: true, format: 'iife', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: 'www/app.js', target: ['chrome90'],
});
execSync('npx tailwindcss -c tailwind.config.js -i src/styles.css -o www/app.css --minify', { stdio: 'inherit' });

const css = readFileSync('www/app.css', 'utf8');
writeFileSync('www/index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fef08a">
<title>Awaaz Pay</title>
<link rel="stylesheet" href="app.css">
<style>body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:60;background:#fef08a}</style>
</head>
<body>
<div id="root"></div>
<script src="app.js"></script>
</body>
</html>
`);

// Single-file page for the Claude artifact
const js = readFileSync('www/app.js', 'utf8').replace(/<\/script/g, '<\\/script');
writeFileSync('dist/awaaz-pay.html', `<title>Awaaz Pay</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Layout: Gemini's single-column phone app with practice banner, one task per screen, spoken-caption bar fixed at the bottom. */
:root{color-scheme:light}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:60;background:#fef08a}
${css}
#root{padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
</style>
<div id="root"></div>
<script>${js}</script>
`);
console.log('built www/ and dist/awaaz-pay.html');
