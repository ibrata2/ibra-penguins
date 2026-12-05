// Packs the installer + welcome/instructions texts into dist/IBRA-PENGUINS-v<version>.zip
// Texts are written as UTF-8 with BOM + CRLF so Windows Notepad shows the Arabic correctly.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { execFileSync } from 'child_process';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const v = pkg.version;
const exe = `IBRA-PENGUINS-Setup-${v}.exe`;
const name = `IBRA-PENGUINS-v${v}`;
const stage = join('dist', 'zip-stage', name);
rmSync(join('dist', 'zip-stage'), { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
copyFileSync(join('dist', exe), join(stage, exe));
for (const f of readdirSync('build/zip')) {
  const txt = readFileSync(join('build/zip', f), 'utf8').replaceAll('{{VERSION}}', v).replaceAll('{{EXE}}', exe).replace(/\r?\n/g, '\r\n');
  writeFileSync(join(stage, f), '﻿' + txt, 'utf8');
}
const out = join('dist', `${name}.zip`);
rmSync(out, { force: true });
if (process.platform === 'win32') {
  // 7-Zip (preinstalled on GitHub's Windows runners) stores the Arabic file names as UTF-8
  execFileSync('7z', ['a', '-tzip', '-mx=9', '-mcu=on', join('..', `${name}.zip`), name], { cwd: join('dist', 'zip-stage'), stdio: 'inherit' });
} else {
  execFileSync('zip', ['-r', '-9', '-q', join('..', `${name}.zip`), name], { cwd: join('dist', 'zip-stage'), stdio: 'inherit' });
}
console.log('created', out);
