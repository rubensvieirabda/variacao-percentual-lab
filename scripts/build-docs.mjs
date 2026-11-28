/**
 * Prepara o conteudo publicavel em docs/ (raiz do GitHub Pages):
 *  1. copia src/css + src/js para docs/assets;
 *  2. gera o alias /tp/ a partir de docs/teleprompter.html.
 *
 * src/ continua sendo a fonte unica de CSS/JS (testada por node --test).
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = join(repoRoot, 'docs');
const assetsDir = join(docsDir, 'assets');

rmSync(assetsDir, { recursive: true, force: true });

for (const folder of ['css', 'js']) {
  const source = join(repoRoot, 'src', folder);
  if (!existsSync(source)) {
    throw new Error(`Pasta de origem nao encontrada: ${source}`);
  }
  cpSync(source, join(assetsDir, folder), { recursive: true });
}

// Alias curto: /tp/ serve o mesmo Teleprompter Studio com caminhos relativos ajustados.
const teleprompterHtml = join(docsDir, 'teleprompter.html');
if (!existsSync(teleprompterHtml)) {
  throw new Error(`HTML base do alias nao encontrado: ${teleprompterHtml}`);
}
const aliasDir = join(docsDir, 'tp');
mkdirSync(aliasDir, { recursive: true });
const aliasHtml = readFileSync(teleprompterHtml, 'utf8').replace(/(href|src)="\.\//g, '$1="../');
writeFileSync(join(aliasDir, 'index.html'), aliasHtml, 'utf8');

console.log('Assets sincronizados: src/css + src/js -> docs/assets');
console.log('Alias gerado: docs/tp/index.html -> /tp/');
