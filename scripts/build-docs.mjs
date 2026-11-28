/**
 * Sincroniza os assets versionados em src/ para docs/assets/.
 * docs/ e a raiz publicada no GitHub Pages; src/ continua sendo a fonte
 * unica de CSS e JavaScript (testada por node --test).
 */
import { cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = join(repoRoot, 'docs', 'assets');

rmSync(assetsDir, { recursive: true, force: true });

for (const folder of ['css', 'js']) {
  const source = join(repoRoot, 'src', folder);
  if (!existsSync(source)) {
    throw new Error(`Pasta de origem nao encontrada: ${source}`);
  }
  cpSync(source, join(assetsDir, folder), { recursive: true });
}

console.log('Assets sincronizados: src/css + src/js -> docs/assets');
