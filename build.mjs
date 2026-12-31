import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';

const SRC = 'src';
const DIST = 'dist';

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 1. Bundle semua file JS dari src/js/main.js
const res = await build({
  entryPoints: [path.join(SRC, 'js/main.js')],
  bundle: true,
  format: 'esm',
  minify: true,
  write: false,
  external: ['three', 'three/*'],
});

// 2. Obfuscate hasil bundle
const bundledCode = res.outputFiles[0].text;
const obfuscated = JavaScriptObfuscator.obfuscate(bundledCode, {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.5,
  stringArray: true,
  stringArrayEncoding: ['base64'],
  stringArrayThreshold: 0.75,
  renameGlobals: false,
}).getObfuscatedCode();

fs.writeFileSync(path.join(DIST, 'bundle.min.js'), obfuscated);

// 3. Salin CSS, assets, sw.js, dan sesuaikan index.html
fs.copyFileSync(path.join(SRC, 'style.css'), path.join(DIST, 'style.css'));
fs.copyFileSync(path.join(SRC, 'sw.js'), path.join(DIST, 'sw.js'));
fs.cpSync(path.join(SRC, 'assets'), path.join(DIST, 'assets'), { recursive: true });

const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace(/src=["']js\/main\.js["']/, 'src="bundle.min.js"');
fs.writeFileSync(path.join(DIST, 'index.html'), html);

console.log('Build production selesai -> folder dist/');
